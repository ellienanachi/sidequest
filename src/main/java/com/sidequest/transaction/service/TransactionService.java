package com.sidequest.transaction.service;

import com.sidequest.account.dto.UserDto;
import com.sidequest.account.entity.Tier;
import com.sidequest.account.entity.User;
import com.sidequest.account.entity.UserStatus;
import com.sidequest.account.repository.UserRepository;
import com.sidequest.common.web.BadRequestException;
import com.sidequest.common.web.ConflictException;
import com.sidequest.common.web.NotFoundException;
import com.sidequest.community.entity.GuildRank;
import com.sidequest.community.entity.Review;
import com.sidequest.community.repository.GuildRankRepository;
import com.sidequest.community.repository.ReviewRepository;
import com.sidequest.community.service.GuildRankRules;
import com.sidequest.discovery.entity.NotificationType;
import com.sidequest.discovery.service.NotificationService;
import com.sidequest.quest.entity.Quest;
import com.sidequest.quest.entity.QuestStatus;
import com.sidequest.quest.repository.QuestRepository;
import com.sidequest.transaction.dto.AcceptanceDto;
import com.sidequest.transaction.dto.EnergyHistoryDto;
import com.sidequest.transaction.dto.PaymentDto;
import com.sidequest.transaction.entity.AcceptanceStatus;
import com.sidequest.transaction.entity.EnergyReason;
import com.sidequest.transaction.entity.Payment;
import com.sidequest.transaction.entity.PaymentMethod;
import com.sidequest.transaction.entity.PaymentPurpose;
import com.sidequest.transaction.entity.PaymentStatus;
import com.sidequest.transaction.entity.QuestAcceptance;
import com.sidequest.transaction.gateway.GatewayResult;
import com.sidequest.transaction.gateway.PaymentGateway;
import com.sidequest.transaction.repository.EnergyTransactionRepository;
import com.sidequest.transaction.repository.PaymentRepository;
import com.sidequest.transaction.repository.QuestAcceptanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// Transactions and escrow (Objective 4, Activity Diagrams 2 and 3):
//   Request! (ACCEPTED, 1 energy) -> giver pays into escrow (FUNDED)
//   -> adventurer marks it done (DONE) -> giver confirms (COMPLETED, reward released minus 10%).
// Either side can cancel before the work is done; a funded quest is refunded.
// A giver who disagrees after DONE files a dispute report, and an admin decides.
@Service
@RequiredArgsConstructor
public class TransactionService {

	public static final int GUILD_PASS_DAYS = 30;

	private final QuestAcceptanceRepository acceptanceRepository;
	private final QuestRepository questRepository;
	private final UserRepository userRepository;
	private final PaymentRepository paymentRepository;
	private final ReviewRepository reviewRepository;
	private final GuildRankRepository guildRankRepository;
	private final EnergyTransactionRepository energyTransactionRepository;
	private final PaymentGateway paymentGateway;
	private final EnergyService energyService;
	private final NotificationService notificationService;

	// TODO: admin-only once Spring Security is added. The pages use ?userId= instead.
	@Transactional(readOnly = true)
	public List<AcceptanceDto> getAllAcceptances() {
		return acceptanceRepository.findAll().stream().map(this::toDto).toList();
	}

	// My Quests: everything the student is in, as adventurer or quest giver, newest first.
	@Transactional(readOnly = true)
	public List<AcceptanceDto> getAcceptancesFor(Long userId) {
		findUser(userId);
		return acceptanceRepository.findInvolving(userId).stream().map(this::toDto).toList();
	}

	// The Request! button. Rule: an open quest, not your own, active account, 1 energy.
	@Transactional
	public AcceptanceDto accept(Long questId, Long adventurerId) {
		User adventurer = findUser(adventurerId);
		Quest quest = questRepository.findById(questId)
				.orElseThrow(() -> new NotFoundException("Quest " + questId + " not found"));
		LocalDateTime now = LocalDateTime.now();

		requireActive(adventurer, "accept quests");
		if (quest.getPoster().getId().equals(adventurerId)) {
			throw new BadRequestException("You can't accept your own quest");
		}
		if (quest.getStatus() != QuestStatus.OPEN) {
			throw new ConflictException(quest.getStatus() == QuestStatus.IN_PROGRESS
					? "Someone already accepted this quest"
					: "This quest isn't open (it's " + label(quest.getStatus()) + ")");
		}
		if (quest.getDeadline() != null && !quest.getDeadline().isAfter(now)) {
			throw new ConflictException("This quest's deadline has passed");
		}

		energyService.spend(adventurer, EnergyRules.ACCEPT_COST, EnergyReason.ACCEPT_QUEST, now);
		QuestAcceptance acceptance = new QuestAcceptance();
		acceptance.setQuest(quest);
		acceptance.setAdventurer(adventurer);
		acceptanceRepository.save(acceptance);
		quest.setStatus(QuestStatus.IN_PROGRESS);

		notificationService.notify(quest.getPoster(), quest, NotificationType.QUEST_ACCEPTED,
				adventurer.getFullName() + " accepted \"" + quest.getTitle()
						+ "\". Pay the reward into escrow so they can start.");
		return toDto(acceptance);
	}

	// The quest giver pays reward + processing fee. The reward is HELD until they confirm the work.
	@Transactional
	public AcceptanceDto fund(Long acceptanceId, Long userId, PaymentMethod method) {
		QuestAcceptance acceptance = findAcceptance(acceptanceId);
		Quest quest = acceptance.getQuest();
		requireGiver(acceptance, userId, "pay for");
		requireStatus(acceptance, AcceptanceStatus.ACCEPTED, "paid for");

		BigDecimal reward = quest.getReward();
		BigDecimal fee = RewardRules.processingFeeFor(reward, method);
		GatewayResult result = paymentGateway.charge(reward.add(fee), method);
		if (!result.success()) {
			throw new BadRequestException("The payment didn't go through: " + result.message());
		}

		Payment payment = new Payment();
		payment.setPayer(quest.getPoster());
		payment.setAcceptance(acceptance);
		payment.setPurpose(PaymentPurpose.QUEST_REWARD);
		payment.setAmount(reward);
		payment.setProcessingFee(fee);
		payment.setMethod(method);
		payment.setStatus(PaymentStatus.HELD);
		payment.setGatewayReference(result.reference());
		paymentRepository.save(payment);
		acceptance.setStatus(AcceptanceStatus.FUNDED);

		notificationService.notify(acceptance.getAdventurer(), quest, NotificationType.QUEST_FUNDED,
				"₱" + money(reward) + " for \"" + quest.getTitle() + "\" is held in escrow. You can start the quest.");
		return toDto(acceptance);
	}

	@Transactional
	public AcceptanceDto markDone(Long acceptanceId, Long userId) {
		QuestAcceptance acceptance = findAcceptance(acceptanceId);
		if (!acceptance.getAdventurer().getId().equals(userId)) {
			throw new BadRequestException("Only the adventurer can mark this quest done");
		}
		requireStatus(acceptance, AcceptanceStatus.FUNDED, "marked done");
		acceptance.setStatus(AcceptanceStatus.DONE);

		Quest quest = acceptance.getQuest();
		notificationService.notify(quest.getPoster(), quest, NotificationType.QUEST_DONE,
				acceptance.getAdventurer().getFullName() + " marked \"" + quest.getTitle()
						+ "\" done. Confirm to release the reward, or report a problem.");
		return toDto(acceptance);
	}

	// Releases the reward minus the 10% commission, gives the adventurer +1 energy and rank points.
	@Transactional
	public AcceptanceDto confirm(Long acceptanceId, Long userId) {
		QuestAcceptance acceptance = findAcceptance(acceptanceId);
		Quest quest = acceptance.getQuest();
		requireGiver(acceptance, userId, "confirm");
		requireStatus(acceptance, AcceptanceStatus.DONE, "confirmed");
		LocalDateTime now = LocalDateTime.now();

		Payment payment = paymentRepository.findFirstByAcceptanceIdOrderByIdDesc(acceptanceId)
				.orElseThrow(() -> new ConflictException("No escrow payment was found for this quest"));
		payment.setCommission(RewardRules.commissionFor(payment.getAmount()));
		payment.setStatus(PaymentStatus.RELEASED);

		acceptance.setStatus(AcceptanceStatus.COMPLETED);
		acceptance.setCompletedAt(now);
		quest.setStatus(QuestStatus.COMPLETED);

		User adventurer = acceptance.getAdventurer();
		energyService.gain(adventurer, EnergyRules.COMPLETION_BONUS, EnergyReason.QUEST_COMPLETED, now);
		GuildRank rank = guildRankRepository.findByUserId(adventurer.getId()).orElseGet(() -> {
			GuildRank newRank = new GuildRank();
			newRank.setUser(adventurer);
			return newRank;
		});
		rank.addPoints(GuildRankRules.COMPLETED_QUEST_POINTS);
		guildRankRepository.save(rank);

		notificationService.notify(adventurer, quest, NotificationType.PAYMENT,
				"₱" + money(RewardRules.payoutFor(payment.getAmount())) + " for \"" + quest.getTitle()
						+ "\" was released to you (after the 10% commission). +1 energy and +"
						+ GuildRankRules.COMPLETED_QUEST_POINTS + " rank points!");
		return toDto(acceptance);
	}

	// Before the work is marked done, either side can cancel.
	//   adventurer cancels -> the quest goes back on the board for someone else
	//   giver cancels      -> the quest is cancelled
	// A funded quest is refunded to the giver. Energy that was spent isn't refunded.
	@Transactional
	public AcceptanceDto cancel(Long acceptanceId, Long userId) {
		QuestAcceptance acceptance = findAcceptance(acceptanceId);
		Quest quest = acceptance.getQuest();
		boolean isGiver = quest.getPoster().getId().equals(userId);
		boolean isAdventurer = acceptance.getAdventurer().getId().equals(userId);
		if (!isGiver && !isAdventurer) {
			throw new BadRequestException("Only the quest giver and the adventurer can cancel this");
		}
		if (acceptance.getStatus() == AcceptanceStatus.DONE) {
			throw new ConflictException(isGiver
					? "The adventurer already marked this done. Report a problem instead of cancelling"
					: "You already marked this done. Ask the quest giver to confirm it");
		}
		if (acceptance.getStatus() != AcceptanceStatus.ACCEPTED && acceptance.getStatus() != AcceptanceStatus.FUNDED) {
			throw new ConflictException("This quest is already " + label(acceptance.getStatus()));
		}

		if (acceptance.getStatus() == AcceptanceStatus.FUNDED) {
			Payment payment = paymentRepository.findFirstByAcceptanceIdOrderByIdDesc(acceptanceId)
					.orElseThrow(() -> new ConflictException("No escrow payment was found for this quest"));
			GatewayResult refund = paymentGateway.refund(payment.getGatewayReference());
			if (!refund.success()) {
				throw new BadRequestException("The refund didn't go through: " + refund.message());
			}
			payment.setStatus(PaymentStatus.REFUNDED);
			acceptance.setStatus(AcceptanceStatus.REFUNDED);
		} else {
			acceptance.setStatus(AcceptanceStatus.CANCELLED);
		}

		User other = isGiver ? acceptance.getAdventurer() : quest.getPoster();
		String who = isGiver ? quest.getPoster().getFullName() : acceptance.getAdventurer().getFullName();
		if (isAdventurer && (quest.getDeadline() == null || quest.getDeadline().isAfter(LocalDateTime.now()))) {
			quest.setStatus(QuestStatus.OPEN);
			notificationService.notify(other, quest, NotificationType.QUEST_CANCELLED,
					who + " backed out of \"" + quest.getTitle() + "\". It's back on the Quest Board"
							+ (acceptance.getStatus() == AcceptanceStatus.REFUNDED ? " and your payment was refunded." : "."));
		} else {
			quest.setStatus(isAdventurer ? QuestStatus.EXPIRED : QuestStatus.CANCELLED);
			notificationService.notify(other, quest, NotificationType.QUEST_CANCELLED,
					who + " cancelled \"" + quest.getTitle() + "\".");
		}
		return toDto(acceptance);
	}

	// Guild Pass: ₱49 for 30 days, no ads, energy cap 20. Buying again adds 30 more days.
	@Transactional
	public UserDto buyGuildPass(Long userId, PaymentMethod method) {
		User user = findUser(userId);
		requireActive(user, "buy a Guild Pass");
		LocalDateTime now = LocalDateTime.now();

		BigDecimal price = RewardRules.GUILD_PASS_PRICE;
		BigDecimal fee = RewardRules.processingFeeFor(price, method);
		GatewayResult result = paymentGateway.charge(price.add(fee), method);
		if (!result.success()) {
			throw new BadRequestException("The payment didn't go through: " + result.message());
		}

		Payment payment = new Payment();
		payment.setPayer(user);
		payment.setPurpose(PaymentPurpose.GUILD_PASS);
		payment.setAmount(price);
		payment.setProcessingFee(fee);
		payment.setMethod(method);
		payment.setStatus(PaymentStatus.PAID);
		payment.setGatewayReference(result.reference());
		paymentRepository.save(payment);

		// Store the live energy first, so the bigger cap applies from now on.
		EnergyRules.store(user, EnergyRules.currentEnergy(user, now), now);
		LocalDateTime start = EnergyRules.hasActiveGuildPass(user, now) && user.getTierExpiresAt() != null
				? user.getTierExpiresAt() : now;
		user.setTier(Tier.GUILD_PASS);
		user.setTierExpiresAt(start.plusDays(GUILD_PASS_DAYS));

		notificationService.notify(user, null, NotificationType.PAYMENT,
				"Guild Pass active until " + user.getTierExpiresAt().toLocalDate()
						+ ". No more ads, and your energy cap is now " + EnergyRules.GUILD_PASS_MAX + ".");
		return UserDto.from(user, now);
	}

	@Transactional(readOnly = true)
	public List<EnergyHistoryDto> getEnergyHistory(Long userId) {
		findUser(userId);
		return energyTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
				.map(EnergyHistoryDto::from)
				.toList();
	}

	@Transactional(readOnly = true)
	public List<PaymentDto> getPayments(Long userId) {
		findUser(userId);
		return paymentRepository.findByPayerIdOrderByIdDesc(userId).stream().map(PaymentDto::from).toList();
	}

	private AcceptanceDto toDto(QuestAcceptance acceptance) {
		Payment payment = acceptance.getId() == null ? null
				: paymentRepository.findFirstByAcceptanceIdOrderByIdDesc(acceptance.getId()).orElse(null);
		List<Long> reviewedBy = acceptance.getId() == null ? List.of()
				: reviewRepository.findByAcceptanceId(acceptance.getId()).stream()
						.map(review -> review.getReviewer().getId())
						.toList();
		return AcceptanceDto.from(acceptance, payment, reviewedBy);
	}

	private static void requireGiver(QuestAcceptance acceptance, Long userId, String action) {
		if (!acceptance.getQuest().getPoster().getId().equals(userId)) {
			throw new BadRequestException("Only the quest giver can " + action + " this quest");
		}
	}

	private static void requireStatus(QuestAcceptance acceptance, AcceptanceStatus expected, String action) {
		if (acceptance.getStatus() != expected) {
			throw new ConflictException("This quest can't be " + action + " now (it's "
					+ label(acceptance.getStatus()) + ")");
		}
	}

	private static void requireActive(User user, String action) {
		if (user.getStatus() == UserStatus.PENDING) {
			throw new BadRequestException("Verify your student ID before you " + action);
		}
		if (user.getStatus() != UserStatus.ACTIVE) {
			throw new BadRequestException("Your account is " + label(user.getStatus()) + ", so you can't " + action);
		}
	}

	private QuestAcceptance findAcceptance(Long acceptanceId) {
		return acceptanceRepository.findById(acceptanceId)
				.orElseThrow(() -> new NotFoundException("Acceptance " + acceptanceId + " not found"));
	}

	private User findUser(Long userId) {
		return userRepository.findById(userId)
				.orElseThrow(() -> new NotFoundException("User " + userId + " not found"));
	}

	private static String money(BigDecimal amount) {
		return amount.stripTrailingZeros().toPlainString();
	}

	private static String label(Enum<?> status) {
		return status.name().toLowerCase().replace('_', ' ');
	}
}

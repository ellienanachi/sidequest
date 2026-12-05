package com.sidequest.quest.service;

import com.sidequest.account.entity.User;
import com.sidequest.account.entity.UserStatus;
import com.sidequest.account.repository.ProfileRepository;
import com.sidequest.account.repository.UserRepository;
import com.sidequest.common.web.BadRequestException;
import com.sidequest.common.web.ConflictException;
import com.sidequest.common.web.NotFoundException;
import com.sidequest.quest.dto.CategoryDto;
import com.sidequest.quest.dto.QuestCardDto;
import com.sidequest.quest.dto.QuestDetailDto;
import com.sidequest.quest.dto.QuestFormRequest;
import com.sidequest.quest.dto.QuestSizeDto;
import com.sidequest.quest.dto.RepostQuestRequest;
import com.sidequest.quest.entity.Category;
import com.sidequest.quest.entity.Quest;
import com.sidequest.quest.entity.QuestPhoto;
import com.sidequest.quest.entity.QuestSize;
import com.sidequest.quest.entity.QuestStatus;
import com.sidequest.quest.repository.CategoryRepository;
import com.sidequest.quest.repository.QuestPhotoRepository;
import com.sidequest.quest.repository.QuestRepository;
import com.sidequest.transaction.entity.EnergyReason;
import com.sidequest.transaction.service.EnergyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

// Quest Management (Objective 2): post, edit, cancel and repost quests.
@Service
@RequiredArgsConstructor
public class QuestService {

	// A quest can be edited or cancelled only before someone accepts it.
	static final Set<QuestStatus> EDITABLE = EnumSet.of(QuestStatus.PENDING, QuestStatus.OPEN);
	// A finished, expired or cancelled quest can be posted again.
	static final Set<QuestStatus> REPOSTABLE = EnumSet.of(QuestStatus.COMPLETED, QuestStatus.EXPIRED, QuestStatus.CANCELLED);

	private final QuestRepository questRepository;
	private final QuestPhotoRepository questPhotoRepository;
	private final CategoryRepository categoryRepository;
	private final ProfileRepository profileRepository;
	private final UserRepository userRepository;
	private final EnergyService energyService;

	@Transactional(readOnly = true)
	public List<CategoryDto> getCategories() {
		return categoryRepository.findAll(Sort.by("name")).stream().map(CategoryDto::from).toList();
	}

	public List<QuestSizeDto> getQuestSizes() {
		return Arrays.stream(QuestSize.values()).map(QuestSizeDto::from).toList();
	}

	@Transactional(readOnly = true)
	public QuestDetailDto getQuestDetails(Long id) {
		Quest quest = findQuest(id);
		List<String> photoUrls = questPhotoRepository.findByQuestId(id).stream()
				.map(QuestPhoto::getImageUrl).toList();
		var profile = profileRepository.findByUserId(quest.getPoster().getId()).orElse(null);
		return QuestDetailDto.from(quest, profile, photoUrls);
	}

	// "Quests I posted", every status, newest first.
	@Transactional(readOnly = true)
	public List<QuestCardDto> getPostedBy(Long userId) {
		findUser(userId);
		return questRepository.findByPosterIdOrderByCreatedAtDesc(userId).stream()
				.map(QuestCardDto::from)
				.toList();
	}

	// Saved as PENDING: it goes on the Quest Board once an admin approves it.
	// Posting costs 1, 2 or 3 energy by size (refunded if the admin rejects it).
	@Transactional
	public QuestDetailDto post(QuestFormRequest request) {
		User poster = findActiveUser(request.userId(), "post quests");
		Quest quest = new Quest();
		quest.setPoster(poster);
		fill(quest, request);
		energyService.spend(poster, request.size().getEnergyToPost(), EnergyReason.POST_QUEST, LocalDateTime.now());
		questRepository.save(quest);
		return QuestDetailDto.from(quest, profileRepository.findByUserId(poster.getId()).orElse(null), List.of());
	}

	// Rule: only the quest giver, only before someone accepts it, and the size can't change
	// (it decided the energy paid). An edited OPEN quest goes back to the admin for review.
	@Transactional
	public QuestDetailDto update(Long questId, QuestFormRequest request) {
		Quest quest = findOwnQuest(questId, request.userId());
		if (!EDITABLE.contains(quest.getStatus())) {
			throw new ConflictException("You can only edit a quest before someone accepts it (it's "
					+ label(quest.getStatus()) + ")");
		}
		if (quest.getSize() != request.size()) {
			throw new BadRequestException("The size can't change after posting. Cancel this quest and post a new one");
		}
		fill(quest, request);
		quest.setStatus(QuestStatus.PENDING);
		return getQuestDetails(quest.getId());
	}

	// The posting energy isn't refunded: it was spent putting the quest up for review.
	@Transactional
	public QuestCardDto cancel(Long questId, Long userId) {
		Quest quest = findOwnQuest(questId, userId);
		if (!EDITABLE.contains(quest.getStatus())) {
			throw new ConflictException(quest.getStatus() == QuestStatus.IN_PROGRESS
					? "Someone already accepted this quest. Cancel it from My Quests instead"
					: "This quest is already " + label(quest.getStatus()));
		}
		quest.setStatus(QuestStatus.CANCELLED);
		return QuestCardDto.from(quest);
	}

	// Quest Reposting: a copy with a new deadline, linked to the original, reviewed again.
	@Transactional
	public QuestDetailDto repost(Long questId, RepostQuestRequest request) {
		Quest original = findOwnQuest(questId, request.userId());
		if (!REPOSTABLE.contains(original.getStatus())) {
			throw new ConflictException("Only completed, expired or cancelled quests can be reposted (this one is "
					+ label(original.getStatus()) + ")");
		}
		User poster = findActiveUser(request.userId(), "post quests");

		Quest copy = new Quest();
		copy.setPoster(poster);
		copy.setCategory(original.getCategory());
		copy.setTitle(original.getTitle());
		copy.setDescription(original.getDescription());
		copy.setSize(original.getSize());
		copy.setReward(original.getReward());
		copy.setLocation(original.getLocation());
		copy.setDeadline(request.deadline());
		copy.setRepostedFrom(original);
		energyService.spend(poster, copy.getSize().getEnergyToPost(), EnergyReason.POST_QUEST, LocalDateTime.now());
		questRepository.save(copy);
		return QuestDetailDto.from(copy, profileRepository.findByUserId(poster.getId()).orElse(null), List.of());
	}

	// Every minute, waiting quests past their deadline become EXPIRED.
	@Scheduled(fixedRate = 60_000)
	@Transactional
	public void expireOverdueQuests() {
		questRepository.expireOverdue(EDITABLE, QuestStatus.EXPIRED, LocalDateTime.now());
	}

	// Shared by post and edit. Rule: the reward must fit the size (workbook's Quest Pricing).
	private void fill(Quest quest, QuestFormRequest request) {
		QuestSize size = request.size();
		if (!size.allowsReward(request.reward())) {
			throw new BadRequestException("A " + size.name().toLowerCase() + " quest's reward must be ₱"
					+ size.getMinReward().toPlainString() + " to ₱" + size.getMaxReward().toPlainString());
		}
		Category category = categoryRepository.findById(request.categoryId())
				.orElseThrow(() -> new NotFoundException("Category " + request.categoryId() + " not found"));
		quest.setCategory(category);
		quest.setTitle(request.title().trim());
		quest.setDescription(request.description().trim());
		quest.setSize(size);
		quest.setReward(request.reward());
		quest.setLocation(StringUtils.hasText(request.location()) ? request.location().trim() : null);
		quest.setDeadline(request.deadline());
	}

	private Quest findOwnQuest(Long questId, Long userId) {
		Quest quest = findQuest(questId);
		if (!quest.getPoster().getId().equals(userId)) {
			throw new BadRequestException("Only the quest giver can change this quest");
		}
		return quest;
	}

	// Rule: only verified, active students post. PENDING accounts must finish the student ID check first.
	private User findActiveUser(Long userId, String action) {
		User user = findUser(userId);
		if (user.getStatus() == UserStatus.PENDING) {
			throw new BadRequestException("Verify your student ID before you " + action);
		}
		if (user.getStatus() != UserStatus.ACTIVE) {
			throw new BadRequestException("Your account is " + label(user.getStatus()) + ", so you can't " + action);
		}
		return user;
	}

	private Quest findQuest(Long questId) {
		return questRepository.findById(questId)
				.orElseThrow(() -> new NotFoundException("Quest " + questId + " not found"));
	}

	private User findUser(Long userId) {
		return userRepository.findById(userId)
				.orElseThrow(() -> new NotFoundException("User " + userId + " not found"));
	}

	private static String label(Enum<?> status) {
		return status.name().toLowerCase().replace('_', ' ');
	}
}

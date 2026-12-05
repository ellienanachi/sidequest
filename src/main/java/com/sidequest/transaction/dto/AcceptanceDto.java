package com.sidequest.transaction.dto;

import com.sidequest.transaction.entity.AcceptanceStatus;
import com.sidequest.transaction.entity.Payment;
import com.sidequest.transaction.entity.PaymentMethod;
import com.sidequest.transaction.entity.PaymentStatus;
import com.sidequest.transaction.entity.QuestAcceptance;
import com.sidequest.transaction.service.RewardRules;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// One adventurer taking one quest, with its escrow payment (if the giver paid yet).
public record AcceptanceDto(
		Long id,
		Long questId,
		String questTitle,
		Long posterId,
		String posterName,
		Long adventurerId,
		String adventurerName,
		AcceptanceStatus status,
		BigDecimal reward,
		BigDecimal adventurerPayout, // reward minus the 10% commission
		PaymentMethod paymentMethod, // null until funded
		PaymentStatus paymentStatus, // HELD, RELEASED or REFUNDED; null until funded
		BigDecimal processingFee,    // paid by the giver on top of the reward; null until funded
		List<Long> reviewedBy,       // who already reviewed this quest (giver, adventurer or both)
		LocalDateTime acceptedAt,
		LocalDateTime completedAt
) {
	// Call inside a transaction: quest, poster and adventurer are lazy. payment can be null.
	public static AcceptanceDto from(QuestAcceptance acceptance, Payment payment, List<Long> reviewedBy) {
		BigDecimal reward = acceptance.getQuest().getReward();
		return new AcceptanceDto(
				acceptance.getId(),
				acceptance.getQuest().getId(),
				acceptance.getQuest().getTitle(),
				acceptance.getQuest().getPoster().getId(),
				acceptance.getQuest().getPoster().getFullName(),
				acceptance.getAdventurer().getId(),
				acceptance.getAdventurer().getFullName(),
				acceptance.getStatus(),
				reward,
				RewardRules.payoutFor(reward),
				payment == null ? null : payment.getMethod(),
				payment == null ? null : payment.getStatus(),
				payment == null ? null : payment.getProcessingFee(),
				reviewedBy,
				acceptance.getAcceptedAt(),
				acceptance.getCompletedAt());
	}
}

package com.sidequest.transaction.service;

import com.sidequest.transaction.entity.PaymentMethod;

import java.math.BigDecimal;
import java.math.RoundingMode;

// Quest Pricing rules from the workbook: SideQuest/s keeps 10% of the reward when it
// is released, the same for free and Guild Pass students.
public final class RewardRules {

	public static final BigDecimal COMMISSION_RATE = new BigDecimal("0.10");
	public static final BigDecimal GUILD_PASS_PRICE = new BigDecimal("49.00"); // per month
	// The processing fee (1.5% to 2.5%) depends on the method and is paid by the quest giver
	// on top of the reward. Stand-in rates inside the workbook's range until the PayMongo
	// test account gives the real ones.
	public static final BigDecimal GCASH_FEE_RATE = new BigDecimal("0.025");
	public static final BigDecimal MAYA_FEE_RATE = new BigDecimal("0.020");
	public static final BigDecimal QR_PH_FEE_RATE = new BigDecimal("0.015");

	private RewardRules() {
	}

	public static BigDecimal commissionFor(BigDecimal reward) {
		return reward.multiply(COMMISSION_RATE).setScale(2, RoundingMode.HALF_UP);
	}

	public static BigDecimal feeRateFor(PaymentMethod method) {
		return switch (method) {
			case GCASH -> GCASH_FEE_RATE;
			case MAYA -> MAYA_FEE_RATE;
			case QR_PH -> QR_PH_FEE_RATE;
		};
	}

	// e.g. ₱2.50 on a ₱100 reward paid with GCash.
	public static BigDecimal processingFeeFor(BigDecimal amount, PaymentMethod method) {
		return amount.multiply(feeRateFor(method)).setScale(2, RoundingMode.HALF_UP);
	}

	// What the adventurer receives, e.g. ₱90 from a ₱100 quest.
	public static BigDecimal payoutFor(BigDecimal reward) {
		return reward.subtract(commissionFor(reward));
	}
}

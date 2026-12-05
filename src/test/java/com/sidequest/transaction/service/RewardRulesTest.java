package com.sidequest.transaction.service;

import com.sidequest.transaction.entity.PaymentMethod;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RewardRulesTest {

	@Test
	void adventurerGetsNinetyPercent() {
		assertEquals(new BigDecimal("10.00"), RewardRules.commissionFor(new BigDecimal("100")));
		assertEquals(new BigDecimal("90.00"), RewardRules.payoutFor(new BigDecimal("100")));
		assertEquals(new BigDecimal("3.00"), RewardRules.commissionFor(new BigDecimal("30")));
		assertEquals(new BigDecimal("224.10"), RewardRules.payoutFor(new BigDecimal("249")));
	}

	@Test
	void processingFeeDependsOnTheMethod() {
		BigDecimal reward = new BigDecimal("100");
		assertEquals(new BigDecimal("2.50"), RewardRules.processingFeeFor(reward, PaymentMethod.GCASH));
		assertEquals(new BigDecimal("2.00"), RewardRules.processingFeeFor(reward, PaymentMethod.MAYA));
		assertEquals(new BigDecimal("1.50"), RewardRules.processingFeeFor(reward, PaymentMethod.QR_PH));
		assertEquals(new BigDecimal("1.23"), RewardRules.processingFeeFor(new BigDecimal("49"), PaymentMethod.GCASH));
	}
}

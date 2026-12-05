package com.sidequest.transaction.dto;

import com.sidequest.transaction.entity.Payment;
import com.sidequest.transaction.entity.PaymentMethod;
import com.sidequest.transaction.entity.PaymentPurpose;
import com.sidequest.transaction.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// A payment the student made: a quest reward into escrow, or a Guild Pass.
public record PaymentDto(
		Long id,
		PaymentPurpose purpose,
		Long acceptanceId,
		BigDecimal amount,
		BigDecimal processingFee,
		BigDecimal commission,
		PaymentMethod method,
		PaymentStatus status,
		LocalDateTime createdAt
) {
	public static PaymentDto from(Payment payment) {
		return new PaymentDto(
				payment.getId(),
				payment.getPurpose(),
				payment.getAcceptance() == null ? null : payment.getAcceptance().getId(),
				payment.getAmount(),
				payment.getProcessingFee(),
				payment.getCommission(),
				payment.getMethod(),
				payment.getStatus(),
				payment.getCreatedAt());
	}
}

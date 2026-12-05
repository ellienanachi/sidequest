package com.sidequest.transaction.dto;

import com.sidequest.transaction.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;

// Funding a quest's escrow, or buying a Guild Pass: {"userId": 2, "method": "GCASH"}
public record PayRequest(@NotNull Long userId, @NotNull PaymentMethod method) {
}

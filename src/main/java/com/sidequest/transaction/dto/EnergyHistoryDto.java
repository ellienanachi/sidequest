package com.sidequest.transaction.dto;

import com.sidequest.transaction.entity.EnergyReason;
import com.sidequest.transaction.entity.EnergyTransaction;

import java.time.LocalDateTime;

public record EnergyHistoryDto(Long id, int change, EnergyReason reason, LocalDateTime createdAt) {

	public static EnergyHistoryDto from(EnergyTransaction transaction) {
		return new EnergyHistoryDto(transaction.getId(), transaction.getChange(),
				transaction.getReason(), transaction.getCreatedAt());
	}
}

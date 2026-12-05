package com.sidequest.discovery.dto;

import com.sidequest.discovery.entity.Notification;
import com.sidequest.discovery.entity.NotificationType;

import java.time.LocalDateTime;

public record NotificationDto(
		Long id,
		Long questId, // null when the alert isn't about a quest (e.g. a Guild Pass payment)
		NotificationType type,
		String message,
		boolean read,
		LocalDateTime createdAt
) {
	public static NotificationDto from(Notification notification) {
		return new NotificationDto(
				notification.getId(),
				notification.getQuest() == null ? null : notification.getQuest().getId(),
				notification.getType(),
				notification.getMessage(),
				Boolean.TRUE.equals(notification.getIsRead()),
				notification.getCreatedAt());
	}
}

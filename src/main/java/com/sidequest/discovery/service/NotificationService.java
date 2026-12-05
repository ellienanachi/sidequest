package com.sidequest.discovery.service;

import com.sidequest.account.entity.User;
import com.sidequest.common.web.NotFoundException;
import com.sidequest.discovery.dto.NotificationDto;
import com.sidequest.discovery.entity.Notification;
import com.sidequest.discovery.entity.NotificationType;
import com.sidequest.discovery.repository.NotificationRepository;
import com.sidequest.account.repository.UserRepository;
import com.sidequest.quest.entity.Quest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Alerts (Objective 3): new quests in followed categories, and every step of your own quests.
@Service
@RequiredArgsConstructor
public class NotificationService {

	private final NotificationRepository notificationRepository;
	private final UserRepository userRepository;

	// Used by the other services inside their own transaction.
	public void notify(User user, Quest quest, NotificationType type, String message) {
		Notification notification = new Notification();
		notification.setUser(user);
		notification.setQuest(quest);
		notification.setType(type);
		notification.setMessage(message);
		notificationRepository.save(notification);
	}

	@Transactional(readOnly = true)
	public List<NotificationDto> getForUser(Long userId) {
		findUser(userId);
		return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
				.map(NotificationDto::from)
				.toList();
	}

	// Opening the alerts page marks them all as read. Returns how many changed.
	@Transactional
	public int markAllRead(Long userId) {
		findUser(userId);
		return notificationRepository.markAllRead(userId);
	}

	private void findUser(Long userId) {
		if (!userRepository.existsById(userId)) {
			throw new NotFoundException("User " + userId + " not found");
		}
	}
}

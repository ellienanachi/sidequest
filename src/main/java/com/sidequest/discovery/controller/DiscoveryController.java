package com.sidequest.discovery.controller;

import com.sidequest.discovery.dto.FollowCategoryRequest;
import com.sidequest.discovery.dto.NotificationDto;
import com.sidequest.discovery.dto.SaveQuestRequest;
import com.sidequest.discovery.service.DiscoveryService;
import com.sidequest.discovery.service.NotificationService;
import com.sidequest.common.web.UserActionRequest;
import com.sidequest.quest.dto.CategoryDto;
import com.sidequest.quest.dto.QuestCardDto;
import com.sidequest.quest.entity.QuestSize;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DiscoveryController {

	private final DiscoveryService discoveryService;
	private final NotificationService notificationService;

	// The Quest Board, e.g. /api/quests?q=print&size=SMALL&categoryId=1&location=Library&minReward=50&maxReward=200
	@GetMapping("/quests")
	public List<QuestCardDto> searchBoard(
			@RequestParam(name = "q", required = false) String keyword,
			@RequestParam(name = "categoryId", required = false) Long categoryId,
			@RequestParam(name = "size", required = false) QuestSize size,
			@RequestParam(name = "location", required = false) String location,
			@RequestParam(name = "minReward", required = false) BigDecimal minReward,
			@RequestParam(name = "maxReward", required = false) BigDecimal maxReward) {
		return discoveryService.searchBoard(keyword, categoryId, size, location, minReward, maxReward);
	}

	// --- Saved Quests ---

	@GetMapping("/saved-quests")
	public List<QuestCardDto> getSaved(@RequestParam Long userId) {
		return discoveryService.getSaved(userId);
	}

	@PostMapping("/saved-quests")
	@ResponseStatus(HttpStatus.CREATED)
	public QuestCardDto save(@Valid @RequestBody SaveQuestRequest request) {
		return discoveryService.save(request.userId(), request.questId());
	}

	// DELETE /api/saved-quests?userId=1&questId=4 -> 204
	@DeleteMapping("/saved-quests")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void unsave(@RequestParam Long userId, @RequestParam Long questId) {
		discoveryService.unsave(userId, questId);
	}

	// --- Category follows (quest alerts) ---

	@GetMapping("/category-follows")
	public List<CategoryDto> getFollowed(@RequestParam Long userId) {
		return discoveryService.getFollowed(userId);
	}

	@PostMapping("/category-follows")
	@ResponseStatus(HttpStatus.CREATED)
	public CategoryDto follow(@Valid @RequestBody FollowCategoryRequest request) {
		return discoveryService.follow(request.userId(), request.categoryId());
	}

	@DeleteMapping("/category-follows")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void unfollow(@RequestParam Long userId, @RequestParam Long categoryId) {
		discoveryService.unfollow(userId, categoryId);
	}

	// --- Notifications ---

	@GetMapping("/notifications")
	public List<NotificationDto> getNotifications(@RequestParam Long userId) {
		return notificationService.getForUser(userId);
	}

	// POST /api/notifications/read {"userId": 1} -> {"marked": 3}
	@PostMapping("/notifications/read")
	public Map<String, Integer> markAllRead(@Valid @RequestBody UserActionRequest request) {
		return Map.of("marked", notificationService.markAllRead(request.userId()));
	}
}

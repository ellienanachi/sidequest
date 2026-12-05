package com.sidequest.discovery.service;

import com.sidequest.account.entity.User;
import com.sidequest.account.repository.UserRepository;
import com.sidequest.common.web.BadRequestException;
import com.sidequest.common.web.NotFoundException;
import com.sidequest.discovery.entity.CategoryFollow;
import com.sidequest.discovery.entity.SavedQuest;
import com.sidequest.discovery.repository.CategoryFollowRepository;
import com.sidequest.discovery.repository.SavedQuestRepository;
import com.sidequest.quest.dto.CategoryDto;
import com.sidequest.quest.dto.QuestCardDto;
import com.sidequest.quest.entity.Category;
import com.sidequest.quest.entity.Quest;
import com.sidequest.quest.entity.QuestSize;
import com.sidequest.quest.entity.QuestStatus;
import com.sidequest.quest.repository.CategoryRepository;
import com.sidequest.quest.repository.QuestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static com.sidequest.quest.repository.QuestFilters.*;

// Quest Discovery (Objective 3): search and filter the board, save quests, follow categories.
@Service
@RequiredArgsConstructor
public class DiscoveryService {

	private final QuestRepository questRepository;
	private final CategoryRepository categoryRepository;
	private final UserRepository userRepository;
	private final SavedQuestRepository savedQuestRepository;
	private final CategoryFollowRepository categoryFollowRepository;

	// Quest Board: only approved (OPEN) quests that haven't passed their deadline, newest first.
	// Every filter is optional.
	@Transactional(readOnly = true)
	public List<QuestCardDto> searchBoard(String keyword, Long categoryId, QuestSize size, String location,
			BigDecimal minReward, BigDecimal maxReward) {
		if (minReward != null && maxReward != null && minReward.compareTo(maxReward) > 0) {
			throw new BadRequestException("The minimum reward is higher than the maximum");
		}
		Specification<Quest> filter = hasStatus(QuestStatus.OPEN).and(deadlineAfter(LocalDateTime.now()));
		if (StringUtils.hasText(keyword)) filter = filter.and(mentions(keyword.trim()));
		if (categoryId != null) filter = filter.and(inCategory(categoryId));
		if (size != null) filter = filter.and(hasSize(size));
		if (StringUtils.hasText(location)) filter = filter.and(atLocation(location.trim()));
		if (minReward != null) filter = filter.and(rewardAtLeast(minReward));
		if (maxReward != null) filter = filter.and(rewardAtMost(maxReward));

		return questRepository.findAll(filter, Sort.by(Sort.Direction.DESC, "createdAt")).stream()
				.map(QuestCardDto::from)
				.toList();
	}

	// Saved Quests, newest save first. Shows every status, so a saved quest that someone
	// took or that expired still shows (with its status) instead of vanishing.
	@Transactional(readOnly = true)
	public List<QuestCardDto> getSaved(Long userId) {
		findUser(userId);
		return savedQuestRepository.findByUserIdOrderBySavedAtDesc(userId).stream()
				.map(saved -> QuestCardDto.from(saved.getQuest()))
				.toList();
	}

	// Saving twice is fine: it just stays saved.
	@Transactional
	public QuestCardDto save(Long userId, Long questId) {
		User user = findUser(userId);
		Quest quest = questRepository.findById(questId)
				.orElseThrow(() -> new NotFoundException("Quest " + questId + " not found"));
		if (savedQuestRepository.findByUserIdAndQuestId(userId, questId).isEmpty()) {
			SavedQuest saved = new SavedQuest();
			saved.setUser(user);
			saved.setQuest(quest);
			savedQuestRepository.save(saved);
		}
		return QuestCardDto.from(quest);
	}

	@Transactional
	public void unsave(Long userId, Long questId) {
		savedQuestRepository.findByUserIdAndQuestId(userId, questId).ifPresent(savedQuestRepository::delete);
	}

	@Transactional(readOnly = true)
	public List<CategoryDto> getFollowed(Long userId) {
		findUser(userId);
		return categoryFollowRepository.findByUserId(userId).stream()
				.map(follow -> CategoryDto.from(follow.getCategory()))
				.toList();
	}

	// Following a category sends an alert each time an admin approves a quest in it.
	@Transactional
	public CategoryDto follow(Long userId, Long categoryId) {
		User user = findUser(userId);
		Category category = categoryRepository.findById(categoryId)
				.orElseThrow(() -> new NotFoundException("Category " + categoryId + " not found"));
		if (categoryFollowRepository.findByUserIdAndCategoryId(userId, categoryId).isEmpty()) {
			CategoryFollow follow = new CategoryFollow();
			follow.setUser(user);
			follow.setCategory(category);
			categoryFollowRepository.save(follow);
		}
		return CategoryDto.from(category);
	}

	@Transactional
	public void unfollow(Long userId, Long categoryId) {
		categoryFollowRepository.findByUserIdAndCategoryId(userId, categoryId)
				.ifPresent(categoryFollowRepository::delete);
	}

	private User findUser(Long userId) {
		return userRepository.findById(userId)
				.orElseThrow(() -> new NotFoundException("User " + userId + " not found"));
	}
}

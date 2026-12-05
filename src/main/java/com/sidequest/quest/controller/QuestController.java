package com.sidequest.quest.controller;

import com.sidequest.common.web.UserActionRequest;
import com.sidequest.quest.dto.CategoryDto;
import com.sidequest.quest.dto.QuestCardDto;
import com.sidequest.quest.dto.QuestDetailDto;
import com.sidequest.quest.dto.QuestFormRequest;
import com.sidequest.quest.dto.QuestSizeDto;
import com.sidequest.quest.dto.RepostQuestRequest;
import com.sidequest.quest.service.QuestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class QuestController {

	private final QuestService questService;

	@GetMapping("/categories")
	public List<CategoryDto> getCategories() {
		return questService.getCategories();
	}

	// Reward range and energy cost for each size.
	@GetMapping("/quest-sizes")
	public List<QuestSizeDto> getQuestSizes() {
		return questService.getQuestSizes();
	}

	@GetMapping("/quests/{id}")
	public QuestDetailDto getQuest(@PathVariable Long id) {
		return questService.getQuestDetails(id);
	}

	// GET /api/quests/posted?userId=1 -> "Quests I posted", every status.
	@GetMapping("/quests/posted")
	public List<QuestCardDto> getPosted(@RequestParam Long userId) {
		return questService.getPostedBy(userId);
	}

	// POST /api/quests -> 201 and the new PENDING quest. Costs 1 to 3 energy.
	@PostMapping("/quests")
	@ResponseStatus(HttpStatus.CREATED)
	public QuestDetailDto post(@Valid @RequestBody QuestFormRequest request) {
		return questService.post(request);
	}

	// PUT /api/quests/{id} -> edited, and back to PENDING for the admin to review.
	@PutMapping("/quests/{id}")
	public QuestDetailDto update(@PathVariable Long id, @Valid @RequestBody QuestFormRequest request) {
		return questService.update(id, request);
	}

	@PostMapping("/quests/{id}/cancel")
	public QuestCardDto cancel(@PathVariable Long id, @Valid @RequestBody UserActionRequest request) {
		return questService.cancel(id, request.userId());
	}

	// POST /api/quests/{id}/repost -> 201 and the new PENDING copy.
	@PostMapping("/quests/{id}/repost")
	@ResponseStatus(HttpStatus.CREATED)
	public QuestDetailDto repost(@PathVariable Long id, @Valid @RequestBody RepostQuestRequest request) {
		return questService.repost(id, request);
	}
}

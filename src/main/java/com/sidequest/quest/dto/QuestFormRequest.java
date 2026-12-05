package com.sidequest.quest.dto;

import com.sidequest.quest.entity.QuestSize;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// The JSON body of POST /api/quests (post) and PUT /api/quests/{id} (edit), e.g.
// {"userId": 1, "categoryId": 3, "title": "Moving boxes help", "description": "...",
//  "size": "SMALL", "reward": 60, "location": "CCS Building", "deadline": "2026-12-10T17:00:00"}
public record QuestFormRequest(
		@NotNull Long userId,
		@NotNull Long categoryId,
		@NotBlank @Size(max = 150) String title,
		@NotBlank @Size(max = 2000) String description,
		@NotNull QuestSize size,
		@NotNull BigDecimal reward,
		@Size(max = 100) String location,
		@NotNull @Future(message = "must be in the future") LocalDateTime deadline
) {
}

package com.sidequest.quest.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

// The JSON body of POST /api/quests/{id}/repost: who is reposting, and the new deadline.
public record RepostQuestRequest(
		@NotNull Long userId,
		@NotNull @Future(message = "must be in the future") LocalDateTime deadline
) {
}

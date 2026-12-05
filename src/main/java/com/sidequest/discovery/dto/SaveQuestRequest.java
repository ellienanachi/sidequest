package com.sidequest.discovery.dto;

import jakarta.validation.constraints.NotNull;

// The JSON body of POST /api/saved-quests: {"userId": 1, "questId": 4}
public record SaveQuestRequest(@NotNull Long userId, @NotNull Long questId) {
}

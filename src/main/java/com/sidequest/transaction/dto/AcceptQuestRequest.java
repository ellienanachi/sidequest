package com.sidequest.transaction.dto;

import jakarta.validation.constraints.NotNull;

// The JSON body of POST /api/acceptances (the Request! button): {"questId": 4, "adventurerId": 1}
public record AcceptQuestRequest(@NotNull Long questId, @NotNull Long adventurerId) {
}

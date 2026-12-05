package com.sidequest.discovery.dto;

import jakarta.validation.constraints.NotNull;

// The JSON body of POST /api/category-follows: {"userId": 1, "categoryId": 2}
public record FollowCategoryRequest(@NotNull Long userId, @NotNull Long categoryId) {
}

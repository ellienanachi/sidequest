package com.sidequest.common.web;

import jakarta.validation.constraints.NotNull;

// A body with just the user doing the action, e.g. {"userId": 1} to cancel a quest.
// Stand-in until login tokens exist: then the user comes from the token instead.
public record UserActionRequest(@NotNull Long userId) {
}

package com.sidequest.account.dto;

import jakarta.validation.constraints.NotBlank;

// The JSON body of POST /api/auth/login: {"email": "juan.delacruz@cit.edu", "password": "..."}
public record LoginRequest(
		@NotBlank String email,
		@NotBlank String password
) {
}

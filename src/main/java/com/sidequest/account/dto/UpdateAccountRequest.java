package com.sidequest.account.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// The JSON body of PUT /api/users/{id}: the details a student can change on their profile.
public record UpdateAccountRequest(
		@NotBlank @Size(max = 150) String fullName,
		@Size(max = 100) String program,
		@Min(1) @Max(5) Integer yearLevel,
		@Size(max = 100) String preferredLocation
) {
}

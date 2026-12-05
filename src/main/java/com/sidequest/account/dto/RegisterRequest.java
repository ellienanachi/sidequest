package com.sidequest.account.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// The JSON body of POST /api/auth/register, e.g.
// {"email": "ana.reyes@cit.edu", "studentId": "25-1234-567", "fullName": "Ana Reyes",
//  "password": "secret123", "program": "BSIT", "yearLevel": 1, "preferredLocation": "Library"}
public record RegisterRequest(
		@NotBlank @Email @Size(max = 255) String email,
		@NotBlank @Pattern(regexp = "\\d{2}-\\d{4}-\\d{3}", message = "must look like 22-1001-101") String studentId,
		@NotBlank @Size(max = 150) String fullName,
		@NotBlank @Size(min = 8, max = 72, message = "must be 8 to 72 characters") String password,
		@Size(max = 100) String program,
		@Min(1) @Max(5) Integer yearLevel,
		@Size(max = 100) String preferredLocation
) {
}

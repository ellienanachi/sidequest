package com.sidequest.account.controller;

import com.sidequest.account.dto.LoginRequest;
import com.sidequest.account.dto.RegisterRequest;
import com.sidequest.account.dto.UserDto;
import com.sidequest.account.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Sign up and log in. The frontend keeps the returned user's id; there are no tokens yet
// (TODO: Spring Security sessions or JWT before this goes to production).
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

	private final AccountService accountService;

	// POST /api/auth/register -> 201 and the new PENDING account.
	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public UserDto register(@Valid @RequestBody RegisterRequest request) {
		return accountService.register(request);
	}

	// POST /api/auth/login -> the account, or 400 "Wrong email or password".
	@PostMapping("/login")
	public UserDto login(@Valid @RequestBody LoginRequest request) {
		return accountService.login(request);
	}
}

package com.sidequest.account.controller;

import com.sidequest.account.dto.UpdateAccountRequest;
import com.sidequest.account.dto.UserDto;
import com.sidequest.account.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class AccountController {

	private final AccountService accountService;

	// TODO: admin-only once Spring Security is added.
	@GetMapping
	public List<UserDto> getUsers() {
		return accountService.getAllUsers();
	}

	// GET /api/users/1 -> the logged-in student's own account, with live energy.
	@GetMapping("/{id}")
	public UserDto getUser(@PathVariable Long id) {
		return accountService.getUser(id);
	}

	// PUT /api/users/1 -> change your name, program, year level and preferred location.
	@PutMapping("/{id}")
	public UserDto update(@PathVariable Long id, @Valid @RequestBody UpdateAccountRequest request) {
		return accountService.update(id, request);
	}
}

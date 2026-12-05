package com.sidequest.transaction.controller;

import com.sidequest.account.dto.UserDto;
import com.sidequest.common.web.UserActionRequest;
import com.sidequest.transaction.dto.AcceptQuestRequest;
import com.sidequest.transaction.dto.AcceptanceDto;
import com.sidequest.transaction.dto.EnergyHistoryDto;
import com.sidequest.transaction.dto.PayRequest;
import com.sidequest.transaction.dto.PaymentDto;
import com.sidequest.transaction.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TransactionController {

	private final TransactionService transactionService;

	// GET /api/acceptances?userId=1 -> My Quests. Without userId: every acceptance (admin view).
	@GetMapping("/acceptances")
	public List<AcceptanceDto> getAcceptances(@RequestParam(required = false) Long userId) {
		return userId == null ? transactionService.getAllAcceptances() : transactionService.getAcceptancesFor(userId);
	}

	// POST /api/acceptances -> 201. The Request! button: costs 1 energy.
	@PostMapping("/acceptances")
	@ResponseStatus(HttpStatus.CREATED)
	public AcceptanceDto accept(@Valid @RequestBody AcceptQuestRequest request) {
		return transactionService.accept(request.questId(), request.adventurerId());
	}

	// The quest giver pays the reward into escrow.
	@PostMapping("/acceptances/{id}/fund")
	public AcceptanceDto fund(@PathVariable Long id, @Valid @RequestBody PayRequest request) {
		return transactionService.fund(id, request.userId(), request.method());
	}

	@PostMapping("/acceptances/{id}/done")
	public AcceptanceDto markDone(@PathVariable Long id, @Valid @RequestBody UserActionRequest request) {
		return transactionService.markDone(id, request.userId());
	}

	// The giver confirms: the reward is released minus the 10% commission.
	@PostMapping("/acceptances/{id}/confirm")
	public AcceptanceDto confirm(@PathVariable Long id, @Valid @RequestBody UserActionRequest request) {
		return transactionService.confirm(id, request.userId());
	}

	@PostMapping("/acceptances/{id}/cancel")
	public AcceptanceDto cancel(@PathVariable Long id, @Valid @RequestBody UserActionRequest request) {
		return transactionService.cancel(id, request.userId());
	}

	// POST /api/guild-pass {"userId": 1, "method": "GCASH"} -> the account with its new tier.
	@PostMapping("/guild-pass")
	public UserDto buyGuildPass(@Valid @RequestBody PayRequest request) {
		return transactionService.buyGuildPass(request.userId(), request.method());
	}

	@GetMapping("/energy-history")
	public List<EnergyHistoryDto> getEnergyHistory(@RequestParam Long userId) {
		return transactionService.getEnergyHistory(userId);
	}

	@GetMapping("/payments")
	public List<PaymentDto> getPayments(@RequestParam Long userId) {
		return transactionService.getPayments(userId);
	}
}

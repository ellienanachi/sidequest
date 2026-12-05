package com.sidequest.transaction.service;

import com.sidequest.account.entity.User;
import com.sidequest.common.web.BadRequestException;
import com.sidequest.transaction.entity.EnergyReason;
import com.sidequest.transaction.entity.EnergyTransaction;
import com.sidequest.transaction.repository.EnergyTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

// Spends and gives energy, and writes each change to the energy history.
// Call it inside the caller's transaction, so the change and the action are saved together.
@Service
@RequiredArgsConstructor
public class EnergyService {

	private final EnergyTransactionRepository energyTransactionRepository;

	// Posting a quest costs 1 to 3 energy, accepting one costs 1. Not enough energy is a 400.
	public void spend(User user, int cost, EnergyReason reason, LocalDateTime now) {
		int current = EnergyRules.currentEnergy(user, now);
		if (current < cost) {
			throw new BadRequestException("You need " + cost + " energy for this but have " + current
					+ ". You get +1 every " + EnergyRules.RECOVERY_MINUTES + " minutes");
		}
		EnergyRules.store(user, current - cost, now);
		record(user, -cost, reason);
	}

	// Gives energy back, up to the cap. Returns how much was actually added.
	public int gain(User user, int amount, EnergyReason reason, LocalDateTime now) {
		int current = EnergyRules.currentEnergy(user, now);
		int after = Math.max(current, Math.min(EnergyRules.maxEnergy(user, now), current + amount));
		EnergyRules.store(user, after, now);
		if (after > current) {
			record(user, after - current, reason);
		}
		return after - current;
	}

	private void record(User user, int change, EnergyReason reason) {
		EnergyTransaction history = new EnergyTransaction();
		history.setUser(user);
		history.setChange(change);
		history.setReason(reason);
		energyTransactionRepository.save(history);
	}
}

package com.sidequest.transaction.service;

import com.sidequest.account.entity.User;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;

// Spending energy keeps the recovery timer running instead of restarting it.
class EnergyRulesStoreTest {

	private final LocalDateTime now = LocalDateTime.of(2026, 12, 5, 10, 0);

	@Test
	void spendingKeepsTheMinutesTowardTheNextPoint() {
		User user = userWith(5, now.minusMinutes(40)); // +1 recovered, 10 minutes toward the next

		EnergyRules.store(user, 4, now); // 6 live, spend 2

		assertEquals(4, user.getEnergy());
		assertEquals(now.minusMinutes(10), user.getEnergyUpdatedAt());
		assertEquals(20, EnergyRules.minutesUntilNext(user, now));
	}

	@Test
	void spendingFromAFullMeterStartsTheTimerNow() {
		User user = userWith(10, now.minusHours(5));

		EnergyRules.store(user, 9, now);

		assertEquals(now, user.getEnergyUpdatedAt());
		assertEquals(30, EnergyRules.minutesUntilNext(user, now));
	}

	private static User userWith(int energy, LocalDateTime storedAt) {
		User user = new User();
		user.setEnergy(energy);
		user.setEnergyUpdatedAt(storedAt);
		return user;
	}
}

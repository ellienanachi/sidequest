package com.sidequest.account.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Only CIT-U emails can register, and emails are compared without case or spaces.
class AccountRulesTest {

	@Test
	void acceptsOnlyCitEmails() {
		assertTrue(AccountService.isCitEmail("ana.reyes@cit.edu"));
		assertFalse(AccountService.isCitEmail("ana.reyes@gmail.com"));
		assertFalse(AccountService.isCitEmail("@cit.edu"));
		assertFalse(AccountService.isCitEmail("ana@cit.edu.ph.fake.com"));
	}

	@Test
	void normalizesEmails() {
		assertEquals("ana.reyes@cit.edu", AccountService.normalizeEmail("  Ana.Reyes@CIT.edu "));
	}
}

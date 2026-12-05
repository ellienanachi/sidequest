package com.sidequest.flow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultMatcher;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// The whole app through its REST API, on the dev sample data (H2):
// sign up -> verify student ID -> post a quest -> admin approves -> someone accepts
// -> giver pays into escrow -> adventurer marks done -> giver confirms -> both review.
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext
class QuestLifecycleFlowTest {

	private static final long ADMIN_ID = 7;
	private static final long JUAN_ID = 1;

	@Autowired
	private MockMvc mvc;

	@Autowired
	private ObjectMapper json;

	@Test
	void aNewStudentPostsAQuestAndGetsItDone() throws Exception {
		// Objective 1: sign up with a CIT-U email. The account starts PENDING.
		JsonNode ana = send("/api/auth/register", """
				{"email": "Ana.Test@cit.edu", "studentId": "25-9999-001", "fullName": "Ana Test",
				 "password": "secret123", "program": "BSIT", "yearLevel": 1}""", status().isCreated());
		long anaId = ana.get("id").asLong();
		assertEquals("PENDING", ana.get("status").asText());

		send("/api/auth/register", """
				{"email": "ana@gmail.com", "studentId": "25-9999-002", "fullName": "Not CIT",
				 "password": "secret123"}""", status().isBadRequest());
		send("/api/auth/login", """
				{"email": "ana.test@cit.edu", "password": "wrong-password"}""", status().isBadRequest());
		send("/api/auth/login", """
				{"email": "ana.test@cit.edu", "password": "secret123"}""", status().isOk());

		// A PENDING account can't post yet.
		String quest = questBody(anaId);
		send("/api/quests", quest, status().isBadRequest());

		// Upload the student ID, the admin approves it, and the account becomes ACTIVE.
		JsonNode verification = send("/api/verifications",
				"{\"userId\": " + anaId + ", \"idPhotoUrl\": \"/uploads/ids/25-9999-001.jpg\"}", status().isCreated());
		send("/api/verifications/" + verification.get("id").asLong() + "/approve",
				"{\"adminId\": " + ADMIN_ID + "}", status().isOk());

		// Objective 2: post a quest (SMALL costs 1 energy). It waits for the admin.
		send("/api/quests", questBody(anaId).replace("\"reward\": 60", "\"reward\": 150"), status().isBadRequest());
		JsonNode posted = send("/api/quests", quest, status().isCreated());
		long questId = posted.get("id").asLong();
		assertEquals("PENDING", posted.get("status").asText());
		assertEquals(9, read("/api/users/" + anaId).get("energy").asInt());

		// Objective 3: Juan follows Errands, so he gets an alert when the admin approves it.
		send("/api/category-follows", "{\"userId\": " + JUAN_ID + ", \"categoryId\": 3}", status().isCreated());
		send("/api/admin/quests/" + questId + "/approve", "{\"adminId\": " + ADMIN_ID + "}", status().isOk());
		assertTrue(read("/api/notifications?userId=" + JUAN_ID).toString().contains("QUEST_ALERT"));
		assertTrue(read("/api/quests?q=flash").toString().contains("\"id\":" + questId));
		send("/api/saved-quests", "{\"userId\": " + JUAN_ID + ", \"questId\": " + questId + "}", status().isCreated());
		assertEquals(1, read("/api/saved-quests?userId=" + JUAN_ID).size());

		// Objective 4: Juan accepts (1 energy), Ana pays into escrow, Juan finishes, Ana confirms.
		send("/api/acceptances", "{\"questId\": " + questId + ", \"adventurerId\": " + anaId + "}", status().isBadRequest());
		JsonNode acceptance = send("/api/acceptances",
				"{\"questId\": " + questId + ", \"adventurerId\": " + JUAN_ID + "}", status().isCreated());
		long acceptanceId = acceptance.get("id").asLong();
		send("/api/acceptances", "{\"questId\": " + questId + ", \"adventurerId\": 3}", status().isConflict());

		send("/api/acceptances/" + acceptanceId + "/done", "{\"userId\": " + JUAN_ID + "}", status().isConflict());
		JsonNode funded = send("/api/acceptances/" + acceptanceId + "/fund",
				"{\"userId\": " + anaId + ", \"method\": \"GCASH\"}", status().isOk());
		assertEquals("FUNDED", funded.get("status").asText());
		assertEquals("HELD", funded.get("paymentStatus").asText());
		assertEquals(0, new BigDecimal("1.50").compareTo(funded.get("processingFee").decimalValue())); // 2.5% of ₱60

		send("/api/acceptances/" + acceptanceId + "/done", "{\"userId\": " + JUAN_ID + "}", status().isOk());
		JsonNode completed = send("/api/acceptances/" + acceptanceId + "/confirm",
				"{\"userId\": " + anaId + "}", status().isOk());
		assertEquals("COMPLETED", completed.get("status").asText());
		assertEquals("RELEASED", completed.get("paymentStatus").asText());
		assertEquals("COMPLETED", read("/api/quests/" + questId).get("status").asText());

		// Objective 5: they message each other and review each other.
		send("/api/messages", "{\"questId\": " + questId + ", \"senderId\": " + JUAN_ID + ", \"body\": \"Delivered!\"}",
				status().isCreated());
		send("/api/reviews", "{\"acceptanceId\": " + acceptanceId + ", \"reviewerId\": " + anaId
				+ ", \"rating\": 5, \"comment\": \"Quick!\"}", status().isCreated());
		JsonNode afterReview = read("/api/acceptances?userId=" + anaId).get(0);
		assertTrue(afterReview.get("reviewedBy").toString().contains(String.valueOf(anaId)));

		// Quest Reposting: the finished quest can go up again.
		send("/api/quests/" + questId + "/repost",
				"{\"userId\": " + anaId + ", \"deadline\": \"" + LocalDateTime.now().plusDays(3).withNano(0) + "\"}",
				status().isCreated());
	}

	private String questBody(long userId) {
		return """
				{"userId": %d, "categoryId": 3, "title": "Return my flash drive",
				 "description": "I left my flash drive in room 301. Bring it to the library.",
				 "size": "SMALL", "reward": 60, "location": "Library", "deadline": "%s"}"""
				.formatted(userId, LocalDateTime.now().plusDays(2).withNano(0));
	}

	private JsonNode send(String path, String body, ResultMatcher expected) throws Exception {
		String response = mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(body))
				.andExpect(expected)
				.andReturn().getResponse().getContentAsString();
		return response.isEmpty() ? null : json.readTree(response);
	}

	private JsonNode read(String path) throws Exception {
		String response = mvc.perform(get(path)).andExpect(status().isOk())
				.andReturn().getResponse().getContentAsString();
		return json.readTree(response);
	}
}

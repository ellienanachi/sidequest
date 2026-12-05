package com.sidequest.account.service;

import com.sidequest.account.dto.LoginRequest;
import com.sidequest.account.dto.RegisterRequest;
import com.sidequest.account.dto.UpdateAccountRequest;
import com.sidequest.account.dto.UserDto;
import com.sidequest.account.entity.Profile;
import com.sidequest.account.entity.User;
import com.sidequest.account.entity.UserStatus;
import com.sidequest.account.repository.ProfileRepository;
import com.sidequest.account.repository.UserRepository;
import com.sidequest.common.web.BadRequestException;
import com.sidequest.common.web.ConflictException;
import com.sidequest.common.web.NotFoundException;
import com.sidequest.community.entity.GuildRank;
import com.sidequest.community.repository.GuildRankRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

// Account Management (Objective 1): register with a CIT-U email, log in, edit your details.
// The student ID check itself is in VerificationService.
@Service
@RequiredArgsConstructor
public class AccountService {

	public static final String CIT_EMAIL_DOMAIN = "@cit.edu";

	private final UserRepository userRepository;
	private final ProfileRepository profileRepository;
	private final GuildRankRepository guildRankRepository;
	private final PasswordEncoder passwordEncoder;

	@Transactional(readOnly = true)
	public List<UserDto> getAllUsers() {
		LocalDateTime now = LocalDateTime.now();
		return userRepository.findAll().stream().map(user -> UserDto.from(user, now)).toList();
	}

	@Transactional(readOnly = true)
	public UserDto getUser(Long userId) {
		return UserDto.from(findUser(userId), LocalDateTime.now());
	}

	// A new account starts PENDING: it can browse, but can't post or accept quests
	// until an admin approves the student ID it uploads next.
	@Transactional
	public UserDto register(RegisterRequest request) {
		String email = normalizeEmail(request.email());

		// Rule 1: only CIT-U students, so only CIT-U emails.
		if (!isCitEmail(email)) {
			throw new BadRequestException("Use your CIT-U email (it ends with " + CIT_EMAIL_DOMAIN + ")");
		}
		// Rule 2: one account per email and per student ID.
		if (userRepository.existsByEmail(email)) {
			throw new ConflictException("An account with this email already exists");
		}
		if (userRepository.existsByStudentId(request.studentId())) {
			throw new ConflictException("An account with this student ID already exists");
		}

		User user = new User();
		user.setEmail(email);
		user.setStudentId(request.studentId());
		user.setFullName(request.fullName().trim());
		user.setPasswordHash(passwordEncoder.encode(request.password()));
		user.setStatus(UserStatus.PENDING);
		user.setPreferredLocation(blankToNull(request.preferredLocation()));
		userRepository.save(user);

		Profile profile = new Profile();
		profile.setUser(user);
		profile.setProgram(blankToNull(request.program()));
		profile.setYearLevel(request.yearLevel());
		profileRepository.save(profile);

		GuildRank rank = new GuildRank(); // starts as a Recruit with 0 points
		rank.setUser(user);
		guildRankRepository.save(rank);

		return UserDto.from(user, LocalDateTime.now());
	}

	@Transactional(readOnly = true)
	public UserDto login(LoginRequest request) {
		// Rule 3: the same message for a wrong email and a wrong password, so nobody can
		// find out which emails have accounts.
		User user = userRepository.findByEmail(normalizeEmail(request.email()))
				.filter(found -> passwordEncoder.matches(request.password(), found.getPasswordHash()))
				.orElseThrow(() -> new BadRequestException("Wrong email or password"));

		// Rule 4: a banned student can't log in. A suspended one can, and sees a notice instead.
		if (user.getStatus() == UserStatus.BANNED) {
			throw new BadRequestException("This account was banned for breaking the community guidelines");
		}
		return UserDto.from(user, LocalDateTime.now());
	}

	@Transactional
	public UserDto update(Long userId, UpdateAccountRequest request) {
		User user = findUser(userId);
		user.setFullName(request.fullName().trim());
		user.setPreferredLocation(blankToNull(request.preferredLocation()));

		Profile profile = profileRepository.findByUserId(userId).orElseGet(() -> {
			Profile newProfile = new Profile();
			newProfile.setUser(user);
			return newProfile;
		});
		profile.setProgram(blankToNull(request.program()));
		profile.setYearLevel(request.yearLevel());
		profileRepository.save(profile);

		return UserDto.from(user, LocalDateTime.now());
	}

	static String normalizeEmail(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}

	static boolean isCitEmail(String email) {
		return email.endsWith(CIT_EMAIL_DOMAIN) && email.length() > CIT_EMAIL_DOMAIN.length();
	}

	private static String blankToNull(String text) {
		return StringUtils.hasText(text) ? text.trim() : null;
	}

	private User findUser(Long userId) {
		return userRepository.findById(userId)
				.orElseThrow(() -> new NotFoundException("User " + userId + " not found"));
	}
}

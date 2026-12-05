package com.sidequest.quest.repository;

import com.sidequest.quest.entity.Quest;
import com.sidequest.quest.entity.QuestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

// JpaSpecificationExecutor lets the Quest Board combine optional filters (see QuestFilters).
public interface QuestRepository extends JpaRepository<Quest, Long>, JpaSpecificationExecutor<Quest> {

	// "Quests I posted", newest first.
	List<Quest> findByPosterIdOrderByCreatedAtDesc(Long posterId);

	// Quests nobody took before the deadline become EXPIRED (they can be reposted).
	@Modifying
	@Query("update Quest q set q.status = :expired where q.status in :waiting and q.deadline < :now")
	int expireOverdue(@Param("waiting") Collection<QuestStatus> waiting,
			@Param("expired") QuestStatus expired,
			@Param("now") LocalDateTime now);
}

package com.sidequest.transaction.repository;

import com.sidequest.transaction.entity.QuestAcceptance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuestAcceptanceRepository extends JpaRepository<QuestAcceptance, Long> {

	List<QuestAcceptance> findByQuestId(Long questId);

	List<QuestAcceptance> findByAdventurerId(Long adventurerId);

	// My Quests: every acceptance where the student is the adventurer or the quest giver, newest first.
	@Query("""
			select a from QuestAcceptance a
			join fetch a.quest q
			join fetch q.poster
			join fetch a.adventurer
			where a.adventurer.id = :userId or q.poster.id = :userId
			order by a.id desc
			""")
	List<QuestAcceptance> findInvolving(@Param("userId") Long userId);
}

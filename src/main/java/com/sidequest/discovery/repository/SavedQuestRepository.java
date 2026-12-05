package com.sidequest.discovery.repository;

import com.sidequest.discovery.entity.SavedQuest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedQuestRepository extends JpaRepository<SavedQuest, Long> {

	List<SavedQuest> findByUserIdOrderBySavedAtDesc(Long userId);

	Optional<SavedQuest> findByUserIdAndQuestId(Long userId, Long questId);
}

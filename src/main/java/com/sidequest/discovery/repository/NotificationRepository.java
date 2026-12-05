package com.sidequest.discovery.repository;

import com.sidequest.discovery.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

	List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

	@Modifying
	@Query("update Notification n set n.isRead = true where n.user.id = :userId and n.isRead = false")
	int markAllRead(@Param("userId") Long userId);
}

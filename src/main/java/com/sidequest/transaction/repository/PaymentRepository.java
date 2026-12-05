package com.sidequest.transaction.repository;

import com.sidequest.transaction.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

	List<Payment> findByAcceptanceId(Long acceptanceId);

	// The escrow payment of an acceptance (the newest, if it was ever paid twice).
	Optional<Payment> findFirstByAcceptanceIdOrderByIdDesc(Long acceptanceId);

	List<Payment> findByPayerIdOrderByIdDesc(Long payerId);
}

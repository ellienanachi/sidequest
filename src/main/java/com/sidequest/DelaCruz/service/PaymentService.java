package com.sidequest.DelaCruz.service;

import com.sidequest.DelaCruz.entity.Payments;
import com.sidequest.DelaCruz.entity.QuestAcceptance;
import com.sidequest.DelaCruz.repository.PaymentRepository;
import com.sidequest.DelaCruz.repository.QuestAcceptanceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class PaymentService {

    private static final Set<String> METHODS = Set.of("gcash", "maya", "qrph", "cod");


    private static final Map<String, Set<String>> TRANSITIONS = Map.of(
            "pending", Set.of("held", "failed"),
            "held", Set.of("released", "refunded"),
            "released", Set.of(),
            "refunded", Set.of(),
            "failed", Set.of()
    );

    private final PaymentRepository repo;
    private final QuestAcceptanceRepository acceptances;
    private final NotificationService notifications;

    public PaymentService(PaymentRepository repo, QuestAcceptanceRepository acceptances,
                          NotificationService notifications) {
        this.repo = repo;
        this.acceptances = acceptances;
        this.notifications = notifications;
    }

    public List<Payments> forPayer(Integer payerId) {
        return repo.findByPayerIdOrderByCreatedAtDesc(payerId);
    }

    public Payments create(Payments body) {
        if (!METHODS.contains(body.getMethod())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Method must be one of " + METHODS);
        }
        body.setId(0);
        body.setStatus("pending");
        return repo.save(body);
    }

    public Payments changeStatus(Integer id, String newStatus) {
        if (!TRANSITIONS.containsKey(newStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be one of " + TRANSITIONS.keySet());
        }
        Payments p = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        Set<String> allowed = TRANSITIONS.get(p.getStatus());
        if (allowed == null || !allowed.contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot change from " + p.getStatus() + " to " + newStatus + ". Allowed: " + allowed);
        }
        p.setStatus(newStatus);
        Payments saved = repo.save(p);
        notifyAboutPayment(saved);
        return saved;
    }


    private void notifyAboutPayment(Payments payment) {
        QuestAcceptance acceptance = acceptances.findById(payment.getAcceptanceId()).orElse(null);
        if (acceptance == null) {
            return;
        }
        String amount = peso(payment.getAmount());
        switch (payment.getStatus()) {
            case "held" -> notifications.notifyUser(acceptance.getAdventurerId(), acceptance.getQuestId(),
                    "payment_held", amount + " is now held in escrow for you.");
            case "released" -> notifications.notifyUser(acceptance.getAdventurerId(), acceptance.getQuestId(),
                    "payment_released", amount + " was released to you.");
            case "refunded" -> notifications.notifyUser(payment.getPayerId(), acceptance.getQuestId(),
                    "payment_refunded", "Your " + amount + " payment was refunded.");
            default -> {
                // "failed": the money never moved, so nobody is told.
            }
        }
    }

    private static String peso(float amount) {
        return amount == Math.floor(amount) ? "₱" + (long) amount : String.format("₱%.2f", amount);
    }
}

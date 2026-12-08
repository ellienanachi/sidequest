package com.sidequest.DelaCruz.controller;

import com.sidequest.DelaCruz.entity.EnergyTransactions;
import com.sidequest.DelaCruz.service.EnergyTransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/energy-transactions")
public class EnergyTransactionController {

    private final EnergyTransactionService service;

    public EnergyTransactionController(EnergyTransactionService service) {
        this.service = service;
    }


    @GetMapping("/user/{userId}")
    public List<EnergyTransactions> history(@PathVariable Integer userId) {
        return service.history(userId);
    }

    @GetMapping("/user/{userId}/balance")
    public Map<String, Long> balance(@PathVariable Integer userId) {
        return Map.of("balance", service.balance(userId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EnergyTransactions record(@Valid @RequestBody EnergyTransactions body) {
        return service.record(body);
    }
}

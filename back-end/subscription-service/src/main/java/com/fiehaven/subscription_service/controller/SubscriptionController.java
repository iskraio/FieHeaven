package com.fiehaven.subscription_service.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import com.fiehaven.subscription_service.response.MySubscriptionResponse;
import com.fiehaven.subscription_service.response.SubscriptionResponse;
import com.fiehaven.subscription_service.services.SubscriptionService;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping("/me")
    public MySubscriptionResponse getMySubscription(@AuthenticationPrincipal Jwt token) {
        return subscriptionService.getMySubscription(token);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SubscriptionResponse startSubscription(@AuthenticationPrincipal Jwt token) {
        return subscriptionService.startSubscription(token);
    }

    @PostMapping("/{paymentReference}/confirm")
    public SubscriptionResponse confirmSimulatedPayment(
            @AuthenticationPrincipal Jwt token,
            @PathVariable String paymentReference) {

        return subscriptionService.confirmSimulatedPayment(token, paymentReference);
    }
}

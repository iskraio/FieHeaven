package com.fiehaven.subscription_service.services;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fiehaven.subscription_service.entity.Subscription;
import com.fiehaven.subscription_service.entity.SubscriptionStatus;
import com.fiehaven.subscription_service.exception.ApiException;
import com.fiehaven.subscription_service.repository.SubscriptionRepo;
import com.fiehaven.subscription_service.response.MySubscriptionResponse;
import com.fiehaven.subscription_service.response.SubscriptionResponse;

@Service
public class SubscriptionService {

    private static final Logger log = LoggerFactory.getLogger(SubscriptionService.class);

    private static final BigDecimal PRICE = new BigDecimal("20.00");
    private static final int DURATION_DAYS = 30;

    private final SubscriptionRepo subscriptionRepo;
    private final boolean paymentSimulated;

    public SubscriptionService(
            SubscriptionRepo subscriptionRepo,
            @Value("${payment.simulated}") boolean paymentSimulated) {
        this.subscriptionRepo = subscriptionRepo;
        this.paymentSimulated = paymentSimulated;

        if (paymentSimulated) {
            log.warn("Payments are SIMULATED: users can subscribe without paying.");
        }
    }

    public MySubscriptionResponse getMySubscription(Jwt token) {

        LocalDateTime expiresAt = subscriptionRepo
                .findFirstByUserIdAndExpiresAtIsNotNullOrderByExpiresAtDesc(getUserId(token))
                .map(Subscription::getExpiresAt)
                .orElse(null);

        boolean active = expiresAt != null && LocalDateTime.now().isBefore(expiresAt);

        return new MySubscriptionResponse(active, expiresAt, PRICE, DURATION_DAYS);
    }

    // Gives back the unpaid subscription if there is one, so repeated clicks do not pile up
    @Transactional
    public SubscriptionResponse startSubscription(Jwt token) {

        UUID userId = getUserId(token);

        Subscription subscription = subscriptionRepo
                .findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, SubscriptionStatus.PENDING)
                .orElseGet(() -> createPending(userId));

        return new SubscriptionResponse(subscription);
    }

    // Stands in for a real payment provider telling us that the user paid
    @Transactional
    public SubscriptionResponse confirmSimulatedPayment(Jwt token, String paymentReference) {

        if (!paymentSimulated) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Not found.");
        }

        // Only the user's own subscriptions are searched, so nobody can confirm someone else's
        List<Subscription> mine = subscriptionRepo.findByUserIdOrderById(getUserId(token));

        Subscription subscription = mine.stream()
                .filter(item -> item.getPaymentReference().equals(paymentReference))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment not found."));

        // Confirming twice must not add another 30 days
        if (subscription.getStatus() == SubscriptionStatus.PENDING) {
            activate(subscription, mine);
        }

        return new SubscriptionResponse(subscription);
    }

    // Keeps the table tidy. Access is always decided by the end date, not by this status.
    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void markExpiredSubscriptions() {
        int count = subscriptionRepo.markExpired(LocalDateTime.now());

        if (count > 0) {
            log.info("Marked {} subscriptions as expired", count);
        }
    }

    // Renewing early starts when the current subscription ends, so no paid days are lost
    private void activate(Subscription subscription, List<Subscription> mine) {

        LocalDateTime now = LocalDateTime.now();

        LocalDateTime startDate = mine.stream()
                .map(Subscription::getExpiresAt)
                .filter(Objects::nonNull)
                .filter(expiresAt -> expiresAt.isAfter(now))
                .max(LocalDateTime::compareTo)
                .orElse(now);

        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setStartDate(startDate);
        subscription.setExpiresAt(startDate.plusDays(DURATION_DAYS));
    }

    private Subscription createPending(UUID userId) {

        Subscription subscription = new Subscription();

        subscription.setUserId(userId);
        subscription.setAmount(PRICE);
        subscription.setPaymentReference("FH-" + UUID.randomUUID());

        return subscriptionRepo.save(subscription);
    }

    // The token's subject is the user's id in user-service
    private UUID getUserId(Jwt token) {
        return UUID.fromString(token.getSubject());
    }
}

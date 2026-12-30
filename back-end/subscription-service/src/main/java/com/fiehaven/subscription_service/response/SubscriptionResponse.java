package com.fiehaven.subscription_service.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import com.fiehaven.subscription_service.entity.Subscription;
import com.fiehaven.subscription_service.entity.SubscriptionStatus;

public class SubscriptionResponse {

    private final UUID id;
    private final BigDecimal amount;
    private final SubscriptionStatus status;
    private final String paymentReference;
    private final LocalDateTime startDate;
    private final LocalDateTime expiresAt;

    public SubscriptionResponse(Subscription subscription) {
        this.id = subscription.getId();
        this.amount = subscription.getAmount();
        this.status = subscription.getStatus();
        this.paymentReference = subscription.getPaymentReference();
        this.startDate = subscription.getStartDate();
        this.expiresAt = subscription.getExpiresAt();
    }

    public UUID getId() {
        return id;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public SubscriptionStatus getStatus() {
        return status;
    }

    public String getPaymentReference() {
        return paymentReference;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }
}

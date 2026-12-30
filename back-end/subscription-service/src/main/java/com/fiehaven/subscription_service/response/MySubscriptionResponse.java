package com.fiehaven.subscription_service.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Property-service reads "active" to decide who can browse and publish
public class MySubscriptionResponse {

    private final boolean active;
    private final LocalDateTime expiresAt;
    private final BigDecimal price;
    private final int durationDays;

    public MySubscriptionResponse(
            boolean active, LocalDateTime expiresAt, BigDecimal price, int durationDays) {
        this.active = active;
        this.expiresAt = expiresAt;
        this.price = price;
        this.durationDays = durationDays;
    }

    public boolean isActive() {
        return active;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public int getDurationDays() {
        return durationDays;
    }
}

package com.fiehaven.property_service.client;

import java.time.LocalDateTime;

// The only part of the user-service answer that this service needs
public class UserInfo {

    private LocalDateTime subscriptionExpiresAt;

    public LocalDateTime getSubscriptionExpiresAt() {
        return subscriptionExpiresAt;
    }

    public void setSubscriptionExpiresAt(LocalDateTime subscriptionExpiresAt) {
        this.subscriptionExpiresAt = subscriptionExpiresAt;
    }
}

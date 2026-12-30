package com.fiehaven.property_service.client;

// The only part of the subscription-service answer that this service needs
public class SubscriptionInfo {

    private boolean active;

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}

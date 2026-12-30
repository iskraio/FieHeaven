package com.fiehaven.subscription_service.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum SubscriptionStatus {

    @JsonProperty("pending")
    PENDING,

    @JsonProperty("active")
    ACTIVE,

    @JsonProperty("expired")
    EXPIRED
}

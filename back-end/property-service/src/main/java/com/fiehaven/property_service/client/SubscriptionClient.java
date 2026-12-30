package com.fiehaven.property_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

// Calls subscription-service. Eureka finds its address from the name.
@FeignClient(name = "subscription-service")
public interface SubscriptionClient {

    @GetMapping("/api/subscriptions/me")
    SubscriptionInfo getMySubscription(@RequestHeader("Authorization") String authorization);
}

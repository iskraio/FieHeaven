package com.fiehaven.property_service.services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import com.fiehaven.property_service.client.SubscriptionClient;
import com.fiehaven.property_service.client.SubscriptionInfo;
import com.fiehaven.property_service.exception.ApiException;

import feign.FeignException;

@Service
public class SubscriptionService {

    private static final Logger log = LoggerFactory.getLogger(SubscriptionService.class);

    private final SubscriptionClient subscriptionClient;
    private final boolean checkEnabled;

    public SubscriptionService(
            SubscriptionClient subscriptionClient,
            @Value("${subscription.check-enabled}") boolean checkEnabled) {
        this.subscriptionClient = subscriptionClient;
        this.checkEnabled = checkEnabled;

        if (!checkEnabled) {
            log.warn("Subscription check is OFF: every logged-in user counts as subscribed.");
        }
    }

    // Stops the request unless the user's subscription is active
    public void requireActiveSubscription(Jwt token) {

        if (!checkEnabled) {
            return;
        }

        if (!isSubscribed(token)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You need an active subscription to do this.");
        }
    }

    private boolean isSubscribed(Jwt token) {
        try {
            SubscriptionInfo subscription =
                    subscriptionClient.getMySubscription("Bearer " + token.getTokenValue());
            return subscription.isActive();
        } catch (FeignException exception) {
            // If we cannot check, we do not let the user through
            log.error("Could not check the subscription with subscription-service", exception);
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "We could not check your subscription. Please try again.");
        }
    }
}

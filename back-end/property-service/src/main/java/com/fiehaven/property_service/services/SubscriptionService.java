package com.fiehaven.property_service.services;

import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import com.fiehaven.property_service.client.UserClient;
import com.fiehaven.property_service.client.UserInfo;
import com.fiehaven.property_service.exception.ApiException;

import feign.FeignException;

@Service
public class SubscriptionService {

    private static final Logger log = LoggerFactory.getLogger(SubscriptionService.class);

    private final UserClient userClient;
    private final boolean checkEnabled;

    public SubscriptionService(
            UserClient userClient,
            @Value("${subscription.check-enabled}") boolean checkEnabled) {
        this.userClient = userClient;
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

        LocalDateTime expiresAt = getExpiryDate(token);

        if (expiresAt == null || !LocalDateTime.now().isBefore(expiresAt)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You need an active subscription to do this.");
        }
    }

    private LocalDateTime getExpiryDate(Jwt token) {
        try {
            UserInfo user = userClient.getCurrentUser("Bearer " + token.getTokenValue());
            return user.getSubscriptionExpiresAt();
        } catch (FeignException exception) {
            // If we cannot check, we do not let the user through
            log.error("Could not check the subscription with user-service", exception);
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "We could not check your subscription. Please try again.");
        }
    }
}

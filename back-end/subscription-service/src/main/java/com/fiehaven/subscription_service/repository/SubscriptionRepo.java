package com.fiehaven.subscription_service.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.fiehaven.subscription_service.entity.Subscription;
import com.fiehaven.subscription_service.entity.SubscriptionStatus;

import jakarta.persistence.LockModeType;

public interface SubscriptionRepo extends JpaRepository<Subscription, UUID> {

    Optional<Subscription> findFirstByUserIdAndStatusOrderByCreatedAtDesc(UUID userId, SubscriptionStatus status);

    // Only paid subscriptions have an end date, so this finds when the user's access ends
    Optional<Subscription> findFirstByUserIdAndExpiresAtIsNotNullOrderByExpiresAtDesc(UUID userId);

    // Locks the user's rows until the transaction ends, so two confirmations cannot run at once
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<Subscription> findByUserIdOrderById(UUID userId);

    @Modifying
    @Query("""
            update Subscription s
            set s.status = com.fiehaven.subscription_service.entity.SubscriptionStatus.EXPIRED
            where s.status = com.fiehaven.subscription_service.entity.SubscriptionStatus.ACTIVE
            and s.expiresAt <= :now
            """)
    int markExpired(LocalDateTime now);
}

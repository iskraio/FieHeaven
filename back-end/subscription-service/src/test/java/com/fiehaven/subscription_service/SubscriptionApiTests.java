package com.fiehaven.subscription_service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import com.fiehaven.subscription_service.entity.Subscription;
import com.fiehaven.subscription_service.entity.SubscriptionStatus;
import com.fiehaven.subscription_service.repository.SubscriptionRepo;
import com.fiehaven.subscription_service.services.SubscriptionService;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SubscriptionApiTests {

    private static final UUID USER = UUID.randomUUID();
    private static final UUID OTHER_USER = UUID.randomUUID();

    @Autowired
    private MockMvc mvc;
    @Autowired
    private SubscriptionRepo subscriptionRepo;
    @Autowired
    private SubscriptionService subscriptionService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @BeforeEach
    void setUp() {
        subscriptionRepo.deleteAll();
    }

    @Test
    void loginIsRequired() throws Exception {
        mvc.perform(get("/api/subscriptions/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Please log in."));
        mvc.perform(post("/api/subscriptions")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/subscriptions/any/confirm")).andExpect(status().isUnauthorized());
    }

    @Test
    void newUserIsNotSubscribed() throws Exception {
        me().andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false))
                .andExpect(jsonPath("$.expiresAt").isEmpty())
                .andExpect(jsonPath("$.price").value(20.0))
                .andExpect(jsonPath("$.durationDays").value(30));
    }

    @Test
    void startingDoesNotGiveAccessUntilPaid() throws Exception {
        mvc.perform(post("/api/subscriptions").with(user(USER)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("pending"))
                .andExpect(jsonPath("$.amount").value(20.0))
                .andExpect(jsonPath("$.paymentReference").isNotEmpty())
                .andExpect(jsonPath("$.expiresAt").isEmpty());
        me().andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void startingTwiceReusesTheUnpaidSubscription() throws Exception {
        assertThat(start()).isEqualTo(start());
        assertThat(subscriptionRepo.count()).isEqualTo(1);
    }

    @Test
    void payingGivesThirtyDays() throws Exception {
        confirm(USER, start()).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("active"));
        assertEndsAt(LocalDateTime.now().plusDays(30));
        me().andExpect(jsonPath("$.active").value(true));
    }

    @Test
    void renewingEarlyAddsDaysToTheEnd() throws Exception {
        LocalDateTime currentEnd = LocalDateTime.now().plusDays(5);
        savePaid(currentEnd);
        confirm(USER, start()).andExpect(status().isOk());
        assertEndsAt(currentEnd.plusDays(30));
    }

    @Test
    void renewingAfterTheEndStartsToday() throws Exception {
        savePaid(LocalDateTime.now().minusDays(5));
        me().andExpect(jsonPath("$.active").value(false));
        confirm(USER, start()).andExpect(status().isOk());
        assertEndsAt(LocalDateTime.now().plusDays(30));
    }

    @Test
    void confirmingTwiceDoesNotAddMoreDays() throws Exception {
        String reference = start();
        confirm(USER, reference).andExpect(status().isOk());
        confirm(USER, reference).andExpect(status().isOk());
        assertEndsAt(LocalDateTime.now().plusDays(30));
    }

    @Test
    void confirmingAtTheSameTimeDoesNotAddMoreDays() throws Exception {
        savePaid(LocalDateTime.now().plusDays(5));
        String reference = start();
        Callable<Integer> confirm = () -> confirm(USER, reference).andReturn().getResponse().getStatus();

        try (ExecutorService threads = Executors.newFixedThreadPool(4)) {
            for (Future<Integer> result : threads.invokeAll(List.of(confirm, confirm, confirm, confirm))) {
                assertThat(result.get()).isEqualTo(200);
            }
        }
        assertEndsAt(LocalDateTime.now().plusDays(35));
    }

    @Test
    void cannotConfirmSomeoneElsesPayment() throws Exception {
        confirm(OTHER_USER, start())
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Payment not found."));
        me().andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void onlyFinishedSubscriptionsAreMarkedExpired() throws Exception {
        UUID finished = savePaid(LocalDateTime.now().minusMinutes(1)).getId();
        UUID current = savePaid(LocalDateTime.now().plusDays(1)).getId();
        start();

        subscriptionService.markExpiredSubscriptions();

        assertThat(statusOf(finished)).isEqualTo(SubscriptionStatus.EXPIRED);
        assertThat(statusOf(current)).isEqualTo(SubscriptionStatus.ACTIVE);
        assertThat(subscriptionRepo.findAll()).extracting(Subscription::getStatus)
                .contains(SubscriptionStatus.PENDING);
    }

    private ResultActions me() throws Exception {
        return mvc.perform(get("/api/subscriptions/me").with(user(USER)));
    }

    // Starts a subscription and returns its payment reference
    private String start() throws Exception {
        mvc.perform(post("/api/subscriptions").with(user(USER))).andExpect(status().isCreated());
        return subscriptionRepo
                .findFirstByUserIdAndStatusOrderByCreatedAtDesc(USER, SubscriptionStatus.PENDING)
                .orElseThrow().getPaymentReference();
    }

    private ResultActions confirm(UUID userId, String reference) throws Exception {
        return mvc.perform(post("/api/subscriptions/" + reference + "/confirm").with(user(userId)));
    }

    private void assertEndsAt(LocalDateTime expected) {
        LocalDateTime end = subscriptionRepo
                .findFirstByUserIdAndExpiresAtIsNotNullOrderByExpiresAtDesc(USER)
                .orElseThrow().getExpiresAt();
        assertThat(end).isCloseTo(expected, within(1, ChronoUnit.MINUTES));
    }

    private SubscriptionStatus statusOf(UUID id) {
        return subscriptionRepo.findById(id).orElseThrow().getStatus();
    }

    private Subscription savePaid(LocalDateTime end) {
        Subscription subscription = new Subscription();
        subscription.setUserId(USER);
        subscription.setAmount(new BigDecimal("20.00"));
        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setPaymentReference(UUID.randomUUID().toString());
        subscription.setStartDate(end.minusDays(30));
        subscription.setExpiresAt(end);
        return subscriptionRepo.save(subscription);
    }

    private RequestPostProcessor user(UUID id) {
        return jwt().jwt(token -> token.subject(id.toString()));
    }
}

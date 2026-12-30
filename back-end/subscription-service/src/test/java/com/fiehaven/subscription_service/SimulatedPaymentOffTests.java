package com.fiehaven.subscription_service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import com.fiehaven.subscription_service.entity.Subscription;
import com.fiehaven.subscription_service.entity.SubscriptionStatus;
import com.fiehaven.subscription_service.repository.SubscriptionRepo;

@SpringBootTest(properties = {
        "payment.simulated=false",
        "spring.datasource.url=jdbc:h2:mem:payment_off;MODE=PostgreSQL;DB_CLOSE_DELAY=-1"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SimulatedPaymentOffTests {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private SubscriptionRepo subscriptionRepo;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void nobodyCanSubscribeWithoutPaying() throws Exception {
        String userId = UUID.randomUUID().toString();
        RequestPostProcessor user = jwt().jwt(token -> token.subject(userId));

        mvc.perform(post("/api/subscriptions").with(user)).andExpect(status().isCreated());
        Subscription subscription = subscriptionRepo.findAll().get(0);

        mvc.perform(post("/api/subscriptions/" + subscription.getPaymentReference() + "/confirm").with(user))
                .andExpect(status().isNotFound());
        assertThat(subscriptionRepo.findAll().get(0).getStatus()).isEqualTo(SubscriptionStatus.PENDING);
    }
}

package com.fiehaven.property_service;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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

import com.fiehaven.property_service.client.SubscriptionClient;

@SpringBootTest(properties = "subscription.check-enabled=false")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SubscriptionCheckOffTests {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private SubscriptionClient subscriptionClient;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void loggedInUserCanBrowseButLoginIsStillRequired() throws Exception {
        mvc.perform(get("/api/properties").with(jwt().jwt(token -> token.subject(UUID.randomUUID().toString()))))
                .andExpect(status().isOk());
        mvc.perform(get("/api/properties")).andExpect(status().isUnauthorized());
        verifyNoInteractions(subscriptionClient);
    }
}

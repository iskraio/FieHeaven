package com.fiehaven.property_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

// Calls user-service. Eureka finds its address from the name.
@FeignClient(name = "user-service")
public interface UserClient {

    @GetMapping("/api/auth/me")
    UserInfo getCurrentUser(@RequestHeader("Authorization") String authorization);
}

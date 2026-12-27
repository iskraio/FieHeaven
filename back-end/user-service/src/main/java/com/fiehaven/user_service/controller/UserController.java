package com.fiehaven.user_service.controller;

import com.fiehaven.user_service.response.UserResponse;
import com.fiehaven.user_service.services.UserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.*;
import com.fiehaven.user_service.dto.RegisterRequest;
import com.fiehaven.user_service.dto.UpdateUserRequest;
import com.fiehaven.user_service.dto.LoginRequest;
import com.fiehaven.user_service.response.AuthResponse;
import com.fiehaven.user_service.response.UserResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public UserResponse registerUser(
            @Valid @RequestBody RegisterRequest request) {

        return userService.registerUser(request);
    }

    @PostMapping("/login")
    public AuthResponse loginUser(
            @Valid @RequestBody LoginRequest request) {

        return userService.loginUser(request);
    }

    @GetMapping("/me")
    public UserResponse getCurrentUser() {
        return userService.getCurrentUser();
    }

    @PutMapping("/update/me")
    public UserResponse updateUser(
            @Valid @RequestBody UpdateUserRequest request) {

        return userService.updateUser(request);
    }


}
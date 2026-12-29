package com.fiehaven.user_service.services;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.fiehaven.user_service.dto.LoginRequest;
import com.fiehaven.user_service.dto.RegisterRequest;
import com.fiehaven.user_service.dto.UpdateUserRequest;
import com.fiehaven.user_service.entity.Role;
import com.fiehaven.user_service.entity.User;
import com.fiehaven.user_service.repository.UserRepo;
import com.fiehaven.user_service.response.UserResponse;
import com.fiehaven.user_service.security.JwtService;
import com.fiehaven.user_service.response.AuthResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepo userRepo;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public UserService(
            UserRepo userRepo,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public UserResponse registerUser(RegisterRequest request) {

        if (userRepo.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        if (userRepo.existsByUserName(request.getUserName())) {
            throw new RuntimeException("Username already exists");
        }

        if (userRepo.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new RuntimeException("Phone number already exists");
        }

        User user = new User();

        user.setUserName(request.getUserName());
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);

        User savedUser = userRepo.save(user);

        return mapToUserResponse(savedUser);
    }

    public AuthResponse loginUser(LoginRequest request) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

        User user = userRepo.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtService.generateToken(
                user.getId(),
                user.getRole().name());

        return new AuthResponse(token, mapToUserResponse(user));
    }

    public UserResponse getCurrentUser() {

        UUID userId = UUID.fromString(
                SecurityContextHolder.getContext()
                        .getAuthentication()
                        .getName());

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToUserResponse(user);
    }

    public UserResponse updateUser(UpdateUserRequest request) {

        UUID userId = UUID.fromString(
                SecurityContextHolder.getContext()
                        .getAuthentication()
                        .getName());

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getUserName() != null
                && !request.getUserName().equals(user.getUserName())
                && userRepo.existsByUserName(request.getUserName())) {
            throw new RuntimeException("Username already exists");
        }

        if (request.getEmail() != null
                && !request.getEmail().equals(user.getEmail())
                && userRepo.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        if (request.getPhoneNumber() != null
                && !request.getPhoneNumber().equals(user.getPhoneNumber())
                && userRepo.existsByPhoneNumber(request.getPhoneNumber())) {
            throw new RuntimeException("Phone number already exists");
        }

        if (request.getUserName() != null) {
            user.setUserName(request.getUserName());
        }

        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }

        if (request.getEmail() != null) {
            user.setEmail(request.getEmail());
        }

        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber());
        }

        User updatedUser = userRepo.save(user);

        return mapToUserResponse(updatedUser);
    }

    public List<UserResponse> getAllUsers() {

        return userRepo.findAll()
                .stream()
                .map(this::mapToUserResponse)
                .toList();
    }

    

    private UserResponse mapToUserResponse(User user) {

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setUsername(user.getUserName());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setRole(user.getRole());
        response.setJoinedAt(user.getJoinedAt());
        response.setSubscriptionExpiresAt(user.getSubscriptionExpiresAt());

        return response;
    }
}

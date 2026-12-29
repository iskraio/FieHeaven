package com.fiehaven.user_service.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.* ;
import com.fiehaven.user_service.response.UserResponse;
import com.fiehaven.user_service.services.UserService;


@RestController
@RequestMapping("/api/admin")
public class AdminController {
   private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }
    

    @GetMapping("/users")
public List<UserResponse> getAllUsers() {
    return userService.getAllUsers();
}
    
}

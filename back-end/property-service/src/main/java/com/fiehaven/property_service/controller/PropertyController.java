package com.fiehaven.property_service.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import com.fiehaven.property_service.dto.PropertyRequest;
import com.fiehaven.property_service.response.PropertyResponse;
import com.fiehaven.property_service.services.PropertyService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping
    public PagedModel<PropertyResponse> browseProperties(
            @AuthenticationPrincipal Jwt token,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String propertyType,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return new PagedModel<>(propertyService.browseProperties(
                token, area, propertyType, minPrice, maxPrice, bedrooms, page, size));
    }

    @GetMapping("/mine")
    public List<PropertyResponse> getMyProperties(@AuthenticationPrincipal Jwt token) {
        return propertyService.getMyProperties(token);
    }

    @GetMapping("/{id}")
    public PropertyResponse getProperty(
            @AuthenticationPrincipal Jwt token,
            @PathVariable UUID id) {

        return propertyService.getProperty(token, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PropertyResponse createProperty(
            @AuthenticationPrincipal Jwt token,
            @Valid @RequestBody PropertyRequest request) {

        return propertyService.createProperty(token, request);
    }

    @PutMapping("/{id}")
    public PropertyResponse updateProperty(
            @AuthenticationPrincipal Jwt token,
            @PathVariable UUID id,
            @Valid @RequestBody PropertyRequest request) {

        return propertyService.updateProperty(token, id, request);
    }
}

package com.fiehaven.property_service.services;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fiehaven.property_service.dto.PropertyRequest;
import com.fiehaven.property_service.entity.Property;
import com.fiehaven.property_service.entity.PropertyStatus;
import com.fiehaven.property_service.exception.ApiException;
import com.fiehaven.property_service.repository.PropertyRepo;
import com.fiehaven.property_service.response.PropertyResponse;

import jakarta.persistence.criteria.Predicate;

@Service
public class PropertyService {

    private static final int MAX_PAGE_SIZE = 50;

    private final PropertyRepo propertyRepo;
    private final SubscriptionService subscriptionService;
    private final ImageStorageService imageStorageService;

    public PropertyService(
            PropertyRepo propertyRepo,
            SubscriptionService subscriptionService,
            ImageStorageService imageStorageService) {
        this.propertyRepo = propertyRepo;
        this.subscriptionService = subscriptionService;
        this.imageStorageService = imageStorageService;
    }

    // Homes that are available. A filter that is null is ignored.
    @Transactional(readOnly = true)
    public Page<PropertyResponse> browseProperties(
            Jwt token, String area, String propertyType,
            BigDecimal minPrice, BigDecimal maxPrice, Integer bedrooms,
            int page, int size) {

        subscriptionService.requireActiveSubscription(token);

        Specification<Property> filters = (property, query, builder) -> {
            List<Predicate> rules = new ArrayList<>();
            rules.add(builder.equal(property.get("status"), PropertyStatus.AVAILABLE));

            if (area != null && !area.isBlank()) {
                rules.add(builder.equal(builder.lower(property.get("area")), area.trim().toLowerCase()));
            }
            if (propertyType != null && !propertyType.isBlank()) {
                rules.add(builder.equal(property.get("propertyType"), propertyType));
            }
            if (minPrice != null) {
                rules.add(builder.greaterThanOrEqualTo(property.get("price"), minPrice));
            }
            if (maxPrice != null) {
                rules.add(builder.lessThanOrEqualTo(property.get("price"), maxPrice));
            }
            if (bedrooms != null) {
                rules.add(builder.equal(property.get("bedrooms"), bedrooms));
            }
            return builder.and(rules.toArray(new Predicate[0]));
        };

        // Newest first. The id keeps the order fixed when two dates are equal.
        Sort newestFirst = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("id"));
        PageRequest pageRequest = PageRequest.of(
                Math.max(page, 0),
                Math.clamp(size, 1, MAX_PAGE_SIZE),
                newestFirst);

        return propertyRepo.findAll(filters, pageRequest).map(this::mapToResponse);
    }

    // Owners can always see their own homes, even without a subscription
    @Transactional(readOnly = true)
    public List<PropertyResponse> getMyProperties(Jwt token) {
        return propertyRepo.findByOwnerIdOrderByCreatedAtDesc(getUserId(token))
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PropertyResponse getProperty(Jwt token, UUID propertyId) {

        Property property = findProperty(propertyId);

        if (!isOwner(token, property)) {
            subscriptionService.requireActiveSubscription(token);
        }
        return mapToResponse(property);
    }

    @Transactional
    public PropertyResponse createProperty(Jwt token, PropertyRequest request) {

        subscriptionService.requireActiveSubscription(token);
        checkImages(request.getImages(), List.of());

        Property property = new Property();
        property.setOwnerId(getUserId(token));
        copyDetails(request, property);

        return mapToResponse(propertyRepo.save(property));
    }

    // No subscription check: owners may still edit homes they already listed
    @Transactional
    public PropertyResponse updateProperty(Jwt token, UUID propertyId, PropertyRequest request) {

        Property property = findProperty(propertyId);

        if (!isOwner(token, property)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only edit your own homes.");
        }

        checkImages(request.getImages(), property.getImages());
        copyDetails(request, property);

        return mapToResponse(propertyRepo.save(property));
    }

    private Property findProperty(UUID propertyId) {
        return propertyRepo.findById(propertyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "This home does not exist."));
    }

    // user-service puts the user's id in the token's subject
    private UUID getUserId(Jwt token) {
        return UUID.fromString(token.getSubject());
    }

    private boolean isOwner(Jwt token, Property property) {
        return property.getOwnerId().equals(getUserId(token));
    }

    // Each photo must be uploaded here first, or already belong to this home
    private void checkImages(List<String> images, List<String> currentImages) {

        if (new HashSet<>(images).size() != images.size()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "The same photo was added more than once.");
        }

        for (String image : images) {
            if (!currentImages.contains(image) && !imageStorageService.isUploadedImage(image)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Upload the photos before saving the home.");
            }
        }
    }

    private void copyDetails(PropertyRequest request, Property property) {
        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setPrice(request.getPrice());
        property.setPricePer(request.getPricePer());
        property.setPropertyType(request.getPropertyType());
        property.setBedrooms(request.getBedrooms());
        property.setBathrooms(request.getBathrooms());
        property.setGhanaPostGps(request.getGhanaPostGps());
        property.setArea(request.getArea().trim());
        property.setLatitude(request.getLatitude());
        property.setLongitude(request.getLongitude());

        property.getImages().clear();
        property.getImages().addAll(request.getImages());
    }

    private PropertyResponse mapToResponse(Property property) {

        PropertyResponse response = new PropertyResponse();

        response.setId(property.getId());
        response.setOwnerId(property.getOwnerId());
        response.setTitle(property.getTitle());
        response.setDescription(property.getDescription());
        response.setPrice(property.getPrice());
        response.setPricePer(property.getPricePer());
        response.setPropertyType(property.getPropertyType());
        response.setBedrooms(property.getBedrooms());
        response.setBathrooms(property.getBathrooms());
        response.setGhanaPostGps(property.getGhanaPostGps());
        response.setArea(property.getArea());
        response.setLatitude(property.getLatitude());
        response.setLongitude(property.getLongitude());
        response.setImages(List.copyOf(property.getImages()));
        response.setStatus(property.getStatus());
        response.setCreatedAt(property.getCreatedAt());

        return response;
    }
}

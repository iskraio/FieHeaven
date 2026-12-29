package com.fiehaven.property_service.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.fiehaven.property_service.entity.Property;

// JpaSpecificationExecutor adds searching with optional filters
public interface PropertyRepo extends JpaRepository<Property, UUID>, JpaSpecificationExecutor<Property> {

    List<Property> findByOwnerIdOrderByCreatedAtDesc(UUID ownerId);
}

package com.fiehaven.property_service.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum PropertyStatus {

    @JsonProperty("available")
    AVAILABLE,

    @JsonProperty("rented")
    RENTED
}

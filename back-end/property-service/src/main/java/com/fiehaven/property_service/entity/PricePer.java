package com.fiehaven.property_service.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

// Whether the price is the rent for one month or one year
public enum PricePer {

    @JsonProperty("month")
    MONTH,

    @JsonProperty("year")
    YEAR
}

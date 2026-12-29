package com.fiehaven.property_service.dto;

import java.math.BigDecimal;
import java.util.List;

import com.fiehaven.property_service.entity.PricePer;

import jakarta.validation.constraints.*;

// What the owner sends when listing or editing a home.
// There is no ownerId or status here on purpose: the server decides those.
public class PropertyRequest {

    @NotBlank(message = "Give the home a title.")
    @Size(min = 5, max = 100, message = "The title must be 5 to 100 letters.")
    private String title;

    @NotBlank(message = "Describe the home: amenities, utilities and rules.")
    @Size(max = 2000, message = "The description can be up to 2000 letters.")
    private String description;

    @NotNull(message = "Enter the rent in GHS.")
    @Positive(message = "The rent must be more than 0.")
    @Digits(integer = 10, fraction = 2, message = "Enter a valid rent in GHS.")
    private BigDecimal price;

    @NotNull(message = "Choose whether the rent is per month or per year.")
    private PricePer pricePer;

    @NotNull(message = "Choose the type of home.")
    @Pattern(regexp = "Studio|Hostel|Apartment|House|Self-contained|Self-compound",
            message = "Choose a valid type of home.")
    private String propertyType;

    @NotNull(message = "Enter the number of bedrooms.")
    @PositiveOrZero(message = "Bedrooms cannot be less than 0.")
    private Integer bedrooms;

    @NotNull(message = "Enter the number of bathrooms.")
    @PositiveOrZero(message = "Bathrooms cannot be less than 0.")
    private Integer bathrooms;

    @NotNull(message = "Enter the Ghana Post GPS address.")
    @Pattern(regexp = "[A-Z]{2}-\\d{3,4}-\\d{3,4}",
            message = "Enter the Ghana Post GPS address, like AK-039-5028.")
    private String ghanaPostGps;

    @NotBlank(message = "Enter the area, for example Ayeduase.")
    @Size(max = 60, message = "The area can be up to 60 letters.")
    private String area;

    // These limits are roughly the borders of Ghana
    @NotNull(message = "Put a pin on the map where the home is.")
    @DecimalMin(value = "4.5", message = "The map pin must be in Ghana.")
    @DecimalMax(value = "11.2", message = "The map pin must be in Ghana.")
    private Double latitude;

    @NotNull(message = "Put a pin on the map where the home is.")
    @DecimalMin(value = "-3.3", message = "The map pin must be in Ghana.")
    @DecimalMax(value = "1.3", message = "The map pin must be in Ghana.")
    private Double longitude;

    @NotNull(message = "Add at least 4 photos.")
    @Size(min = 4, max = 10, message = "Add between 4 and 10 photos.")
    private List<@NotBlank(message = "A photo address is empty.") String> images;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public PricePer getPricePer() {
        return pricePer;
    }

    public void setPricePer(PricePer pricePer) {
        this.pricePer = pricePer;
    }

    public String getPropertyType() {
        return propertyType;
    }

    public void setPropertyType(String propertyType) {
        this.propertyType = propertyType;
    }

    public Integer getBedrooms() {
        return bedrooms;
    }

    public void setBedrooms(Integer bedrooms) {
        this.bedrooms = bedrooms;
    }

    public Integer getBathrooms() {
        return bathrooms;
    }

    public void setBathrooms(Integer bathrooms) {
        this.bathrooms = bathrooms;
    }

    public String getGhanaPostGps() {
        return ghanaPostGps;
    }

    public void setGhanaPostGps(String ghanaPostGps) {
        this.ghanaPostGps = ghanaPostGps;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }
}

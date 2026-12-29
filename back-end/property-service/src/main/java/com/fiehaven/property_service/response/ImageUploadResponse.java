package com.fiehaven.property_service.response;

import java.util.List;

public class ImageUploadResponse {

    private final List<String> images;

    public ImageUploadResponse(List<String> images) {
        this.images = images;
    }

    public List<String> getImages() {
        return images;
    }
}

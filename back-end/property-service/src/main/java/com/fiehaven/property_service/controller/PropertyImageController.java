package com.fiehaven.property_service.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.fiehaven.property_service.response.ImageUploadResponse;
import com.fiehaven.property_service.services.ImageStorageService;

@RestController
@RequestMapping("/api/properties/images")
public class PropertyImageController {

    private final ImageStorageService imageStorageService;

    public PropertyImageController(ImageStorageService imageStorageService) {
        this.imageStorageService = imageStorageService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ImageUploadResponse uploadImages(
            @RequestParam("images") List<MultipartFile> images) throws IOException {

        return new ImageUploadResponse(imageStorageService.saveImages(images));
    }
}

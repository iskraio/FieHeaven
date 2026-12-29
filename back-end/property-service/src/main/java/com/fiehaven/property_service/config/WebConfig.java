package com.fiehaven.property_service.config;

import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// Lets browsers open saved photos at /uploads/<file name>
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final String uploadFolder;

    public WebConfig(@Value("${uploads.folder}") String uploadFolder) {
        this.uploadFolder = uploadFolder;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Path.of(uploadFolder).toAbsolutePath().normalize().toUri().toString();

        // Spring needs the "/" at the end to treat it as a folder
        if (!location.endsWith("/")) {
            location += "/";
        }

        registry.addResourceHandler("/uploads/**").addResourceLocations(location);
    }
}

package com.fiehaven.property_service.services;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fiehaven.property_service.exception.ApiException;

// Saves photos in a folder on this computer
@Service
public class ImageStorageService {

    private static final int MAX_IMAGES = 10;
    private static final String URL_START = "/uploads/";
    private static final Pattern UPLOADED_IMAGE = Pattern.compile("/uploads/[0-9a-f-]{36}\\.(png|jpg)");

    // Every PNG and JPG file starts with these bytes
    private static final byte[] PNG_START = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'};
    private static final byte[] JPG_START = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};

    private final Path folder;

    public ImageStorageService(@Value("${uploads.folder}") String uploadFolder) throws IOException {
        this.folder = Path.of(uploadFolder).toAbsolutePath().normalize();
        Files.createDirectories(folder);
    }

    // Saves the photos and gives back their addresses, in the same order
    public List<String> saveImages(List<MultipartFile> files) throws IOException {

        if (files.size() > MAX_IMAGES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You can upload up to " + MAX_IMAGES + " photos.");
        }

        // Check every file before saving any of them
        List<String> fileNames = new ArrayList<>();
        for (MultipartFile file : files) {
            fileNames.add(UUID.randomUUID() + findExtension(file));
        }

        List<String> urls = new ArrayList<>();
        for (int i = 0; i < files.size(); i++) {
            files.get(i).transferTo(folder.resolve(fileNames.get(i)));
            urls.add(URL_START + fileNames.get(i));
        }
        return urls;
    }

    // True if this address belongs to a photo that was uploaded here
    public boolean isUploadedImage(String url) {
        return UPLOADED_IMAGE.matcher(url).matches()
                && Files.exists(folder.resolve(url.substring(URL_START.length())));
    }

    // Looks inside the file, because a file name can lie about the type
    private String findExtension(MultipartFile file) throws IOException {
        byte[] start;
        try (var input = file.getInputStream()) {
            start = input.readNBytes(PNG_START.length);
        }

        if (Arrays.equals(start, PNG_START)) {
            return ".png";
        }
        if (start.length >= JPG_START.length
                && Arrays.equals(Arrays.copyOf(start, JPG_START.length), JPG_START)) {
            return ".jpg";
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "Photos must be PNG or JPG.");
    }
}

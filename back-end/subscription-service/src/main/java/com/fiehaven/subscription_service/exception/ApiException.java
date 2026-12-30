package com.fiehaven.subscription_service.exception;

import org.springframework.http.HttpStatus;

// Thrown when a request must stop. The message is shown to the user.
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}

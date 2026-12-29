package com.fiehaven.property_service.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.ObjectError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import com.fiehaven.property_service.response.ErrorResponse;

// Turns every error into { "message": "..." }
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorResponse> handleApiException(ApiException exception) {
        return ResponseEntity.status(exception.getStatus())
                .body(new ErrorResponse(exception.getMessage()));
    }

    // Anything we did not expect: log the details, but do not show them to the user
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpected(Exception exception) {
        log.error("Unexpected error", exception);
        return ResponseEntity.internalServerError()
                .body(new ErrorResponse("Something went wrong. Please try again."));
    }

    // Errors Spring finds itself, such as invalid JSON or a failed @NotBlank check
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception exception, Object body, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {

        String message = "The request is not valid.";

        if (exception instanceof MethodArgumentNotValidException invalid) {
            message = invalid.getBindingResult().getAllErrors().stream()
                    .findFirst()
                    .map(ObjectError::getDefaultMessage)
                    .orElse(message);
        } else if (exception instanceof MaxUploadSizeExceededException) {
            message = "Each photo can be up to 5 MB, and 50 MB in total.";
        } else if (status.value() == 404) {
            message = "Not found.";
        }

        return new ResponseEntity<>(new ErrorResponse(message), headers, status);
    }
}

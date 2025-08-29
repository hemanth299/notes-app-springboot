package com.namekart.notes.exception;

import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<Object> handleOptimisticLockingFailureException(
            OptimisticLockingFailureException ex, WebRequest request) {
        String bodyOfResponse = "Conflict: This resource was updated by another user. Please refresh and try again.";
        return new ResponseEntity<>(bodyOfResponse, HttpStatus.CONFLICT);
    }
}
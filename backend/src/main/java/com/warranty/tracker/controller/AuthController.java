package com.warranty.tracker.controller;

import com.warranty.tracker.dto.AuthResponse;
import com.warranty.tracker.dto.LoginRequest;
import com.warranty.tracker.dto.RegisterRequest;
import com.warranty.tracker.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for authentication endpoints.
 * All endpoints here are PUBLIC (no JWT required) - see SecurityConfig.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    /**
     * POST /api/auth/register
     * Register a new user account.
     *
     * Request Body: { "name": "John", "email": "john@email.com", "password": "pass123" }
     * Response: { "token": "eyJ...", "userId": 1, "name": "John", "email": "..." }
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    /**
     * POST /api/auth/login
     * Authenticate existing user and return JWT token.
     *
     * Request Body: { "email": "john@email.com", "password": "pass123" }
     * Response: { "token": "eyJ...", "userId": 1, "name": "John", ... }
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(401)
                    .body(new ErrorResponse("Invalid email or password"));
        }
    }

    // Simple error response record (Java 16+)
    record ErrorResponse(String message) {}
}

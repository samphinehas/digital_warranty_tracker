package com.warranty.tracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO returned after successful login.
 * Contains the JWT token and basic user info for the frontend.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;       // JWT Bearer token
    private String tokenType;   // Always "Bearer"
    private Long userId;
    private String name;
    private String email;
    private String message;     // Success or error message
}

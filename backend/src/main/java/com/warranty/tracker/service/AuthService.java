package com.warranty.tracker.service;

import com.warranty.tracker.dto.AuthResponse;
import com.warranty.tracker.dto.LoginRequest;
import com.warranty.tracker.dto.RegisterRequest;
import com.warranty.tracker.entity.User;
import com.warranty.tracker.repository.UserRepository;
import com.warranty.tracker.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Service handling user authentication - registration and login.
 * Business logic lives here, not in the controller.
 */
@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // BCrypt

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    /**
     * Registers a new user account.
     * Steps:
     * 1. Check if email already exists
     * 2. Hash the password with BCrypt
     * 3. Save user to database
     * 4. Generate and return JWT token
     */
    public AuthResponse register(RegisterRequest request) {
        // Step 1: Check for duplicate email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already registered. Please login.");
        }

        // Step 2: Build User entity with hashed password
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())) // BCrypt hash
                .build();

        // Step 3: Save to database
        User savedUser = userRepository.save(user);

        // Step 4: Generate JWT token for immediate login after registration
        String token = jwtTokenProvider.generateTokenFromEmail(savedUser.getEmail());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(savedUser.getId())
                .name(savedUser.getName())
                .email(savedUser.getEmail())
                .message("Registration successful! Welcome to Digital Warranty Tracker.")
                .build();
    }

    /**
     * Authenticates an existing user and returns a JWT token.
     * Steps:
     * 1. Spring Security authenticates email + password against DB
     * 2. If valid, generate JWT token
     * 3. Return token + user info
     */
    public AuthResponse login(LoginRequest request) {
        // Step 1: Authenticate using Spring Security's AuthenticationManager
        // This internally calls UserDetailsServiceImpl.loadUserByUsername()
        // and compares the BCrypt hash
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        // Step 2: Set the authentication in the security context
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Step 3: Generate JWT token
        String token = jwtTokenProvider.generateToken(authentication);

        // Step 4: Fetch user details for the response
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .message("Login successful! Welcome back, " + user.getName())
                .build();
    }

    /**
     * Get the currently authenticated user from the security context.
     * Used by other services to get the logged-in user.
     */
    public User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }
}

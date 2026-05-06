package com.warranty.tracker.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.List;

/**
 * User entity - maps to the 'users' table in PostgreSQL.
 * Represents a registered user of the application.
 */
@Entity
@Table(name = "users")
@Data                   // Lombok: generates getters, setters, toString, equals, hashCode
@NoArgsConstructor      // Lombok: generates no-args constructor
@AllArgsConstructor     // Lombok: generates all-args constructor
@Builder                // Lombok: enables builder pattern (User.builder().name("x").build())
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Auto-increment PK
    private Long id;

    @NotBlank(message = "Name is required")
    @Column(nullable = false)
    private String name;

    @Email(message = "Invalid email format")
    @NotBlank(message = "Email is required")
    @Column(nullable = false, unique = true) // Email must be unique across users
    private String email;

    @NotBlank(message = "Password is required")
    @Column(nullable = false)
    private String password; // Stored as BCrypt hash

    /**
     * One user can have many products.
     * CascadeType.ALL: deleting a user removes all their products.
     * mappedBy = "user" refers to the 'user' field in Product entity.
     */
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Product> products;
}

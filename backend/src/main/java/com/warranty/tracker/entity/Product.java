package com.warranty.tracker.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDate;

/**
 * Product entity - maps to the 'products' table in PostgreSQL.
 * Represents a product whose warranty is being tracked.
 */
@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Product name is required")
    @Column(nullable = false)
    private String name;

    @Column(name = "purchase_date", nullable = false)
    private LocalDate purchaseDate;

    /**
     * Warranty duration stored in months.
     * e.g., 1 year = 12 months, 2 years = 24 months
     */
    @Column(name = "warranty_duration_months", nullable = false)
    private Integer warrantyDurationMonths;

    /**
     * Auto-calculated expiry date = purchaseDate + warrantyDurationMonths.
     * Stored in DB for easy querying (especially for the scheduler).
     */
    @Column(name = "expiry_date", nullable = false)
    private LocalDate expiryDate;

    @Column(name = "category")
    private String category; // e.g., Electronics, Appliances, Furniture

    @Column(name = "image_url")
    private String imageUrl; // URL of bill/invoice image

    @Column(columnDefinition = "TEXT")
    private String notes;

    /**
     * Many products belong to one user.
     * LAZY fetch: user data is loaded only when accessed (performance optimization).
     * FetchType.LAZY is best practice for @ManyToOne with collections.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false) // Foreign key column in products table
    private User user;

    /**
     * Computed status based on expiryDate.
     * Not stored in DB (@Transient) - calculated on the fly.
     */
    @Transient
    public String getStatus() {
        LocalDate today = LocalDate.now();
        if (expiryDate.isBefore(today)) {
            return "EXPIRED";
        } else if (expiryDate.isBefore(today.plusDays(30))) {
            return "EXPIRING_SOON";
        } else {
            return "ACTIVE";
        }
    }
}

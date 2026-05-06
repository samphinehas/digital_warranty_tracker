package com.warranty.tracker.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

/**
 * DTO returned to the frontend for each product.
 * Includes computed 'status' field (ACTIVE, EXPIRED, EXPIRING_SOON).
 */
@Data
@Builder
public class ProductResponse {

    private Long id;
    private String name;
    private LocalDate purchaseDate;
    private Integer warrantyDurationMonths;
    private LocalDate expiryDate;
    private String category;
    private String imageUrl;
    private String notes;
    private String status;       // ACTIVE | EXPIRED | EXPIRING_SOON
    private Long userId;
    private String userName;
}

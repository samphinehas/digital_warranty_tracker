package com.warranty.tracker.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

/**
 * DTO for creating or updating a product.
 * Sent from the frontend in the request body.
 */
@Data
public class ProductRequest {

    @NotBlank(message = "Product name is required")
    private String name;

    @NotNull(message = "Purchase date is required")
    private LocalDate purchaseDate;

    /**
     * Warranty duration in months.
     * Frontend sends months directly; conversion logic can be done in frontend.
     */
    @NotNull(message = "Warranty duration is required")
    @Min(value = 1, message = "Warranty duration must be at least 1 month")
    private Integer warrantyDurationMonths;

    private String category; // e.g., "Electronics", "Appliances"

    private String imageUrl; // Optional bill image URL

    private String notes;    // Optional notes about the product
}

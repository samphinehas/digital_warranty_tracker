package com.warranty.tracker.dto;

import lombok.Builder;
import lombok.Data;

/**
 * DTO for the dashboard summary statistics.
 */
@Data
@Builder
public class DashboardStats {

    private long totalProducts;
    private long activeCount;
    private long expiredCount;
    private long expiringSoonCount;
}

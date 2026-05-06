package com.warranty.tracker.service;

import com.warranty.tracker.dto.DashboardStats;
import com.warranty.tracker.dto.ProductRequest;
import com.warranty.tracker.dto.ProductResponse;
import com.warranty.tracker.entity.Product;
import com.warranty.tracker.entity.User;
import com.warranty.tracker.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service layer for all product/warranty operations.
 * Handles CRUD, search, filtering, stats, CSV export, and file uploads.
 */
@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private AuthService authService;

    @Value("${app.upload.dir}")
    private String uploadDir;

    // ─────────────────────────────────────────────────────────────────────────
    // CREATE
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Add a new product for the currently logged-in user.
     * Calculates expiry date automatically from purchase date + warranty duration.
     */
    public ProductResponse addProduct(ProductRequest request) {
        User currentUser = authService.getCurrentUser();

        // Auto-calculate expiry date: purchase date + warranty duration months
        LocalDate expiryDate = request.getPurchaseDate()
                .plusMonths(request.getWarrantyDurationMonths());

        Product product = Product.builder()
                .name(request.getName())
                .purchaseDate(request.getPurchaseDate())
                .warrantyDurationMonths(request.getWarrantyDurationMonths())
                .expiryDate(expiryDate)
                .category(request.getCategory())
                .imageUrl(request.getImageUrl())
                .notes(request.getNotes())
                .user(currentUser)
                .build();

        Product saved = productRepository.save(product);
        return mapToResponse(saved);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // READ
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Get all products for the current user with optional search/filter + pagination.
     *
     * @param name     - optional name filter (partial match)
     * @param category - optional category filter
     * @param status   - optional status filter (ACTIVE/EXPIRED/EXPIRING_SOON)
     * @param page     - page number (0-indexed)
     * @param size     - items per page
     */
    public Page<ProductResponse> getProducts(String name, String category,
                                              String status, int page, int size) {
        User currentUser = authService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("expiryDate").ascending());
        String normalizedName = (name != null && !name.isBlank()) ? name : null;
        String normalizedCategory = (category != null && !category.isBlank()) ? category : null;

        Page<Product> products;
        if (normalizedName != null && normalizedCategory != null) {
            products = productRepository.findByUserIdAndNameContainingIgnoreCaseAndCategory(
                    currentUser.getId(), normalizedName, normalizedCategory, pageable);
        } else if (normalizedName != null) {
            products = productRepository.findByUserIdAndNameContainingIgnoreCase(
                    currentUser.getId(), normalizedName, pageable);
        } else if (normalizedCategory != null) {
            products = productRepository.findByUserIdAndCategory(
                    currentUser.getId(), normalizedCategory, pageable);
        } else {
            products = productRepository.findByUserId(currentUser.getId(), pageable);
        }

        // Apply status filter post-query (since status is computed, not stored)
        if (status != null && !status.isBlank()) {
            List<ProductResponse> filtered = products.stream()
                    .map(this::mapToResponse)
                    .filter(p -> p.getStatus().equalsIgnoreCase(status))
                    .collect(Collectors.toList());

            // Wrap filtered list back into a Page
            return new org.springframework.data.domain.PageImpl<>(
                    filtered, pageable, filtered.size());
        }

        return products.map(this::mapToResponse);
    }

    /**
     * Get a single product by ID (must belong to current user).
     */
    public ProductResponse getProductById(Long id) {
        User currentUser = authService.getCurrentUser();
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

        // Security check: ensure the product belongs to the current user
        if (!product.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Access denied: product does not belong to you");
        }

        return mapToResponse(product);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // UPDATE
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Update an existing product.
     * Recalculates expiry date if purchase date or duration changes.
     */
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        User currentUser = authService.getCurrentUser();

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

        if (!product.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Access denied: product does not belong to you");
        }

        // Recalculate expiry date
        LocalDate expiryDate = request.getPurchaseDate()
                .plusMonths(request.getWarrantyDurationMonths());

        product.setName(request.getName());
        product.setPurchaseDate(request.getPurchaseDate());
        product.setWarrantyDurationMonths(request.getWarrantyDurationMonths());
        product.setExpiryDate(expiryDate);
        product.setCategory(request.getCategory());
        product.setNotes(request.getNotes());

        if (request.getImageUrl() != null && !request.getImageUrl().isBlank()) {
            product.setImageUrl(request.getImageUrl());
        }

        Product updated = productRepository.save(product);
        return mapToResponse(updated);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DELETE
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Delete a product by ID (must belong to current user).
     */
    public void deleteProduct(Long id) {
        User currentUser = authService.getCurrentUser();

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

        if (!product.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Access denied: product does not belong to you");
        }

        productRepository.delete(product);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DASHBOARD STATS
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Get summary statistics for the current user's dashboard.
     */
    public DashboardStats getDashboardStats() {
        User currentUser = authService.getCurrentUser();
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysLater = today.plusDays(30);

        return DashboardStats.builder()
                .totalProducts(productRepository.countByUserId(currentUser.getId()))
                .activeCount(productRepository.countActiveByUserId(currentUser.getId(), today))
                .expiredCount(productRepository.countExpiredByUserId(currentUser.getId(), today))
                .expiringSoonCount(productRepository.countExpiringSoonByUserId(
                        currentUser.getId(), today, thirtyDaysLater))
                .build();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // FILE UPLOAD
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Handle bill/invoice image upload.
     * Stores file with a UUID prefix to avoid name collisions.
     * Returns the public URL for accessing the file.
     */
    public String uploadFile(MultipartFile file) throws IOException {
        // Create upload directory if it doesn't exist
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Generate unique filename
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);

        // Copy file to the upload directory
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        // Return the URL path (accessible via /uploads/<filename>)
        return "/uploads/" + fileName;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CSV EXPORT
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Export all products as CSV string.
     * Frontend can trigger a file download with this data.
     */
    public String exportProductsAsCsv() {
        User currentUser = authService.getCurrentUser();
        List<Product> products = productRepository.findByUserId(currentUser.getId());

        StringBuilder csv = new StringBuilder();
        csv.append("ID,Name,Category,Purchase Date,Warranty (Months),Expiry Date,Status,Notes\n");

        for (Product p : products) {
            csv.append(p.getId()).append(",")
               .append(escapeCsv(p.getName())).append(",")
               .append(escapeCsv(p.getCategory())).append(",")
               .append(p.getPurchaseDate()).append(",")
               .append(p.getWarrantyDurationMonths()).append(",")
               .append(p.getExpiryDate()).append(",")
               .append(p.getStatus()).append(",")
               .append(escapeCsv(p.getNotes())).append("\n");
        }

        return csv.toString();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Maps a Product entity to a ProductResponse DTO.
     * This is the "mapper" - converting DB data to API-safe response data.
     */
    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .purchaseDate(product.getPurchaseDate())
                .warrantyDurationMonths(product.getWarrantyDurationMonths())
                .expiryDate(product.getExpiryDate())
                .category(product.getCategory())
                .imageUrl(product.getImageUrl())
                .notes(product.getNotes())
                .status(product.getStatus())    // Computed in entity
                .userId(product.getUser().getId())
                .userName(product.getUser().getName())
                .build();
    }

    /** Wraps CSV field in quotes if it contains a comma or newline. */
    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}

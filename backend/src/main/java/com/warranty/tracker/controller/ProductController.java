package com.warranty.tracker.controller;

import com.warranty.tracker.dto.DashboardStats;
import com.warranty.tracker.dto.ProductRequest;
import com.warranty.tracker.dto.ProductResponse;
import com.warranty.tracker.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * REST Controller for product/warranty management.
 * All endpoints here are PROTECTED (JWT required).
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    /**
     * GET /api/products
     * Get all products for the logged-in user with optional search/filter + pagination.
     *
     * Query Params:
     *   name     - filter by name (partial match)
     *   category - filter by category
     *   status   - filter by status (ACTIVE/EXPIRED/EXPIRING_SOON)
     *   page     - page number (default 0)
     *   size     - items per page (default 10)
     */
    @GetMapping
    public ResponseEntity<Page<ProductResponse>> getProducts(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(
                productService.getProducts(name, category, status, page, size));
    }

    /**
     * GET /api/products/{id}
     * Get a single product by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    /**
     * POST /api/products
     * Add a new product for the current user.
     */
    @PostMapping
    public ResponseEntity<ProductResponse> addProduct(
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.addProduct(request));
    }

    /**
     * PUT /api/products/{id}
     * Update an existing product.
     */
    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    /**
     * DELETE /api/products/{id}
     * Delete a product by ID.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(new MessageResponse("Product deleted successfully"));
    }

    /**
     * GET /api/products/stats
     * Get dashboard statistics (total, active, expired, expiring soon counts).
     */
    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        return ResponseEntity.ok(productService.getDashboardStats());
    }

    /**
     * POST /api/products/upload
     * Upload a bill/invoice image file.
     * Returns the URL to access the uploaded file.
     */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            String fileUrl = productService.uploadFile(file);
            return ResponseEntity.ok(new FileUploadResponse(fileUrl));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(new MessageResponse("File upload failed: " + e.getMessage()));
        }
    }

    /**
     * GET /api/products/export/csv
     * Download all products as a CSV file.
     */
    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv() {
        String csvContent = productService.exportProductsAsCsv();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"warranties.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvContent);
    }

    // Simple response records
    record MessageResponse(String message) {}
    record FileUploadResponse(String url) {}
}

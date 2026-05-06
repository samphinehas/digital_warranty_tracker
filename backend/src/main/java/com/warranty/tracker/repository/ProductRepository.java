package com.warranty.tracker.repository;

import com.warranty.tracker.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * Repository for Product entity.
 * Contains custom query methods for filtering, searching, and stats.
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * Find all products belonging to a specific user (paginated).
     */
    Page<Product> findByUserId(Long userId, Pageable pageable);

    /**
     * Find all products for a user (no pagination - used for export/stats).
     */
    List<Product> findByUserId(Long userId);

    /**
     * Search products by name (case-insensitive) for a specific user.
     * Uses LIKE query for partial matching.
     */
    @Query("SELECT p FROM Product p WHERE p.user.id = :userId " +
           "AND LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    Page<Product> findByUserIdAndNameContainingIgnoreCase(
            @Param("userId") Long userId,
            @Param("name") String name,
            Pageable pageable);

    /**
     * Filter products by category for a specific user.
     */
    Page<Product> findByUserIdAndCategory(Long userId, String category, Pageable pageable);

    /**
     * Search products by name and category for a specific user.
     */
    Page<Product> findByUserIdAndNameContainingIgnoreCaseAndCategory(
            Long userId,
            String name,
            String category,
            Pageable pageable);

    /**
     * Find all products expiring between two dates.
     * Used by the scheduler to send expiry notifications.
     */
    List<Product> findByExpiryDateBetween(LocalDate startDate, LocalDate endDate);

    /**
     * Find all ACTIVE products for a user (expiry date in the future).
     */
    @Query("SELECT p FROM Product p WHERE p.user.id = :userId AND p.expiryDate >= :today")
    List<Product> findActiveByUserId(@Param("userId") Long userId, @Param("today") LocalDate today);

    /**
     * Find all EXPIRED products for a user.
     */
    @Query("SELECT p FROM Product p WHERE p.user.id = :userId AND p.expiryDate < :today")
    List<Product> findExpiredByUserId(@Param("userId") Long userId, @Param("today") LocalDate today);

    /**
     * Find products expiring within the next 30 days for a user.
     */
    @Query("SELECT p FROM Product p WHERE p.user.id = :userId " +
           "AND p.expiryDate >= :today AND p.expiryDate <= :thirtyDaysLater")
    List<Product> findExpiringSoonByUserId(
            @Param("userId") Long userId,
            @Param("today") LocalDate today,
            @Param("thirtyDaysLater") LocalDate thirtyDaysLater);

    /**
     * Count products by status for dashboard stats.
     */
    long countByUserId(Long userId);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.user.id = :userId AND p.expiryDate >= :today")
    long countActiveByUserId(@Param("userId") Long userId, @Param("today") LocalDate today);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.user.id = :userId AND p.expiryDate < :today")
    long countExpiredByUserId(@Param("userId") Long userId, @Param("today") LocalDate today);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.user.id = :userId " +
           "AND p.expiryDate >= :today AND p.expiryDate <= :thirtyDaysLater")
    long countExpiringSoonByUserId(
            @Param("userId") Long userId,
            @Param("today") LocalDate today,
            @Param("thirtyDaysLater") LocalDate thirtyDaysLater);

}

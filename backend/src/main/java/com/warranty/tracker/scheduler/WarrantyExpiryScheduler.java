package com.warranty.tracker.scheduler;

import com.warranty.tracker.entity.Product;
import com.warranty.tracker.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

/**
 * Scheduled job that checks for expiring warranties daily.
 * Sends email notifications (simulated via console log or real JavaMailSender).
 *
 * @Scheduled uses cron expressions or fixed delays.
 * Cron format: second, minute, hour, day-of-month, month, day-of-week
 */
@Component
public class WarrantyExpiryScheduler {

    private static final Logger logger = LoggerFactory.getLogger(WarrantyExpiryScheduler.class);

    @Autowired
    private ProductRepository productRepository;

    @Autowired(required = false) // Optional: won't crash if mail is not configured
    private JavaMailSender mailSender;

    @Value("${app.mail.from:noreply@warrantytracker.com}")
    private String fromEmail;

    /**
     * Runs every day at 9:00 AM.
     * Checks all products expiring within the next 30 days and sends alerts.
     *
     * Cron: "0 0 9 * * *" = at second 0, minute 0, hour 9, every day
     *
     * For testing, you can change to fixedDelay = 60000 (every 60 seconds):
     *   @Scheduled(fixedDelay = 60000)
     */
    @Scheduled(cron = "0 0 9 * * *")
    public void checkExpiringWarranties() {
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysLater = today.plusDays(30);

        logger.info("========================================");
        logger.info("[WARRANTY SCHEDULER] Running daily check: {}", today);
        logger.info("========================================");

        // Find all products expiring in the next 30 days
        List<Product> expiringProducts = productRepository
                .findByExpiryDateBetween(today, thirtyDaysLater);

        if (expiringProducts.isEmpty()) {
            logger.info("[WARRANTY SCHEDULER] No warranties expiring in the next 30 days.");
            return;
        }

        logger.info("[WARRANTY SCHEDULER] Found {} expiring warranty(ies):", expiringProducts.size());

        for (Product product : expiringProducts) {
            long daysLeft = today.until(product.getExpiryDate()).getDays();
            String userEmail = product.getUser().getEmail();
            String userName = product.getUser().getName();

            logger.info("  → Product: '{}' | Owner: {} ({}) | Expires: {} ({} days left)",
                    product.getName(),
                    userName,
                    userEmail,
                    product.getExpiryDate(),
                    daysLeft);

            // Send email notification
            sendExpiryNotification(userEmail, userName, product, daysLeft);
        }

        logger.info("========================================");
        logger.info("[WARRANTY SCHEDULER] Check complete.");
        logger.info("========================================");
    }

    /**
     * Sends an expiry notification email.
     * Falls back to console logging if JavaMailSender is not configured.
     */
    private void sendExpiryNotification(String toEmail, String userName,
                                         Product product, long daysLeft) {
        String subject = "⚠️ Warranty Expiring Soon: " + product.getName();
        String body = buildEmailBody(userName, product, daysLeft);

        if (mailSender != null) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(fromEmail);
                message.setTo(toEmail);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                logger.info("  ✉️ Email sent to: {}", toEmail);
            } catch (Exception e) {
                logger.warn("  ⚠️ Email send failed for {}: {}", toEmail, e.getMessage());
                logger.info("  📋 [SIMULATED EMAIL]\n{}", body);
            }
        } else {
            // Simulate email by printing to console (for development/demo)
            logger.info("  📋 [SIMULATED EMAIL TO: {}]\n{}", toEmail, body);
        }
    }

    /** Builds a professional email body for the expiry notification. */
    private String buildEmailBody(String userName, Product product, long daysLeft) {
        return String.format("""
                Dear %s,
                
                This is a reminder that the warranty for your product is expiring soon.
                
                ┌─────────────────────────────────────┐
                  Product     : %s
                  Category    : %s
                  Purchased   : %s
                  Expiry Date : %s
                  Days Left   : %d day(s)
                └─────────────────────────────────────┘
                
                Please take action before your warranty expires.
                Visit Digital Warranty Tracker to view details.
                
                Best regards,
                Digital Warranty Tracker Team
                """,
                userName,
                product.getName(),
                product.getCategory() != null ? product.getCategory() : "N/A",
                product.getPurchaseDate(),
                product.getExpiryDate(),
                daysLeft);
    }

    /**
     * Also check for already-EXPIRED warranties once a week (every Monday at 8 AM).
     * Cron: "0 0 8 * * MON"
     */
    @Scheduled(cron = "0 0 8 * * MON")
    public void reportExpiredWarranties() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        LocalDate oneWeekAgo = LocalDate.now().minusDays(7);

        List<Product> recentlyExpired = productRepository
                .findByExpiryDateBetween(oneWeekAgo, yesterday);

        if (!recentlyExpired.isEmpty()) {
            logger.info("[WARRANTY SCHEDULER] Weekly report - {} product(s) expired this week:",
                    recentlyExpired.size());
            recentlyExpired.forEach(p ->
                logger.info("  ❌ '{}' (owner: {}) expired on {}",
                        p.getName(), p.getUser().getEmail(), p.getExpiryDate())
            );
        }
    }
}

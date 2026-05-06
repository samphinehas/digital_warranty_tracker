package com.warranty.tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Main entry point for the Digital Warranty Tracker Spring Boot application.
 * @EnableScheduling activates the @Scheduled annotation for the warranty expiry job.
 */
@SpringBootApplication
@EnableScheduling
public class TrackerApplication {

    public static void main(String[] args) {
        SpringApplication.run(TrackerApplication.class, args);
    }
}
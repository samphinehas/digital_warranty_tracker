package com.warranty.tracker.security;

import com.warranty.tracker.entity.User;
import com.warranty.tracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

/**
 * Loads user-specific data for Spring Security.
 * Called during authentication to fetch the user from the database.
 */
@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    /**
     * Loads a user by their email (used as the username in this app).
     * Spring Security calls this during login to get the user's credentials.
     *
     * @param email - the user's email address
     * @return UserDetails object that Spring Security uses for authentication
     */
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Find user in DB by email
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "User not found with email: " + email));

        // Return Spring Security's UserDetails implementation
        // new ArrayList<>() means no specific roles/authorities (just authenticated)
        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                new ArrayList<>()  // Authorities/roles (empty for basic USER role)
        );
    }
}

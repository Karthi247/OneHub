package com.onehub.service;

import com.onehub.entity.ExternalIdentity;
import com.onehub.entity.User;
import com.onehub.repository.ExternalIdentityRepository;
import com.onehub.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class ExternalIdentityService {

    private final ExternalIdentityRepository externalIdentityRepository;
    private final UserRepository userRepository;

    public ExternalIdentityService(ExternalIdentityRepository externalIdentityRepository, UserRepository userRepository) {
        this.externalIdentityRepository = externalIdentityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public User findOrCreateUser(String provider, String providerSubject, String email, Boolean emailVerified) {
        return findOrCreateUser(provider, providerSubject, email, emailVerified, null);
    }

    @Transactional
    public User findOrCreateUser(String provider, String providerSubject, String email, Boolean emailVerified, String fullName) {
        Optional<ExternalIdentity> opt = externalIdentityRepository.findByProviderAndProviderSubject(provider, providerSubject);
        if (opt.isPresent()) {
            return opt.get().getUser();
        }
        String normalizedEmail = email == null || email.isBlank() ? null : email.trim().toLowerCase();
        if (Boolean.TRUE.equals(emailVerified) && normalizedEmail != null) {
            Optional<User> matchingVerifiedUser = userRepository.findByEmail(normalizedEmail);
            if (matchingVerifiedUser.isPresent()) {
                User matchedUser = matchingVerifiedUser.get();
                externalIdentityRepository.save(new ExternalIdentity(matchedUser, provider, providerSubject, normalizedEmail, true));
                return matchedUser;
            }
        }
        // No existing link – create a new user (no password) and link
        User user = new User();
        user.setFullName(fullName == null || fullName.isBlank() ? "OneHub User" : fullName.trim());
        // Avoid a unique-email conflict and do not copy an unverified address from another account.
        user.setEmail(normalizedEmail != null && userRepository.existsByEmail(normalizedEmail) ? null : normalizedEmail);
        user.setAccountStatus("ACTIVE");
        // passwordHash left null – account is OAuth only
        user = userRepository.save(user);
        ExternalIdentity externalIdentity = new ExternalIdentity(user, provider, providerSubject, email, emailVerified);
        externalIdentityRepository.save(externalIdentity);
        return user;
    }

    @Transactional
    public void linkExternalIdentity(Long userId, String provider, String providerSubject, String email, Boolean emailVerified) {
        User user = userRepository.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        // Ensure not already linked to another user
        externalIdentityRepository.findByProviderAndProviderSubject(provider, providerSubject)
                .ifPresent(e -> {
                    if (!e.getUser().getId().equals(userId)) {
                        throw new IllegalArgumentException("External identity already linked to another user");
                    }
                });
        ExternalIdentity externalIdentity = new ExternalIdentity(user, provider, providerSubject, email, emailVerified);
        externalIdentityRepository.save(externalIdentity);
    }
}

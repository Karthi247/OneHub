package com.onehub.security;

import com.onehub.service.ExternalIdentityService;
import com.onehub.security.CustomOAuth2UserService;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import java.util.Collections;
import java.util.Map;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {
    private final ExternalIdentityService externalIdentityService;
    private final com.onehub.repository.UserRepository userRepository;

    public CustomOAuth2UserService(ExternalIdentityService externalIdentityService,
                                   com.onehub.repository.UserRepository userRepository) {
        this.externalIdentityService = externalIdentityService;
        this.userRepository = userRepository;
    }

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        OAuth2User oauth2User = super.loadUser(userRequest);
        String registrationId = userRequest.getClientRegistration().getRegistrationId(); // google or github
        Map<String, Object> attributes = oauth2User.getAttributes();
        String providerSubject;
        String email = null;
        String fullName = null;
        Boolean emailVerified = null;
        if ("google".equalsIgnoreCase(registrationId)) {
            // OpenID Connect standard claims
            providerSubject = (String) attributes.get("sub");
            email = (String) attributes.get("email");
            emailVerified = (Boolean) attributes.get("email_verified");
            fullName = (String) attributes.get("name");
        } else if ("github".equalsIgnoreCase(registrationId)) {
            providerSubject = String.valueOf(attributes.get("id"));
            email = (String) attributes.get("email"); // may be null if private
            // GitHub's user profile response does not include a verified-email claim.
            emailVerified = null;
            fullName = (String) attributes.get("name");
        } else {
            throw new IllegalArgumentException("Unsupported OAuth2 provider: " + registrationId);
        }
        // Find or create local user linked to this external identity
        externalIdentityService.findOrCreateUser(registrationId, providerSubject, email, emailVerified, fullName);
        // Return a Spring Security principal – authorities can be empty or ROLE_USER
        String nameAttribute = "google".equalsIgnoreCase(registrationId) ? "sub" : "id";
        return new DefaultOAuth2User(Collections.singleton(new SimpleGrantedAuthority("ROLE_USER")), attributes, nameAttribute);
    }
}

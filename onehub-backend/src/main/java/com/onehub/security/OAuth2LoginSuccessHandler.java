package com.onehub.security;

import com.onehub.entity.RefreshToken;
import com.onehub.entity.User;
import com.onehub.repository.RefreshTokenRepository;
import com.onehub.service.ExternalIdentityService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {
    private static final Logger logger = LoggerFactory.getLogger(OAuth2LoginSuccessHandler.class);
    private final JwtTokenProvider tokenProvider;
    private final ExternalIdentityService externalIdentityService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final String frontendUrl;

    public OAuth2LoginSuccessHandler(JwtTokenProvider tokenProvider, ExternalIdentityService externalIdentityService,
                                    RefreshTokenRepository refreshTokenRepository, String frontendUrl) {
        this.tokenProvider = tokenProvider;
        this.externalIdentityService = externalIdentityService;
        this.refreshTokenRepository = refreshTokenRepository;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;
        String provider = oauthToken.getAuthorizedClientRegistrationId();
        try {
            String providerSubject = oauthToken.getPrincipal().getName();
            java.util.Map<String, Object> attributes = oauthToken.getPrincipal().getAttributes();
            String email = attributes.get("email") instanceof String value ? value : null;
            String fullName = attributes.get("name") instanceof String value ? value : null;
            Boolean verified = attributes.get("email_verified") instanceof Boolean value ? value : null;
            User user = externalIdentityService.findOrCreateUser(provider, providerSubject, email, verified, fullName);
            String accessToken = tokenProvider.generateAccessToken(UserPrincipal.create(user));
            String refreshToken = tokenProvider.generateRefreshToken();
            long refreshMillis = tokenProvider.getRefreshTokenExpirationMs();
            refreshTokenRepository.save(new RefreshToken(user, hashToken(refreshToken),
                    LocalDateTime.now().plusNanos(refreshMillis * 1_000_000L)));
            response.sendRedirect(frontendUrl + "/login-success#access_token=" + accessToken + "&refresh_token=" + refreshToken);
        } catch (Exception e) {
            logger.error("OAuth login completion failed provider={} error={}", provider, e.getClass().getSimpleName());
            response.sendRedirect(frontendUrl + "/login?oauth=failed");
        }
    }

    private String hashToken(String token) {
        try {
            return Base64.getEncoder().encodeToString(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not available", e);
        }
    }
}

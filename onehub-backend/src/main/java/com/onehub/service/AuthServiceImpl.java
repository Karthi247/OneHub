package com.onehub.service;

import com.onehub.dto.*;
import com.onehub.entity.PasswordResetToken;
import com.onehub.entity.RefreshToken;
import com.onehub.entity.User;
import com.onehub.entity.UserSettings;
import com.onehub.exception.BadRequestException;
import com.onehub.exception.DuplicateResourceException;
import com.onehub.exception.ResourceNotFoundException;
import com.onehub.exception.UnauthorizedException;
import com.onehub.mapper.DtoMapper;
import com.onehub.repository.PasswordResetTokenRepository;
import com.onehub.repository.RefreshTokenRepository;
import com.onehub.repository.UserRepository;
import com.onehub.repository.UserSettingsRepository;
import com.onehub.security.JwtTokenProvider;
import com.onehub.security.UserPrincipal;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
public class AuthServiceImpl implements AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthServiceImpl.class);

    private final UserRepository userRepository;
    private final UserSettingsRepository userSettingsRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final DtoMapper dtoMapper;
    private final ActivityService activityService;

    @Value("${onehub.security.cookie-secure:false}")
    private boolean cookieSecure;

    public AuthServiceImpl(UserRepository userRepository,
                           UserSettingsRepository userSettingsRepository,
                           RefreshTokenRepository refreshTokenRepository,
                           PasswordResetTokenRepository passwordResetTokenRepository,
                           PasswordEncoder passwordEncoder,
                           AuthenticationManager authenticationManager,
                           JwtTokenProvider tokenProvider,
                           DtoMapper dtoMapper,
                           ActivityService activityService) {
        this.userRepository = userRepository;
        this.userSettingsRepository = userSettingsRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.dtoMapper = dtoMapper;
        this.activityService = activityService;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request, HttpServletResponse response) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }

        if (userRepository.existsByEmail(request.getEmail().toLowerCase().trim())) {
            throw new DuplicateResourceException("User already exists with email: " + request.getEmail());
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().toLowerCase().trim());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setAccountStatus("ACTIVE");

        User savedUser = userRepository.save(user);

        // Create default user settings
        UserSettings settings = new UserSettings(savedUser);
        userSettingsRepository.save(settings);

        // Seed initial demo activities for rich out-of-the-box experience
        try {
            activityService.seedDemoDataIfEmpty(savedUser.getId());
        } catch (Exception e) {
            logger.warn("Could not seed initial demo activities: {}", e.getMessage());
        }

        UserPrincipal principal = UserPrincipal.create(savedUser);
        return createAuthResponse(principal, savedUser, response);
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request, HttpServletResponse response) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().toLowerCase().trim(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + principal.getId()));

        return createAuthResponse(principal, user, response);
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request, HttpServletResponse response) {
        String rawToken = request.getRefreshToken();
        String hashed = hashToken(rawToken);

        RefreshToken refreshToken = refreshTokenRepository.findByTokenHash(hashed)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (!refreshToken.isValid()) {
            refreshTokenRepository.delete(refreshToken);
            throw new UnauthorizedException("Refresh token is expired or revoked");
        }

        // Revoke the old token (Token Rotation for maximum security)
        refreshToken.setRevokedAt(LocalDateTime.now());
        refreshTokenRepository.save(refreshToken);

        User user = refreshToken.getUser();
        UserPrincipal principal = UserPrincipal.create(user);

        return createAuthResponse(principal, user, response);
    }

    @Override
    @Transactional
    public void logout(Long userId, HttpServletResponse response) {
        if (userId != null) {
            refreshTokenRepository.deleteByUserId(userId);
        }
        if (response != null) {
            clearCookie(response, "accessToken");
            clearCookie(response, "refreshToken");
        }
        SecurityContextHolder.clearContext();
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .ifPresent(user -> {
                    String rawToken = tokenProvider.generateRefreshToken();
                    String hash = hashToken(rawToken);
                    LocalDateTime expiresAt = LocalDateTime.now().plusHours(1);

                    PasswordResetToken resetToken = new PasswordResetToken(user, hash, expiresAt);
                    passwordResetTokenRepository.save(resetToken);

                    logger.info("Password reset requested for {}. Reset token (valid 1 hour): {}", user.getEmail(), rawToken);
                });
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }

        String hash = hashToken(request.getToken());
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (!resetToken.isValid()) {
            throw new BadRequestException("Password reset token has expired or already been used");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsedAt(LocalDateTime.now());
        passwordResetTokenRepository.save(resetToken);

        // Invalidate old refresh tokens
        refreshTokenRepository.deleteByUserId(user.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return dtoMapper.toUserResponse(user);
    }

    private AuthResponse createAuthResponse(UserPrincipal principal, User user, HttpServletResponse response) {
        String accessToken = tokenProvider.generateAccessToken(principal);
        String rawRefreshToken = tokenProvider.generateRefreshToken();

        // Save hashed refresh token in database
        String tokenHash = hashToken(rawRefreshToken);
        LocalDateTime refreshExpiresAt = LocalDateTime.now().plusDays(7);
        RefreshToken refreshToken = new RefreshToken(user, tokenHash, refreshExpiresAt);
        refreshTokenRepository.save(refreshToken);

        // Attach HttpOnly cookies if response is available
        if (response != null) {
            addHttpOnlyCookie(response, "accessToken", accessToken, (int) (tokenProvider.getAccessTokenExpirationMs() / 1000));
            addHttpOnlyCookie(response, "refreshToken", rawRefreshToken, 7 * 24 * 60 * 60);
        }

        return new AuthResponse(
                accessToken,
                rawRefreshToken,
                tokenProvider.getAccessTokenExpirationMs(),
                dtoMapper.toUserResponse(user)
        );
    }

    private void addHttpOnlyCookie(HttpServletResponse response, String name, String value, int maxAgeSecs) {
        Cookie cookie = new Cookie(name, value);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/");
        cookie.setMaxAge(maxAgeSecs);
        response.addCookie(cookie);
    }

    private void clearCookie(HttpServletResponse response, String name) {
        Cookie cookie = new Cookie(name, "");
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    private String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}

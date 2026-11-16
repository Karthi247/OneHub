package com.onehub.service;

import com.onehub.dto.AuthResponse;
import com.onehub.dto.LoginRequest;
import com.onehub.dto.RegisterRequest;
import com.onehub.entity.User;
import com.onehub.entity.UserSettings;
import com.onehub.exception.BadRequestException;
import com.onehub.exception.DuplicateResourceException;
import com.onehub.mapper.DtoMapper;
import com.onehub.repository.PasswordResetTokenRepository;
import com.onehub.repository.RefreshTokenRepository;
import com.onehub.repository.UserRepository;
import com.onehub.repository.UserSettingsRepository;
import com.onehub.security.JwtTokenProvider;
import com.onehub.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserSettingsRepository userSettingsRepository;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @Mock
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private DtoMapper dtoMapper;

    @Mock
    private ActivityService activityService;

    @InjectMocks
    private AuthServiceImpl authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User("Alice Developer", "alice@example.com", "encoded_password");
        sampleUser.setId(1L);
    }

    @Test
    void register_Success() {
        RegisterRequest req = new RegisterRequest("Alice Developer", "alice@example.com", "Password@123", "Password@123");

        when(userRepository.existsByEmail("alice@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password@123")).thenReturn("encoded_password");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(userSettingsRepository.save(any(UserSettings.class))).thenReturn(new UserSettings(sampleUser));
        when(tokenProvider.generateAccessToken(any(UserPrincipal.class))).thenReturn("jwt_access_token");
        when(tokenProvider.generateRefreshToken()).thenReturn("raw_refresh_token");
        when(tokenProvider.getAccessTokenExpirationMs()).thenReturn(900000L);

        AuthResponse response = authService.register(req, null);

        assertNotNull(response);
        assertEquals("jwt_access_token", response.getAccessToken());
        assertEquals("raw_refresh_token", response.getRefreshToken());
        verify(userRepository).save(any(User.class));
        verify(userSettingsRepository).save(any(UserSettings.class));
    }

    @Test
    void register_PasswordsMismatch_ThrowsBadRequest() {
        RegisterRequest req = new RegisterRequest("Alice Developer", "alice@example.com", "Password@123", "Mismatch@123");

        assertThrows(BadRequestException.class, () -> authService.register(req, null));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void register_DuplicateEmail_ThrowsDuplicateResource() {
        RegisterRequest req = new RegisterRequest("Alice Developer", "alice@example.com", "Password@123", "Password@123");
        when(userRepository.existsByEmail("alice@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.register(req, null));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void login_Success() {
        LoginRequest req = new LoginRequest("alice@example.com", "Password@123");
        UserPrincipal principal = UserPrincipal.create(sampleUser);

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(tokenProvider.generateAccessToken(any(UserPrincipal.class))).thenReturn("jwt_access_token");
        when(tokenProvider.generateRefreshToken()).thenReturn("raw_refresh_token");
        when(tokenProvider.getAccessTokenExpirationMs()).thenReturn(900000L);

        AuthResponse response = authService.login(req, null);

        assertNotNull(response);
        assertEquals("jwt_access_token", response.getAccessToken());
        verify(refreshTokenRepository).save(any());
    }
}

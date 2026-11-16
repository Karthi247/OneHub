package com.onehub.service;

import com.onehub.dto.*;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request, HttpServletResponse response);
    AuthResponse login(LoginRequest request, HttpServletResponse response);
    AuthResponse refreshToken(RefreshTokenRequest request, HttpServletResponse response);
    void logout(Long userId, HttpServletResponse response);
    void forgotPassword(ForgotPasswordRequest request);
    void resetPassword(ResetPasswordRequest request);
    UserResponse getCurrentUser(Long userId);
}

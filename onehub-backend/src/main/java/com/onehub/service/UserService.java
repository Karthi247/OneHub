package com.onehub.service;

import com.onehub.dto.ChangePasswordRequest;
import com.onehub.dto.UpdateProfileRequest;
import com.onehub.dto.UserResponse;

public interface UserService {
    UserResponse getProfile(Long userId);
    UserResponse updateProfile(Long userId, UpdateProfileRequest request);
    void changePassword(Long userId, ChangePasswordRequest request);
    void deleteAccount(Long userId);
}

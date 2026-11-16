package com.onehub.service;

import com.onehub.dto.UpdateSettingsRequest;
import com.onehub.dto.UserSettingsResponse;

import java.util.Map;

public interface SettingsService {
    UserSettingsResponse getSettings(Long userId);
    UserSettingsResponse updateSettings(Long userId, UpdateSettingsRequest request);
    UserSettingsResponse updateNotifications(Long userId, boolean emailEnabled, boolean pushEnabled);
    Map<String, Object> exportUserData(Long userId);
}

package com.onehub.service;

import com.onehub.dto.UpdateSettingsRequest;
import com.onehub.dto.UserSettingsResponse;
import com.onehub.entity.User;
import com.onehub.entity.UserSettings;
import com.onehub.exception.ResourceNotFoundException;
import com.onehub.mapper.DtoMapper;
import com.onehub.repository.ActivityRepository;
import com.onehub.repository.IntegrationRepository;
import com.onehub.repository.UserRepository;
import com.onehub.repository.UserSettingsRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class SettingsServiceImpl implements SettingsService {

    private final UserSettingsRepository settingsRepository;
    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;
    private final IntegrationRepository integrationRepository;
    private final DtoMapper dtoMapper;

    public SettingsServiceImpl(UserSettingsRepository settingsRepository,
                               UserRepository userRepository,
                               ActivityRepository activityRepository,
                               IntegrationRepository integrationRepository,
                               DtoMapper dtoMapper) {
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
        this.integrationRepository = integrationRepository;
        this.dtoMapper = dtoMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public UserSettingsResponse getSettings(Long userId) {
        UserSettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
                    return settingsRepository.save(new UserSettings(user));
                });

        return dtoMapper.toUserSettingsResponse(settings);
    }

    @Override
    @Transactional
    public UserSettingsResponse updateSettings(Long userId, UpdateSettingsRequest request) {
        UserSettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
                    return new UserSettings(user);
                });

        if (request.getTheme() != null) {
            settings.setTheme(request.getTheme());
        }
        if (request.getEmailNotificationsEnabled() != null) {
            settings.setEmailNotificationsEnabled(request.getEmailNotificationsEnabled());
        }
        if (request.getPushNotificationsEnabled() != null) {
            settings.setPushNotificationsEnabled(request.getPushNotificationsEnabled());
        }

        UserSettings updated = settingsRepository.save(settings);
        return dtoMapper.toUserSettingsResponse(updated);
    }

    @Override
    @Transactional
    public UserSettingsResponse updateNotifications(Long userId, boolean emailEnabled, boolean pushEnabled) {
        UserSettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
                    return new UserSettings(user);
                });

        settings.setEmailNotificationsEnabled(emailEnabled);
        settings.setPushNotificationsEnabled(pushEnabled);

        UserSettings updated = settingsRepository.save(settings);
        return dtoMapper.toUserSettingsResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> exportUserData(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        UserSettings settings = settingsRepository.findByUserId(userId).orElse(null);

        Map<String, Object> exportData = new HashMap<>();
        exportData.put("exportDate", LocalDateTime.now());
        exportData.put("user", dtoMapper.toUserResponse(user));
        exportData.put("settings", dtoMapper.toUserSettingsResponse(settings));
        exportData.put("integrations", integrationRepository.findByUserId(userId)
                .stream().map(dtoMapper::toIntegrationResponse).toList());
        exportData.put("activities", activityRepository.findByUserIdAndIsArchivedFalse(userId, Pageable.unpaged())
                .getContent().stream().map(dtoMapper::toActivityResponse).toList());

        return exportData;
    }
}

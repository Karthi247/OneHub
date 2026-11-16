package com.onehub.mapper;

import com.onehub.dto.*;
import com.onehub.entity.*;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DtoMapper {

    public UserResponse toUserResponse(User user) {
        if (user == null) return null;
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getAccountStatus(),
                user.getCreatedAt()
        );
    }

    public ActivityResponse toActivityResponse(Activity activity) {
        if (activity == null) return null;
        ActivityResponse dto = new ActivityResponse();
        dto.setId(activity.getId());
        dto.setUserId(activity.getUser() != null ? activity.getUser().getId() : null);
        dto.setIntegrationId(activity.getIntegration() != null ? activity.getIntegration().getId() : null);
        dto.setExternalId(activity.getExternalId());
        dto.setTitle(activity.getTitle());
        dto.setDescription(activity.getDescription());
        dto.setCategory(activity.getCategory());
        dto.setSourceName(activity.getSourceName());
        dto.setSourceType(activity.getSourceType());
        dto.setSourceUrl(activity.getSourceUrl());
        dto.setRead(activity.isRead());
        dto.setImportant(activity.isImportant());
        dto.setArchived(activity.isArchived());
        dto.setOccurredAt(activity.getOccurredAt());
        dto.setReceivedAt(activity.getReceivedAt());
        return dto;
    }

    public IntegrationResponse toIntegrationResponse(Integration integration) {
        if (integration == null) return null;
        IntegrationResponse dto = new IntegrationResponse();
        dto.setId(integration.getId());
        dto.setProvider(integration.getProvider());
        dto.setDisplayName(integration.getDisplayName());
        dto.setConnectionStatus(integration.getConnectionStatus());
        dto.setProviderAccountId(integration.getProviderAccountId());
        dto.setTokenExpiresAt(integration.getTokenExpiresAt());
        dto.setLastSyncedAt(integration.getLastSyncedAt());
        dto.setLastError(integration.getLastError());
        return dto;
    }

    public UserSettingsResponse toUserSettingsResponse(UserSettings settings) {
        if (settings == null) return null;
        UserSettingsResponse dto = new UserSettingsResponse();
        dto.setId(settings.getId());
        dto.setUserId(settings.getUser() != null ? settings.getUser().getId() : null);
        dto.setTheme(settings.getTheme());
        dto.setEmailNotificationsEnabled(settings.isEmailNotificationsEnabled());
        dto.setPushNotificationsEnabled(settings.isPushNotificationsEnabled());
        return dto;
    }

    public <E, D> PagedResponse<D> toPagedResponse(Page<E> page, List<D> dtos) {
        return new PagedResponse<>(
                dtos,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }
}

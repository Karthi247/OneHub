package com.onehub.controller;

import com.onehub.dto.ApiResponse;
import com.onehub.dto.UpdateSettingsRequest;
import com.onehub.dto.UserSettingsResponse;
import com.onehub.security.UserPrincipal;
import com.onehub.service.SettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@Tag(name = "Settings & Preferences", description = "Endpoints for user preferences, appearance, notifications, and privacy export")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    @Operation(summary = "Get user account settings and preferences")
    public ResponseEntity<ApiResponse<UserSettingsResponse>> getSettings(
            @AuthenticationPrincipal UserPrincipal principal) {
        UserSettingsResponse response = settingsService.getSettings(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Settings retrieved successfully", response));
    }

    @PutMapping
    @Operation(summary = "Update user settings (theme, notifications)")
    public ResponseEntity<ApiResponse<UserSettingsResponse>> updateSettings(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody UpdateSettingsRequest request) {
        UserSettingsResponse response = settingsService.updateSettings(principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", response));
    }

    @PutMapping("/notifications")
    @Operation(summary = "Update notification preferences")
    public ResponseEntity<ApiResponse<UserSettingsResponse>> updateNotifications(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "true") boolean emailNotifications,
            @RequestParam(defaultValue = "false") boolean pushNotifications) {
        UserSettingsResponse response = settingsService.updateNotifications(principal.getId(), emailNotifications, pushNotifications);
        return ResponseEntity.ok(ApiResponse.success("Notification preferences updated", response));
    }

    @GetMapping("/privacy")
    @Operation(summary = "Export all user data in JSON format for privacy compliance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPrivacyData(
            @AuthenticationPrincipal UserPrincipal principal) {
        Map<String, Object> export = settingsService.exportUserData(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("User data export generated successfully", export));
    }
}

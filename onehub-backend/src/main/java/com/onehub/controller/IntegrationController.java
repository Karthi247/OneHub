package com.onehub.controller;

import com.onehub.dto.ApiResponse;
import com.onehub.dto.ConnectIntegrationRequest;
import com.onehub.dto.IntegrationResponse;
import com.onehub.security.UserPrincipal;
import com.onehub.service.IntegrationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/integrations")
@Tag(name = "Integrations Directory", description = "Endpoints for connecting, syncing, and managing external digital service providers")
public class IntegrationController {

    private final IntegrationService integrationService;

    public IntegrationController(IntegrationService integrationService) {
        this.integrationService = integrationService;
    }

    @GetMapping
    @Operation(summary = "Get full integrations directory with current user connection statuses")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getIntegrations(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Map<String, Object>> directory = integrationService.getIntegrations(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Integrations directory retrieved", directory));
    }

    @GetMapping("/status")
    @Operation(summary = "Get overall integration connection statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getIntegrationStatus(
            @AuthenticationPrincipal UserPrincipal principal) {
        Map<String, Object> status = integrationService.getIntegrationStatus(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Integration status retrieved", status));
    }

    @GetMapping("/{provider}")
    @Operation(summary = "Get specific integration connection details")
    public ResponseEntity<ApiResponse<IntegrationResponse>> getIntegration(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String provider) {
        IntegrationResponse response = integrationService.getIntegration(principal.getId(), provider);
        return ResponseEntity.ok(ApiResponse.success("Integration details retrieved", response));
    }

    @PostMapping("/{provider}/connect")
    @Operation(summary = "Connect or update an integration credentials")
    public ResponseEntity<ApiResponse<IntegrationResponse>> connectIntegration(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String provider,
            @Valid @RequestBody ConnectIntegrationRequest request) {
        IntegrationResponse response = integrationService.connectIntegration(principal.getId(), provider, request);
        return ResponseEntity.ok(ApiResponse.success("Integration connected successfully", response));
    }

    @GetMapping("/{provider}/callback")
    @Operation(summary = "OAuth callback landing endpoint for provider redirects")
    public ResponseEntity<ApiResponse<Map<String, String>>> handleOAuthCallback(
            @PathVariable String provider,
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error) {
        // Return structured guidance for OAuth flow completion
        if (error != null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("OAuth error received: " + error));
        }
        return ResponseEntity.ok(ApiResponse.success("OAuth authorization callback received for " + provider,
                Map.of("provider", provider, "codeReceived", String.valueOf(code != null))));
    }

    @DeleteMapping("/{provider}/disconnect")
    @Operation(summary = "Disconnect an integration and wipe encrypted tokens")
    public ResponseEntity<ApiResponse<Void>> disconnectIntegration(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String provider) {
        integrationService.disconnectIntegration(principal.getId(), provider);
        return ResponseEntity.ok(ApiResponse.success("Integration disconnected successfully"));
    }

    @PostMapping("/{provider}/sync")
    @Operation(summary = "Trigger on-demand synchronization for a connected provider")
    public ResponseEntity<ApiResponse<IntegrationResponse>> syncIntegration(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String provider) {
        IntegrationResponse response = integrationService.syncIntegration(principal.getId(), provider);
        return ResponseEntity.ok(ApiResponse.success("Synchronization started successfully", response));
    }
}

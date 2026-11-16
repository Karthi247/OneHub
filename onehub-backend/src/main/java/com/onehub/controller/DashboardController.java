package com.onehub.controller;

import com.onehub.dto.ActivityDistributionResponse;
import com.onehub.dto.ActivityResponse;
import com.onehub.dto.ApiResponse;
import com.onehub.dto.DashboardSummaryResponse;
import com.onehub.security.UserPrincipal;
import com.onehub.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard", description = "Endpoints for summary metrics, statistics, and aggregated views")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    @Operation(summary = "Get overall dashboard summary and statistics")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> getSummary(
            @AuthenticationPrincipal UserPrincipal principal) {
        DashboardSummaryResponse response = dashboardService.getSummary(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Dashboard summary retrieved successfully", response));
    }

    @GetMapping("/recent-activities")
    @Operation(summary = "Get recent activities for dashboard view")
    public ResponseEntity<ApiResponse<List<ActivityResponse>>> getRecentActivities(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<ActivityResponse> response = dashboardService.getRecentActivities(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Recent dashboard activities retrieved", response));
    }

    @GetMapping("/important")
    @Operation(summary = "Get important updates for dashboard view")
    public ResponseEntity<ApiResponse<List<ActivityResponse>>> getImportantActivities(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<ActivityResponse> response = dashboardService.getImportantActivities(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Important dashboard activities retrieved", response));
    }

    @GetMapping("/activity-distribution")
    @Operation(summary = "Get distribution of activities across categories and sources")
    public ResponseEntity<ApiResponse<ActivityDistributionResponse>> getActivityDistribution(
            @AuthenticationPrincipal UserPrincipal principal) {
        ActivityDistributionResponse response = dashboardService.getActivityDistribution(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Activity distribution retrieved successfully", response));
    }
}

package com.onehub.controller;

import com.onehub.dto.*;
import com.onehub.security.UserPrincipal;
import com.onehub.service.ActivityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/activities")
@Tag(name = "Activity Management", description = "Endpoints for activities, searching, filtering, and status updates")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @GetMapping
    @Operation(summary = "Get paginated, filtered activities")
    public ResponseEntity<ApiResponse<PagedResponse<ActivityResponse>>> getActivities(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) Boolean isRead,
            @RequestParam(required = false) Boolean isImportant,
            @RequestParam(required = false, defaultValue = "false") Boolean isArchived,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size,
            @RequestParam(defaultValue = "occurredAt,desc") String sort) {

        String[] sortParts = sort.split(",");
        String sortField = sortParts[0];
        Sort.Direction direction = (sortParts.length > 1 && sortParts[1].equalsIgnoreCase("asc"))
                ? Sort.Direction.ASC : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortField));
        PagedResponse<ActivityResponse> activities = activityService.getActivities(
                principal.getId(), isArchived, category, source, isRead, isImportant, startDate, endDate, q, pageable);

        return ResponseEntity.ok(ApiResponse.success("Activities retrieved successfully", activities));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get activity details by ID")
    public ResponseEntity<ApiResponse<ActivityResponse>> getActivityById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        ActivityResponse response = activityService.getActivityById(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Activity retrieved successfully", response));
    }

    @GetMapping("/recent")
    @Operation(summary = "Get top 10 recent activities")
    public ResponseEntity<ApiResponse<List<ActivityResponse>>> getRecentActivities(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<ActivityResponse> activities = activityService.getRecentActivities(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Recent activities retrieved successfully", activities));
    }

    @GetMapping("/important")
    @Operation(summary = "Get paginated important activities")
    public ResponseEntity<ApiResponse<PagedResponse<ActivityResponse>>> getImportantActivities(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "occurredAt"));
        PagedResponse<ActivityResponse> activities = activityService.getImportantActivities(principal.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success("Important activities retrieved successfully", activities));
    }

    @GetMapping("/unread")
    @Operation(summary = "Get paginated unread activities")
    public ResponseEntity<ApiResponse<PagedResponse<ActivityResponse>>> getUnreadActivities(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "occurredAt"));
        PagedResponse<ActivityResponse> activities = activityService.getUnreadActivities(principal.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success("Unread activities retrieved successfully", activities));
    }

    @GetMapping("/category/{category}")
    @Operation(summary = "Get paginated activities by category")
    public ResponseEntity<ApiResponse<PagedResponse<ActivityResponse>>> getActivitiesByCategory(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "occurredAt"));
        PagedResponse<ActivityResponse> activities = activityService.getActivitiesByCategory(principal.getId(), category, pageable);
        return ResponseEntity.ok(ApiResponse.success("Activities retrieved for category: " + category, activities));
    }

    @GetMapping("/source/{source}")
    @Operation(summary = "Get paginated activities by source name")
    public ResponseEntity<ApiResponse<PagedResponse<ActivityResponse>>> getActivitiesBySource(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String source,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "occurredAt"));
        PagedResponse<ActivityResponse> activities = activityService.getActivitiesBySource(principal.getId(), source, pageable);
        return ResponseEntity.ok(ApiResponse.success("Activities retrieved for source: " + source, activities));
    }

    @PostMapping
    @Operation(summary = "Create a custom activity")
    public ResponseEntity<ApiResponse<ActivityResponse>> createActivity(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateActivityRequest request) {
        ActivityResponse response = activityService.createActivity(principal.getId(), request);
        return new ResponseEntity<>(ApiResponse.success("Activity created successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an activity")
    public ResponseEntity<ApiResponse<ActivityResponse>> updateActivity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateActivityRequest request) {
        ActivityResponse response = activityService.updateActivity(id, principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Activity updated successfully", response));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Toggle activity read/unread status")
    public ResponseEntity<ApiResponse<ActivityResponse>> markAsRead(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "true") boolean isRead) {
        ActivityResponse response = activityService.markAsRead(id, principal.getId(), isRead);
        return ResponseEntity.ok(ApiResponse.success("Activity read status updated", response));
    }

    @PatchMapping("/{id}/important")
    @Operation(summary = "Toggle activity important status")
    public ResponseEntity<ApiResponse<ActivityResponse>> markAsImportant(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "true") boolean isImportant) {
        ActivityResponse response = activityService.markAsImportant(id, principal.getId(), isImportant);
        return ResponseEntity.ok(ApiResponse.success("Activity importance status updated", response));
    }

    @PatchMapping("/{id}/archive")
    @Operation(summary = "Toggle activity archive status")
    public ResponseEntity<ApiResponse<ActivityResponse>> archiveActivity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestParam(defaultValue = "true") boolean isArchived) {
        ActivityResponse response = activityService.archiveActivity(id, principal.getId(), isArchived);
        return ResponseEntity.ok(ApiResponse.success("Activity archive status updated", response));
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Mark all unread activities as read")
    public ResponseEntity<ApiResponse<Void>> markAllAsRead(@AuthenticationPrincipal UserPrincipal principal) {
        activityService.markAllAsRead(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("All activities marked as read"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an activity permanently")
    public ResponseEntity<ApiResponse<Void>> deleteActivity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        activityService.deleteActivity(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Activity deleted successfully"));
    }

    @DeleteMapping("/archive")
    @Operation(summary = "Permanently delete all archived activities")
    public ResponseEntity<ApiResponse<Void>> deleteArchivedActivities(@AuthenticationPrincipal UserPrincipal principal) {
        activityService.deleteArchivedActivities(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Archived activities cleared successfully"));
    }
}

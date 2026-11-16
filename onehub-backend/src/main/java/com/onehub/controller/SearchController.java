package com.onehub.controller;

import com.onehub.dto.ActivityResponse;
import com.onehub.dto.ApiResponse;
import com.onehub.dto.PagedResponse;
import com.onehub.security.UserPrincipal;
import com.onehub.service.ActivityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
@Tag(name = "Global Search", description = "Global activity search across titles, descriptions, categories, and sources")
public class SearchController {

    private final ActivityService activityService;

    public SearchController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @GetMapping
    @Operation(summary = "Search user activities by query keyword")
    public ResponseEntity<ApiResponse<PagedResponse<ActivityResponse>>> search(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "q", defaultValue = "") String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "occurredAt"));
        PagedResponse<ActivityResponse> results = activityService.getActivities(
                principal.getId(), false, null, null, null, null, null, null, query, pageable);

        return ResponseEntity.ok(ApiResponse.success("Search results for: " + query, results));
    }
}

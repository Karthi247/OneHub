package com.onehub.service;

import com.onehub.dto.ActivityDistributionResponse;
import com.onehub.dto.ActivityResponse;
import com.onehub.dto.DashboardSummaryResponse;

import java.util.List;

public interface DashboardService {
    DashboardSummaryResponse getSummary(Long userId);
    List<ActivityResponse> getRecentActivities(Long userId);
    List<ActivityResponse> getImportantActivities(Long userId);
    ActivityDistributionResponse getActivityDistribution(Long userId);
}

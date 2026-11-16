package com.onehub.service;

import com.onehub.dto.ActivityDistributionResponse;
import com.onehub.dto.ActivityResponse;
import com.onehub.dto.DashboardSummaryResponse;
import com.onehub.mapper.DtoMapper;
import com.onehub.repository.ActivityRepository;
import com.onehub.repository.IntegrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardServiceImpl implements DashboardService {

    private final ActivityRepository activityRepository;
    private final IntegrationRepository integrationRepository;
    private final DtoMapper dtoMapper;

    public DashboardServiceImpl(ActivityRepository activityRepository,
                                IntegrationRepository integrationRepository,
                                DtoMapper dtoMapper) {
        this.activityRepository = activityRepository;
        this.integrationRepository = integrationRepository;
        this.dtoMapper = dtoMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(Long userId) {
        long totalActivities = activityRepository.countByUserIdAndIsArchivedFalse(userId);
        long unreadActivities = activityRepository.countByUserIdAndIsReadFalseAndIsArchivedFalse(userId);
        long importantActivities = activityRepository.countByUserIdAndIsImportantTrueAndIsArchivedFalse(userId);
        long connectedIntegrations = integrationRepository.countByUserIdAndConnectionStatus(userId, "CONNECTED");

        Map<String, Long> categoryMap = getCategoryCounts(userId);
        Map<String, Long> sourceMap = getSourceCounts(userId);

        return new DashboardSummaryResponse(
                totalActivities,
                unreadActivities,
                importantActivities,
                connectedIntegrations,
                categoryMap,
                sourceMap
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<ActivityResponse> getRecentActivities(Long userId) {
        return activityRepository.findTop10ByUserIdAndIsArchivedFalseOrderByOccurredAtDesc(userId)
                .stream()
                .map(dtoMapper::toActivityResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ActivityResponse> getImportantActivities(Long userId) {
        return activityRepository.findTop10ByUserIdAndIsImportantTrueAndIsArchivedFalseOrderByOccurredAtDesc(userId)
                .stream()
                .map(dtoMapper::toActivityResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ActivityDistributionResponse getActivityDistribution(Long userId) {
        return new ActivityDistributionResponse(getCategoryCounts(userId), getSourceCounts(userId));
    }

    private Map<String, Long> getCategoryCounts(Long userId) {
        Map<String, Long> result = new HashMap<>();
        List<Object[]> rows = activityRepository.countActivitiesByCategory(userId);
        for (Object[] row : rows) {
            String category = (String) row[0];
            Long count = ((Number) row[1]).longValue();
            result.put(category, count);
        }
        return result;
    }

    private Map<String, Long> getSourceCounts(Long userId) {
        Map<String, Long> result = new HashMap<>();
        List<Object[]> rows = activityRepository.countActivitiesBySource(userId);
        for (Object[] row : rows) {
            String source = (String) row[0];
            Long count = ((Number) row[1]).longValue();
            result.put(source, count);
        }
        return result;
    }
}

package com.onehub.service;

import com.onehub.dto.*;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

public interface ActivityService {
    PagedResponse<ActivityResponse> getActivities(Long userId, Boolean isArchived, String category,
                                                  String sourceName, Boolean isRead, Boolean isImportant,
                                                  LocalDateTime startDate, LocalDateTime endDate,
                                                  String query, Pageable pageable);

    ActivityResponse getActivityById(Long id, Long userId);

    List<ActivityResponse> getRecentActivities(Long userId);

    PagedResponse<ActivityResponse> getImportantActivities(Long userId, Pageable pageable);

    PagedResponse<ActivityResponse> getUnreadActivities(Long userId, Pageable pageable);

    PagedResponse<ActivityResponse> getActivitiesByCategory(Long userId, String category, Pageable pageable);

    PagedResponse<ActivityResponse> getActivitiesBySource(Long userId, String sourceName, Pageable pageable);

    ActivityResponse createActivity(Long userId, CreateActivityRequest request);

    ActivityResponse updateActivity(Long id, Long userId, UpdateActivityRequest request);

    ActivityResponse markAsRead(Long id, Long userId, boolean isRead);

    ActivityResponse markAsImportant(Long id, Long userId, boolean isImportant);

    ActivityResponse archiveActivity(Long id, Long userId, boolean isArchived);

    void markAllAsRead(Long userId);

    void deleteActivity(Long id, Long userId);

    void deleteArchivedActivities(Long userId);

    void seedDemoDataIfEmpty(Long userId);
}

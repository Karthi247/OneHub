package com.onehub.service;

import com.onehub.dto.*;
import com.onehub.entity.Activity;
import com.onehub.entity.User;
import com.onehub.exception.ResourceNotFoundException;
import com.onehub.mapper.DtoMapper;
import com.onehub.repository.ActivityRepository;
import com.onehub.repository.IntegrationRepository;
import com.onehub.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ActivityServiceImpl implements ActivityService {

    private final ActivityRepository activityRepository;
    private final UserRepository userRepository;
    private final IntegrationRepository integrationRepository;
    private final DtoMapper dtoMapper;

    public ActivityServiceImpl(ActivityRepository activityRepository,
                               UserRepository userRepository,
                               IntegrationRepository integrationRepository,
                               DtoMapper dtoMapper) {
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
        this.integrationRepository = integrationRepository;
        this.dtoMapper = dtoMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ActivityResponse> getActivities(Long userId, Boolean isArchived, String category,
                                                         String sourceName, Boolean isRead, Boolean isImportant,
                                                         LocalDateTime startDate, LocalDateTime endDate,
                                                         String query, Pageable pageable) {
        Page<Activity> page = activityRepository.filterActivities(
                userId, isArchived, category, sourceName, isRead, isImportant, startDate, endDate, query, pageable
        );

        List<ActivityResponse> dtos = page.getContent().stream()
                .map(dtoMapper::toActivityResponse)
                .toList();

        return dtoMapper.toPagedResponse(page, dtos);
    }

    @Override
    @Transactional(readOnly = true)
    public ActivityResponse getActivityById(Long id, Long userId) {
        Activity activity = activityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));
        return dtoMapper.toActivityResponse(activity);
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
    public PagedResponse<ActivityResponse> getImportantActivities(Long userId, Pageable pageable) {
        Page<Activity> page = activityRepository.findByUserIdAndIsImportantTrueAndIsArchivedFalse(userId, pageable);
        List<ActivityResponse> dtos = page.getContent().stream().map(dtoMapper::toActivityResponse).toList();
        return dtoMapper.toPagedResponse(page, dtos);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ActivityResponse> getUnreadActivities(Long userId, Pageable pageable) {
        Page<Activity> page = activityRepository.findByUserIdAndIsReadFalseAndIsArchivedFalse(userId, pageable);
        List<ActivityResponse> dtos = page.getContent().stream().map(dtoMapper::toActivityResponse).toList();
        return dtoMapper.toPagedResponse(page, dtos);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ActivityResponse> getActivitiesByCategory(Long userId, String category, Pageable pageable) {
        Page<Activity> page = activityRepository.findByUserIdAndCategoryAndIsArchivedFalse(userId, category, pageable);
        List<ActivityResponse> dtos = page.getContent().stream().map(dtoMapper::toActivityResponse).toList();
        return dtoMapper.toPagedResponse(page, dtos);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<ActivityResponse> getActivitiesBySource(Long userId, String sourceName, Pageable pageable) {
        Page<Activity> page = activityRepository.findByUserIdAndSourceNameAndIsArchivedFalse(userId, sourceName, pageable);
        List<ActivityResponse> dtos = page.getContent().stream().map(dtoMapper::toActivityResponse).toList();
        return dtoMapper.toPagedResponse(page, dtos);
    }

    @Override
    @Transactional
    public ActivityResponse createActivity(Long userId, CreateActivityRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Activity activity = new Activity();
        activity.setUser(user);
        activity.setTitle(request.getTitle());
        activity.setDescription(request.getDescription());
        activity.setCategory(request.getCategory().toLowerCase());
        activity.setSourceName(request.getSourceName());
        activity.setSourceType(request.getSourceType() != null ? request.getSourceType() : "CUSTOM");
        activity.setSourceUrl(request.getSourceUrl());
        activity.setExternalId(request.getExternalId());
        activity.setImportant(request.isImportant());
        activity.setOccurredAt(request.getOccurredAt() != null ? request.getOccurredAt() : LocalDateTime.now());
        activity.setReceivedAt(LocalDateTime.now());

        if (request.getIntegrationId() != null) {
            var integration = integrationRepository.findById(request.getIntegrationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Integration not found with id: " + request.getIntegrationId()));
            if (!integration.getUser().getId().equals(userId)) {
                throw new com.onehub.exception.ForbiddenException("Integration does not belong to the authenticated user");
            }
            activity.setIntegration(integration);
        }

        Activity saved = activityRepository.save(activity);
        return dtoMapper.toActivityResponse(saved);
    }

    @Override
    @Transactional
    public ActivityResponse updateActivity(Long id, Long userId, UpdateActivityRequest request) {
        Activity activity = activityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));

        if (request.getTitle() != null) activity.setTitle(request.getTitle());
        if (request.getDescription() != null) activity.setDescription(request.getDescription());
        if (request.getCategory() != null) activity.setCategory(request.getCategory().toLowerCase());
        if (request.getSourceUrl() != null) activity.setSourceUrl(request.getSourceUrl());
        if (request.getIsRead() != null) activity.setRead(request.getIsRead());
        if (request.getIsImportant() != null) activity.setImportant(request.getIsImportant());
        if (request.getIsArchived() != null) activity.setArchived(request.getIsArchived());

        Activity updated = activityRepository.save(activity);
        return dtoMapper.toActivityResponse(updated);
    }

    @Override
    @Transactional
    public ActivityResponse markAsRead(Long id, Long userId, boolean isRead) {
        Activity activity = activityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));
        activity.setRead(isRead);
        Activity updated = activityRepository.save(activity);
        return dtoMapper.toActivityResponse(updated);
    }

    @Override
    @Transactional
    public ActivityResponse markAsImportant(Long id, Long userId, boolean isImportant) {
        Activity activity = activityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));
        activity.setImportant(isImportant);
        Activity updated = activityRepository.save(activity);
        return dtoMapper.toActivityResponse(updated);
    }

    @Override
    @Transactional
    public ActivityResponse archiveActivity(Long id, Long userId, boolean isArchived) {
        Activity activity = activityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));
        activity.setArchived(isArchived);
        Activity updated = activityRepository.save(activity);
        return dtoMapper.toActivityResponse(updated);
    }

    @Override
    @Transactional
    public void markAllAsRead(Long userId) {
        List<Activity> unreadList = activityRepository.findByUserIdAndIsReadFalseAndIsArchivedFalse(userId, Pageable.unpaged()).getContent();
        for (Activity a : unreadList) {
            a.setRead(true);
        }
        activityRepository.saveAll(unreadList);
    }

    @Override
    @Transactional
    public void deleteActivity(Long id, Long userId) {
        Activity activity = activityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity not found with id: " + id));
        activityRepository.delete(activity);
    }

    @Override
    @Transactional
    public void deleteArchivedActivities(Long userId) {
        Page<Activity> archived = activityRepository.filterActivities(userId, true, null, null, null, null, null, null, null, Pageable.unpaged());
        activityRepository.deleteAll(archived.getContent());
    }

    @Override
    @Transactional
    public void seedDemoDataIfEmpty(Long userId) {
        long count = activityRepository.countByUserIdAndIsArchivedFalse(userId);
        if (count > 0) {
            return;
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        LocalDateTime now = LocalDateTime.now();
        List<Activity> demoActivities = new ArrayList<>();

        // GitHub activities
        demoActivities.add(createDemoActivity(user, "Pull Request #42 Approved: Auth Refactoring",
                "PR #42 'Implement Refresh Token Rotation and BCrypt Hashing' has been approved and merged into main.",
                "developer", "GitHub", "GIT", "https://github.com/onehub/onehub-web/pull/42", false, true, now.minusMinutes(14)));

        demoActivities.add(createDemoActivity(user, "New Issue #108: Docker compose healthcheck timeout",
                "Issue opened by @sarah_dev: 'Database healthcheck needs interval adjustment on Windows hosts'.",
                "developer", "GitHub", "GIT", "https://github.com/onehub/onehub-web/issues/108", true, false, now.minusHours(2)));

        // Gmail activities
        demoActivities.add(createDemoActivity(user, "Client Brief: Q4 Digital Transformation Roadmap",
                "From: alexandra@acme-corp.com — Please find attached the finalised scope document for the Q4 launch.",
                "communication", "Gmail", "EMAIL", "https://mail.google.com", false, true, now.minusMinutes(35)));

        demoActivities.add(createDemoActivity(user, "Weekly Engineering Digest & Release Notes",
                "From: newsletter@techinsights.io — This week: Java 21 LTS adoption metrics and React 19 architecture patterns.",
                "communication", "Gmail", "EMAIL", "https://mail.google.com", true, false, now.minusHours(5)));

        // Calendar activities
        demoActivities.add(createDemoActivity(user, "Upcoming Meeting: OneHub Architecture Review",
                "Scheduled for Today at 3:30 PM UTC with the Core Engineering Team in Google Meet.",
                "calendar", "Google Calendar", "CALENDAR", "https://calendar.google.com", false, true, now.minusMinutes(50)));

        demoActivities.add(createDemoActivity(user, "Quarterly Sprint Planning Session",
                "Sprint 24 kickoff meeting scheduled for tomorrow at 10:00 AM UTC.",
                "calendar", "Google Calendar", "CALENDAR", "https://calendar.google.com", true, false, now.minusHours(8)));

        // Google Drive activities
        demoActivities.add(createDemoActivity(user, "Shared Document: Product_Requirements_Document_v1.0.pdf",
                "Michael Chen shared 'Product_Requirements_Document_v1.0.pdf' with edit permissions.",
                "files", "Google Drive", "STORAGE", "https://drive.google.com", false, false, now.minusHours(3)));

        // Shopping activities
        demoActivities.add(createDemoActivity(user, "Package Dispatched: Ergonomic Mechanical Keyboard",
                "Order #402-882194 has been shipped via DHL Express. Estimated arrival: Tomorrow before 5 PM.",
                "shopping", "Amazon", "SHOPPING", "https://amazon.com/orders", false, true, now.minusHours(4)));

        // Telegram activities
        demoActivities.add(createDemoActivity(user, "DevOps Channel: Deployment Build #344 Succeeded",
                "Production deployment to cluster eu-west-1 finished with 0 errors across 4 microservices.",
                "communication", "Telegram", "CHAT", "https://web.telegram.org", true, false, now.minusHours(6)));

        // RSS Web activities
        demoActivities.add(createDemoActivity(user, "Spring Boot 3.3 Release & Virtual Threads Best Practices",
                "Spring Blog: How Spring Boot 3.3 utilizes Java 21 Project Loom virtual threads for high-throughput I/O.",
                "web", "RSS / Spring Blog", "RSS", "https://spring.io/blog", false, false, now.minusHours(7)));

        demoActivities.add(createDemoActivity(user, "Hacker News: Building Scalable Full-Stack Dashboards",
                "Discussion with 412 comments on architecting unified event-driven web applications.",
                "web", "Hacker News RSS", "RSS", "https://news.ycombinator.com", true, false, now.minusHours(12)));

        // Social activities
        demoActivities.add(createDemoActivity(user, "LinkedIn: 5 new profile views this week",
                "Senior Recruiters from Tech Ventures and Cloud Systems viewed your developer profile.",
                "social", "LinkedIn", "SOCIAL", "https://linkedin.com", true, false, now.minusHours(18)));

        activityRepository.saveAll(demoActivities);
    }

    private Activity createDemoActivity(User user, String title, String description,
                                       String category, String sourceName, String sourceType,
                                       String sourceUrl, boolean isRead, boolean isImportant,
                                       LocalDateTime occurredAt) {
        Activity a = new Activity();
        a.setUser(user);
        a.setTitle(title);
        a.setDescription(description);
        a.setCategory(category.toLowerCase());
        a.setSourceName(sourceName);
        a.setSourceType(sourceType);
        a.setSourceUrl(sourceUrl);
        a.setRead(isRead);
        a.setImportant(isImportant);
        a.setArchived(false);
        a.setOccurredAt(occurredAt);
        a.setReceivedAt(occurredAt);
        a.setExternalId("demo-" + System.nanoTime() + "-" + (int)(Math.random() * 1000));
        return a;
    }
}

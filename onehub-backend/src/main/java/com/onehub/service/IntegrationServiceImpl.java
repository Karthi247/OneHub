package com.onehub.service;

import com.onehub.dto.ConnectIntegrationRequest;
import com.onehub.dto.IntegrationResponse;
import com.onehub.entity.Integration;
import com.onehub.entity.User;
import com.onehub.exception.BadRequestException;
import com.onehub.exception.ResourceNotFoundException;
import com.onehub.integration.GitHubIntegrationService;
import com.onehub.integration.GmailIntegrationService;
import com.onehub.integration.RssIntegrationService;
import com.onehub.mapper.DtoMapper;
import com.onehub.repository.IntegrationRepository;
import com.onehub.repository.UserRepository;
import com.onehub.security.AesEncryptionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class IntegrationServiceImpl implements IntegrationService {

    private static final Logger logger = LoggerFactory.getLogger(IntegrationServiceImpl.class);

    private final IntegrationRepository integrationRepository;
    private final UserRepository userRepository;
    private final AesEncryptionService encryptionService;
    private final RssIntegrationService rssIntegrationService;
    private final GitHubIntegrationService gitHubIntegrationService;
    private final GmailIntegrationService gmailIntegrationService;
    private final DtoMapper dtoMapper;

    // Supported Directory Providers definition
    private static final List<ProviderMeta> SUPPORTED_PROVIDERS = List.of(
            new ProviderMeta("rss", "RSS / Atom Feeds", "Subscribe to RSS and Atom feeds from blogs, news, and releases", "CONNECTED_OR_READY", List.of("Read Feeds", "Auto Deduplication")),
            new ProviderMeta("github", "GitHub", "Monitor repositories, issues, pull requests, and code activity", "AVAILABLE", List.of("Read Issues", "Read PRs", "Repository Updates")),
            new ProviderMeta("gmail", "Gmail", "Receive recent inbox messages using a separate Google OAuth grant", "DISCONNECTED", List.of("Read Messages", "Thread Tracking")),
            new ProviderMeta("google_calendar", "Google Calendar", "Sync upcoming meetings, schedules, and event reminders", "REQUIRES_CONFIG", List.of("Upcoming Events", "Meeting Alerts")),
            new ProviderMeta("google_drive", "Google Drive", "Track shared documents, file edits, and cloud storage activity", "REQUIRES_CONFIG", List.of("File Updates", "Shared Docs")),
            new ProviderMeta("telegram", "Telegram", "Connect Telegram Bot webhook for real-time notifications and alerts", "REQUIRES_CONFIG", List.of("Channel Updates", "Direct Alerts")),
            new ProviderMeta("microsoft_outlook", "Microsoft Outlook", "Enterprise email and calendar sync with Microsoft Graph", "COMING_SOON", List.of("Email Sync", "Calendar Sync")),
            new ProviderMeta("discord", "Discord", "Monitor Discord server announcements and project webhooks", "COMING_SOON", List.of("Server Webhooks", "Channel Alerts")),
            new ProviderMeta("linkedin", "LinkedIn", "Track professional network notifications, profile views, and messages", "COMING_SOON", List.of("Network Updates", "InMail Alerts")),
            new ProviderMeta("amazon", "Amazon", "Track shipment deliveries, order tracking, and purchase updates", "COMING_SOON", List.of("Delivery Tracking", "Order Status"))
    );

    public IntegrationServiceImpl(IntegrationRepository integrationRepository,
                                  UserRepository userRepository,
                                  AesEncryptionService encryptionService,
                                  RssIntegrationService rssIntegrationService,
                                  GitHubIntegrationService gitHubIntegrationService,
                                  GmailIntegrationService gmailIntegrationService,
                                  DtoMapper dtoMapper) {
        this.integrationRepository = integrationRepository;
        this.userRepository = userRepository;
        this.encryptionService = encryptionService;
        this.rssIntegrationService = rssIntegrationService;
        this.gitHubIntegrationService = gitHubIntegrationService;
        this.gmailIntegrationService = gmailIntegrationService;
        this.dtoMapper = dtoMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getIntegrations(Long userId) {
        Map<String, Integration> userIntegrations = new HashMap<>();
        integrationRepository.findByUserId(userId).forEach(i -> userIntegrations.put(i.getProvider().toLowerCase(), i));

        List<Map<String, Object>> directory = new ArrayList<>();

        for (ProviderMeta meta : SUPPORTED_PROVIDERS) {
            Map<String, Object> item = new HashMap<>();
            item.put("provider", meta.provider());
            item.put("displayName", meta.displayName());
            item.put("description", meta.description());
            item.put("capabilities", meta.capabilities());

            Integration existing = userIntegrations.get(meta.provider().toLowerCase());
            if (existing != null) {
                item.put("id", existing.getId());
                item.put("status", existing.getConnectionStatus());
                item.put("lastSyncedAt", existing.getLastSyncedAt());
                item.put("lastError", existing.getLastError());
                item.put("providerAccountId", existing.getProviderAccountId());
            } else {
                item.put("id", null);
                item.put("status", meta.defaultStatus());
                item.put("lastSyncedAt", null);
                item.put("lastError", null);
                item.put("providerAccountId", null);
            }
            directory.add(item);
        }

        return directory;
    }

    @Override
    @Transactional(readOnly = true)
    public IntegrationResponse getIntegration(Long userId, String provider) {
        Integration integration = integrationRepository.findByUserIdAndProvider(userId, provider.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Integration not found for provider: " + provider));
        return dtoMapper.toIntegrationResponse(integration);
    }

    @Override
    @Transactional
    public IntegrationResponse connectIntegration(Long userId, String provider, ConnectIntegrationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        String prov = provider.toLowerCase();
        if ("gmail".equals(prov)) {
            throw new BadRequestException("Gmail must be connected through its secure Google authorization flow");
        }
        Integration integration = integrationRepository.findByUserIdAndProvider(userId, prov)
                .orElseGet(() -> {
                    Integration i = new Integration(user, prov, request.getDisplayName() != null ? request.getDisplayName() : prov);
                    return i;
                });

        if (request.getDisplayName() != null) {
            integration.setDisplayName(request.getDisplayName());
        }

        if (request.getAccessToken() != null && !request.getAccessToken().isBlank()) {
            integration.setAccessTokenEncrypted(encryptionService.encrypt(request.getAccessToken()));
        }

        if (request.getRefreshToken() != null && !request.getRefreshToken().isBlank()) {
            integration.setRefreshTokenEncrypted(encryptionService.encrypt(request.getRefreshToken()));
        }

        if (request.getProviderAccountId() != null) {
            integration.setProviderAccountId(request.getProviderAccountId());
        }

        integration.setConnectionStatus("CONNECTED");
        integration.setLastError(null);
        integration.setLastSyncedAt(LocalDateTime.now());

        Integration saved = integrationRepository.save(integration);

        // Run initial synchronization if applicable
        try {
            triggerSync(saved, request);
        } catch (Exception e) {
            logger.warn("Initial sync encountered an issue: {}", e.getMessage());
            saved.setLastError(e.getMessage());
            integrationRepository.save(saved);
        }

        return dtoMapper.toIntegrationResponse(saved);
    }

    @Override
    @Transactional
    public void disconnectIntegration(Long userId, String provider) {
        if ("gmail".equalsIgnoreCase(provider)) {
            gmailIntegrationService.disconnect(userId);
            return;
        }
        Integration integration = integrationRepository.findByUserIdAndProvider(userId, provider.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Integration not found for provider: " + provider));

        integration.setConnectionStatus("DISCONNECTED");
        integration.setAccessTokenEncrypted(null);
        integration.setRefreshTokenEncrypted(null);
        integration.setLastError(null);
        integrationRepository.save(integration);
    }

    @Override
    @Transactional
    public IntegrationResponse syncIntegration(Long userId, String provider) {
        if ("gmail".equalsIgnoreCase(provider)) {
            gmailIntegrationService.syncUser(userId);
            Integration gmail = integrationRepository.findByUserIdAndProvider(userId, "gmail")
                    .orElseThrow(() -> new ResourceNotFoundException("Integration not found for provider: gmail"));
            return dtoMapper.toIntegrationResponse(gmail);
        }
        Integration integration = integrationRepository.findByUserIdAndProvider(userId, provider.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("Integration not found for provider: " + provider));

        if (!"CONNECTED".equalsIgnoreCase(integration.getConnectionStatus())) {
            throw new BadRequestException("Integration is not connected");
        }

        triggerSync(integration, null);
        integration.setLastSyncedAt(LocalDateTime.now());
        integrationRepository.save(integration);

        return dtoMapper.toIntegrationResponse(integration);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getIntegrationStatus(Long userId) {
        long connected = integrationRepository.countByUserIdAndConnectionStatus(userId, "CONNECTED");
        Map<String, Object> status = new HashMap<>();
        status.put("connectedCount", connected);
        status.put("totalSupported", SUPPORTED_PROVIDERS.size());
        return status;
    }

    private void triggerSync(Integration integration, ConnectIntegrationRequest request) {
        String prov = integration.getProvider().toLowerCase();
        if ("rss".equals(prov)) {
            String feedUrl = null;
            if (request != null && request.getConfig() != null && request.getConfig().containsKey("feedUrl")) {
                feedUrl = String.valueOf(request.getConfig().get("feedUrl"));
            } else if (integration.getProviderAccountId() != null) {
                feedUrl = integration.getProviderAccountId();
            }

            if (feedUrl != null && !feedUrl.isBlank()) {
                rssIntegrationService.syncFeed(integration, feedUrl);
            }
        } else if ("github".equals(prov)) {
            String token = encryptionService.decrypt(integration.getAccessTokenEncrypted());
            if (token != null && !token.isBlank()) {
                com.onehub.entity.SyncLog syncLog = gitHubIntegrationService.syncGitHub(integration, token);
                if ("FAILED".equals(syncLog.getStatus())) {
                    String errorMsg = syncLog.getErrorMessage() != null ? syncLog.getErrorMessage() : "GitHub sync failed";
                    logger.warn("GitHub sync failed: {}", errorMsg);
                    integration.setLastError(errorMsg);
                    integrationRepository.save(integration);
                    throw new RuntimeException("GitHub sync failed: " + errorMsg);
                }
                logger.info("GitHub sync completed: fetched={}, created={}", syncLog.getRecordsFetched(), syncLog.getRecordsCreated());
            } else {
                throw new com.onehub.exception.BadRequestException("GitHub access token is missing or empty");
            }
        }
    }

    private record ProviderMeta(String provider, String displayName, String description, String defaultStatus, List<String> capabilities) {}
}

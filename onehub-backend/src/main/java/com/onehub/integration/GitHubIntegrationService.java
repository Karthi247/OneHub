package com.onehub.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.onehub.entity.Activity;
import com.onehub.entity.Integration;
import com.onehub.entity.SyncLog;
import com.onehub.entity.User;
import com.onehub.repository.ActivityRepository;
import com.onehub.repository.SyncLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZonedDateTime;

@Service
public class GitHubIntegrationService {

    private static final Logger logger = LoggerFactory.getLogger(GitHubIntegrationService.class);

    private final ActivityRepository activityRepository;
    private final SyncLogRepository syncLogRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public GitHubIntegrationService(ActivityRepository activityRepository,
                                    SyncLogRepository syncLogRepository,
                                    ObjectMapper objectMapper) {
        this.activityRepository = activityRepository;
        this.syncLogRepository = syncLogRepository;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public SyncLog syncGitHub(Integration integration, String decryptedToken) {
        SyncLog syncLog = new SyncLog(integration, "RUNNING");
        syncLog = syncLogRepository.save(syncLog);

        int fetched = 0;
        int created = 0;

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.github.com/user/issues?filter=all&state=all&per_page=15"))
                    .header("Authorization", "Bearer " + decryptedToken)
                    .header("Accept", "application/vnd.github.v3+json")
                    .header("User-Agent", "OneHub-App")
                    .timeout(Duration.ofSeconds(15))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                JsonNode issues = objectMapper.readTree(response.body());
                User user = integration.getUser();

                for (JsonNode issue : issues) {
                    fetched++;
                    String externalId = "gh-issue-" + issue.path("id").asText();
                    boolean exists = activityRepository.findByUserIdAndSourceNameAndExternalId(
                            user.getId(), "GitHub", externalId).isPresent();

                    if (!exists) {
                        Activity activity = new Activity();
                        activity.setUser(user);
                        activity.setIntegration(integration);
                        activity.setExternalId(externalId);

                        boolean isPr = issue.has("pull_request");
                        String titlePrefix = isPr ? "PR: " : "Issue: ";
                        activity.setTitle(titlePrefix + issue.path("title").asText());

                        String body = issue.path("body").asText("");
                        if (body.length() > 500) {
                            body = body.substring(0, 497) + "...";
                        }
                        activity.setDescription(body);
                        activity.setCategory("developer");
                        activity.setSourceName("GitHub");
                        activity.setSourceType("GIT");
                        activity.setSourceUrl(issue.path("html_url").asText("https://github.com"));

                        String updatedAtStr = issue.path("updated_at").asText();
                        LocalDateTime occurredAt = LocalDateTime.now();
                        try {
                            occurredAt = ZonedDateTime.parse(updatedAtStr).toLocalDateTime();
                        } catch (Exception ignored) {}

                        activity.setOccurredAt(occurredAt);
                        activity.setReceivedAt(LocalDateTime.now());
                        activityRepository.save(activity);
                        created++;
                    }
                }

                syncLog.setStatus("SUCCESS");
            } else {
                syncLog.setStatus("FAILED");
                syncLog.setErrorMessage("GitHub API returned status " + response.statusCode() + ": " + response.body());
            }

            syncLog.setRecordsFetched(fetched);
            syncLog.setRecordsCreated(created);
            syncLog.setCompletedAt(LocalDateTime.now());
            return syncLogRepository.save(syncLog);

        } catch (Exception e) {
            logger.error("Error syncing GitHub activity", e);
            syncLog.setStatus("FAILED");
            syncLog.setErrorMessage(e.getMessage());
            syncLog.setRecordsFetched(fetched);
            syncLog.setRecordsCreated(created);
            syncLog.setCompletedAt(LocalDateTime.now());
            return syncLogRepository.save(syncLog);
        }
    }
}

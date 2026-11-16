package com.onehub.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.onehub.entity.Activity;
import com.onehub.entity.Integration;
import com.onehub.entity.SyncLog;
import com.onehub.entity.User;
import com.onehub.repository.ActivityRepository;
import com.onehub.repository.IntegrationRepository;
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

    private static final String GITHUB_EVENTS_URL = "https://api.github.com/users/%s/received_events?per_page=100";
    private static final String GITHUB_USER_URL = "https://api.github.com/user";
    private static final String GITHUB_NOTIFICATIONS_URL = "https://api.github.com/notifications?per_page=50";
    private static final String GITHUB_ISSUES_URL = "https://api.github.com/issues?filter=all&state=all&per_page=100";
    private static final String GITHUB_USER_REPOS_URL = "https://api.github.com/user/repos?sort=pushed&per_page=10";

    private final ActivityRepository activityRepository;
    private final SyncLogRepository syncLogRepository;
    private final IntegrationRepository integrationRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public GitHubIntegrationService(ActivityRepository activityRepository,
                                    SyncLogRepository syncLogRepository,
                                    IntegrationRepository integrationRepository,
                                    ObjectMapper objectMapper) {
        this.activityRepository = activityRepository;
        this.syncLogRepository = syncLogRepository;
        this.integrationRepository = integrationRepository;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    public SyncLog syncGitHub(Integration integration, String decryptedToken) {
        SyncLog syncLog = new SyncLog(integration, "RUNNING");
        syncLog = syncLogRepository.save(syncLog);

        int totalFetched = 0;
        int totalCreated = 0;

        try {
            // Step 1: Validate token by fetching user profile
            String username = validateTokenAndGetUsername(decryptedToken);
            if (username == null) {
                syncLog.setStatus("FAILED");
                syncLog.setErrorMessage("Invalid GitHub token – could not authenticate. Please check your Personal Access Token.");
                syncLog.setCompletedAt(LocalDateTime.now());
                integration.setConnectionStatus("ERROR");
                integration.setLastError("Invalid GitHub token");
                integrationRepository.save(integration);
                return syncLogRepository.save(syncLog);
            }

            logger.info("GitHub token validated for user: {}", username);
            integration.setProviderAccountId(username);

            User user = integration.getUser();

            // Step 2: Fetch issues (issues + PRs assigned to the user)
            int[] issueResult = syncIssues(decryptedToken, user, integration);
            totalFetched += issueResult[0];
            totalCreated += issueResult[1];

            // Step 3: Fetch notifications
            int[] notifResult = syncNotifications(decryptedToken, user, integration);
            totalFetched += notifResult[0];
            totalCreated += notifResult[1];

            // Step 4: Fetch recent events (pushes, stars, forks, etc.)
            int[] eventResult = syncEvents(decryptedToken, username, user, integration);
            totalFetched += eventResult[0];
            totalCreated += eventResult[1];

            // Mark success
            syncLog.setStatus("SUCCESS");
            syncLog.setRecordsFetched(totalFetched);
            syncLog.setRecordsCreated(totalCreated);
            syncLog.setCompletedAt(LocalDateTime.now());

            integration.setConnectionStatus("CONNECTED");
            integration.setLastSyncedAt(LocalDateTime.now());
            integration.setLastError(null);
            integrationRepository.save(integration);

            logger.info("GitHub sync completed: fetched={}, created={}", totalFetched, totalCreated);
            return syncLogRepository.save(syncLog);

        } catch (Exception e) {
            logger.error("Error syncing GitHub activity", e);
            syncLog.setStatus("FAILED");
            syncLog.setErrorMessage(e.getMessage());
            syncLog.setRecordsFetched(totalFetched);
            syncLog.setRecordsCreated(totalCreated);
            syncLog.setCompletedAt(LocalDateTime.now());

            integration.setConnectionStatus("ERROR");
            integration.setLastError(e.getMessage());
            integrationRepository.save(integration);

            return syncLogRepository.save(syncLog);
        }
    }

    /**
     * Validates the token by calling GET /user. Returns the login username, or null if invalid.
     */
    private String validateTokenAndGetUsername(String token) {
        try {
            HttpResponse<String> response = sendGitHubRequest(GITHUB_USER_URL, token);

            if (response.statusCode() == 200) {
                JsonNode userNode = objectMapper.readTree(response.body());
                return userNode.path("login").asText(null);
            } else {
                logger.warn("GitHub token validation failed: status={}, body={}", response.statusCode(), response.body());
                return null;
            }
        } catch (Exception e) {
            logger.error("Failed to validate GitHub token", e);
            return null;
        }
    }

    /**
     * Fetches issues assigned to the authenticated user (includes PRs).
     * Returns int[] { fetched, created }.
     */
    private int[] syncIssues(String token, User user, Integration integration) {
        int fetched = 0;
        int created = 0;

        try {
            String url = GITHUB_ISSUES_URL;

            while (url != null) {
                HttpResponse<String> response = sendGitHubRequest(url, token);

                if (response.statusCode() != 200) {
                    logger.warn("GitHub issues API returned {}: {}", response.statusCode(), response.body());
                    break;
                }

                JsonNode issues = objectMapper.readTree(response.body());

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
                        String state = issue.path("state").asText("open");
                        String titlePrefix = isPr ? "PR: " : "Issue: ";
                        String stateLabel = " [" + state.toUpperCase() + "]";
                        activity.setTitle(titlePrefix + issue.path("title").asText() + stateLabel);

                        String body = issue.path("body").asText("");
                        if (body == null) {
                            body = "";
                        }
                        if (body.length() > 500) {
                            body = body.substring(0, 497) + "...";
                        }

                        // Add repo info to description
                        String repoName = issue.path("repository").path("full_name").asText("");
                        String description = repoName.isEmpty() ? body : "[" + repoName + "] " + body;
                        activity.setDescription(description);

                        activity.setCategory("developer");
                        activity.setSourceName("GitHub");
                        activity.setSourceType("GIT");
                        activity.setSourceUrl(issue.path("html_url").asText("https://github.com"));

                        LocalDateTime occurredAt = parseGitHubDate(issue.path("updated_at").asText());
                        activity.setOccurredAt(occurredAt);
                        activity.setReceivedAt(LocalDateTime.now());

                        activityRepository.save(activity);
                        created++;
                    }
                }

                // Handle pagination via Link header
                url = getNextPageUrl(response);
            }
        } catch (Exception e) {
            logger.error("Error fetching GitHub issues", e);
        }

        logger.info("GitHub issues sync: fetched={}, created={}", fetched, created);
        return new int[]{ fetched, created };
    }

    /**
     * Fetches GitHub notifications for the authenticated user.
     * Returns int[] { fetched, created }.
     */
    private int[] syncNotifications(String token, User user, Integration integration) {
        int fetched = 0;
        int created = 0;

        try {
            HttpResponse<String> response = sendGitHubRequest(GITHUB_NOTIFICATIONS_URL, token);

            if (response.statusCode() != 200) {
                logger.warn("GitHub notifications API returned {}: {}", response.statusCode(), response.body());
                return new int[]{ 0, 0 };
            }

            JsonNode notifications = objectMapper.readTree(response.body());

            for (JsonNode notif : notifications) {
                fetched++;
                String externalId = "gh-notif-" + notif.path("id").asText();
                boolean exists = activityRepository.findByUserIdAndSourceNameAndExternalId(
                        user.getId(), "GitHub", externalId).isPresent();

                if (!exists) {
                    Activity activity = new Activity();
                    activity.setUser(user);
                    activity.setIntegration(integration);
                    activity.setExternalId(externalId);

                    String reason = notif.path("reason").asText("notification");
                    String repoFullName = notif.path("repository").path("full_name").asText("unknown");
                    String subjectTitle = notif.path("subject").path("title").asText("Notification");
                    String subjectType = notif.path("subject").path("type").asText("unknown");

                    activity.setTitle(subjectType + ": " + subjectTitle);
                    activity.setDescription("[" + repoFullName + "] Reason: " + reason);
                    activity.setCategory("developer");
                    activity.setSourceName("GitHub");
                    activity.setSourceType("GIT");

                    // Build a web URL from the API URL
                    String subjectUrl = notif.path("subject").path("url").asText("");
                    String htmlUrl = convertApiUrlToHtml(subjectUrl);
                    activity.setSourceUrl(htmlUrl.isEmpty() ? "https://github.com/notifications" : htmlUrl);

                    boolean unread = notif.path("unread").asBoolean(true);
                    activity.setRead(!unread);

                    LocalDateTime occurredAt = parseGitHubDate(notif.path("updated_at").asText());
                    activity.setOccurredAt(occurredAt);
                    activity.setReceivedAt(LocalDateTime.now());

                    activityRepository.save(activity);
                    created++;
                }
            }
        } catch (Exception e) {
            logger.error("Error fetching GitHub notifications", e);
        }

        logger.info("GitHub notifications sync: fetched={}, created={}", fetched, created);
        return new int[]{ fetched, created };
    }

    /**
     * Fetches recent received events for the user (push, star, fork, create, etc.).
     * Returns int[] { fetched, created }.
     */
    private int[] syncEvents(String token, String username, User user, Integration integration) {
        int fetched = 0;
        int created = 0;

        try {
            String url = String.format(GITHUB_EVENTS_URL, username);
            HttpResponse<String> response = sendGitHubRequest(url, token);

            if (response.statusCode() != 200) {
                logger.warn("GitHub events API returned {}: {}", response.statusCode(), response.body());
                return new int[]{ 0, 0 };
            }

            JsonNode events = objectMapper.readTree(response.body());

            for (JsonNode event : events) {
                fetched++;
                String externalId = "gh-event-" + event.path("id").asText();
                boolean exists = activityRepository.findByUserIdAndSourceNameAndExternalId(
                        user.getId(), "GitHub", externalId).isPresent();

                if (!exists) {
                    String eventType = event.path("type").asText("Event");
                    String repoName = event.path("repo").path("name").asText("unknown");
                    String actor = event.path("actor").path("login").asText("unknown");

                    Activity activity = new Activity();
                    activity.setUser(user);
                    activity.setIntegration(integration);
                    activity.setExternalId(externalId);

                    activity.setTitle(formatEventTitle(eventType, repoName, actor));
                    activity.setDescription(formatEventDescription(eventType, event, repoName));
                    activity.setCategory("developer");
                    activity.setSourceName("GitHub");
                    activity.setSourceType("GIT");
                    activity.setSourceUrl("https://github.com/" + repoName);

                    LocalDateTime occurredAt = parseGitHubDate(event.path("created_at").asText());
                    activity.setOccurredAt(occurredAt);
                    activity.setReceivedAt(LocalDateTime.now());

                    activityRepository.save(activity);
                    created++;
                }
            }
        } catch (Exception e) {
            logger.error("Error fetching GitHub events", e);
        }

        logger.info("GitHub events sync: fetched={}, created={}", fetched, created);
        return new int[]{ fetched, created };
    }

    // ========================= Helper Methods =========================

    private HttpResponse<String> sendGitHubRequest(String url, String token) throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Authorization", "token " + token)
                .header("Accept", "application/vnd.github.v3+json")
                .header("User-Agent", "OneHub-App")
                .timeout(Duration.ofSeconds(15))
                .GET()
                .build();

        return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private String getNextPageUrl(HttpResponse<String> response) {
        String linkHeader = response.headers().firstValue("Link").orElse(null);
        if (linkHeader != null) {
            for (String part : linkHeader.split(",")) {
                if (part.contains("rel=\"next\"")) {
                    int start = part.indexOf('<');
                    int end = part.indexOf('>');
                    if (start >= 0 && end > start) {
                        return part.substring(start + 1, end);
                    }
                }
            }
        }
        return null;
    }

    private LocalDateTime parseGitHubDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) {
            return LocalDateTime.now();
        }
        try {
            return ZonedDateTime.parse(dateStr).toLocalDateTime();
        } catch (Exception e) {
            return LocalDateTime.now();
        }
    }

    private String convertApiUrlToHtml(String apiUrl) {
        if (apiUrl == null || apiUrl.isEmpty()) {
            return "";
        }
        // Convert https://api.github.com/repos/owner/repo/issues/1
        // to     https://github.com/owner/repo/issues/1
        return apiUrl
                .replace("https://api.github.com/repos/", "https://github.com/")
                .replace("https://api.github.com/", "https://github.com/");
    }

    private String formatEventTitle(String eventType, String repoName, String actor) {
        return switch (eventType) {
            case "PushEvent" -> "Push to " + repoName;
            case "PullRequestEvent" -> "PR activity on " + repoName;
            case "IssuesEvent" -> "Issue activity on " + repoName;
            case "IssueCommentEvent" -> "Comment on " + repoName;
            case "WatchEvent" -> actor + " starred " + repoName;
            case "ForkEvent" -> actor + " forked " + repoName;
            case "CreateEvent" -> "Created branch/tag in " + repoName;
            case "DeleteEvent" -> "Deleted branch/tag in " + repoName;
            case "ReleaseEvent" -> "New release in " + repoName;
            case "PublicEvent" -> repoName + " made public";
            case "MemberEvent" -> "Collaborator added to " + repoName;
            case "CommitCommentEvent" -> "Commit comment on " + repoName;
            case "PullRequestReviewEvent" -> "PR review on " + repoName;
            case "PullRequestReviewCommentEvent" -> "PR review comment on " + repoName;
            default -> eventType.replace("Event", "") + " on " + repoName;
        };
    }

    private String formatEventDescription(String eventType, JsonNode event, String repoName) {
        JsonNode payload = event.path("payload");
        return switch (eventType) {
            case "PushEvent" -> {
                int size = payload.path("size").asInt(0);
                String ref = payload.path("ref").asText("").replace("refs/heads/", "");
                yield size + " commit(s) pushed to " + ref + " in " + repoName;
            }
            case "PullRequestEvent" -> {
                String action = payload.path("action").asText("updated");
                String title = payload.path("pull_request").path("title").asText("Unknown PR");
                yield "PR " + action + ": " + title;
            }
            case "IssuesEvent" -> {
                String action = payload.path("action").asText("updated");
                String title = payload.path("issue").path("title").asText("Unknown issue");
                yield "Issue " + action + ": " + title;
            }
            case "IssueCommentEvent" -> {
                String commentBody = payload.path("comment").path("body").asText("");
                if (commentBody.length() > 200) {
                    commentBody = commentBody.substring(0, 197) + "...";
                }
                yield "Comment: " + commentBody;
            }
            case "WatchEvent" -> "Repository starred";
            case "ForkEvent" -> "Repository forked to " + payload.path("forkee").path("full_name").asText("");
            case "CreateEvent" -> {
                String refType = payload.path("ref_type").asText("repository");
                String ref = payload.path("ref").asText("");
                yield "Created " + refType + (ref.isEmpty() ? "" : " '" + ref + "'");
            }
            case "ReleaseEvent" -> {
                String tagName = payload.path("release").path("tag_name").asText("");
                String releaseName = payload.path("release").path("name").asText("");
                yield "Release " + tagName + (releaseName.isEmpty() ? "" : " – " + releaseName);
            }
            default -> eventType.replace("Event", "") + " activity on " + repoName;
        };
    }
}

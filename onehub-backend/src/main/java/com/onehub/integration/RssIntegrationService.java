package com.onehub.integration;

import com.onehub.entity.Activity;
import com.onehub.entity.Integration;
import com.onehub.entity.SyncLog;
import com.onehub.entity.User;
import com.onehub.repository.ActivityRepository;
import com.onehub.repository.SyncLogRepository;
import com.rometools.rome.feed.synd.SyndEntry;
import com.rometools.rome.feed.synd.SyndFeed;
import com.rometools.rome.io.SyndFeedInput;
import com.rometools.rome.io.XmlReader;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URL;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;

@Service
public class RssIntegrationService {

    private static final Logger logger = LoggerFactory.getLogger(RssIntegrationService.class);

    private final ActivityRepository activityRepository;
    private final SyncLogRepository syncLogRepository;

    public RssIntegrationService(ActivityRepository activityRepository, SyncLogRepository syncLogRepository) {
        this.activityRepository = activityRepository;
        this.syncLogRepository = syncLogRepository;
    }

    public SyncLog syncFeed(Integration integration, String feedUrl) {
        SyncLog syncLog = new SyncLog(integration, "RUNNING");
        syncLog = syncLogRepository.save(syncLog);

        int fetched = 0;
        int created = 0;

        try {
            URL url = URI.create(feedUrl).toURL();
            SyndFeedInput input = new SyndFeedInput();
            SyndFeed feed = input.build(new XmlReader(url));

            String feedTitle = feed.getTitle() != null ? feed.getTitle() : "RSS Feed";

            for (SyndEntry entry : feed.getEntries()) {
                fetched++;
                String externalId = entry.getUri() != null ? entry.getUri() : entry.getLink();
                if (externalId == null || externalId.isEmpty()) {
                    externalId = entry.getTitle() + "_" + entry.getPublishedDate();
                }

                User user = integration.getUser();
                boolean exists = activityRepository.findByUserIdAndSourceNameAndExternalId(
                        user.getId(), "RSS: " + feedTitle, externalId).isPresent();

                if (!exists) {
                    Activity activity = new Activity();
                    activity.setUser(user);
                    activity.setIntegration(integration);
                    activity.setTitle(entry.getTitle() != null ? entry.getTitle() : "Untitled RSS Item");
                    
                    String desc = entry.getDescription() != null ? entry.getDescription().getValue() : "";
                    // Strip basic HTML tags if any for clean presentation
                    desc = desc.replaceAll("<[^>]*>", "").trim();
                    if (desc.length() > 1000) {
                        desc = desc.substring(0, 997) + "...";
                    }
                    activity.setDescription(desc);
                    activity.setCategory("web");
                    activity.setSourceName("RSS: " + feedTitle);
                    activity.setSourceType("RSS");
                    activity.setSourceUrl(entry.getLink());
                    activity.setExternalId(externalId);

                    Date pubDate = entry.getPublishedDate() != null ? entry.getPublishedDate() : new Date();
                    LocalDateTime occurredAt = LocalDateTime.ofInstant(pubDate.toInstant(), ZoneId.systemDefault());
                    activity.setOccurredAt(occurredAt);
                    activity.setReceivedAt(LocalDateTime.now());

                    activityRepository.save(activity);
                    created++;
                }
            }

            syncLog.setStatus("SUCCESS");
            syncLog.setRecordsFetched(fetched);
            syncLog.setRecordsCreated(created);
            syncLog.setCompletedAt(LocalDateTime.now());
            return syncLogRepository.save(syncLog);

        } catch (Exception e) {
            logger.error("Failed to sync RSS feed: {}", feedUrl, e);
            syncLog.setStatus("FAILED");
            syncLog.setRecordsFetched(fetched);
            syncLog.setRecordsCreated(created);
            syncLog.setErrorMessage(e.getMessage());
            syncLog.setCompletedAt(LocalDateTime.now());
            return syncLogRepository.save(syncLog);
        }
    }
}

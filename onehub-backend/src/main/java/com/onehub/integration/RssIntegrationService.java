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
import java.net.InetAddress;
import java.net.HttpURLConnection;
import java.net.URLConnection;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.Locale;

@Service
public class RssIntegrationService {

    private static final int CONNECT_TIMEOUT_MS = 5_000;
    private static final int READ_TIMEOUT_MS = 5_000;
    private static final int MAX_FEED_BYTES = 2 * 1024 * 1024;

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
            URI uri = URI.create(feedUrl).normalize();
            validatePublicHttpsUri(uri);
            URLConnection connection = uri.toURL().openConnection();
            connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
            connection.setReadTimeout(READ_TIMEOUT_MS);
            if (!(connection instanceof HttpURLConnection http)) {
                throw new IllegalArgumentException("Only HTTP(S) feed URLs are supported");
            }
            http.setInstanceFollowRedirects(false);
            int status = http.getResponseCode();
            if (status < 200 || status >= 300) {
                throw new IllegalArgumentException("Feed server returned HTTP " + status);
            }
            if (http.getContentLengthLong() > MAX_FEED_BYTES) {
                throw new IllegalArgumentException("Feed exceeds the maximum allowed size");
            }
            byte[] feedBytes;
            try (InputStream stream = http.getInputStream()) {
                feedBytes = readBounded(stream, MAX_FEED_BYTES);
            } finally {
                http.disconnect();
            }
            SyndFeedInput input = new SyndFeedInput();
            SyndFeed feed = input.build(new XmlReader(new ByteArrayInputStream(feedBytes)));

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
            logger.warn("Failed to sync RSS feed due to a rejected, unavailable, or invalid feed");
            syncLog.setStatus("FAILED");
            syncLog.setRecordsFetched(fetched);
            syncLog.setRecordsCreated(created);
            syncLog.setErrorMessage(e.getMessage());
            syncLog.setCompletedAt(LocalDateTime.now());
            return syncLogRepository.save(syncLog);
        }
    }

    private static void validatePublicHttpsUri(URI uri) throws Exception {
        String scheme = uri.getScheme();
        String host = uri.getHost();
        if (scheme == null || !(scheme.equalsIgnoreCase("https") || scheme.equalsIgnoreCase("http"))
                || host == null || uri.getUserInfo() != null) {
            throw new IllegalArgumentException("Feed URL must be an absolute HTTP(S) URL without credentials");
        }
        if (!scheme.equalsIgnoreCase("https")) {
            throw new IllegalArgumentException("Feed URL must use HTTPS");
        }
        String normalizedHost = host.toLowerCase(Locale.ROOT);
        if (normalizedHost.equals("localhost") || normalizedHost.endsWith(".localhost")
                || normalizedHost.endsWith(".local")) {
            throw new IllegalArgumentException("Feed URL host is not publicly routable");
        }
        for (InetAddress address : InetAddress.getAllByName(host)) {
            if (isNonPublicAddress(address)) {
                throw new IllegalArgumentException("Feed URL host is not publicly routable");
            }
        }
    }

    private static boolean isNonPublicAddress(InetAddress address) {
        byte[] bytes = address.getAddress();
        if (address.isAnyLocalAddress() || address.isLoopbackAddress() || address.isLinkLocalAddress()
                || address.isSiteLocalAddress() || address.isMulticastAddress()) return true;
        if (bytes.length == 4) {
            return isNonPublicIpv4(bytes, 0);
        }
        // IPv4-mapped IPv6 can otherwise bypass IPv4 destination checks.
        if (bytes.length == 16 && isIpv4Mapped(bytes)) return isNonPublicIpv4(bytes, 12);
        // IPv6 unique-local and deprecated site-local ranges.
        return (bytes[0] & 0xfe) == 0xfc;
    }

    private static boolean isIpv4Mapped(byte[] address) {
        for (int i = 0; i < 10; i++) if (address[i] != 0) return false;
        return (address[10] & 0xff) == 0xff && (address[11] & 0xff) == 0xff;
    }

    private static boolean isNonPublicIpv4(byte[] address, int offset) {
        int first = address[offset] & 0xff;
        int second = address[offset + 1] & 0xff;
        int third = address[offset + 2] & 0xff;
        return first == 0 || first == 10 || first == 127 || first >= 224
                || (first == 100 && second >= 64 && second <= 127)
                || (first == 169 && second == 254)
                || (first == 172 && second >= 16 && second <= 31)
                || (first == 192 && (second == 168 || (second == 0 && (third == 0 || third == 2))
                    || (second == 88 && third == 99)))
                || (first == 198 && ((second == 18 || second == 19)
                    || (second == 51 && third == 100)))
                || (first == 203 && second == 0 && third == 113);
    }

    private static byte[] readBounded(InputStream input, int maxBytes) throws Exception {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int total = 0;
        int count;
        while ((count = input.read(buffer)) != -1) {
            total += count;
            if (total > maxBytes) throw new IllegalArgumentException("Feed exceeds the maximum allowed size");
            output.write(buffer, 0, count);
        }
        return output.toByteArray();
    }
}

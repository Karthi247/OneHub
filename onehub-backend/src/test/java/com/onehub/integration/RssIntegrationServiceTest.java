package com.onehub.integration;

import com.onehub.repository.ActivityRepository;
import com.onehub.repository.SyncLogRepository;
import org.junit.jupiter.api.Test;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class RssIntegrationServiceTest {

    @Test
    void syncFeed_RejectsLoopbackAddressBeforeFetching() {
        ActivityRepository activityRepository = mock(ActivityRepository.class);
        SyncLogRepository syncLogRepository = mock(SyncLogRepository.class);
        when(syncLogRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        RssIntegrationService service = new RssIntegrationService(activityRepository, syncLogRepository);

        service.syncFeed(new com.onehub.entity.Integration(), "https://127.0.0.1/private-feed");

        verify(activityRepository, never()).save(any());
        verify(syncLogRepository, times(2)).save(any());
    }

    @Test
    void syncFeed_RejectsNonHttpsSchemeBeforeFetching() {
        ActivityRepository activityRepository = mock(ActivityRepository.class);
        SyncLogRepository syncLogRepository = mock(SyncLogRepository.class);
        when(syncLogRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        RssIntegrationService service = new RssIntegrationService(activityRepository, syncLogRepository);

        service.syncFeed(new com.onehub.entity.Integration(), "http://example.com/feed.xml");

        verify(activityRepository, never()).save(any());
        verify(syncLogRepository, times(2)).save(any());
    }

    @Test
    void syncFeed_RejectsIpv4MappedLoopbackAddress() {
        ActivityRepository activityRepository = mock(ActivityRepository.class);
        SyncLogRepository syncLogRepository = mock(SyncLogRepository.class);
        when(syncLogRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        RssIntegrationService service = new RssIntegrationService(activityRepository, syncLogRepository);

        service.syncFeed(new com.onehub.entity.Integration(), "https://[::ffff:127.0.0.1]/private-feed");

        verify(activityRepository, never()).save(any());
        verify(syncLogRepository, times(2)).save(any());
    }
}

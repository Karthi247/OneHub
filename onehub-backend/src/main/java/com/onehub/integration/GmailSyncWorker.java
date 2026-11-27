package com.onehub.integration;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
public class GmailSyncWorker {
    private final GmailIntegrationService gmail;
    public GmailSyncWorker(GmailIntegrationService gmail) { this.gmail = gmail; }

    @Async
    public void syncInitial(Long integrationId) { gmail.sync(integrationId, true); }
}

package com.onehub.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.onehub.entity.*;
import com.onehub.repository.*;
import com.onehub.security.AesEncryptionService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReentrantLock;

/** Gmail uses a separate, least-privilege authorization grant from Google sign-in. */
@Service
public class GmailIntegrationService {
    private static final Logger logger=LoggerFactory.getLogger(GmailIntegrationService.class);
    private static final String SCOPE = "https://www.googleapis.com/auth/gmail.readonly";
    private final IntegrationRepository integrations;
    private final GmailMessageRepository messages;
    private final ActivityRepository activities;
    private final UserRepository users;
    private final PendingOAuthStateRepository states;
    private final AesEncryptionService encryption;
    private final RestClient http = RestClient.create();
    private final String clientId, clientSecret, callbackUri, frontendUrl;
    private final SecureRandom random = new SecureRandom();
    private final Map<Long, ReentrantLock> locks = new ConcurrentHashMap<>();

    public GmailIntegrationService(IntegrationRepository integrations, GmailMessageRepository messages,
            ActivityRepository activities, UserRepository users, PendingOAuthStateRepository states,
            AesEncryptionService encryption,
            @Value("${spring.security.oauth2.client.registration.google.client-id}") String clientId,
            @Value("${spring.security.oauth2.client.registration.google.client-secret}") String clientSecret,
            @Value("${onehub.gmail.callback-uri:http://localhost:8080/api/integrations/gmail/callback}") String callbackUri,
            @Value("${onehub.frontend-url:http://localhost:5173}") String frontendUrl) {
        this.integrations=integrations; this.messages=messages; this.activities=activities; this.users=users;
        this.states=states; this.encryption=encryption; this.clientId=clientId;
        this.clientSecret=clientSecret; this.callbackUri=callbackUri; this.frontendUrl=frontendUrl;
    }

    @Transactional
    public String authorizationUrl(Long userId) {
        if (!configured()) throw new IllegalStateException("Google OAuth client is not configured");
        User user=users.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        byte[] bytes=new byte[32]; random.nextBytes(bytes);
        String state=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        PendingOAuthState record=new PendingOAuthState(); record.setUser(user); record.setStateHash(sha256(state));
        record.setExpiresAt(LocalDateTime.now().plusMinutes(10)); states.save(record);
        return UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id",clientId).queryParam("redirect_uri",callbackUri).queryParam("response_type","code")
                .queryParam("scope",SCOPE).queryParam("access_type","offline").queryParam("prompt","consent")
                .queryParam("include_granted_scopes","true").queryParam("state",state).build().encode().toUriString();
    }

    public boolean configured() {
        return clientId != null && !clientId.isBlank() && !clientId.startsWith("onehub-oauth-not-configured")
                && clientSecret != null && !clientSecret.isBlank() && !clientSecret.startsWith("onehub-oauth-not-configured");
    }

    @Transactional
    public Long completeAuthorization(String code, String state) {
        if (state == null || state.isBlank()) throw new IllegalArgumentException("Invalid authorization state");
        PendingOAuthState pending=states.findValidForUpdate(sha256(state),LocalDateTime.now())
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired authorization state"));
        states.delete(pending);
        JsonNode token=exchangeCode(code);
        String access=token.path("access_token").asText(null);
        if (access == null) throw new IllegalStateException("Google did not return an access token");
        String refresh=token.path("refresh_token").asText(null);
        long expires=token.path("expires_in").asLong(3600);
        JsonNode profile=googleGet("https://gmail.googleapis.com/gmail/v1/users/me/profile",access);
        String email=profile.path("emailAddress").asText(null), history=profile.path("historyId").asText(null);
        if (email == null || email.isBlank()) throw new IllegalStateException("Gmail profile did not include an account address");
        User user=pending.getUser();
        Integration i=integrations.findByUserIdAndProvider(user.getId(),"gmail")
                .orElseGet(() -> new Integration(user,"gmail","Gmail"));
        if (i.getId()!=null && i.getProviderAccountId()!=null && !i.getProviderAccountId().equalsIgnoreCase(email)) {
            messages.deleteByIntegrationId(i.getId());
            activities.deleteByUserIdAndSourceName(user.getId(),"Gmail");
            i.setSyncCursor(null);
        }
        i.setProviderAccountId(email); i.setAccessTokenEncrypted(encryption.encrypt(access));
        if (refresh != null && !refresh.isBlank()) i.setRefreshTokenEncrypted(encryption.encrypt(refresh));
        if (i.getRefreshTokenEncrypted()==null) throw new IllegalStateException("Google did not grant offline access; reconnect Gmail and approve access");
        i.setTokenExpiresAt(LocalDateTime.now().plusSeconds(Math.max(60,expires-60)));
        i.setConnectionStatus("SYNCING"); i.setLastError(null); i.setSyncCursor(history);
        integrations.saveAndFlush(i);
        return i.getId();
    }

    @Transactional
    public void cancelAuthorization(String state) {
        if (state == null || state.isBlank()) throw new IllegalArgumentException("Invalid authorization state");
        PendingOAuthState pending=states.findValidForUpdate(sha256(state),LocalDateTime.now())
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired authorization state"));
        states.delete(pending);
    }

    @Transactional
    public void failAuthorization(String state) {
        if (state == null || state.isBlank()) return;
        PendingOAuthState pending=states.findValidForUpdate(sha256(state),LocalDateTime.now()).orElse(null);
        if (pending == null) return;
        User user=pending.getUser();
        Integration integration=integrations.findByUserIdAndProvider(user.getId(),"gmail")
                .orElseGet(() -> new Integration(user,"gmail","Gmail"));
        integration.setConnectionStatus("REAUTH_REQUIRED");
        integration.setLastError("Gmail authorization failed; reconnect and approve the requested access.");
        integrations.save(integration);
        states.delete(pending);
    }

    @Scheduled(cron = "0 15 * * * *")
    @Transactional
    public void removeExpiredAuthorizationStates() { states.deleteExpired(LocalDateTime.now()); }

    @Transactional
    public void sync(Long integrationId, boolean initial) {
        ReentrantLock lock=locks.computeIfAbsent(integrationId,k->new ReentrantLock());
        if (!lock.tryLock()) return;
        try {
            Integration i=integrations.findById(integrationId).orElseThrow();
            if (!"CONNECTED".equals(i.getConnectionStatus()) && !"SYNCING".equals(i.getConnectionStatus())) return;
            i.setConnectionStatus("SYNCING"); i.setLastError(null); integrations.save(i);
            try {
                if (initial || i.getSyncCursor()==null || i.getSyncCursor().isBlank()) initialSync(i);
                else incrementalSync(i);
                i.setConnectionStatus("CONNECTED"); i.setLastError(null); i.setLastSyncedAt(LocalDateTime.now());
                integrations.save(i);
            } catch (Exception e) {
                String message=safeError(e);
                i.setConnectionStatus(message.toLowerCase(Locale.ROOT).contains("reconnect")?"REAUTH_REQUIRED":"ERROR");
                i.setLastError(message); integrations.save(i);
                logger.warn("Gmail sync failed for integration {} ({})", i.getId(), e.getClass().getSimpleName());
            }
        } finally { lock.unlock(); }
    }

    @Transactional
    public void syncUser(Long userId) {
        Integration i=integrations.findByUserIdAndProvider(userId,"gmail").orElseThrow(() -> new IllegalArgumentException("Gmail is not connected"));
        if (!"CONNECTED".equals(i.getConnectionStatus()) && !"ERROR".equals(i.getConnectionStatus()))
            throw new IllegalArgumentException("Gmail needs to be reconnected before it can sync");
        sync(i.getId(),false);
    }

    @Scheduled(fixedDelayString = "${onehub.gmail.sync-interval-ms:300000}")
    @Transactional
    public void syncConnected() {
        integrations.findAll().stream().filter(i -> "gmail".equalsIgnoreCase(i.getProvider())
                        && ("CONNECTED".equals(i.getConnectionStatus()) || ("ERROR".equals(i.getConnectionStatus())
                        && (i.getLastError()==null || !i.getLastError().toLowerCase(Locale.ROOT).contains("reconnect")))))
                .forEach(i -> { try { sync(i.getId(),false); } catch(Exception ignored) { /* stored as integration error */ } });
    }

    @Transactional
    public void disconnect(Long userId) {
        Integration i=integrations.findByUserIdAndProvider(userId,"gmail").orElseThrow(() -> new IllegalArgumentException("Gmail is not connected"));
        ReentrantLock lock=locks.computeIfAbsent(i.getId(),k->new ReentrantLock()); lock.lock();
        try {
            i.setConnectionStatus("DISCONNECTED"); i.setAccessTokenEncrypted(null); i.setRefreshTokenEncrypted(null);
            i.setTokenExpiresAt(null); i.setSyncCursor(null); i.setLastError(null); integrations.save(i);
            states.deleteByUserId(userId);
            activities.findByUserIdAndSourceName(userId,"Gmail").forEach(a -> a.setArchived(true));
            activities.flush();
        } finally { lock.unlock(); }
    }

    public Map<String,Object> status(Long userId) {
        Map<String,Object> result=new LinkedHashMap<>();
        Integration i=integrations.findByUserIdAndProvider(userId,"gmail").orElse(null);
        result.put("connected",i!=null && ("CONNECTED".equals(i.getConnectionStatus()) || "SYNCING".equals(i.getConnectionStatus()) || "ERROR".equals(i.getConnectionStatus())));
        result.put("status",i==null?"DISCONNECTED":i.getConnectionStatus());
        result.put("account",i==null?null:i.getProviderAccountId()); result.put("lastSyncedAt",i==null?null:i.getLastSyncedAt());
        result.put("lastError",i==null?null:i.getLastError()); result.put("messageCount",i==null?0:messages.countByUserId(userId)); return result;
    }

    private void initialSync(Integration i) {
        // Limit the first import to recent mail, while supporting Gmail page tokens up to 300 records.
        String cursor=googleGetForIntegration(i,"https://gmail.googleapis.com/gmail/v1/users/me/profile").path("historyId").asText(null);
        String page=null; int count=0;
        do {
            URI uri=UriComponentsBuilder.fromUriString("https://gmail.googleapis.com/gmail/v1/users/me/messages")
                    .queryParam("maxResults",100).queryParam("q","in:inbox newer_than:30d").queryParamIfPresent("pageToken",Optional.ofNullable(page)).build().encode().toUri();
            JsonNode list=googleGetForIntegration(i,uri.toString());
            for(JsonNode ref:list.path("messages")) { storeMessage(i,ref.path("id").asText()); count++; }
            page=list.path("nextPageToken").asText(null);
        } while(page!=null && count<300);
        if (cursor!=null) i.setSyncCursor(cursor);
    }

    private void incrementalSync(Integration i) {
        JsonNode profile=googleGetForIntegration(i,"https://gmail.googleapis.com/gmail/v1/users/me/profile");
        String start=i.getSyncCursor(), page=null; Set<String> changed=new LinkedHashSet<>(), deleted=new LinkedHashSet<>();
        try {
            do {
                URI uri=UriComponentsBuilder.fromUriString("https://gmail.googleapis.com/gmail/v1/users/me/history")
                        .queryParam("startHistoryId",start).queryParam("maxResults",100)
                        .queryParam("historyTypes","messageAdded").queryParam("historyTypes","labelAdded")
                        .queryParam("historyTypes","labelRemoved").queryParam("historyTypes","messageDeleted")
                        .queryParamIfPresent("pageToken",Optional.ofNullable(page)).build().encode().toUri();
                JsonNode body=googleGetForIntegration(i,uri.toString());
                for(JsonNode h:body.path("history")) {
                    collect(h.path("messagesAdded"),changed); collect(h.path("labelsAdded"),changed); collect(h.path("labelsRemoved"),changed); collect(h.path("messages"),changed);
                    for(JsonNode d:h.path("messagesDeleted")) if(d.path("message").hasNonNull("id")) deleted.add(d.path("message").path("id").asText());
                }
                page=body.path("nextPageToken").asText(null);
            } while(page!=null);
        } catch(org.springframework.web.client.HttpClientErrorException e) {
            if(e.getStatusCode().value()==404 || e.getStatusCode().value()==410) { i.setSyncCursor(null); initialSync(i); return; }
            throw e;
        }
        changed.removeAll(deleted);
        changed.forEach(id -> storeMessage(i,id)); deleted.forEach(id -> markDeleted(i,id));
        String newCursor=profile.path("historyId").asText(null); if(newCursor!=null) i.setSyncCursor(newCursor);
    }
    private void collect(JsonNode rows,Set<String> ids){for(JsonNode row:rows){JsonNode m=row.path("message"); if(m.hasNonNull("id"))ids.add(m.path("id").asText());}}

    private void storeMessage(Integration i,String id) {
        try {
            URI uri=UriComponentsBuilder.fromUriString("https://gmail.googleapis.com/gmail/v1/users/me/messages/{id}")
                    .queryParam("format","metadata").queryParam("metadataHeaders","From").queryParam("metadataHeaders","To")
                    .queryParam("metadataHeaders","Cc").queryParam("metadataHeaders","Subject").queryParam("metadataHeaders","Date").build(id);
            JsonNode m=googleGetForIntegration(i,uri.toString()); if(m.path("id").isMissingNode()) return;
            JsonNode payload=m.path("payload"); Map<String,String> headers=new HashMap<>();
            for(JsonNode h:payload.path("headers")) headers.put(h.path("name").asText().toLowerCase(Locale.ROOT),h.path("value").asText());
            List<String> labels=new ArrayList<>(); m.path("labelIds").forEach(x->labels.add(x.asText())); boolean unread=labels.contains("UNREAD");
            GmailMessage gm=messages.findByIntegrationIdAndMessageId(i.getId(),id).orElseGet(GmailMessage::new);
            boolean messageWasSynced=gm.getId()!=null;
            boolean sourceRead=!unread;
            boolean sourceReadChanged=!messageWasSynced || gm.isRead()!=sourceRead;
            gm.setIntegration(i); gm.setUser(i.getUser()); gm.setMessageId(id); gm.setThreadId(m.path("threadId").asText(id));
            gm.setSender(headers.get("from")); gm.setRecipients(String.join(", ",Arrays.asList(headers.getOrDefault("to",""),headers.getOrDefault("cc",""))));
            gm.setSubject(headers.getOrDefault("subject","(No subject)")); gm.setSnippet(m.path("snippet").asText(""));
            long millis=m.path("internalDate").asLong(0); LocalDateTime received=millis>0?LocalDateTime.ofInstant(Instant.ofEpochMilli(millis),ZoneOffset.UTC):LocalDateTime.now(ZoneOffset.UTC);
            gm.setReceivedAt(received); gm.setRead(sourceRead); gm.setDeleted(false); gm.setLabelIds(String.join(",",labels)); messages.save(gm);
            Activity a=activities.findByUserIdAndSourceNameAndExternalId(i.getUser().getId(),"Gmail",id).orElseGet(() -> {
                Activity created=new Activity(i.getUser(),"(No subject)","", "communication","Gmail","gmail","https://mail.google.com/mail/u/0/#all/"+id,received);
                created.setIntegration(i); created.setExternalId(id); return created;
            });
            a.setTitle(gm.getSubject()==null || gm.getSubject().isBlank()?"(No subject)":gm.getSubject());
            a.setDescription((gm.getSender()==null?"":gm.getSender()+"\n")+(gm.getSnippet()==null?"":gm.getSnippet()));
            a.setOccurredAt(received);
            // Keep OneHub's manual read/unread choice while Gmail's own label is unchanged.
            if(a.getId()==null || sourceReadChanged) a.setRead(sourceRead);
            a.setArchived(!labels.contains("INBOX")); activities.save(a);
        } catch(org.springframework.web.client.HttpClientErrorException.NotFound ignored) { markDeleted(i,id); }
    }
    private void markDeleted(Integration i,String id) {
        messages.findByIntegrationIdAndMessageId(i.getId(),id).ifPresent(m->{m.setDeleted(true);messages.save(m);});
        activities.findByUserIdAndSourceNameAndExternalId(i.getUser().getId(),"Gmail",id).ifPresent(a->{a.setArchived(true);activities.save(a);});
    }

    private String accessToken(Integration i) {
        if(i.getTokenExpiresAt()!=null && i.getTokenExpiresAt().isAfter(LocalDateTime.now().plusSeconds(30))) return encryption.decrypt(i.getAccessTokenEncrypted());
        return refreshAccessToken(i);
    }
    private String refreshAccessToken(Integration i) {
        String refresh=encryption.decrypt(i.getRefreshTokenEncrypted());
        if(refresh==null) throw new IllegalStateException("Gmail authorization expired; reconnect the account");
        MultiValueMap<String,String> form=new LinkedMultiValueMap<>(); form.add("client_id",clientId);form.add("client_secret",clientSecret);form.add("refresh_token",refresh);form.add("grant_type","refresh_token");
        JsonNode response=http.post().uri("https://oauth2.googleapis.com/token").contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(JsonNode.class);
        String access=response==null?null:response.path("access_token").asText(null); if(access==null)throw new IllegalStateException("Could not refresh Gmail authorization");
        i.setAccessTokenEncrypted(encryption.encrypt(access)); i.setTokenExpiresAt(LocalDateTime.now().plusSeconds(Math.max(60,response.path("expires_in").asLong(3600)-60))); integrations.save(i);return access;
    }
    private JsonNode exchangeCode(String code) {
        if(code==null||code.isBlank())throw new IllegalArgumentException("Authorization code is missing");
        MultiValueMap<String,String> form=new LinkedMultiValueMap<>();form.add("code",code);form.add("client_id",clientId);form.add("client_secret",clientSecret);form.add("redirect_uri",callbackUri);form.add("grant_type","authorization_code");
        return http.post().uri("https://oauth2.googleapis.com/token").contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(JsonNode.class);
    }
    private JsonNode googleGet(String url,String token){return http.get().uri(url).headers(h->h.setBearerAuth(token)).retrieve().body(JsonNode.class);}
    private JsonNode googleGetForIntegration(Integration i,String url) {
        String token=accessToken(i);
        for (int attempt=0; attempt<3; attempt++) {
            try { return googleGet(url,token); }
            catch(org.springframework.web.client.HttpClientErrorException.Unauthorized e) {
                token=refreshAccessToken(i);
            }
            catch(org.springframework.web.client.HttpStatusCodeException e) {
                int code=e.getStatusCode().value();
                if ((code<500 && code!=429) || attempt==2) throw e;
                pauseBeforeRetry(attempt);
            }
            catch(org.springframework.web.client.ResourceAccessException e) {
                if (attempt==2) throw e;
                pauseBeforeRetry(attempt);
            }
        }
        throw new IllegalStateException("Gmail request retry limit reached");
    }
    private void pauseBeforeRetry(int attempt) {
        try { Thread.sleep(250L * (attempt+1)); }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new IllegalStateException("Gmail sync interrupted",e); }
    }
    private String safeError(Exception e){String s=e.getMessage(); if(e instanceof org.springframework.web.client.HttpStatusCodeException h){int code=h.getStatusCode().value();String body=h.getResponseBodyAsString();if(code==400&&body.contains("invalid_grant"))return "Gmail authorization expired; reconnect Gmail";return code==401||code==403?"Gmail access was denied or expired; reconnect Gmail":"Gmail API returned HTTP "+code;} return s!=null&&s.toLowerCase(Locale.ROOT).contains("invalid_grant")?"Gmail authorization expired; reconnect Gmail":"Gmail sync failed. Check the backend logs for details.";}
    private String sha256(String input){try{byte[] digest=MessageDigest.getInstance("SHA-256").digest(input.getBytes(StandardCharsets.UTF_8));return HexFormat.of().formatHex(digest);}catch(Exception e){throw new IllegalStateException(e);}}
}

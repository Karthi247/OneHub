package com.onehub.integration;

import com.onehub.entity.PendingOAuthState;
import com.onehub.entity.User;
import com.onehub.repository.*;
import com.onehub.security.AesEncryptionService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.util.UriComponentsBuilder;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class GmailIntegrationServiceTest {
    private GmailIntegrationService service(String clientId, String clientSecret,
            UserRepository users, PendingOAuthStateRepository states) {
        return new GmailIntegrationService(mock(IntegrationRepository.class), mock(GmailMessageRepository.class),
                mock(ActivityRepository.class), users, states, mock(AesEncryptionService.class),
                clientId, clientSecret, "http://localhost:8080/api/integrations/gmail/callback", "http://localhost:5173");
    }

    @Test
    void authorizationUsesOnlyGmailReadScopeAndPersistsOnlyHashedState() {
        User user = new User("Test User", "test@example.com", "unused"); user.setId(42L);
        UserRepository users = mock(UserRepository.class);
        PendingOAuthStateRepository states = mock(PendingOAuthStateRepository.class);
        when(users.findById(42L)).thenReturn(Optional.of(user));
        GmailIntegrationService service = service("client-id", "client-secret", users, states);

        String authorizationUrl = service.authorizationUrl(42L);
        var query = UriComponentsBuilder.fromUriString(authorizationUrl).build().getQueryParams();
        String state = query.getFirst("state");
        String scope = URLDecoder.decode(query.getFirst("scope"), StandardCharsets.UTF_8);

        assertEquals("https://www.googleapis.com/auth/gmail.readonly", scope);
        assertEquals("offline", query.getFirst("access_type"));
        assertNotNull(state);
        ArgumentCaptor<PendingOAuthState> captor = ArgumentCaptor.forClass(PendingOAuthState.class);
        verify(states).save(captor.capture());
        assertEquals(64, captor.getValue().getStateHash().length());
        assertNotEquals(state, captor.getValue().getStateHash());
        assertEquals(user, captor.getValue().getUser());
    }

    @Test
    void authorizationDoesNotStartWithoutConfiguredGoogleCredentials() {
        GmailIntegrationService service = service("onehub-oauth-not-configured", "onehub-oauth-not-configured",
                mock(UserRepository.class), mock(PendingOAuthStateRepository.class));
        assertThrows(IllegalStateException.class, () -> service.authorizationUrl(42L));
    }
}

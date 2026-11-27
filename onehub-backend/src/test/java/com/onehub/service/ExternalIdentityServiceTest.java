package com.onehub.service;

import com.onehub.entity.ExternalIdentity;
import com.onehub.entity.User;
import com.onehub.repository.ExternalIdentityRepository;
import com.onehub.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ExternalIdentityServiceTest {
    @Test
    void verifiedProviderEmailLinksToExistingOneHubAccount() {
        ExternalIdentityRepository identities=mock(ExternalIdentityRepository.class);
        UserRepository users=mock(UserRepository.class);
        User existing=new User("Existing User","person@example.com","hash"); existing.setId(7L);
        when(identities.findByProviderAndProviderSubject("google","google-subject")).thenReturn(Optional.empty());
        when(users.findByEmail("person@example.com")).thenReturn(Optional.of(existing));

        User result=new ExternalIdentityService(identities,users)
                .findOrCreateUser("google","google-subject","person@example.com",true,"Provider Name");

        assertSame(existing,result);
        ArgumentCaptor<ExternalIdentity> link=ArgumentCaptor.forClass(ExternalIdentity.class);
        verify(identities).save(link.capture());
        assertSame(existing,link.getValue().getUser());
        verify(users,never()).save(any(User.class));
    }

    @Test
    void unverifiedDuplicateEmailIsNotCopiedToANewOAuthUser() {
        ExternalIdentityRepository identities=mock(ExternalIdentityRepository.class);
        UserRepository users=mock(UserRepository.class);
        User created=new User(); created.setFullName("Provider Name");
        when(identities.findByProviderAndProviderSubject("github","github-subject")).thenReturn(Optional.empty());
        when(users.existsByEmail("person@example.com")).thenReturn(true);
        when(users.save(any(User.class))).thenReturn(created);

        User result=new ExternalIdentityService(identities,users)
                .findOrCreateUser("github","github-subject","person@example.com",null,"Provider Name");

        assertSame(created,result);
        assertNull(created.getEmail());
        verify(users,never()).findByEmail(anyString());
    }
}

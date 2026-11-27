package com.onehub.service;

import com.onehub.dto.ActivityResponse;
import com.onehub.dto.CreateActivityRequest;
import com.onehub.entity.Activity;
import com.onehub.entity.Integration;
import com.onehub.entity.User;
import com.onehub.mapper.DtoMapper;
import com.onehub.repository.ActivityRepository;
import com.onehub.repository.IntegrationRepository;
import com.onehub.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ActivityServiceTest {

    @Mock
    private ActivityRepository activityRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private IntegrationRepository integrationRepository;

    @Spy
    private DtoMapper dtoMapper = new DtoMapper();

    @InjectMocks
    private ActivityServiceImpl activityService;

    private User sampleUser;
    private Activity sampleActivity;

    @BeforeEach
    void setUp() {
        sampleUser = new User("Alice", "alice@example.com", "hash");
        sampleUser.setId(1L);

        sampleActivity = new Activity(sampleUser, "Test Activity", "Details", "developer", "GitHub", "GIT", "https://github.com", LocalDateTime.now());
        sampleActivity.setId(10L);
    }

    @Test
    void createActivity_Success() {
        CreateActivityRequest req = new CreateActivityRequest();
        req.setTitle("New PR merged");
        req.setDescription("PR was reviewed and merged");
        req.setCategory("developer");
        req.setSourceName("GitHub");

        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(activityRepository.save(any(Activity.class))).thenReturn(sampleActivity);

        ActivityResponse response = activityService.createActivity(1L, req);

        assertNotNull(response);
        assertEquals("Test Activity", response.getTitle());
        verify(activityRepository).save(any(Activity.class));
    }

    @Test
    void createActivity_RejectsIntegrationOwnedByAnotherUser() {
        User otherUser = new User("Bob", "bob@example.com", "hash");
        otherUser.setId(2L);
        Integration otherUsersIntegration = new Integration(otherUser, "github", "Bob GitHub");
        otherUsersIntegration.setId(99L);
        CreateActivityRequest req = new CreateActivityRequest();
        req.setTitle("Attempted cross-account link");
        req.setDescription("test");
        req.setCategory("developer");
        req.setSourceName("GitHub");
        req.setIntegrationId(99L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(sampleUser));
        when(integrationRepository.findById(99L)).thenReturn(Optional.of(otherUsersIntegration));

        assertThrows(com.onehub.exception.ForbiddenException.class, () -> activityService.createActivity(1L, req));
        verify(activityRepository, never()).save(any(Activity.class));
    }

    @Test
    void markAsRead_Success() {
        when(activityRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(sampleActivity));
        when(activityRepository.save(any(Activity.class))).thenReturn(sampleActivity);

        ActivityResponse response = activityService.markAsRead(10L, 1L, true);

        assertNotNull(response);
        verify(activityRepository).save(sampleActivity);
        assertTrue(sampleActivity.isRead());
    }

    @Test
    void markAsImportant_Success() {
        when(activityRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(sampleActivity));
        when(activityRepository.save(any(Activity.class))).thenReturn(sampleActivity);

        ActivityResponse response = activityService.markAsImportant(10L, 1L, true);

        assertNotNull(response);
        verify(activityRepository).save(sampleActivity);
        assertTrue(sampleActivity.isImportant());
    }

    @Test
    void deleteActivity_Success() {
        when(activityRepository.findByIdAndUserId(10L, 1L)).thenReturn(Optional.of(sampleActivity));

        activityService.deleteActivity(10L, 1L);

        verify(activityRepository).delete(sampleActivity);
    }
}

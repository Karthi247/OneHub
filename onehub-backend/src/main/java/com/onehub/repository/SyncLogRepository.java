package com.onehub.repository;

import com.onehub.entity.SyncLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SyncLogRepository extends JpaRepository<SyncLog, Long> {
    List<SyncLog> findByIntegrationIdOrderByStartedAtDesc(Long integrationId, Pageable pageable);
}

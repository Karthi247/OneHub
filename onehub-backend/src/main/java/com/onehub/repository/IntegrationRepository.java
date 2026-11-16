package com.onehub.repository;

import com.onehub.entity.Integration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface IntegrationRepository extends JpaRepository<Integration, Long> {
    List<Integration> findByUserId(Long userId);
    Optional<Integration> findByUserIdAndProvider(Long userId, String provider);
    boolean existsByUserIdAndProvider(Long userId, String provider);
    long countByUserIdAndConnectionStatus(Long userId, String connectionStatus);
}

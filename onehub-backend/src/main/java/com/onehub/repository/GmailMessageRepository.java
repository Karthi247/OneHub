package com.onehub.repository;

import com.onehub.entity.GmailMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface GmailMessageRepository extends JpaRepository<GmailMessage, Long> {
    Optional<GmailMessage> findByIntegrationIdAndMessageId(Long integrationId, String messageId);
    long countByUserId(Long userId);
    @Modifying @Query("delete from GmailMessage m where m.integration.id = :integrationId")
    void deleteByIntegrationId(@Param("integrationId") Long integrationId);
}

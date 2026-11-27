package com.onehub.repository;

import com.onehub.entity.PendingOAuthState;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import java.time.LocalDateTime;
import java.util.Optional;

public interface PendingOAuthStateRepository extends JpaRepository<PendingOAuthState, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from PendingOAuthState s where s.stateHash = :hash and s.expiresAt > :now")
    Optional<PendingOAuthState> findValidForUpdate(@Param("hash") String stateHash, @Param("now") LocalDateTime now);
    @Modifying @Query("delete from PendingOAuthState s where s.expiresAt < :now")
    void deleteExpired(@Param("now") LocalDateTime now);
    @Modifying @Query("delete from PendingOAuthState s where s.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}

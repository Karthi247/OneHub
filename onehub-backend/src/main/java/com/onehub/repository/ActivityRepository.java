package com.onehub.repository;

import com.onehub.entity.Activity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ActivityRepository extends JpaRepository<Activity, Long>, JpaSpecificationExecutor<Activity> {

    Optional<Activity> findByIdAndUserId(Long id, Long userId);

    Optional<Activity> findByUserIdAndSourceNameAndExternalId(Long userId, String sourceName, String externalId);

    List<Activity> findByUserIdAndSourceName(Long userId, String sourceName);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("delete from Activity a where a.user.id = :userId and a.sourceName = :sourceName")
    void deleteByUserIdAndSourceName(@org.springframework.data.repository.query.Param("userId") Long userId,
                                     @org.springframework.data.repository.query.Param("sourceName") String sourceName);

    Page<Activity> findByUserIdAndIsArchivedFalse(Long userId, Pageable pageable);

    Page<Activity> findByUserIdAndIsImportantTrueAndIsArchivedFalse(Long userId, Pageable pageable);

    Page<Activity> findByUserIdAndIsReadFalseAndIsArchivedFalse(Long userId, Pageable pageable);

    Page<Activity> findByUserIdAndCategoryAndIsArchivedFalse(Long userId, String category, Pageable pageable);

    Page<Activity> findByUserIdAndSourceNameAndIsArchivedFalse(Long userId, String sourceName, Pageable pageable);

    List<Activity> findTop10ByUserIdAndIsArchivedFalseOrderByOccurredAtDesc(Long userId);

    List<Activity> findTop10ByUserIdAndIsImportantTrueAndIsArchivedFalseOrderByOccurredAtDesc(Long userId);

    long countByUserIdAndIsArchivedFalse(Long userId);

    long countByUserIdAndIsReadFalseAndIsArchivedFalse(Long userId);

    long countByUserIdAndIsImportantTrueAndIsArchivedFalse(Long userId);

    @Query("SELECT a.category, COUNT(a) FROM Activity a WHERE a.user.id = :userId AND a.isArchived = false GROUP BY a.category")
    List<Object[]> countActivitiesByCategory(@Param("userId") Long userId);

    @Query("SELECT a.sourceName, COUNT(a) FROM Activity a WHERE a.user.id = :userId AND a.isArchived = false GROUP BY a.sourceName")
    List<Object[]> countActivitiesBySource(@Param("userId") Long userId);

    @Query("SELECT a FROM Activity a WHERE a.user.id = :userId AND a.isArchived = false AND " +
           "(LOWER(a.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(a.description) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(a.sourceName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(a.category) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Activity> searchActivities(@Param("userId") Long userId, @Param("query") String query, Pageable pageable);

    @Query("SELECT a FROM Activity a WHERE a.user.id = :userId " +
           "AND (:isArchived IS NULL OR a.isArchived = :isArchived) " +
           "AND (:category IS NULL OR LOWER(a.category) = LOWER(:category)) " +
           "AND (:sourceName IS NULL OR LOWER(a.sourceName) = LOWER(:sourceName)) " +
           "AND (:isRead IS NULL OR a.isRead = :isRead) " +
           "AND (:isImportant IS NULL OR a.isImportant = :isImportant) " +
           "AND (:startDate IS NULL OR a.occurredAt >= :startDate) " +
           "AND (:endDate IS NULL OR a.occurredAt <= :endDate) " +
           "AND (:query IS NULL OR (LOWER(a.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(a.description) LIKE LOWER(CONCAT('%', :query, '%'))))")
    Page<Activity> filterActivities(@Param("userId") Long userId,
                                   @Param("isArchived") Boolean isArchived,
                                   @Param("category") String category,
                                   @Param("sourceName") String sourceName,
                                   @Param("isRead") Boolean isRead,
                                   @Param("isImportant") Boolean isImportant,
                                   @Param("startDate") LocalDateTime startDate,
                                   @Param("endDate") LocalDateTime endDate,
                                   @Param("query") String query,
                                   Pageable pageable);
}

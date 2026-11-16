package com.onehub.repository;

import com.onehub.entity.ActivityCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ActivityCategoryRepository extends JpaRepository<ActivityCategory, Long> {
    Optional<ActivityCategory> findByName(String name);
}

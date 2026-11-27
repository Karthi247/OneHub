package com.onehub.repository;

import com.onehub.entity.ExternalIdentity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.Optional;

public interface ExternalIdentityRepository extends JpaRepository<ExternalIdentity, Long> {
    @EntityGraph(attributePaths = "user")
    Optional<ExternalIdentity> findByProviderAndProviderSubject(String provider, String providerSubject);
}

package com.onehub.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "external_identity", uniqueConstraints = {@UniqueConstraint(columnNames = {"provider", "provider_subject"})})
public class ExternalIdentity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_external_user"))
    private User user;

    @Column(nullable = false, length = 50)
    private String provider;

    @Column(name = "provider_subject", nullable = false, length = 255)
    private String providerSubject;

    @Column(name = "provider_email", length = 255)
    private String providerEmail;

    @Column(name = "email_verified")
    private Boolean emailVerified;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt = Instant.now();

    protected ExternalIdentity() {}

    public ExternalIdentity(User user, String provider, String providerSubject, String providerEmail, Boolean emailVerified) {
        this.user = user;
        this.provider = provider;
        this.providerSubject = providerSubject;
        this.providerEmail = providerEmail;
        this.emailVerified = emailVerified;
    }

    public User getUser() { return user; }
}

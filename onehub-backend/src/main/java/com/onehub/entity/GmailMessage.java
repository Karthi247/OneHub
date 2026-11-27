package com.onehub.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "gmail_messages", uniqueConstraints = @UniqueConstraint(columnNames = {"integration_id", "message_id"}))
public class GmailMessage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "integration_id", nullable = false) private Integration integration;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "user_id", nullable = false) private User user;
    @Column(name = "message_id", nullable = false) private String messageId;
    @Column(name = "thread_id", nullable = false) private String threadId;
    @Column(columnDefinition = "TEXT") private String sender;
    @Column(columnDefinition = "TEXT") private String recipients;
    @Column(length = 998) private String subject;
    @Column(columnDefinition = "TEXT") private String snippet;
    @Column(name = "received_at") private LocalDateTime receivedAt;
    @Column(name = "is_read", nullable = false) private boolean isRead;
    @Column(name = "is_deleted", nullable = false) private boolean isDeleted;
    @Column(name = "label_ids", columnDefinition = "TEXT") private String labelIds;
    public Long getId(){return id;} public Integration getIntegration(){return integration;} public void setIntegration(Integration x){integration=x;}
    public User getUser(){return user;} public void setUser(User x){user=x;} public String getMessageId(){return messageId;} public void setMessageId(String x){messageId=x;}
    public String getThreadId(){return threadId;} public void setThreadId(String x){threadId=x;} public String getSender(){return sender;} public void setSender(String x){sender=x;}
    public String getRecipients(){return recipients;} public void setRecipients(String x){recipients=x;} public String getSubject(){return subject;} public void setSubject(String x){subject=x;}
    public String getSnippet(){return snippet;} public void setSnippet(String x){snippet=x;} public LocalDateTime getReceivedAt(){return receivedAt;} public void setReceivedAt(LocalDateTime x){receivedAt=x;}
    public boolean isRead(){return isRead;} public void setRead(boolean x){isRead=x;} public boolean isDeleted(){return isDeleted;} public void setDeleted(boolean x){isDeleted=x;}
    public String getLabelIds(){return labelIds;} public void setLabelIds(String x){labelIds=x;}
}

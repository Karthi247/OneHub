-- V3: Create activities table
CREATE TABLE IF NOT EXISTS activities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    integration_id BIGINT NULL,
    external_id VARCHAR(255) NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    category VARCHAR(50) NOT NULL,
    source_name VARCHAR(50) NOT NULL,
    source_type VARCHAR(50) NOT NULL,
    source_url VARCHAR(1024) NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    is_important BOOLEAN NOT NULL DEFAULT FALSE,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    occurred_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    received_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_activities_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_activities_integration FOREIGN KEY (integration_id) REFERENCES integrations (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_activities_user_id ON activities (user_id);
CREATE INDEX idx_activities_category ON activities (category);
CREATE INDEX idx_activities_received_at ON activities (received_at);
CREATE INDEX idx_activities_filter ON activities (user_id, is_archived, is_read, is_important);
CREATE INDEX idx_activities_external ON activities (user_id, source_name, external_id);

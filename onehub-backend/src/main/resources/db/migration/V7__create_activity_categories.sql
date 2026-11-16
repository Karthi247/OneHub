-- V7: Create activity categories table and seed default records
CREATE TABLE IF NOT EXISTS activity_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO activity_categories (name, display_name, description) VALUES
('communication', 'Communication', 'Email and direct messaging notifications'),
('calendar', 'Calendar', 'Upcoming events, meetings, and schedule updates'),
('developer', 'Developer', 'Code repositories, pull requests, issues, and CI/CD pipelines'),
('shopping', 'Shopping', 'Orders, shipment tracking, and purchase confirmations'),
('web', 'Web', 'RSS/Atom subscriptions and web content updates'),
('social', 'Social', 'Professional and social community updates'),
('files', 'Files', 'Cloud documents, storage updates, and file attachments')
ON DUPLICATE KEY UPDATE display_name = VALUES(display_name);

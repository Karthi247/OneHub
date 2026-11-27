# OneHub V1.0 — Your Digital World, In Focus

[![Java 21](https://img.shields.io/badge/Java-21_LTS-orange.svg)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-blue.svg)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

**OneHub** is a unified digital activity management platform that consolidates updates, commits, emails, meetings, and notifications from multiple digital services into one modern dark-themed dashboard.

---

## 1. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND (Vite)                    │
│      Dark SaaS UI • Custom CSS (No Tailwind) • Context API  │
└──────────────────────────────┬──────────────────────────────┘
                               │  JSON API / Bearer JWT Authorization
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 SPRING BOOT REST API (Java 21)               │
│  Controllers → Services → Repositories → DTOs (No Lombok)   │
│  Stateless Bearer JWT • BCrypt • AES-256 GCM • OpenAPI      │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌─────────────────────────────┐
│       MYSQL 8 DATABASE       │ │    EXTERNAL INTEGRATIONS    │
│  Flyway Migrations (V1-V7)   │ │  • RSS/Atom XML Feeds       │
│  User Isolation & Indexing   │ │  • GitHub REST API          │
│  Encrypted Token Storage     │ │  • Google Cloud Foundation  │
└──────────────────────────────┘ └─────────────────────────────┘
```

---

## 2. Project Directory Structure

```
d:\OneHub_Web\
├── docker-compose.yml              # Production/Local Docker stack orchestration
├── postman/
│   └── OneHub_v1.0.postman_collection.json  # Comprehensive API test collection
├── onehub-backend/                 # Java 21 Spring Boot Backend Service
│   ├── src/
│   │   ├── main/java/com/onehub/
│   │   │   ├── config/             # CORS & OpenAPI Configuration
│   │   │   ├── controller/         # Auth, Activity, Dashboard, Integration, User, Settings
│   │   │   ├── dto/                # Request & Response DTOs
│   │   │   ├── entity/             # JPA Entities (User, Activity, Integration, Settings...)
│   │   │   ├── exception/          # Centralized Exception Handler (@RestControllerAdvice)
│   │   │   ├── integration/        # RSS Parser, GitHub Service
│   │   │   ├── mapper/             # Entity-DTO conversion mapper
│   │   │   ├── repository/         # Spring Data JPA Repositories
│   │   │   ├── security/           # JWT, SecurityConfig, AES-256 Service
│   │   │   └── service/            # Layered business logic interfaces & implementations
│   │   ├── resources/
│   │   │   ├── application.properties
│   │   │   └── db/migration/       # V1 through V7 Flyway SQL scripts
│   │   └── test/                   # JUnit 5, Mockito & MockMvc tests
│   ├── Dockerfile
│   ├── pom.xml
│   └── README.md
├── onehub-frontend/                # React 18 + Vite Frontend Application
│   ├── src/
│   │   ├── components/             # Reusable UI (Activity, Dashboard, Integrations, Layout)
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── pages/                  # Overview, AllActivity, Important, Unread, Categories, Settings
│   │   ├── services/               # Axios API client modules
│   │   ├── styles/                 # Custom CSS design system (No Tailwind)
│   │   └── test/                   # Vitest component test suites
│   ├── Dockerfile
│   ├── package.json
│   └── README.md
└── README.md
```

---

## 3. Quickstart: Docker Compose (All-in-One)

The fastest way to spin up MySQL 8, the Spring Boot backend, and the React frontend:

```powershell
# Supply unique deployment secrets before starting the stack. Never commit them.
$env:DB_PASSWORD = '<unique database password>'
$env:MYSQL_ROOT_PASSWORD = '<unique MySQL root password>'
$env:ONEHUB_JWT_SECRET = '<at least 32 random bytes>'
$env:TOKEN_ENCRYPTION_KEY = '<unique encryption secret>'

# 1. Build and start all services in background
docker compose up -d --build

# 2. View running container logs
docker compose logs -f

# 3. Stop containers
docker compose down
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173) or [http://localhost](http://localhost)
- **Backend API:** [http://localhost:8080](http://localhost:8080)
- **Swagger Documentation:** [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)

---

## 4. Manual Local Development Setup

If running without Docker, follow these steps:

### Step 1: Start MySQL Database
Create the database in MySQL 8:
```sql
CREATE DATABASE IF NOT EXISTS onehub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'onehub'@'localhost' IDENTIFIED BY '<choose-a-unique-password>';
GRANT ALL PRIVILEGES ON onehub_db.* TO 'onehub'@'localhost';
```

### Step 2: Set required backend configuration
Set these values in the same PowerShell window used to run Maven. Choose a unique database password and generate fresh JWT/encryption secrets:
```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/onehub_db?serverTimezone=UTC'
$env:DB_USERNAME = 'onehub'
$env:DB_PASSWORD = '<the password chosen for the onehub MySQL user>'

$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$jwtSecretBytes = New-Object byte[] 32
$encryptionSecretBytes = New-Object byte[] 32
$rng.GetBytes($jwtSecretBytes)
$rng.GetBytes($encryptionSecretBytes)
$env:ONEHUB_JWT_SECRET = [Convert]::ToBase64String($jwtSecretBytes)
$env:TOKEN_ENCRYPTION_KEY = [Convert]::ToBase64String($encryptionSecretBytes)
$rng.Dispose()
```

### Step 3: Run Backend (Spring Boot 3.x + Java 21)
```powershell
cd d:\OneHub_Web\onehub-backend
mvn clean test
mvn spring-boot:run
```
Flyway automatically applies all 7 database migration scripts on startup!

### Step 4: Run Frontend (React + Vite)
In a second terminal:
```powershell
cd d:\OneHub_Web\onehub-frontend
npm install
npm test
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

---

## 5. Postman API Testing Guide

1. Open **Postman**.
2. Click **Import** and select `d:\OneHub_Web\postman\OneHub_v1.0.postman_collection.json`.
3. Run **1. Authentication → Register User** or **Login**.
   - The test script automatically sets `{{authToken}}` in your collection variables.
4. Execute any of the included requests:
   - `GET /api/dashboard/summary`
   - `GET /api/activities?page=0&size=15`
   - `POST /api/activities` (Create custom activity)
   - `PATCH /api/activities/:id/read`
   - `POST /api/integrations/rss/connect`
   - `GET /api/settings/privacy`

---

## 6. Security & Privacy Guarantees
1. **Password Protection:** BCrypt hashing (strength 10).
2. **Stateless Authentication:** Short-lived bearer JWTs (15 mins) with database-backed refresh token rotation.
3. **Data Isolation:** User ID verification enforced across every query and mutation.
4. **Credential Encryption:** Third-party OAuth tokens encrypted with AES-256-GCM before storage.
5. **Private by Default:** Zero tracking scripts, zero data sharing with third-party AI models, complete user data export and deletion compliance.

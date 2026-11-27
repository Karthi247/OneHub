# OneHub V1.0 — Backend Service (Spring Boot 3.x + Java 21)

This is the REST API backend for **OneHub**, an enterprise-grade digital activity management platform.

---

## 1. Technology Architecture
- **Language & Runtime:** Java 21 LTS
- **Framework:** Spring Boot 3.3.5
- **Security:** Spring Security 6, Stateless JWT (JJWT 0.12.6), BCrypt Password Hashing, Refresh Token Rotation
- **Data Persistence:** Spring Data JPA, Hibernate, MySQL 8.0+
- **Database Migrations:** Flyway (`V1` to `V7` scripts)
- **Token At-Rest Security:** AES-256-GCM authenticated encryption for third-party provider tokens
- **Integrations:** Official RSS/Atom XML feed parsing with ROME, GitHub REST API, Google OAuth 2.0 foundation
- **API Documentation:** Springdoc OpenAPI 2.6.0 (Swagger UI)
- **Design Rule:** 100% normal Java (No Lombok), strict DTO separation, centralized exception handling.

---

## 2. Prerequisites
1. **Java Development Kit (JDK):** Version 21.0.x or newer
   ```powershell
   java -version
   ```
2. **Apache Maven:** Version 3.9+
   ```powershell
   mvn -version
   ```
3. **MySQL Database Server:** Version 8.0+ or Docker Desktop
   ```powershell
   mysql -V
   ```

---

## 3. Database Setup (MySQL)

### Option A: Local MySQL Server
1. Log into your MySQL CLI:
   ```powershell
   mysql -u root -p
   ```
2. Create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS onehub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'onehub'@'localhost' IDENTIFIED BY '<choose-a-unique-password>';
   GRANT ALL PRIVILEGES ON onehub_db.* TO 'onehub'@'localhost';
   SHOW DATABASES;
   EXIT;
   ```
3. Set the backend environment variables in the same PowerShell window used to run Maven. The application intentionally has no default database or signing/encryption secrets:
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

### Option B: Dockerized MySQL
Run a single MySQL container on localhost. Set unique passwords first:
```powershell
$env:DB_PASSWORD = '<choose-a-unique-database-password>'
$env:MYSQL_ROOT_PASSWORD = '<choose-a-unique-root-password>'
docker run -d --name onehub-mysql -p 127.0.0.1:3306:3306 -e MYSQL_DATABASE=onehub_db -e MYSQL_USER=onehub -e MYSQL_PASSWORD -e MYSQL_ROOT_PASSWORD mysql:8.0
```

---

## 4. Building and Running the Backend

### Windows PowerShell Commands

1. **Navigate to the backend directory:**
   ```powershell
   cd d:\OneHub_Web\onehub-backend
   ```

2. **Compile and run unit tests:**
   ```powershell
   mvn clean test
   ```

3. **Start the Spring Boot Application:**
   ```powershell
   mvn spring-boot:run
   ```

4. **Verify Application Health:**
   Open your browser or PowerShell:
   ```powershell
   Invoke-RestMethod http://localhost:8080/actuator/health
   ```
   Expected response:
   ```json
   { "status": "UP" }
   ```

5. **Access Interactive Swagger UI:**
   Open: [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)

---

## 5. Environment Variables Reference

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP server port | `8080` |
| `DB_URL` | JDBC connection string | Required; no default |
| `DB_USERNAME` | Database username | Required; no default |
| `DB_PASSWORD` | Database password | Required; no default |
| `ONEHUB_JWT_SECRET` | At least 256 bits of random secret material for JWT signing | Required; no default |
| `TOKEN_ENCRYPTION_KEY` | Secret material used to derive the AES-256 key for sensitive tokens at rest | Required; no default |
| `ALLOWED_ORIGINS` | Permitted CORS frontend origins | `http://localhost:5173,http://localhost:3000` |

---

## 6. Common Errors & Troubleshooting

1. **`Communications link failure / Connection refused` on 3306:**
   - **Reason:** MySQL server is stopped or port is blocked.
   - **Solution:** Verify MySQL is running via Windows Services or Docker:
     ```powershell
     docker start onehub-mysql
     ```

2. **Flyway migration checksum mismatch:**
   - **Reason:** A migration script in `src/main/resources/db/migration/` was modified after being applied.
   - **Solution:** During local development, drop and recreate `onehub_db`:
     ```sql
     DROP DATABASE onehub_db; CREATE DATABASE onehub_db;
     ```

3. **Port 8080 already in use:**
   - **Solution:** Check running processes or run on an alternate port:
     ```powershell
     mvn spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"
     ```

4. **Unresolved placeholder / missing configuration property at startup:**
   - **Reason:** One or more required environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `ONEHUB_JWT_SECRET`, or `TOKEN_ENCRYPTION_KEY`) are not set in the current shell.
   - **Solution:** Set them using the PowerShell commands in Database Setup, then run `mvn spring-boot:run` from that same shell. Do not restore hardcoded production secrets in `application.properties`.

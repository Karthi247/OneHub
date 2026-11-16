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
   SHOW DATABASES;
   EXIT;
   ```
3. Update `src/main/resources/application.properties` or set environment variables:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=your_password_here
   ```

### Option B: Dockerized MySQL
Run a single MySQL container:
```powershell
docker run -d --name onehub-mysql -p 3306:3306 -e MYSQL_DATABASE=onehub_db -e MYSQL_ROOT_PASSWORD=root mysql:8.0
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
| `DB_URL` | JDBC connection string | `jdbc:mysql://localhost:3306/onehub_db?...` |
| `DB_USERNAME` | Database username | `root` |
| `DB_PASSWORD` | Database password | `root` |
| `ONEHUB_JWT_SECRET` | 256-bit secret for signing JWTs | (Development default secret) |
| `TOKEN_ENCRYPTION_KEY` | AES-256 key for sensitive tokens at rest | (32 character hex/string) |
| `ALLOWED_ORIGINS` | Permitted CORS frontend origins | `http://localhost:5173,http://localhost:3000` |
| `COOKIE_SECURE` | Set to `true` when running on HTTPS | `false` |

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

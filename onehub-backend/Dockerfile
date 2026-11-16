# Stage 1: Build Spring Boot Application with Maven
FROM maven:3.9-eclipse-temurin-21 AS builder

WORKDIR /build
COPY pom.xml .
# Pre-fetch dependencies
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Run minimal JRE image
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Create unprivileged application user
RUN addgroup -S onehub && adduser -S onehub -G onehub

COPY --from=builder /build/target/onehub-backend-1.0.0.jar app.jar
RUN chown -R onehub:onehub /app

USER onehub

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", "-XX:+UseZGC", "-jar", "app.jar"]

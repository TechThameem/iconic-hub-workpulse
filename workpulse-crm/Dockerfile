FROM node:22-bookworm-slim AS frontend-build

WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS backend-build

WORKDIR /app/backend

COPY backend/pom.xml .
RUN mvn -B dependency:go-offline

COPY backend/src ./src

COPY --from=frontend-build /app/frontend/dist/ ./src/main/resources/static/

RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=backend-build /app/backend/target/workpulse-backend-1.0.0.jar app.jar

EXPOSE 10000

CMD ["sh", "-c", "exec java -Xms64m -Xmx256m -Dserver.address=0.0.0.0 -Dserver.port=${PORT:-10000} -jar app.jar"]


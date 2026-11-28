package com.bananagoal;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@SpringBootApplication
public class BananaGoalApplication {

    private static final Logger log = LoggerFactory.getLogger(BananaGoalApplication.class);
    private static final Pattern PG_URL_PATTERN =
            Pattern.compile("^(jdbc:postgresql://[^/]+)/([a-zA-Z0-9_]+)(\\?.*)?$");

    public static void main(String[] args) {
        ensurePostgresDatabaseExists();
        SpringApplication.run(BananaGoalApplication.class, args);
    }

    private static void ensurePostgresDatabaseExists() {
        String activeProfiles = System.getProperty("spring.profiles.active",
                System.getenv().getOrDefault("SPRING_PROFILES_ACTIVE", ""));
        if (activeProfiles.toLowerCase().contains("h2")) {
            return;
        }

        String url = System.getenv().getOrDefault("DB_URL", "jdbc:postgresql://localhost:5432/bananagoal");
        String username = System.getenv().getOrDefault("DB_USERNAME", "postgres");
        String password = System.getenv().getOrDefault("DB_PASSWORD", "postgres");

        Matcher matcher = PG_URL_PATTERN.matcher(url);
        if (!matcher.matches()) {
            return;
        }

        String baseUrl = matcher.group(1);
        String dbName = matcher.group(2);
        String maintenanceUrl = baseUrl + "/postgres";

        try (Connection conn = DriverManager.getConnection(maintenanceUrl, username, password)) {
            try (PreparedStatement check = conn.prepareStatement("SELECT 1 FROM pg_database WHERE datname = ?")) {
                check.setString(1, dbName);
                try (ResultSet rs = check.executeQuery()) {
                    if (!rs.next()) {
                        log.info("[BananaGoal] Banco '{}' nao encontrado no PostgreSQL. Criando automaticamente...", dbName);
                        try (Statement stmt = conn.createStatement()) {
                            stmt.executeUpdate("CREATE DATABASE \"" + dbName + "\"");
                        }
                        log.info("[BananaGoal] Banco '{}' criado com sucesso!", dbName);
                    }
                }
            }
        } catch (Exception ex) {
            log.warn("[BananaGoal] Aviso ao verificar/criar banco '{}' no PostgreSQL ({}): {}",
                    dbName, maintenanceUrl, ex.getMessage());
        }
    }
}

package com.pingpong.config;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

// Bound from the "app" section of application.yml, which reads environment variables.
@ConfigurationProperties(prefix = "app")
public record AppProperties(String instanceId, String version, Cors cors) {

    public record Cors(List<String> allowedOrigins) {
    }
}

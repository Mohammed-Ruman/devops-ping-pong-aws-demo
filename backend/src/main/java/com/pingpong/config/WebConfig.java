package com.pingpong.config;

import java.util.List;

import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// Behind CloudFront the page and the API share one domain, so CORS is only needed
// when a page on another origin calls the API directly.
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final AppProperties properties;

    public WebConfig(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        List<String> configured = properties.cors() == null ? null : properties.cors().allowedOrigins();
        List<String> origins = configured == null ? List.of()
                : configured.stream().filter(StringUtils::hasText).map(String::trim).toList();
        if (origins.isEmpty()) {
            return;
        }
        registry.addMapping("/api/**")
                .allowedOrigins(origins.toArray(String[]::new))
                .allowedMethods("GET", "POST");
    }
}

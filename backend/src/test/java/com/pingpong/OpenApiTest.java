package com.pingpong;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.fasterxml.jackson.databind.JsonNode;

class OpenApiTest extends PostgresTestBase {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void docsListTheEndpointsWithARelativeServer() {
        JsonNode docs = rest.getForObject("/api/docs", JsonNode.class);

        assertThat(docs.at("/paths/~1api~1ping/post").isMissingNode()).isFalse();
        assertThat(docs.at("/paths/~1api~1stats/get").isMissingNode()).isFalse();
        assertThat(docs.at("/servers/0/url").asText()).isEqualTo("/");
    }

    @Test
    void swaggerPageLoads() {
        ResponseEntity<String> page = rest.getForEntity("/api/swagger-ui.html", String.class);

        assertThat(page.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(page.getBody()).contains("swagger-ui");
    }
}

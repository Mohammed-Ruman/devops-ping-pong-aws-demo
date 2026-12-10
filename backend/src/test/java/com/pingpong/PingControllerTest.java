package com.pingpong;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.pingpong.api.PingResponse;

class PingControllerTest extends PostgresTestBase {

    @Autowired
    private TestRestTemplate rest;

    @Test
    void pingReturnsPongAndIncrementsBothTotals() {
        PingResponse before = rest.getForObject("/api/stats", PingResponse.class);

        ResponseEntity<PingResponse> response = rest.postForEntity("/api/ping", null, PingResponse.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        PingResponse body = response.getBody();
        assertThat(body).isNotNull();
        assertThat(body.message()).isEqualTo("PONG");
        assertThat(body.totalPings()).isEqualTo(before.totalPings() + 1);
        assertThat(body.totalPongs()).isEqualTo(before.totalPongs() + 1);
        assertThat(body.servedBy()).isEqualTo("test-instance");
        assertThat(body.version()).isNotBlank();
        assertThat(body.serverTime()).isNotNull();
    }

    @Test
    void statsDoesNotChangeTheTotals() {
        PingResponse first = rest.getForObject("/api/stats", PingResponse.class);
        PingResponse second = rest.getForObject("/api/stats", PingResponse.class);

        assertThat(second.totalPings()).isEqualTo(first.totalPings());
        assertThat(second.message()).isNull();
    }

    @Test
    void healthIsUpWithTheDatabase() {
        ResponseEntity<String> health = rest.getForEntity("/actuator/health", String.class);

        assertThat(health.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(health.getBody()).contains("\"status\":\"UP\"").contains("\"db\"");
    }

    @Test
    void unknownPathReturnsJsonNotFound() {
        ResponseEntity<String> response = rest.getForEntity("/api/nope", String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(response.getBody()).contains("NOT_FOUND");
    }
}

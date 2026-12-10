package com.pingpong;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;

import com.pingpong.api.PingResponse;

class CounterConcurrencyTest extends PostgresTestBase {

    private static final int PINGS = 500;
    private static final int THREADS = 32;

    @Autowired
    private TestRestTemplate rest;

    @Test
    void concurrentPingsAreNeverLost() throws Exception {
        long before = rest.getForObject("/api/stats", PingResponse.class).totalPings();

        List<Callable<HttpStatus>> calls = new ArrayList<>();
        for (int i = 0; i < PINGS; i++) {
            calls.add(() -> HttpStatus.valueOf(
                    rest.postForEntity("/api/ping", null, PingResponse.class).getStatusCode().value()));
        }

        ExecutorService pool = Executors.newFixedThreadPool(THREADS);
        try {
            for (Future<HttpStatus> result : pool.invokeAll(calls)) {
                assertThat(result.get()).isEqualTo(HttpStatus.OK);
            }
        } finally {
            pool.shutdown();
        }

        PingResponse after = rest.getForObject("/api/stats", PingResponse.class);
        assertThat(after.totalPings()).isEqualTo(before + PINGS);
        assertThat(after.totalPongs()).isEqualTo(after.totalPings());
    }
}

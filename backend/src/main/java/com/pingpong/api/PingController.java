package com.pingpong.api;

import java.time.Instant;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pingpong.counter.Counter;
import com.pingpong.counter.CounterService;
import com.pingpong.instance.InstanceInfo;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Ping", description = "The persistent ping counter")
@RestController
@RequestMapping("/api")
public class PingController {

    private final CounterService counterService;
    private final InstanceInfo instance;

    public PingController(CounterService counterService, InstanceInfo instance) {
        this.counterService = counterService;
        this.instance = instance;
    }

    @Operation(summary = "Send a ping", description = "Adds one to both totals and answers PONG.")
    @PostMapping("/ping")
    public PingResponse ping() {
        return toResponse("PONG", counterService.ping());
    }

    @Operation(summary = "Read the totals", description = "Changes nothing; the message field is left out.")
    @GetMapping("/stats")
    public PingResponse stats() {
        return toResponse(null, counterService.stats());
    }

    private PingResponse toResponse(String message, Counter counter) {
        return new PingResponse(message, counter.totalPings(), counter.totalPongs(),
                instance.id(), instance.version(), Instant.now());
    }
}

package com.pingpong.api;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonInclude;

// message is "PONG" on a ping and left out of a stats read.
@JsonInclude(JsonInclude.Include.NON_NULL)
public record PingResponse(
        String message,
        long totalPings,
        long totalPongs,
        String servedBy,
        String version,
        Instant serverTime) {
}

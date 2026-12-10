package com.pingpong.counter;

import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class CounterRepository {

    // One statement: PostgreSQL locks the row for the update, so concurrent pings from any
    // number of backend instances queue on the row and none is lost.
    private static final String INCREMENT = """
            UPDATE ping_counter
               SET total_pings = total_pings + 1,
                   total_pongs = total_pongs + 1,
                   updated_at  = now()
             WHERE id = 1
            RETURNING total_pings, total_pongs
            """;

    private static final String READ = "SELECT total_pings, total_pongs FROM ping_counter WHERE id = 1";

    private static final RowMapper<Counter> MAPPER =
            (rs, rowNum) -> new Counter(rs.getLong("total_pings"), rs.getLong("total_pongs"));

    private final JdbcClient jdbc;

    public CounterRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Counter increment() {
        return jdbc.sql(INCREMENT).query(MAPPER).single();
    }

    public Counter read() {
        return jdbc.sql(READ).query(MAPPER).single();
    }
}

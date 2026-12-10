-- A single row holds the totals; the CHECK keeps it a single row.
CREATE TABLE ping_counter (
    id          SMALLINT    PRIMARY KEY CHECK (id = 1),
    total_pings BIGINT      NOT NULL DEFAULT 0,
    total_pongs BIGINT      NOT NULL DEFAULT 0,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO ping_counter (id) VALUES (1);

package com.pingpong.counter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.pingpong.instance.InstanceInfo;

@Service
public class CounterService {

    private static final Logger log = LoggerFactory.getLogger(CounterService.class);

    private final CounterRepository repository;
    private final InstanceInfo instance;

    public CounterService(CounterRepository repository, InstanceInfo instance) {
        this.repository = repository;
        this.instance = instance;
    }

    public Counter ping() {
        long started = System.nanoTime();
        Counter counter = repository.increment();
        long durationMs = (System.nanoTime() - started) / 1_000_000;
        log.info("ping served totalPings={} totalPongs={} servedBy={} durationMs={}",
                counter.totalPings(), counter.totalPongs(), instance.id(), durationMs);
        return counter;
    }

    public Counter stats() {
        return repository.read();
    }
}

package com.pingpong.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.pingpong.instance.InstanceInfo;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;

// Endpoints are discovered from the controllers; only the page header is set here.
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI openApi(InstanceInfo instance) {
        return new OpenAPI()
                .info(new Info()
                        .title("Ping Pong API")
                        .description("REST API with a persistent counter")
                        .version(instance.version()))
                // relative, so "Try it out" calls whichever address the page was opened on
                .servers(List.of(new Server().url("/")));
    }
}

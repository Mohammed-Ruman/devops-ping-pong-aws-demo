package com.pingpong.instance;

import java.net.InetAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.info.BuildProperties;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import com.pingpong.config.AppProperties;

// Who answered a ping: the EC2 instance id on AWS, otherwise the container host name.
// Resolved once at startup so a ping never waits on the metadata service.
@Component
public class InstanceInfo {

    private static final Logger log = LoggerFactory.getLogger(InstanceInfo.class);

    private static final String IMDS = "http://169.254.169.254/latest";
    private static final Duration IMDS_TIMEOUT = Duration.ofSeconds(1);

    private final String id;
    private final String version;

    public InstanceInfo(AppProperties properties, ObjectProvider<BuildProperties> buildProperties) {
        this.id = resolveId(properties.instanceId());
        this.version = resolveVersion(properties.version(), buildProperties.getIfAvailable());
        log.info("instance resolved id={} version={}", id, version);
    }

    public String id() {
        return id;
    }

    public String version() {
        return version;
    }

    private static String resolveId(String configured) {
        if (StringUtils.hasText(configured)) {
            log.info("instance id taken from INSTANCE_ID");
            return configured.trim();
        }
        String ec2Id = fetchEc2InstanceId();
        if (ec2Id != null) {
            log.info("instance id taken from EC2 instance metadata");
            return ec2Id;
        }
        log.info("not on EC2 or metadata unreachable, using host name");
        return hostName();
    }

    // IMDSv2: get a session token, then read the instance id with it. Inside Docker this
    // only works when the launch template allows a metadata hop limit of 2.
    private static String fetchEc2InstanceId() {
        try {
            HttpClient client = HttpClient.newBuilder().connectTimeout(IMDS_TIMEOUT).build();
            HttpRequest tokenRequest = HttpRequest.newBuilder(URI.create(IMDS + "/api/token"))
                    .timeout(IMDS_TIMEOUT)
                    .header("X-aws-ec2-metadata-token-ttl-seconds", "60")
                    .PUT(HttpRequest.BodyPublishers.noBody())
                    .build();
            HttpResponse<String> token = client.send(tokenRequest, HttpResponse.BodyHandlers.ofString());
            if (token.statusCode() != 200) {
                return null;
            }
            HttpRequest idRequest = HttpRequest.newBuilder(URI.create(IMDS + "/meta-data/instance-id"))
                    .timeout(IMDS_TIMEOUT)
                    .header("X-aws-ec2-metadata-token", token.body())
                    .GET()
                    .build();
            HttpResponse<String> idResponse = client.send(idRequest, HttpResponse.BodyHandlers.ofString());
            return idResponse.statusCode() == 200 && StringUtils.hasText(idResponse.body())
                    ? idResponse.body().trim()
                    : null;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    private static String hostName() {
        try {
            return InetAddress.getLocalHost().getHostName();
        } catch (Exception e) {
            return "unknown";
        }
    }

    private static String resolveVersion(String configured, BuildProperties build) {
        if (StringUtils.hasText(configured)) {
            return configured.trim();
        }
        return build != null ? build.getVersion() : "dev";
    }
}

package com.sedapal.sigio.config;

import io.minio.MinioClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MinioConfig {

    @Value("${minio.endpoint}")
    private String endpoint;

    @Value("${minio.access-key}")
    private String accessKey;

    @Value("${minio.secret-key}")
    private String secretKey;

    @Value("${minio.secure}")
    private boolean secure;

    @Bean
    public MinioClient minioClient() {
        try {
            String host = endpoint;
            if (!host.startsWith("http://") && !host.startsWith("https://")) {
                host = (secure ? "https://" : "http://") + host;
            }
            return MinioClient.builder()
                .endpoint(host)
                .credentials(accessKey, secretKey)
                .build();
        } catch (Exception e) {
            throw new RuntimeException("Error configurando MinIO client", e);
        }
    }
}

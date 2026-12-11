package com.sedapal.sigio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.sedapal.sigio")
public class SigioApplication {

    public static void main(String[] args) {
        SpringApplication.run(SigioApplication.class, args);
    }
}

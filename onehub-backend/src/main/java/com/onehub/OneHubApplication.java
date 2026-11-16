package com.onehub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class OneHubApplication {

    public static void main(String[] args) {
        SpringApplication.run(OneHubApplication.class, args);
    }
}

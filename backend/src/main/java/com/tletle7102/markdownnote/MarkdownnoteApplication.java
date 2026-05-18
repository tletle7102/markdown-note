package com.tletle7102.markdownnote;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MarkdownnoteApplication {
    public static void main(String[] args) {
        SpringApplication.run(MarkdownnoteApplication.class, args);
    }
}

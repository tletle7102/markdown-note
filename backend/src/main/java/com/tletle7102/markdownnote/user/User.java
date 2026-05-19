package com.tletle7102.markdownnote.user;

import com.tletle7102.markdownnote.config.EncryptedStringConverter;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String username;

    @Column(nullable = false)
    private String password;

    @Convert(converter = EncryptedStringConverter.class)
    @Column(name = "github_token", length = 1024)
    private String githubToken;

    @Column(name = "github_repo", length = 200)
    private String githubRepo;

    public void changePassword(String encodedPassword) {
        this.password = encodedPassword;
    }

    public void updateGithubSettings(String githubToken, String githubRepo) {
        this.githubToken = githubToken;
        this.githubRepo = githubRepo;
    }
}

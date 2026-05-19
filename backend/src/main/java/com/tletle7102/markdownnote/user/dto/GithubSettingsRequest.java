package com.tletle7102.markdownnote.user.dto;

import jakarta.validation.constraints.NotBlank;

public record GithubSettingsRequest(
        @NotBlank String githubToken,
        @NotBlank String githubRepo
) {}

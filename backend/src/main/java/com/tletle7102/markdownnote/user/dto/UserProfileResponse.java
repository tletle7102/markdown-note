package com.tletle7102.markdownnote.user.dto;

public record UserProfileResponse(
        Long id,
        String username,
        boolean githubConnected,
        String githubRepo
) {}

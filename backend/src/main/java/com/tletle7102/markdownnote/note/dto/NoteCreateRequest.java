package com.tletle7102.markdownnote.note.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record NoteCreateRequest(
        @NotBlank
        @Pattern(regexp = "^[^/\\\\:*?\"<>|]+\\.md$", message = "확장자가 .md이고 경로 구분자를 포함하지 않아야 합니다.")
        String filename,
        @NotBlank String content
) {}

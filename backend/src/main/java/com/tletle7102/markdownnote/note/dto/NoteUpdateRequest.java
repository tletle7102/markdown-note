package com.tletle7102.markdownnote.note.dto;

import jakarta.validation.constraints.NotBlank;

public record NoteUpdateRequest(
        @NotBlank String content,
        @NotBlank String sha
) {}

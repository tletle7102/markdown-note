package com.tletle7102.markdownnote.note;

import com.tletle7102.markdownnote.note.dto.NoteCreateRequest;
import com.tletle7102.markdownnote.note.dto.NoteListResponse;
import com.tletle7102.markdownnote.note.dto.NoteResponse;
import com.tletle7102.markdownnote.note.dto.NoteUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping
    public ResponseEntity<List<NoteListResponse>> list(@AuthenticationPrincipal Long userId) {
        return ResponseEntity.ok(noteService.list(userId));
    }

    @GetMapping("/{filename}")
    public ResponseEntity<NoteResponse> get(@AuthenticationPrincipal Long userId,
                                            @PathVariable String filename) {
        return ResponseEntity.ok(noteService.get(userId, filename));
    }

    @PostMapping
    public ResponseEntity<NoteResponse> create(@AuthenticationPrincipal Long userId,
                                               @Valid @RequestBody NoteCreateRequest request) {
        return ResponseEntity.ok(noteService.create(userId, request));
    }

    @PutMapping("/{filename}")
    public ResponseEntity<NoteResponse> update(@AuthenticationPrincipal Long userId,
                                               @PathVariable String filename,
                                               @Valid @RequestBody NoteUpdateRequest request) {
        return ResponseEntity.ok(noteService.update(userId, filename, request));
    }

    @DeleteMapping("/{filename}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Long userId,
                                       @PathVariable String filename) {
        noteService.delete(userId, filename);
        return ResponseEntity.noContent().build();
    }
}

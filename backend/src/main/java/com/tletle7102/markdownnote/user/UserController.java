package com.tletle7102.markdownnote.user;

import com.tletle7102.markdownnote.user.dto.GithubSettingsRequest;
import com.tletle7102.markdownnote.user.dto.UserProfileResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> me(@AuthenticationPrincipal Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "유효하지 않은 사용자"));
        boolean connected = user.getGithubToken() != null && !user.getGithubToken().isBlank()
                && user.getGithubRepo() != null && !user.getGithubRepo().isBlank();
        return ResponseEntity.ok(new UserProfileResponse(user.getId(), user.getUsername(), connected, user.getGithubRepo()));
    }

    @PutMapping("/me/github")
    @Transactional
    public ResponseEntity<UserProfileResponse> updateGithub(@AuthenticationPrincipal Long userId,
                                                            @Valid @RequestBody GithubSettingsRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "유효하지 않은 사용자"));
        user.updateGithubSettings(request.githubToken(), request.githubRepo());
        return ResponseEntity.ok(new UserProfileResponse(user.getId(), user.getUsername(), true, user.getGithubRepo()));
    }
}

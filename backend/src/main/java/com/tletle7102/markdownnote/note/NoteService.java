package com.tletle7102.markdownnote.note;

import com.tletle7102.markdownnote.note.dto.*;
import com.tletle7102.markdownnote.user.User;
import com.tletle7102.markdownnote.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class NoteService {

    private final UserRepository userRepository;
    private final GitHubApiClient githubApiClient;

    public NoteService(UserRepository userRepository, GitHubApiClient githubApiClient) {
        this.userRepository = userRepository;
        this.githubApiClient = githubApiClient;
    }

    private record GitHubCredentials(String token, String repo) {}

    private GitHubCredentials credentialsOf(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "유효하지 않은 사용자"));
        if (user.getGithubToken() == null || user.getGithubToken().isBlank()
                || user.getGithubRepo() == null || user.getGithubRepo().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "GitHub 설정을 먼저 해주세요. 설정 페이지에서 토큰과 저장소를 입력해주세요.");
        }
        return new GitHubCredentials(user.getGithubToken(), user.getGithubRepo());
    }

    public List<NoteListResponse> list(Long userId) {
        GitHubCredentials c = credentialsOf(userId);
        return githubApiClient.listMarkdownFiles(c.token, c.repo).stream()
                .map(f -> new NoteListResponse(f.name(), f.path()))
                .toList();
    }

    public NoteResponse get(Long userId, String filename) {
        GitHubCredentials c = credentialsOf(userId);
        GitHubFile file = githubApiClient.getFileContent(c.token, c.repo, filename);
        return new NoteResponse(file.name(), file.content(), file.sha());
    }

    public NoteResponse create(Long userId, NoteCreateRequest request) {
        GitHubCredentials c = credentialsOf(userId);
        GitHubFile file = githubApiClient.createFile(c.token, c.repo, request.filename(), request.content());
        return new NoteResponse(file.name(), request.content(), file.sha());
    }

    public NoteResponse update(Long userId, String filename, NoteUpdateRequest request) {
        GitHubCredentials c = credentialsOf(userId);
        GitHubFile file = githubApiClient.updateFile(c.token, c.repo, filename, request.content(), request.sha());
        return new NoteResponse(file.name(), request.content(), file.sha());
    }

    public void delete(Long userId, String filename) {
        GitHubCredentials c = credentialsOf(userId);
        GitHubFile file = githubApiClient.getFileContent(c.token, c.repo, filename);
        githubApiClient.deleteFile(c.token, c.repo, filename, file.sha());
    }
}

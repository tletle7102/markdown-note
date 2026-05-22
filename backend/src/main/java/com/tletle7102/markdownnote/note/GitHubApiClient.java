package com.tletle7102.markdownnote.note;

import com.tletle7102.markdownnote.note.dto.GitHubFile;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.Base64;
import java.util.List;
import java.util.Map;

@Component
public class GitHubApiClient {

    private final RestClient restClient;
    private final String apiUrl;

    public GitHubApiClient(RestClient restClient,
                           @Value("${github.api-url:https://api.github.com}") String apiUrl) {
        this.restClient = restClient;
        this.apiUrl = apiUrl;
    }

    public List<GitHubFile> listMarkdownFiles(String token, String repo) {
        try {
            List<Map<String, Object>> contents = restClient.get()
                    .uri(apiUrl + "/repos/" + repo + "/contents/")
                    .header("Authorization", "Bearer " + token)
                    .header("Accept", "application/vnd.github+json")
                    .retrieve()
                    .body(List.class);
            if (contents == null) return List.of();
            return contents.stream()
                    .filter(m -> "file".equals(m.get("type")))
                    .filter(m -> {
                        String name = (String) m.get("name");
                        return name != null && name.endsWith(".md");
                    })
                    .map(m -> new GitHubFile(
                            (String) m.get("name"),
                            (String) m.get("path"),
                            (String) m.get("sha"),
                            null))
                    .toList();
        } catch (HttpClientErrorException e) {
            throw mapGitHubError(e);
        }
    }

    public GitHubFile getFileContent(String token, String repo, String filename) {
        try {
            Map<String, Object> file = restClient.get()
                    .uri(apiUrl + "/repos/" + repo + "/contents/" + filename)
                    .header("Authorization", "Bearer " + token)
                    .header("Accept", "application/vnd.github+json")
                    .retrieve()
                    .body(Map.class);
            if (file == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "파일이 없습니다.");
            String contentB64 = ((String) file.get("content")).replaceAll("\\s", "");
            String content = new String(Base64.getDecoder().decode(contentB64));
            return new GitHubFile((String) file.get("name"), (String) file.get("path"),
                    (String) file.get("sha"), content);
        } catch (HttpClientErrorException e) {
            throw mapGitHubError(e);
        }
    }

    public GitHubFile createFile(String token, String repo, String filename, String content) {
        return putFile(token, repo, filename, content, null, "Create " + filename);
    }

    public GitHubFile updateFile(String token, String repo, String filename, String content, String sha) {
        return putFile(token, repo, filename, content, sha, "Update " + filename);
    }

    public void deleteFile(String token, String repo, String filename, String sha) {
        try {
            restClient.method(org.springframework.http.HttpMethod.DELETE)
                    .uri(apiUrl + "/repos/" + repo + "/contents/" + filename)
                    .header("Authorization", "Bearer " + token)
                    .header("Accept", "application/vnd.github+json")
                    .body(Map.of("message", "Delete " + filename, "sha", sha))
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException e) {
            throw mapGitHubError(e);
        }
    }

    private GitHubFile putFile(String token, String repo, String filename, String content,
                               String sha, String message) {
        try {
            Map<String, Object> body = new java.util.HashMap<>();
            body.put("message", message);
            body.put("content", Base64.getEncoder().encodeToString(content.getBytes()));
            if (sha != null) body.put("sha", sha);

            Map<String, Object> resp = restClient.put()
                    .uri(apiUrl + "/repos/" + repo + "/contents/" + filename)
                    .header("Authorization", "Bearer " + token)
                    .header("Accept", "application/vnd.github+json")
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            if (resp == null) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "GitHub 응답이 비어있습니다.");
            Map<String, Object> file = (Map<String, Object>) resp.get("content");
            return new GitHubFile((String) file.get("name"), (String) file.get("path"),
                    (String) file.get("sha"), content);
        } catch (HttpClientErrorException e) {
            throw mapGitHubError(e);
        }
    }

    private ResponseStatusException mapGitHubError(HttpClientErrorException e) {
        if (e.getStatusCode() == HttpStatus.UNAUTHORIZED) {
            return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "GitHub 토큰이 유효하지 않습니다.");
        }
        if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
            return new ResponseStatusException(HttpStatus.NOT_FOUND, "GitHub 저장소 또는 파일을 찾을 수 없습니다.");
        }
        if (e.getStatusCode() == HttpStatus.CONFLICT) {
            return new ResponseStatusException(HttpStatus.CONFLICT, "파일이 이미 존재하거나 sha가 일치하지 않습니다.");
        }
        return new ResponseStatusException(HttpStatus.BAD_GATEWAY, "GitHub API 오류: " + e.getStatusCode());
    }
}

package com.todo_app.service;

import com.todo_app.entity.Project;
import com.todo_app.entity.Status;
import com.todo_app.entity.Todo;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/** Writes a project as Markdown and uploads it as a secret GitHub Gist. */
@Component
public class SummaryExporter {

    private final RestTemplate restTemplate;
    private final String apiUrl;
    private final String token;

    public SummaryExporter(RestTemplate restTemplate, @Value("${github.api.url}") String apiUrl,
            @Value("${github.token:}") String token) {
        this.restTemplate = restTemplate;
        this.apiUrl = apiUrl;
        this.token = token;
    }

    public String toMarkdown(Project project) {
        List<Todo> items = project.getTodos();
        long completed = items.stream().filter(i -> i.getStatus() == Status.COMPLETED).count();
        StringBuilder md = new StringBuilder("# ").append(project.getTitle()).append("\n\n");
        if (project.getDescription() != null) {
            md.append(project.getDescription()).append("\n\n");
        }
        md.append("**Progress:** ").append(completed).append(" of ").append(items.size()).append(" completed\n");
        section(md, "In progress", items, Status.IN_PROGRESS);
        section(md, "Planned", items, Status.PLANNED);
        section(md, "Completed", items, Status.COMPLETED);
        return md.toString();
    }

    private void section(StringBuilder md, String heading, List<Todo> items, Status status) {
        md.append("\n## ").append(heading).append('\n');
        List<Todo> matching = items.stream().filter(i -> i.getStatus() == status).toList();
        if (matching.isEmpty()) {
            md.append("_None_\n");
        }
        for (Todo item : matching) {
            md.append(status == Status.COMPLETED ? "- [x] " : "- [ ] ").append(item.getDescription());
            if (item.getDueDate() != null) {
                md.append(" (due ").append(item.getDueDate()).append(')');
            }
            md.append('\n');
            item.getNotes().forEach(n -> md.append("  - ").append(n.getCreatedDate().toLocalDate()).append(": ")
                    .append(n.getBody().replaceAll("\\s*\\R\\s*", " ")).append('\n'));
        }
    }

    public String upload(Project project) {
        if (token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Export is not set up. Add a GitHub token to the server configuration.");
        }
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(token);
        String fileName = project.getTitle().replaceAll("[^\\p{L}\\p{N} ._-]", "_") + ".md";
        Map<String, Object> payload = Map.of(
                "description", "Project summary",
                "public", false,
                "files", Map.of(fileName, Map.of("content", toMarkdown(project))));
        try {
            Map<?, ?> gist = restTemplate.postForObject(apiUrl, new HttpEntity<>(payload, headers), Map.class);
            if (gist != null && gist.get("html_url") instanceof String url) {
                return url;
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "GitHub returned an unexpected response.");
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "GitHub rejected the export. Check the token and try again.", e);
        }
    }
}

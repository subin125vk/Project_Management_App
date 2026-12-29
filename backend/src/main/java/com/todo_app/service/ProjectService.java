package com.todo_app.service;

import com.todo_app.dto.ProjectRequest;
import com.todo_app.entity.Project;
import com.todo_app.repository.ProjectRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projects;
    private final SummaryExporter exporter;

    public ProjectService(ProjectRepository projects, SummaryExporter exporter) {
        this.projects = projects;
        this.exporter = exporter;
    }

    public List<Project> list(String owner) {
        return projects.findByOwnerOrderByIdDesc(owner);
    }

    /** Other people's projects are reported as missing, so their ids are not revealed. */
    public Project get(Long id, String owner) {
        return projects.findByIdAndOwner(id, owner)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    public Project create(ProjectRequest request, String owner) {
        Project project = new Project();
        project.setOwner(owner);
        return projects.save(apply(project, request));
    }

    public Project update(Long id, ProjectRequest request, String owner) {
        return apply(get(id, owner), request);
    }

    public void delete(Long id, String owner) {
        projects.delete(get(id, owner));
    }

    public String export(Long id, String owner) {
        return exporter.upload(get(id, owner));
    }

    private Project apply(Project project, ProjectRequest request) {
        project.setTitle(request.title().trim());
        project.setDescription(Text.trimToNull(request.description()));
        return project;
    }
}

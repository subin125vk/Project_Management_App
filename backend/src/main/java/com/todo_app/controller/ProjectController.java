package com.todo_app.controller;

import com.todo_app.dto.NoteRequest;
import com.todo_app.dto.ProjectRequest;
import com.todo_app.dto.TodoRequest;
import com.todo_app.entity.Project;
import com.todo_app.entity.Todo;
import com.todo_app.service.ProjectService;
import com.todo_app.service.TodoService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/projects")
public class ProjectController {

    private final ProjectService projects;
    private final TodoService todos;

    public ProjectController(ProjectService projects, TodoService todos) {
        this.projects = projects;
        this.todos = todos;
    }

    @GetMapping
    public List<Project> list(Principal user) {
        return projects.list(user.getName());
    }

    @GetMapping("/{projectId}")
    public Project view(@PathVariable Long projectId, Principal user) {
        return projects.get(projectId, user.getName());
    }

    @PostMapping
    public Project create(@Valid @RequestBody ProjectRequest request, Principal user) {
        return projects.create(request, user.getName());
    }

    @PutMapping("/{projectId}")
    public Project update(@PathVariable Long projectId, @Valid @RequestBody ProjectRequest request, Principal user) {
        return projects.update(projectId, request, user.getName());
    }

    @DeleteMapping("/{projectId}")
    public void delete(@PathVariable Long projectId, Principal user) {
        projects.delete(projectId, user.getName());
    }

    @PostMapping("/{projectId}/export")
    public Map<String, String> export(@PathVariable Long projectId, Principal user) {
        return Map.of("url", projects.export(projectId, user.getName()));
    }

    @PostMapping("/{projectId}/todos")
    public Todo addTodo(@PathVariable Long projectId, @Valid @RequestBody TodoRequest request, Principal user) {
        return todos.add(projectId, request, user.getName());
    }

    @PutMapping("/{projectId}/todos/{todoId}")
    public Todo updateTodo(@PathVariable Long projectId, @PathVariable Long todoId,
            @Valid @RequestBody TodoRequest request, Principal user) {
        return todos.update(projectId, todoId, request, user.getName());
    }

    @DeleteMapping("/{projectId}/todos/{todoId}")
    public void deleteTodo(@PathVariable Long projectId, @PathVariable Long todoId, Principal user) {
        todos.delete(projectId, todoId, user.getName());
    }

    @PostMapping("/{projectId}/todos/{todoId}/notes")
    public Todo addNote(@PathVariable Long projectId, @PathVariable Long todoId,
            @Valid @RequestBody NoteRequest request, Principal user) {
        return todos.addNote(projectId, todoId, request, user.getName());
    }

    @DeleteMapping("/{projectId}/todos/{todoId}/notes/{noteId}")
    public void deleteNote(@PathVariable Long projectId, @PathVariable Long todoId, @PathVariable Long noteId,
            Principal user) {
        todos.deleteNote(projectId, todoId, noteId, user.getName());
    }
}

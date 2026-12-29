package com.todo_app.service;

import com.todo_app.dto.NoteRequest;
import com.todo_app.dto.TodoRequest;
import com.todo_app.entity.Note;
import com.todo_app.entity.Priority;
import com.todo_app.entity.Project;
import com.todo_app.entity.Status;
import com.todo_app.entity.Todo;
import com.todo_app.repository.TodoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class TodoService {

    private final TodoRepository todos;
    private final ProjectService projects;

    public TodoService(TodoRepository todos, ProjectService projects) {
        this.todos = todos;
        this.projects = projects;
    }

    public Todo add(Long projectId, TodoRequest request, String owner) {
        Project project = projects.get(projectId, owner);
        Todo todo = new Todo();
        todo.setProject(project);
        return todos.save(apply(todo, request));
    }

    public Todo update(Long projectId, Long todoId, TodoRequest request, String owner) {
        Todo todo = apply(get(projectId, todoId, owner), request);
        todo.touch();
        return todo;
    }

    public void delete(Long projectId, Long todoId, String owner) {
        Todo todo = get(projectId, todoId, owner);
        todo.getProject().getTodos().remove(todo);
    }

    public Todo addNote(Long projectId, Long todoId, NoteRequest request, String owner) {
        Todo todo = get(projectId, todoId, owner);
        todo.getNotes().add(0, new Note(todo, request.body().trim()));
        todo.touch();
        return todos.saveAndFlush(todo);
    }

    public void deleteNote(Long projectId, Long todoId, Long noteId, String owner) {
        if (!get(projectId, todoId, owner).getNotes().removeIf(n -> n.getId().equals(noteId))) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found");
        }
    }

    private Todo get(Long projectId, Long todoId, String owner) {
        return todos.findByIdAndProject_IdAndProject_Owner(todoId, projectId, owner)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Work item not found"));
    }

    private Todo apply(Todo todo, TodoRequest request) {
        todo.setDescription(request.description().trim());
        todo.setStatus(request.status() == null ? Status.PLANNED : request.status());
        todo.setPriority(request.priority() == null ? Priority.MEDIUM : request.priority());
        todo.setDueDate(request.dueDate());
        todo.setResponsible(Text.trimToNull(request.responsible()));
        todo.setTags(request.tags() == null ? List.of() : request.tags().stream().map(String::trim).toList());
        return todo;
    }
}

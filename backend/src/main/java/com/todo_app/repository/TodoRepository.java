package com.todo_app.repository;

import com.todo_app.entity.Todo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TodoRepository extends JpaRepository<Todo, Long> {

    Optional<Todo> findByIdAndProject_IdAndProject_Owner(Long id, Long projectId, String owner);
}

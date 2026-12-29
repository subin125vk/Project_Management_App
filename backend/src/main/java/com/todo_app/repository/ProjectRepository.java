package com.todo_app.repository;

import com.todo_app.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByOwnerOrderByIdDesc(String owner);

    Optional<Project> findByIdAndOwner(Long id, String owner);

    long countByOwnerIsNull();

    @Modifying
    @Query("update Project p set p.owner = :owner where p.owner is null")
    int assignUnowned(String owner);
}

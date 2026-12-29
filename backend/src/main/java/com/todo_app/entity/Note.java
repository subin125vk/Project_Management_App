package com.todo_app.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import java.time.LocalDateTime;

/** A dated progress note on a work item. */
@Entity
public class Note {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 2000, nullable = false)
    private String body;

    private LocalDateTime createdDate = LocalDateTime.now();

    @ManyToOne(optional = false)
    @JoinColumn(name = "todo_id")
    @JsonIgnore
    private Todo todo;

    protected Note() {
    }

    public Note(Todo todo, String body) {
        this.todo = todo;
        this.body = body;
    }

    public Long getId() {
        return id;
    }

    public String getBody() {
        return body;
    }

    public LocalDateTime getCreatedDate() {
        return createdDate;
    }

    public Todo getTodo() {
        return todo;
    }
}

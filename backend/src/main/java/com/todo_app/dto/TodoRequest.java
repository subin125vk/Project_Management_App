package com.todo_app.dto;

import com.todo_app.entity.Priority;
import com.todo_app.entity.Status;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record TodoRequest(
        @NotBlank(message = "Summary is required") @Size(max = 255, message = "Summary is too long") String description,
        Status status,
        Priority priority,
        LocalDate dueDate,
        @Size(max = 100, message = "Responsible is too long") String responsible,
        @Size(max = 10, message = "Use at most 10 tags")
        List<@NotBlank(message = "Tags cannot be blank") @Size(max = 30, message = "Tag is too long") String> tags) {
}

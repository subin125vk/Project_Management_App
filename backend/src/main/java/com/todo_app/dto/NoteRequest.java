package com.todo_app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NoteRequest(
        @NotBlank(message = "Note is required") @Size(max = 2000, message = "Note is too long") String body) {
}

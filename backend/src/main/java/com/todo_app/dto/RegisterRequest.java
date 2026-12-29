package com.todo_app.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotNull @Pattern(regexp = "[A-Za-z0-9._@-]{3,50}",
                message = "Username must be 3 to 50 letters, digits or . _ @ -") String username,
        // BCrypt only reads the first 72 bytes
        @NotNull @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters") String password) {
}

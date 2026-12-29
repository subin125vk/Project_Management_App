package com.todo_app.service;

final class Text {

    private Text() {
    }

    static String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}

package com.todo_app.config;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtTokenProviderTest {

    @TempDir Path dir;

    private JwtTokenProvider provider(String file, long expiration) throws Exception {
        return new JwtTokenProvider("", dir.resolve(file).toString(), expiration);
    }

    @Test
    void tokensSurviveARestart() throws Exception {
        String token = provider("key", 60_000).generateToken("alice");
        assertThat(provider("key", 60_000).getUsernameFromToken(token)).isEqualTo("alice");
    }

    @Test
    void rejectsExpiredAndForeignTokens() throws Exception {
        JwtTokenProvider provider = provider("key", 60_000);
        String expired = provider("key", -1_000).generateToken("alice");
        String foreign = provider("other-key", 60_000).generateToken("alice");
        assertThatThrownBy(() -> provider.getUsernameFromToken(expired)).isInstanceOf(JwtException.class);
        assertThatThrownBy(() -> provider.getUsernameFromToken(foreign)).isInstanceOf(JwtException.class);
    }
}

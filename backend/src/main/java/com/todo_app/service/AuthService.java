package com.todo_app.service;

import com.todo_app.config.JwtTokenProvider;
import com.todo_app.dto.Credentials;
import com.todo_app.dto.RegisterRequest;
import com.todo_app.dto.SessionResponse;
import com.todo_app.entity.UserEntity;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokens;
    private final PasswordEncoder passwordEncoder;
    private final EntityManager entityManager;

    public AuthService(AuthenticationManager authenticationManager, JwtTokenProvider tokens,
            PasswordEncoder passwordEncoder, EntityManager entityManager) {
        this.authenticationManager = authenticationManager;
        this.tokens = tokens;
        this.passwordEncoder = passwordEncoder;
        this.entityManager = entityManager;
    }

    public SessionResponse login(Credentials credentials) {
        String username = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(credentials.username(), credentials.password())).getName();
        return session(username);
    }

    @Transactional
    public SessionResponse register(RegisterRequest request) {
        UserEntity user = new UserEntity();
        user.setUsername(request.username());
        user.setPassword(passwordEncoder.encode(request.password()));
        try {
            // persist, unlike repository.save, can never overwrite an existing user
            entityManager.persist(user);
            entityManager.flush();
        } catch (PersistenceException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That username is already taken", e);
        }
        return session(user.getUsername());
    }

    private SessionResponse session(String username) {
        return new SessionResponse(tokens.generateToken(username), username);
    }
}

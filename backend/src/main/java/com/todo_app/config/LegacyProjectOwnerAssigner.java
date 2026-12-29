package com.todo_app.config;

import com.todo_app.entity.UserEntity;
import com.todo_app.repository.ProjectRepository;
import com.todo_app.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Gives projects created before ownership existed to a user, so they stay reachable. */
@Component
public class LegacyProjectOwnerAssigner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(LegacyProjectOwnerAssigner.class);

    private final ProjectRepository projects;
    private final UserRepository users;
    private final String legacyOwner;

    public LegacyProjectOwnerAssigner(ProjectRepository projects, UserRepository users,
            @Value("${app.legacy-owner:}") String legacyOwner) {
        this.projects = projects;
        this.users = users;
        this.legacyOwner = legacyOwner;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        long unowned = projects.countByOwnerIsNull();
        if (unowned == 0) {
            return;
        }
        String owner = resolveOwner();
        if (owner == null) {
            log.warn("{} projects have no owner and are hidden. Set app.legacy-owner to an existing username "
                    + "and restart to assign them.", unowned);
            return;
        }
        log.info("Assigned {} projects without an owner to {}", projects.assignUnowned(owner), owner);
    }

    private String resolveOwner() {
        if (!legacyOwner.isBlank()) {
            return users.findByUsername(legacyOwner).map(UserEntity::getUsername).orElse(null);
        }
        List<UserEntity> all = users.count() == 1 ? users.findAll() : List.of();
        return all.isEmpty() ? null : all.get(0).getUsername();
    }
}

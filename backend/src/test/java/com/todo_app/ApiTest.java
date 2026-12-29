package com.todo_app;

import com.jayway.jsonpath.JsonPath;
import com.todo_app.config.LegacyProjectOwnerAssigner;
import com.todo_app.entity.Project;
import com.todo_app.repository.ProjectRepository;
import com.todo_app.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ApiTest {

    @Autowired MockMvc mvc;
    @Autowired ProjectRepository projects;
    @Autowired UserRepository users;
    @Autowired LegacyProjectOwnerAssigner assigner;
    @Autowired JdbcTemplate jdbc;

    String alice;
    String bob;

    @BeforeEach
    void setUp() throws Exception {
        projects.deleteAll();
        users.deleteAll();
        alice = register("alice");
        bob = register("bob");
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String token, String body) throws Exception {
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        return mvc.perform(request.contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private String register(String name) throws Exception {
        return read(send(post("/api/auth/register"), null, credentials(name, "password1"))
                .andExpect(status().isCreated()), "$.token");
    }

    private static String credentials(String name, String password) {
        return "{\"username\":\"" + name + "\",\"password\":\"" + password + "\"}";
    }

    private static String read(ResultActions result, String path) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), path).toString();
    }

    private String createProject(String token) throws Exception {
        return "/projects/" + read(send(post("/projects"), token, "{\"title\":\"Audit\",\"description\":\"Q1\"}")
                .andExpect(status().isOk()), "$.id");
    }

    private String createItem(String project) throws Exception {
        return project + "/todos/" + read(send(post(project + "/todos"), alice, """
                {"description":"Collect files","priority":"HIGH","dueDate":"2027-01-05","responsible":"Me","tags":["docs"]}
                """).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PLANNED")), "$.id");
    }

    @Test
    void requiresAValidToken() throws Exception {
        mvc.perform(get("/projects")).andExpect(status().isUnauthorized());
        send(get("/projects"), "not-a-token", "").andExpect(status().isUnauthorized());
        mvc.perform(delete("/projects/1")).andExpect(status().isUnauthorized());
    }

    @Test
    void checksCredentialsAndDuplicateUsers() throws Exception {
        send(post("/api/auth/login"), null, credentials("alice", "password1")).andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"));
        send(post("/api/auth/login"), null, credentials("alice", "wrong")).andExpect(status().isUnauthorized());
        send(post("/api/auth/login"), null, credentials("nobody", "wrong")).andExpect(status().isUnauthorized());
        send(post("/api/auth/register"), null, credentials("alice", "otherpass1")).andExpect(status().isConflict());
        send(post("/api/auth/login"), null, credentials("alice", "password1")).andExpect(status().isOk());
        send(post("/api/auth/register"), null, credentials("carol", "short")).andExpect(status().isBadRequest());
    }

    @Test
    void hidesProjectsFromOtherUsers() throws Exception {
        String project = createProject(alice);
        String item = createItem(project);
        String bobsProject = createProject(bob);

        send(get("/projects"), bob, "").andExpect(jsonPath("$.length()").value(1));
        send(get(project), bob, "").andExpect(status().isNotFound());
        send(put(project), bob, "{\"title\":\"x\"}").andExpect(status().isNotFound());
        send(delete(project), bob, "").andExpect(status().isNotFound());
        send(post(project + "/todos"), bob, "{\"description\":\"x\"}").andExpect(status().isNotFound());
        send(put(item), bob, "{\"description\":\"x\"}").andExpect(status().isNotFound());
        send(delete(item.replace(project, bobsProject)), bob, "").andExpect(status().isNotFound());
        send(post(item + "/notes"), bob, "{\"body\":\"x\"}").andExpect(status().isNotFound());
        send(post(project + "/export"), bob, "").andExpect(status().isNotFound());
        send(get(project), alice, "").andExpect(status().isOk()).andExpect(jsonPath("$.todos.length()").value(1));
    }

    @Test
    void editsReopensAndDeletesItems() throws Exception {
        String project = createProject(alice);
        String item = createItem(project);
        send(put(item), alice, "{\"description\":\"Renamed\",\"status\":\"PLANNED\",\"tags\":[\"docs\",\"legal\"]}")
                .andExpect(status().isOk()).andExpect(jsonPath("$.description").value("Renamed"))
                .andExpect(jsonPath("$.tags.length()").value(2)).andExpect(jsonPath("$.dueDate").isEmpty());
        send(put(item), alice, "{\"description\":\"Renamed\",\"status\":\"COMPLETED\"}")
                .andExpect(jsonPath("$.status").value("COMPLETED"));
        send(put(item), alice, "{\"description\":\"Renamed\",\"status\":\"IN_PROGRESS\"}")
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));
        String body = send(get(project), alice, "").andReturn().getResponse().getContentAsString();
        assertThat((String) JsonPath.read(body, "$.todos[0].updatedDate"))
                .isGreaterThan(JsonPath.read(body, "$.todos[0].createdDate"));

        String noteId = read(send(post(item + "/notes"), alice, "{\"body\":\"Half way\"}")
                .andExpect(status().isOk()), "$.notes[0].id");
        send(post(item + "/notes"), alice, "{\"body\":\"Nearly there\"}")
                .andExpect(jsonPath("$.notes[0].body").value("Nearly there"));
        send(delete(item + "/notes/" + noteId), alice, "").andExpect(status().isOk());
        send(get(project), alice, "").andExpect(jsonPath("$.todos[0].notes.length()").value(1));

        send(delete(item), alice, "").andExpect(status().isOk());
        send(get(project), alice, "").andExpect(jsonPath("$.todos").isEmpty());
    }

    @Test
    void validatesInput() throws Exception {
        String project = createProject(alice);
        send(post("/projects"), alice, "{\"title\":\"  \"}").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Title is required"));
        send(post(project + "/todos"), alice, "{\"description\":\"x\",\"status\":\"NOPE\"}")
                .andExpect(status().isBadRequest());
    }

    @Test
    void deletesProjectWithItemsAndReportsMissingExportSetup() throws Exception {
        String project = createProject(alice);
        String item = createItem(project);
        send(post(item + "/notes"), alice, "{\"body\":\"n\"}").andExpect(status().isOk());
        send(post(project + "/export"), alice, "").andExpect(status().isServiceUnavailable());
        send(delete(project), alice, "").andExpect(status().isOk());
        send(get(project), alice, "").andExpect(status().isNotFound());
    }

    @Test
    void readsAndAdoptsDataFromBeforeOwnersAndStatuses() throws Exception {
        Project old = new Project();
        old.setTitle("Old");
        Long id = projects.save(old).getId();
        jdbc.update("insert into todo (description, completed, project_id) values ('Old item', true, ?)", id);

        assigner.run(null);
        assertThat(projects.countByOwnerIsNull()).as("ambiguous owner is left alone").isEqualTo(1);

        users.deleteById("bob");
        assigner.run(null);
        send(get("/projects/" + id), alice, "").andExpect(status().isOk())
                .andExpect(jsonPath("$.todos[0].status").value("COMPLETED"))
                .andExpect(jsonPath("$.todos[0].priority").value("MEDIUM"));
    }
}

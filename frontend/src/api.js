import axios from "axios";
import { clearSession, getSession } from "./session";

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });

api.interceptors.request.use((config) => {
    const session = getSession();
    if (session) config.headers.Authorization = `Bearer ${session.token}`;
    return config;
});

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        // Without a session, a 401 is just a failed sign-in
        if (error.response?.status === 401 && getSession()) clearSession("expired");
        const message = error.response
            ? error.response.data?.message || "Something went wrong. Please try again."
            : "Can't reach the server. Check that it is running.";
        return Promise.reject(new Error(message));
    }
);

const itemUrl = (projectId, itemId) => `/projects/${projectId}/todos/${itemId}`;

export const login = (credentials) => api.post("/api/auth/login", credentials);
export const register = (credentials) => api.post("/api/auth/register", credentials);

export const getProjects = () => api.get("/projects");
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (project) => api.post("/projects", project);
export const updateProject = (id, project) => api.put(`/projects/${id}`, project);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const exportProject = (id) => api.post(`/projects/${id}/export`);

export const createItem = (projectId, item) => api.post(`/projects/${projectId}/todos`, item);
export const updateItem = (projectId, item) => api.put(itemUrl(projectId, item.id), item);
export const deleteItem = (projectId, id) => api.delete(itemUrl(projectId, id));
export const addNote = (projectId, id, body) => api.post(`${itemUrl(projectId, id)}/notes`, { body });
export const deleteNote = (projectId, id, noteId) => api.delete(`${itemUrl(projectId, id)}/notes/${noteId}`);

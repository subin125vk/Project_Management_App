import React from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, test, vi } from "vitest";
import * as api from "./api";
import App from "./App";
import { addDays, isOverdue, isoDate } from "./dates";
import { clearSession, setSession } from "./session";

vi.mock("./api");

const item = (id, over = {}) => ({
    id, description: `Item ${id}`, status: "PLANNED", priority: "MEDIUM", dueDate: null, responsible: null,
    tags: [], notes: [], createdDate: "2026-01-01T10:00:00", updatedDate: "2026-01-01T10:00:00", ...over,
});

const open = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    act(() => setSession({ token: "t", username: "alice" }));
});

test("signed-out visitors get the sign-in page and see failures", async () => {
    act(() => clearSession());
    api.login.mockRejectedValue(new Error("Incorrect username or password"));
    open("/projects");
    await userEvent.type(screen.getByLabelText("Username"), "alice");
    await userEvent.type(screen.getByLabelText("Password"), "nope");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect username or password");
});

test("registering signs the user in", async () => {
    act(() => clearSession());
    api.register.mockResolvedValue({ token: "t", username: "carol" });
    api.getProjects.mockResolvedValue([]);
    open("/register");
    await userEvent.type(screen.getByLabelText("Username"), "carol");
    await userEvent.type(screen.getByLabelText(/Password/), "password1");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Start with a project")).toBeInTheDocument();
});

test("overview counts work and lists what is due", async () => {
    api.getProjects.mockResolvedValue([{
        id: 1, title: "Audit", todos: [
            item(1, { dueDate: addDays(-1) }), item(2, { status: "COMPLETED", dueDate: addDays(-1) }),
            item(3, { dueDate: addDays(30) }), item(4, { status: "IN_PROGRESS", notes: [{ id: 9, body: "Half way", createdDate: "2026-01-02T10:00:00" }] }),
        ],
    }]);
    open("/");
    expect((await screen.findByText("Overdue")).parentElement).toHaveTextContent("Overdue1");
    expect(screen.getByRole("link", { name: "Item 1" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Item 3" })).not.toBeInTheDocument();
    expect(screen.getByText("Half way")).toBeInTheDocument();
});

test("projects can be searched", async () => {
    api.getProjects.mockResolvedValue([{ id: 1, title: "Audit", todos: [] }, { id: 2, title: "Office", todos: [] }]);
    open("/projects");
    await userEvent.type(await screen.findByLabelText("Search projects"), "aud");
    expect(screen.getByRole("heading", { name: "Audit" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Office" })).not.toBeInTheDocument();
});

test("a planned item can be renamed without completing it", async () => {
    api.getProject.mockResolvedValue({ id: 1, title: "Audit", todos: [item(1, { tags: ["docs"] })] });
    api.updateItem.mockResolvedValue({});
    open("/projects/1");
    await userEvent.click(await screen.findByRole("button", { name: "Item 1" }));
    const summary = screen.getByLabelText("Summary");
    await userEvent.clear(summary);
    await userEvent.type(summary, "Renamed");
    await userEvent.type(screen.getByLabelText("Tags"), ", legal, docs");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(api.updateItem).toHaveBeenCalledWith("1", expect.objectContaining({
        id: 1, description: "Renamed", status: "PLANNED", dueDate: null, tags: ["docs", "legal"],
    }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("items move between statuses, and failures are shown", async () => {
    api.getProject.mockResolvedValue({ id: 1, title: "Audit", todos: [item(1)] });
    api.updateItem.mockRejectedValue(new Error("Server said no"));
    open("/projects/1");
    const column = await screen.findByRole("region", { name: "Planned" });
    await userEvent.selectOptions(within(column).getByLabelText("Status of Item 1"), "IN_PROGRESS");
    expect(api.updateItem).toHaveBeenCalledWith("1", expect.objectContaining({ status: "IN_PROGRESS" }));
    expect(await screen.findByText("Server said no")).toBeInTheDocument();
});

test("deleting a project asks first", async () => {
    api.getProject.mockResolvedValue({ id: 1, title: "Audit", todos: [] });
    api.getProjects.mockResolvedValue([]);
    api.deleteProject.mockResolvedValue("");
    open("/projects/1");
    await userEvent.click(await screen.findByRole("button", { name: "Delete project" }));
    expect(api.deleteProject).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete project" }));
    expect(api.deleteProject).toHaveBeenCalledWith("1");
    expect(await screen.findByText("No projects yet")).toBeInTheDocument();
});

test("due today is not overdue, and completed work never is", () => {
    expect(isOverdue(item(1, { dueDate: isoDate() }))).toBe(false);
    expect(isOverdue(item(1, { dueDate: addDays(-1) }))).toBe(true);
    expect(isOverdue(item(1, { dueDate: addDays(-1), status: "COMPLETED" }))).toBe(false);
});

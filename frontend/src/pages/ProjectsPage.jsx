import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createProject, getProjects } from "../api";
import ProjectDialog from "../components/ProjectDialog";
import { useLoad } from "../useLoad";

const completedCount = (p) => p.todos.filter((i) => i.status === "COMPLETED").length;
const progress = (p) => (p.todos.length ? completedCount(p) / p.todos.length : 0);

const SORTS = {
    newest: ["Newest first", (a, b) => b.id - a.id],
    title: ["Title", (a, b) => a.title.localeCompare(b.title)],
    progress: ["Least complete", (a, b) => progress(a) - progress(b)],
};

export default function ProjectsPage() {
    const { data: projects, error } = useLoad(getProjects);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("newest");
    const [creating, setCreating] = useState(false);
    const navigate = useNavigate();

    const create = async (values) => {
        const project = await createProject(values);
        navigate(`/projects/${project.id}`);
    };

    const needle = query.trim().toLowerCase();
    const shown = (projects ?? [])
        .filter((p) => `${p.title} ${p.description ?? ""}`.toLowerCase().includes(needle))
        .sort(SORTS[sort][1]);

    return (
        <>
            <div className="page-head">
                <h1>Projects</h1>
                <button className="primary" onClick={() => setCreating(true)}>New project</button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            {!projects && !error && <p className="loading">Loading…</p>}
            {projects?.length === 0 && (
                <div className="empty">
                    <h2>No projects yet</h2>
                    <p>A project groups related work and shows how far along it is.</p>
                </div>
            )}
            {projects?.length > 0 && (
                <>
                    <div className="toolbar">
                        <input type="search" aria-label="Search projects" placeholder="Search projects" value={query} onChange={(e) => setQuery(e.target.value)} />
                        <select aria-label="Sort projects" value={sort} onChange={(e) => setSort(e.target.value)}>
                            {Object.entries(SORTS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                    </div>
                    {shown.length === 0 && <p className="muted">No projects match “{query}”.</p>}
                    <ul className="projects">
                        {shown.map((p) => (
                            <li key={p.id}>
                                <Link to={`/projects/${p.id}`}>
                                    <h2>{p.title}</h2>
                                    {p.description && <p>{p.description}</p>}
                                    <progress value={progress(p)} aria-label={`Progress of ${p.title}`} />
                                    <span className="muted">
                                        {p.todos.length ? `${completedCount(p)} of ${p.todos.length} completed` : "No work items yet"}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {creating && <ProjectDialog onSave={create} onClose={() => setCreating(false)} />}
        </>
    );
}

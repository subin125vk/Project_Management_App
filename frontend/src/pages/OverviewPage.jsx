import React from "react";
import { Link } from "react-router-dom";
import { getProjects } from "../api";
import ItemMeta from "../components/ItemMeta";
import { addDays, byDueDate, formatDate, isOverdue } from "../dates";
import { TERMS } from "../labels";
import { useLoad } from "../useLoad";

export default function OverviewPage() {
    const { data: projects, error } = useLoad(getProjects);
    if (error) return <p className="error" role="alert">{error}</p>;
    if (!projects) return <p className="loading">Loading…</p>;

    const items = projects.flatMap((project) => project.todos.map((item) => ({ ...item, project })));
    const open = items.filter((i) => i.status !== "COMPLETED");
    const nextWeek = addDays(7);
    const attention = open.filter((i) => i.dueDate && i.dueDate <= nextWeek).sort(byDueDate);
    const notes = items
        .flatMap((item) => item.notes.map((note) => ({ ...note, item })))
        .sort((a, b) => b.createdDate.localeCompare(a.createdDate))
        .slice(0, 6);

    const figures = [
        ["In progress", items.filter((i) => i.status === "IN_PROGRESS").length],
        ["Planned", items.filter((i) => i.status === "PLANNED").length],
        ["Overdue", open.filter(isOverdue).length],
        ["Completed", items.length - open.length],
    ];

    return (
        <>
            <div className="page-head"><h1>Overview</h1></div>
            {projects.length === 0 ? (
                <div className="empty">
                    <h2>Start with a project</h2>
                    <p>Create one, then add the {TERMS.items} you want to track.</p>
                    <Link className="button primary" to="/projects">Go to projects</Link>
                </div>
            ) : (
                <>
                    <dl className="figures">
                        {figures.map(([label, value]) => (
                            <div key={label} className={label === "Overdue" && value > 0 ? "alert" : ""}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="split">
                        <section>
                            <h2>Overdue or due within 7 days</h2>
                            {attention.length === 0 && <p className="muted">Nothing is due soon.</p>}
                            <ul className="rows">
                                {attention.map((item) => (
                                    <li key={item.id}>
                                        <Link to={`/projects/${item.project.id}`}>{item.description}</Link>
                                        <span className="muted">{item.project.title}</span>
                                        <ItemMeta item={item} />
                                    </li>
                                ))}
                            </ul>
                        </section>
                        <section>
                            <h2>Recent progress notes</h2>
                            {notes.length === 0 && <p className="muted">Notes you add to {TERMS.items} appear here.</p>}
                            <ul className="rows">
                                {notes.map((note) => (
                                    <li key={note.id}>
                                        <p>{note.body}</p>
                                        <span className="muted">
                                            {formatDate(note.createdDate)}, <Link to={`/projects/${note.item.project.id}`}>{note.item.description}</Link>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>
                </>
            )}
        </>
    );
}

import React, { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as api from "../api";
import Board from "../components/Board";
import { ConfirmDialog } from "../components/Dialog";
import ItemDialog from "../components/ItemDialog";
import ItemList from "../components/ItemList";
import ProjectDialog from "../components/ProjectDialog";
import { useToast } from "../components/Toasts";
import { STATUS, TERMS } from "../labels";
import { useLoad } from "../useLoad";

const VIEW_KEY = "project-view";

const matches = (item, needle) =>
    [item.description, item.responsible ?? "", ...item.tags].join(" ").toLowerCase().includes(needle);

export default function ProjectPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const { data: project, error, reload } = useLoad(useCallback(() => api.getProject(id), [id]));
    const [view, setView] = useState(() => localStorage.getItem(VIEW_KEY) ?? "board");
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("");
    const [dialog, setDialog] = useState(null); // { type, itemId? }
    const [exporting, setExporting] = useState(false);

    if (!project) {
        return error ? (
            <div className="empty">
                <h1>{error}</h1>
                <Link className="button" to="/projects">Back to projects</Link>
            </div>
        ) : (
            <p className="loading">Loading…</p>
        );
    }

    const close = () => setDialog(null);
    const openItem = (item) => setDialog({ type: "item", itemId: item.id });
    const activeItem = project.todos.find((i) => i.id === dialog?.itemId);

    const chooseView = (next) => {
        setView(next);
        localStorage.setItem(VIEW_KEY, next);
    };

    const moveItem = async (item, nextStatus) => {
        try {
            await api.updateItem(id, { ...item, status: nextStatus });
            await reload();
        } catch (e) {
            toast(e.message, { error: true });
        }
    };

    const saveItem = async (item) => {
        await (item.id ? api.updateItem(id, item) : api.createItem(id, item));
        await reload();
        close();
    };

    const removeItem = async () => {
        await api.deleteItem(id, dialog.itemId);
        await reload();
        close();
        toast(`${TERMS.item} deleted`);
    };

    const removeNote = async (noteId) => {
        try {
            await api.deleteNote(id, dialog.itemId, noteId);
            await reload();
        } catch (e) {
            toast(e.message, { error: true });
        }
    };

    const removeProject = async () => {
        await api.deleteProject(id);
        toast("Project deleted");
        navigate("/projects");
    };

    const exportSummary = async () => {
        setExporting(true);
        try {
            const { url } = await api.exportProject(id);
            toast("Summary exported to a secret GitHub Gist.", { link: url });
        } catch (e) {
            toast(e.message, { error: true });
        } finally {
            setExporting(false);
        }
    };

    const needle = query.trim().toLowerCase();
    const shown = project.todos.filter(
        (i) => matches(i, needle) && (view === "board" || !status || i.status === status)
    );

    return (
        <>
            <nav aria-label="Breadcrumb" className="crumbs"><Link to="/projects">Projects</Link></nav>
            <div className="page-head">
                <div>
                    <h1>{project.title}</h1>
                    {project.description && <p className="muted">{project.description}</p>}
                </div>
                <div className="buttons">
                    <button onClick={() => setDialog({ type: "project" })}>Edit project</button>
                    <button onClick={exportSummary} disabled={exporting}>{exporting ? "Exporting…" : "Export summary"}</button>
                    <button className="danger" onClick={() => setDialog({ type: "deleteProject" })}>Delete project</button>
                </div>
            </div>

            <div className="toolbar">
                <div className="segmented" role="group" aria-label="View">
                    {[["board", "Board"], ["list", "List"]].map(([key, label]) => (
                        <button key={key} aria-pressed={view === key} onClick={() => chooseView(key)}>{label}</button>
                    ))}
                </div>
                <input type="search" aria-label="Search work items" placeholder="Search work items" value={query} onChange={(e) => setQuery(e.target.value)} />
                {view === "list" && (
                    <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="">All statuses</option>
                        {Object.entries(STATUS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                )}
                <button className="primary end" onClick={() => setDialog({ type: "item" })}>{TERMS.addItem}</button>
            </div>

            {error && <p className="error" role="alert">{error}</p>}
            {project.todos.length === 0 ? (
                <div className="empty">
                    <h2>No work items yet</h2>
                    <p>Add the first piece of work you want to track in this project.</p>
                </div>
            ) : shown.length === 0 ? (
                <p className="muted">No work items match your filters.</p>
            ) : view === "board" ? (
                <Board items={shown} onOpen={openItem} onMove={moveItem} />
            ) : (
                <ItemList items={shown} onOpen={openItem} onMove={moveItem} />
            )}

            {dialog?.type === "project" && (
                <ProjectDialog
                    project={project}
                    onClose={close}
                    onSave={async (values) => {
                        await api.updateProject(id, values);
                        await reload();
                        close();
                    }}
                />
            )}
            {dialog?.type === "item" && (
                <ItemDialog
                    item={activeItem}
                    onSave={saveItem}
                    onDelete={() => setDialog({ type: "deleteItem", itemId: dialog.itemId })}
                    onAddNote={async (body) => {
                        await api.addNote(id, dialog.itemId, body);
                        await reload();
                    }}
                    onDeleteNote={removeNote}
                    onClose={close}
                />
            )}
            {dialog?.type === "deleteItem" && (
                <ConfirmDialog
                    title="Delete this work item?"
                    message={`“${activeItem?.description}” and its progress notes will be removed permanently.`}
                    action="Delete work item"
                    onConfirm={removeItem}
                    onClose={close}
                />
            )}
            {dialog?.type === "deleteProject" && (
                <ConfirmDialog
                    title="Delete this project?"
                    message={`“${project.title}” and everything in it will be removed permanently.`}
                    action="Delete project"
                    onConfirm={removeProject}
                    onClose={close}
                />
            )}
        </>
    );
}

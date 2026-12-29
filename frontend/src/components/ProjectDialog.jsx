import React, { useState } from "react";
import { Dialog, useSubmit } from "./Dialog";

export default function ProjectDialog({ project, onSave, onClose }) {
    const [title, setTitle] = useState(project?.title ?? "");
    const [description, setDescription] = useState(project?.description ?? "");
    const { busy, error, submit } = useSubmit(() => onSave({ title, description }));

    return (
        <Dialog title={project ? "Edit project" : "New project"} onClose={onClose}>
            <form onSubmit={submit}>
                <label>
                    Title
                    <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={255} />
                </label>
                <label>
                    Description
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={2000} />
                </label>
                {error && <p className="error" role="alert">{error}</p>}
                <div className="actions">
                    <button type="button" onClick={onClose}>Cancel</button>
                    <button className="primary" disabled={busy}>{project ? "Save changes" : "Create project"}</button>
                </div>
            </form>
        </Dialog>
    );
}

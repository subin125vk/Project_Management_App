import React, { useState } from "react";
import { formatDate } from "../dates";
import { PRIORITY, STATUS, TERMS } from "../labels";
import { Dialog, useSubmit } from "./Dialog";

const options = (labels) =>
    Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>);

const parseTags = (text) => [...new Set(text.split(",").map((t) => t.trim()).filter(Boolean))];

export default function ItemDialog({ item, onSave, onDelete, onAddNote, onDeleteNote, onClose }) {
    const [form, setForm] = useState({
        description: item?.description ?? "",
        status: item?.status ?? "PLANNED",
        priority: item?.priority ?? "MEDIUM",
        dueDate: item?.dueDate ?? "",
        responsible: item?.responsible ?? "",
        tags: item?.tags.join(", ") ?? "",
    });
    const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const save = useSubmit(() =>
        onSave({ ...form, id: item?.id, dueDate: form.dueDate || null, tags: parseTags(form.tags) })
    );

    return (
        <Dialog title={item ? "Edit work item" : TERMS.addItem} onClose={onClose}>
            <form onSubmit={save.submit}>
                <label>
                    Summary
                    <input name="description" value={form.description} onChange={set} required maxLength={255} />
                </label>
                <div className="fields">
                    <label>
                        Status
                        <select name="status" value={form.status} onChange={set}>{options(STATUS)}</select>
                    </label>
                    <label>
                        Priority
                        <select name="priority" value={form.priority} onChange={set}>{options(PRIORITY)}</select>
                    </label>
                    <label>
                        Due date
                        <input type="date" name="dueDate" value={form.dueDate} onChange={set} />
                    </label>
                    <label>
                        {TERMS.responsible}
                        <input name="responsible" value={form.responsible} onChange={set} maxLength={100} placeholder="Name" />
                    </label>
                </div>
                <label>
                    {TERMS.tags}
                    <input name="tags" value={form.tags} onChange={set} placeholder="Separate with commas" />
                </label>
                {save.error && <p className="error" role="alert">{save.error}</p>}
                <div className="actions">
                    {item && <button type="button" className="danger start" onClick={onDelete}>Delete</button>}
                    <button type="button" onClick={onClose}>Cancel</button>
                    <button className="primary" disabled={save.busy}>{item ? "Save changes" : TERMS.addItem}</button>
                </div>
            </form>
            {item && <Notes notes={item.notes} onAdd={onAddNote} onDelete={onDeleteNote} />}
        </Dialog>
    );
}

function Notes({ notes, onAdd, onDelete }) {
    const [body, setBody] = useState("");
    const add = useSubmit(async () => {
        await onAdd(body);
        setBody("");
    });
    return (
        <section className="notes">
            <h3>{TERMS.notes}</h3>
            <form onSubmit={add.submit}>
                <label>
                    New note
                    <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} required maxLength={2000} />
                </label>
                {add.error && <p className="error" role="alert">{add.error}</p>}
                <button disabled={add.busy}>Add note</button>
            </form>
            <ul>
                {notes.map((note) => (
                    <li key={note.id}>
                        <time dateTime={note.createdDate}>{formatDate(note.createdDate)}</time>
                        <p>{note.body}</p>
                        <button className="quiet" onClick={() => onDelete(note.id)} aria-label={`Delete note: ${note.body}`}>
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

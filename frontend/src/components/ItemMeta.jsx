import React from "react";
import { formatDate, isOverdue } from "../dates";
import { PRIORITY } from "../labels";

/** The small facts shown beside a work item in the list and on the board. */
export default function ItemMeta({ item }) {
    const overdue = isOverdue(item);
    return (
        <div className="meta">
            <span className={`priority ${item.priority.toLowerCase()}`}>{PRIORITY[item.priority]}</span>
            {item.dueDate && (
                <span className={overdue ? "overdue" : ""}>
                    {overdue ? "Overdue" : "Due"} {formatDate(item.dueDate)}
                </span>
            )}
            {item.responsible && <span>{item.responsible}</span>}
            {item.notes.length > 0 && <span>{item.notes.length} {item.notes.length === 1 ? "note" : "notes"}</span>}
            {item.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
        </div>
    );
}

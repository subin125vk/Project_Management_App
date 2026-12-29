import React, { useState } from "react";
import { STATUS } from "../labels";
import ItemMeta from "./ItemMeta";

/** Cards move by dragging, or with the status menu on each card. */
export default function Board({ items, onOpen, onMove }) {
    const [over, setOver] = useState(null);

    const drop = (e, status) => {
        e.preventDefault();
        setOver(null);
        const item = items.find((i) => String(i.id) === e.dataTransfer.getData("text/plain"));
        if (item && item.status !== status) onMove(item, status);
    };

    return (
        <div className="board">
            {Object.entries(STATUS).map(([status, label]) => {
                const column = items.filter((i) => i.status === status);
                return (
                    <section
                        key={status}
                        className={over === status ? "column over" : "column"}
                        aria-label={label}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setOver(status);
                        }}
                        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(null)}
                        onDrop={(e) => drop(e, status)}
                    >
                        <h2>{label} <span className="count">{column.length}</span></h2>
                        {column.map((item) => (
                            <article
                                key={item.id}
                                className="card"
                                draggable
                                onDragStart={(e) => e.dataTransfer.setData("text/plain", String(item.id))}
                                onDragEnd={() => setOver(null)}
                            >
                                <button className="title" onClick={() => onOpen(item)}>{item.description}</button>
                                <ItemMeta item={item} />
                                <select
                                    aria-label={`Status of ${item.description}`}
                                    value={item.status}
                                    onChange={(e) => onMove(item, e.target.value)}
                                >
                                    {Object.entries(STATUS).map(([value, text]) => (
                                        <option key={value} value={value}>{text}</option>
                                    ))}
                                </select>
                            </article>
                        ))}
                    </section>
                );
            })}
        </div>
    );
}

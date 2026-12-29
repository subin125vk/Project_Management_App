import React from "react";
import { STATUS } from "../labels";
import ItemMeta from "./ItemMeta";

export default function ItemList({ items, onOpen, onMove }) {
    return (
        <ul className="items">
            {items.map((item) => {
                const done = item.status === "COMPLETED";
                return (
                    <li key={item.id} className={done ? "done" : ""}>
                        <input
                            type="checkbox"
                            checked={done}
                            aria-label={`Mark ${item.description} as completed`}
                            onChange={() => onMove(item, done ? "PLANNED" : "COMPLETED")}
                        />
                        <button className="title" onClick={() => onOpen(item)}>{item.description}</button>
                        <ItemMeta item={item} />
                        <span className="status">{STATUS[item.status]}</span>
                    </li>
                );
            })}
        </ul>
    );
}

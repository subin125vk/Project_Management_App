const pad = (n) => String(n).padStart(2, "0");

/** Local calendar date as yyyy-mm-dd, comparable as text with due dates. */
export function isoDate(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(days, from = new Date()) {
    return isoDate(new Date(from.getFullYear(), from.getMonth(), from.getDate() + days));
}

/** Accepts yyyy-mm-dd or a local date-time from the API. */
export function formatDate(value) {
    if (!value) return "";
    const date = new Date(value.length === 10 ? `${value}T00:00` : value);
    const sameYear = date.getFullYear() === new Date().getFullYear();
    return date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        ...(sameYear ? {} : { year: "numeric" }),
    });
}

export const isOverdue = (item) =>
    Boolean(item.dueDate) && item.status !== "COMPLETED" && item.dueDate < isoDate();

/** Sort order: earliest due date first, undated last. */
export const byDueDate = (a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999");

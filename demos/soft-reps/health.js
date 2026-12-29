import { day, shift } from "./workout.js";
export const HEALTH_KEY = "gym-notes-salud-v1";
export const moods = { bien: "Bien", normal: "Normal", pesado: "Me costó" };
export function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
        return null;
    const [y, m, d] = value.split("-").map(Number);
    if (y < 1000 || y > 9999)
        return null;
    const test = new Date(y, m - 1, d, 12);
    return day(test) === value ? test : null;
}
export function normalizeHealth(value) {
    if (!value || typeof value !== "object")
        return null;
    const v = value;
    const steps = typeof v.steps === "number" && Number.isInteger(v.steps) && v.steps >= 0 && v.steps <= 99999 ? v.steps : null;
    const mood = typeof v.mood === "string" && Object.hasOwn(moods, v.mood) ? v.mood : null;
    const energy = typeof v.energy === "number" && Number.isInteger(v.energy) && v.energy >= 1 && v.energy <= 5 ? v.energy : null;
    const note = typeof v.note === "string" ? v.note.trim().slice(0, 600) : "";
    return steps !== null || mood || energy !== null || note ? { steps, mood, energy, note } : null;
}
export function readHealth(get) {
    try {
        const raw = JSON.parse(get(HEALTH_KEY) ?? "null");
        if (!raw || typeof raw !== "object" || Array.isArray(raw))
            return {};
        return Object.fromEntries(Object.entries(raw).flatMap(([date, data]) => {
            const record = normalizeHealth(data);
            return parseDate(date) && record ? [[date, record]] : [];
        }));
    }
    catch {
        return {};
    }
}
export const monday = (d) => shift(d, -((d.getDay() + 6) % 7));
export function weekEntries(log, date) {
    const first = monday(date);
    return Array.from({ length: 7 }, (_, i) => {
        const date = shift(first, i);
        return { date, key: day(date), steps: log[day(date)]?.steps ?? null };
    });
}
export function weekTotal(days) {
    return { total: days.reduce((a, b) => a + (b.steps ?? 0), 0), recorded: days.filter(d => d.steps !== null).length };
}

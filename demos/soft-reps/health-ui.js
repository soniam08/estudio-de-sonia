import { day, shift } from "./workout.js";
import { HEALTH_KEY, normalizeHealth, parseDate, readHealth, weekEntries, weekTotal, monday } from "./health.js";
const el = (id) => document.getElementById(id);
const training = el("tab-training"), health = el("tab-health");
const trainingPanel = el("panel-training"), healthPanel = el("panel-health");
function tab(name, focus = false) {
    const isHealth = name === "health";
    trainingPanel.hidden = isHealth;
    healthPanel.hidden = !isHealth;
    for (const [item, selected] of [[training, !isHealth], [health, isHealth]]) {
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
    }
    if (focus)
        (isHealth ? health : training).focus();
}
training.onclick = () => tab("training");
health.onclick = () => tab("health");
el("gym-tabs").onkeydown = e => {
    const selected = health.getAttribute("aria-selected") === "true";
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") {
        e.preventDefault();
        tab(e.key === "Home" ? "training" : e.key === "End" ? "health" : selected ? "training" : "health", true);
    }
};
const form = el("health-form");
const date = el("health-date"), steps = el("health-steps");
const mood = el("health-mood"), energy = el("health-energy");
const note = el("health-note");
const notice = el("health-message"), chart = el("health-chart"), caption = el("health-chart-caption");
const next = el("health-next");
const previewMode = new URLSearchParams(location.search).get("preview")==="1";
const log = readHealth(key => previewMode ? null : localStorage.getItem(key));
const today = new Date(), now = day(today), shortDate = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const longDate = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" });
const number = new Intl.NumberFormat("es-ES");
const dayNames = ["L", "M", "X", "J", "V", "S", "D"];
let selected = now, focusWeek = today;
const make = (tag, text = "", cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls });
function showNotice(text, error = false) { notice.textContent = text; notice.classList.toggle("error", error); }
function loadFields() {
    date.value = selected;
    const entry = log[selected];
    steps.value = entry?.steps == null ? "" : String(entry.steps);
    mood.value = entry?.mood ?? "";
    energy.value = entry?.energy == null ? "" : String(entry.energy);
    note.value = entry?.note ?? "";
}
function renderChart(focusKey) {
    const days = weekEntries(log, focusWeek), result = weekTotal(days);
    const max = Math.max(1, ...days.map(d => d.steps ?? 0));
    el("health-week-label").textContent = shortDate.format(days[0].date) + " – " + shortDate.format(days[6].date) + " · " + days[6].date.getFullYear();
    el("health-week-total").textContent = number.format(result.total);
    caption.textContent = result.recorded === 0 ? "Aún no has anotado pasos esta semana." : "Pasos anotados en " + result.recorded + " de 7 días.";
    next.disabled = day(monday(focusWeek)) >= day(monday(today));
    chart.replaceChildren();
    for (const [i, d] of days.entries()) {
        const item = make("li"), button = make("button", "", "health-day");
        button.type = "button";
        button.disabled = d.key > now;
        button.setAttribute("aria-pressed", String(d.key === selected));
        button.setAttribute("aria-label", longDate.format(d.date) + ": " + (d.steps === null ? "sin pasos anotados" : number.format(d.steps) + " pasos"));
        const track = make("span", "", "health-track"), bar = make("span", "", "health-bar");
        track.setAttribute("aria-hidden", "true");
        bar.style.setProperty("--bar", ((d.steps ?? 0) / max * 100) + "%");
        if (d.steps === null)
            track.classList.add("is-empty");
        if (d.steps === 0)
            track.classList.add("is-zero");
        track.append(bar);
        button.append(track, make("span", dayNames[i], "health-letter"), make("span", String(d.date.getDate()), "health-number"));
        button.onclick = () => selectDate(d.key, true);
        item.append(button);
        chart.append(item);
        if (focusKey === d.key)
            button.focus();
    }
    const picked = days.find(d => d.key === selected);
    el("health-day-summary").textContent = picked ? longDate.format(picked.date) + ": " + (picked.steps === null ? "sin pasos anotados" : number.format(picked.steps) + " pasos") : "Elige un día para consultar o anotar sus pasos.";
}
function selectDate(key, focus = false) {
    const parsed = parseDate(key);
    if (!parsed || key > now) {
        date.value = selected;
        showNotice("Elige hoy o una fecha anterior.", true);
        return;
    }
    selected = key;
    focusWeek = parsed;
    showNotice("");
    loadFields();
    renderChart(focus ? key : undefined);
}
function changeWeek(dir) {
    const target = shift(monday(focusWeek), dir * 7), targetKey = day(target);
    if (targetKey > now)
        return;
    selectDate(day(monday(today)) === targetKey ? now : targetKey);
}
el("health-prev").onclick = () => changeWeek(-1);
next.onclick = () => changeWeek(1);
el("health-today").onclick = () => selectDate(now);
date.max = now;
date.min = "1000-01-01";
date.onchange = () => selectDate(date.value);
form.onsubmit = e => {
    e.preventDefault();
    if (date.value !== selected || !parseDate(date.value)) {
        showNotice("Elige una fecha válida primero.", true);
        return;
    }
    if (steps.value !== "" && (!Number.isInteger(Number(steps.value)) || Number(steps.value) < 0 || Number(steps.value) > 99999)) {
        showNotice("Escribe un número entero de pasos entre 0 y 99 999.", true);
        steps.focus();
        return;
    }
    const entry = normalizeHealth({ steps: steps.value === "" ? null : Number(steps.value), mood: mood.value || null, energy: energy.value === "" ? null : Number(energy.value), note: note.value });
    const prior = log[selected];
    if (entry)
        log[selected] = entry;
    else
        delete log[selected];
    try {
        if(!previewMode) localStorage.setItem(HEALTH_KEY, JSON.stringify(log));
    }
    catch {
        if (prior)
            log[selected] = prior;
        else
            delete log[selected];
        showNotice("No se pudo guardar en este navegador. Tus cambios siguen en el formulario.", true);
        return;
    }
    showNotice(entry ? "Día guardado." : prior ? "Día borrado." : "No había nada que guardar.");
    loadFields();
    renderChart();
};
loadFields();
renderChart();

import { monthAt } from "./budget.mjs";
export const STORAGE_KEY = "huchita-local-v1";
// Public demo: entirely synthetic amounts computed from an arbitrary sample unit.
// No real person's data, salary, bills, savings or destination are included.
const exampleUnit = 10000;
function exampleMonth(index) {
    return {
        income: exampleUnit * 12,
        free: exampleUnit * 2,
        bills: [
            { id: "sample-a", name: "Gasto de ejemplo A", cents: exampleUnit * 3 },
            { id: "sample-b", name: "Gasto de ejemplo B", cents: exampleUnit * 2 },
            { id: "sample-c", name: "Gasto de ejemplo C", cents: exampleUnit, type: "punctual" }
        ],
        deposits: [
            { id: "sample-goal", cents: exampleUnit + index * 1000 },
            { id: "sample-fund", cents: exampleUnit / 2 }
        ]
    };
}
const initial = (now, demo) => demo ? ({
    months: Object.fromEntries([-2, -1, 0].map((offset,index) => [monthAt(now, offset), exampleMonth(index)])),
    jars: [
        { id: "sample-goal", name: "Viaje de ejemplo", goal: exampleUnit * 9, color: "rose" },
        { id: "sample-fund", name: "Fondo de ejemplo", goal: exampleUnit * 5, color: "sage" }
    ], sound: false
}) : ({ months: {}, jars: [], sound: false });
export function loadBudget(now, demo) {
    const initialState = initial(now, demo);
    if (!demo) {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                const stored = JSON.parse(data);
                if (!stored || !Array.isArray(stored.jars) || !stored.months || typeof stored.months !== "object")
                    throw Error("Datos no válidos");
                return { state: stored, loadError: false };
            }
        }
        catch {
            return { state: initialState, loadError: true };
        }
    }
    return { state: initialState, loadError: false };
}
export function saveBudget(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

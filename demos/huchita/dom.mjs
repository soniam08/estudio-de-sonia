const $ = (id) => {
    const element = document.getElementById(id);
    if (!element)
        throw Error("Falta el elemento #" + id);
    return element;
};
const number = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const money = (n) => number.format(n / 100);
const asInput = (n) => n ? (n / 100).toString().replace(".", ",") : "";
const make = (tag, cls = "", value = "") => { const el = document.createElement(tag); if (cls)
    el.className = cls; if (value)
    el.textContent = value; return el; };
export { $, money, asInput, make };

const KEY = "tiny-gifts-v1", MAX = 60, TYPES = ["Manga", "Anime", "Libro", "Saga", "Otro"], OCCASIONS = ["Sin ocasión", "Navidad", "San Valentín", "Cumpleaños", "Aniversario", "Porque sí", "Otra"], CREATE_OCCASION = "__new__";
const blankProfile = () => ({ name: "", colors: "", shirt: "", trousers: "", shoe: "", style: "" });
const demoIdeas = () => [
    { id: "demo-a", name: "Una libreta color salvia", shop: "Librería de barrio (ejemplo)", price: 1450, shipping: 0, occasion: "Navidad", url: "", why: "Para sus listas y los planes del próximo viaje.", bought: false },
    { id: "demo-b", name: "Una tarde de cerámica", shop: "Taller local (ejemplo)", price: 2700, shipping: 0, occasion: "Navidad", url: "", why: "Le hace ilusión probar el torno.", bought: false },
    { id: "demo-c", name: "Un pin con forma de gato", shop: "Tienda ficticia", price: 950, shipping: null, occasion: "Navidad", url: "", why: "Para su mochila.", bought: false },
    { id: "demo-d", name: "Chocolate con naranja", shop: "", price: 650, shipping: 0, occasion: "Navidad", url: "", why: "Es su mezcla favorita.", bought: false }
];
const demoCollections = () => [
    { id: "series-demo-1", name: "Historias de la luna", type: "Manga", progress: "Tomo 3", owned: "Tomos 1–3 y 5", next: "Historias de la luna · tomo 4", note: "Ejemplo ficticio de una colección con un tomo que falta." },
    { id: "series-demo-2", name: "El jardín de las estrellas", type: "Anime", progress: "Temporada 1 · episodio 8", owned: "", next: "", note: "Ejemplo ficticio: progreso anotado, sin sugerir qué comprar." }
];
const normalize = (s) => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es").trim();
const cleanOccasion = (s) => typeof s === "string" ? s.trim().replace(/\s+/g, " ") : "";
function occasionNames(custom) {
    const names = [...OCCASIONS], keys = new Set(names.map(normalize));
    for (const item of Array.isArray(custom) ? custom : []) {
        const name = cleanOccasion(item), key = normalize(name);
        if (name.length < 2 || name.length > 36 || [CREATE_OCCASION, "todas", "todas las ocasiones", "crear ocasión"].map(normalize).includes(key) || keys.has(key))
            continue;
        if (names.length >= OCCASIONS.length + 36)
            break;
        names.push(name);
        keys.add(key);
    }
    return names;
}
const searchIdeas = (items, q) => { const a = normalize(q); return a ? items.filter(g => normalize(g.name + " " + (g.shop ?? "")).includes(a)) : items; };
const ideaFromCollection = (c) => ({ name: c.next || c.name, why: "Para «" + c.name + "»" + (c.owned ? " · Tiene: " + c.owned : "") });
function cents(text) { const raw = String(text ?? "").trim(); if (!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(raw))
    return null; const [a, b = ""] = raw.replace(",", ".").split("."); return Number(a) * 100 + Number(b.padEnd(2, "0")); }
function hrefFor(raw) { if (!String(raw ?? "").trim())
    return ""; try {
    const u = new URL(String(raw).trim());
    if (!["http:", "https:"].includes(u.protocol) || !u.hostname || u.username || u.password)
        return "";
    return u.href;
}
catch {
    return "";
} }
function suggestions(ideas, budget) {
    if (!Number.isSafeInteger(budget) || budget < 0)
        return { single: [], combined: [], under: [], exact: [], unknown: [] };
    const eligible = ideas.filter(a => !a.bought && !a.giftedOn && Number.isSafeInteger(a.price) && a.price >= 0 && a.price <= budget);
    const known = eligible.filter(a => a.shipping !== null && Number.isSafeInteger(a.shipping) && a.shipping >= 0);
    const cost = (x) => x.price + x.shipping;
    const single = known.filter(a => cost(a) <= budget).sort((a, b) => cost(a) - cost(b));
    const combined = [], under = [], exact = single.filter(a => cost(a) === budget).slice(0, 5).map(a => ({ items: [a], total: budget }));
    const insert = (bucket, line) => { bucket.push(line); bucket.sort((a, b) => b.total - a.total || a.items.length - b.items.length); if (bucket.length > 5)
        bucket.pop(); };
    const push = (items, total) => { if (total > budget)
        return; const line = { items, total }; insert(combined, line); insert(total === budget ? exact : under, line); };
    for (let a = 0; a < single.length; a++)
        for (let b = a + 1; b < single.length; b++) {
            const p = cost(single[a]) + cost(single[b]);
            if (p > budget)
                break;
            push([single[a], single[b]], p);
            for (let c = b + 1; c < single.length; c++) {
                const t = p + cost(single[c]);
                if (t > budget)
                    break;
                push([single[a], single[b], single[c]], t);
            }
        }
    return { single, combined, under, exact, unknown: eligible.filter(a => a.shipping === null) };
}
const empty = () => ({ profile: blankProfile(), ideas: [], collections: [], customOccasions: [], budget: "", occasion: "" });
const validPhoto = (p) => typeof p === "string" && p.length <= 40000 && /^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(p) ? p : "";
function read(storage) {
    try {
        const x = JSON.parse(storage.getItem(KEY) ?? "null");
        if (!x || !Array.isArray(x.ideas))
            return empty();
        const profile = blankProfile();
        for (const k of Object.keys(profile))
            profile[k] = typeof x.profile?.[k] === "string" ? x.profile[k].slice(0, 280) : "";
        if (!profile.shirt && typeof x.profile?.clothes === "string")
            profile.shirt = x.profile.clothes.slice(0, 32);
        const names = occasionNames(x.customOccasions), canonical = (name) => names.find(n => normalize(n) === normalize(name));
        return { profile, customOccasions: names.slice(OCCASIONS.length), ideas: x.ideas.filter((g) => g && typeof g.id === "string" && typeof g.name === "string" && Number.isSafeInteger(g.price) && g.price >= 0).slice(0, MAX).map((g) => ({ ...g, photo: validPhoto(g.photo), giftedOn: typeof g.giftedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(g.giftedOn) ? g.giftedOn : "", occasion: canonical(g.occasion) ?? "Sin ocasión", shipping: Number.isSafeInteger(g.shipping) && g.shipping >= 0 ? g.shipping : null, url: hrefFor(g.url), receipt: typeof g.receipt === "string" ? g.receipt.slice(0, 140) : "" })),
            collections: (Array.isArray(x.collections) ? x.collections : []).filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && TYPES.includes(c.type)).slice(0, MAX).map((c) => ({ ...c, progress: typeof c.progress === "string" ? c.progress : "", owned: typeof c.owned === "string" ? c.owned : "", next: typeof c.next === "string" ? c.next : "", note: typeof c.note === "string" ? c.note : "" })), budget: cents(x.budget) !== null ? String(x.budget) : "", occasion: canonical(x.occasion) ?? "" };
    }
    catch {
        return empty();
    }
}
export { KEY, MAX, TYPES, OCCASIONS, CREATE_OCCASION, cents, hrefFor, suggestions, empty, read, demoIdeas, searchIdeas, ideaFromCollection, demoCollections, occasionNames, normalize, cleanOccasion, validPhoto };

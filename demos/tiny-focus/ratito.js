"use strict";
(() => {
    const modes = ['focus', 'short', 'long'];
    const defaults = { focus: 25, short: 5, long: 15 };
    const labels = { focus: 'Concentración', short: 'Pausa corta', long: 'Pausa larga' };
    const previewMode = new URLSearchParams(location.search).get("preview")==="1";
    const key = 'ratito-pomodoro-v1'; // Conserva los ajustes de la primera versión.
    function byId(id) {
        const element = document.querySelector('#' + id);
        if (!element)
            throw new Error('Falta el elemento ' + id);
        return element;
    }
    function validMinutes(n) {
        return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 120;
    }
    function isMode(value) {
        return modes.some(mode => mode === value);
    }
    function getSaved() {
        const minutes = { ...defaults };
        let count = 0;
        let task = '';
        try {
            const saved = JSON.parse((previewMode ? null : localStorage.getItem(key)) ?? '{}');
            for (const mode of modes) {
                const n = saved?.minutes?.[mode];
                if (validMinutes(n))
                    minutes[mode] = n;
            }
            const n = saved?.count;
            if (typeof n === 'number' && Number.isSafeInteger(n) && n >= 0)
                count = n;
            if (typeof saved?.task === 'string')
                task = saved.task.slice(0, 100);
        }
        catch { /* Si el navegador no permite guardar, el temporizador sigue funcionando. */ }
        return { minutes, count, task };
    }
    const saved = getSaved();
    const { minutes } = saved;
    let { count, task } = saved;
    let mode = 'focus';
    const blockLength = () => minutes[mode] * 60_000;
    let remaining = blockLength();
    let deadline = 0;
    let interval = null;
    const start = byId('start');
    const time = byId('time');
    const ring = byId('ring');
    const status = byId('status');
    const note = byId('focus-note');
    const feedback = byId('settings-feedback');
    const presetButtons = document.querySelectorAll('[data-preset]');
    const label = byId('mode-label');
    const sessionCount = byId('sessions');
    const modeButtons = document.querySelectorAll('[data-mode]');
    const input = (value) => byId(value + '-min');
    function persist() {
        try {
            if(!previewMode) localStorage.setItem(key, JSON.stringify({ minutes, count, task }));
        }
        catch { }
    }
    function draw() {
        const seconds = Math.ceil(remaining / 1000);
        time.textContent = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
        ring.setAttribute('stroke-dasharray', (remaining / blockLength() * 100) + ' 100');
        label.textContent = labels[mode];
        sessionCount.textContent = String(count);
        start.textContent = interval !== null ? 'Pausar' : remaining > 0 && remaining < blockLength() ? 'Continuar' : 'Empezar';
        for (const button of modeButtons)
            button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    }
    function stop() {
        if (interval !== null)
            window.clearInterval(interval);
        interval = null;
        deadline = 0;
    }
    function update() {
        if (interval === null)
            return;
        remaining = Math.max(0, deadline - Date.now());
        if (remaining === 0) {
            stop();
            if (mode === 'focus') {
                count = Math.min(Number.MAX_SAFE_INTEGER, count + 1);
                persist();
                status.textContent = 'Bloque completado. Es un buen momento para una pausa.';
            }
            else {
                status.textContent = 'Pausa terminada. Empieza otro bloque cuando quieras.';
            }
        }
        draw();
    }
    function reset(message = 'Bloque reiniciado.') {
        stop();
        remaining = blockLength();
        status.textContent = message;
        draw();
    }
    start.addEventListener('click', () => {
        if (interval !== null) {
            update();
            if (interval === null)
                return;
            stop();
            status.textContent = 'Temporizador en pausa.';
            draw();
            return;
        }
        if (!remaining)
            remaining = blockLength();
        deadline = Date.now() + remaining;
        interval = window.setInterval(update, 200);
        status.textContent = mode === 'focus' ? 'Bloque de concentración en marcha.' : 'Pausa en marcha.';
        update();
    });
    byId('reset').addEventListener('click', () => reset());
    for (const button of modeButtons)
        button.addEventListener('click', () => {
            const next = button.dataset.mode;
            if (!isMode(next) || mode === next)
                return;
            mode = next;
            reset(labels[mode] + '. Pulsa Empezar cuando quieras.');
        });
    document.addEventListener('visibilitychange', update);
    const readFields = () => ({ focus: input('focus').valueAsNumber, short: input('short').valueAsNumber, long: input('long').valueAsNumber });
    function markPreset() {
        const values = readFields();
        for (const button of presetButtons) {
            const matches = button.dataset.preset === modes.map(m => values[m]).join(',');
            button.setAttribute('aria-pressed', String(matches));
        }
    }
    function setFields(values) {
        for (const m of modes)
            input(m).valueAsNumber = values[m];
        markPreset();
    }
    function markUnsaved() {
        markPreset();
        feedback.textContent = 'Pulsa Guardar tiempos para aplicar los cambios.';
    }
    for (const button of presetButtons)
        button.addEventListener('click', () => {
            const [focus, short, long] = (button.dataset.preset ?? '').split(',').map(Number);
            if (!validMinutes(focus) || !validMinutes(short) || !validMinutes(long))
                return;
            setFields({ focus, short, long });
            markUnsaved();
        });
    for (const m of modes)
        input(m).addEventListener('input', markUnsaved);
    byId('settings-form').addEventListener('submit', event => {
        event.preventDefault();
        const next = readFields();
        if (!modes.every(m => validMinutes(next[m])))
            return;
        const changed = minutes[mode] !== next[mode];
        Object.assign(minutes, next);
        persist();
        if (changed)
            reset('Tiempos guardados. Bloque reiniciado.');
        feedback.textContent = changed ? 'Tiempos guardados. El bloque actual vuelve a empezar.' : 'Tiempos guardados.';
        markPreset();
    });
    note.value = task;
    note.addEventListener('input', () => {
        task = note.value.slice(0, 100);
        persist();
    });
    setFields(minutes);
    draw();
})();

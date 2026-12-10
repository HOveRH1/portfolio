/* =========================================================
   Portfolio 2.0 — данные и поведение.
   Чтобы добавить пятый проект, просто добавьте объект в PROJECTS.
   ========================================================= */

const PROJECTS = [
    {
        num: "01",
        title: "Мой первый сайт",
        status: "старт",
        filter: "web",
        image: "assets/project-site.jpeg",
        short: "Самая первая страница, с которой начался путь в веб-разработку. Моно-дизайн, точечная сетка и RGB-пикер.",
        tags: ["HTML", "CSS", "JavaScript", "AI Coding"],
        task: "Создать первый персональный сайт: рассказать о себе и показать, чему учусь.",
        solution: "Одна страница на HTML/CSS/JavaScript с чёрно-белой палитрой, бегущей строкой и интерактивными мелочами.",
        result: "Сайт стал основой для этого портфолио — дизайн и настройки цвета сохранены.",
        learned: "Структура документа, CSS-переменные, адаптивность, базовые события JavaScript.",
        changed: "Добавил RGB-пикер с каналом прозрачности, частицы на фоне и эффект отклика при нажатии.",
        demo: "projects/first-site/index.html",
        demoLabel: "Открыть сайт"
    },
    {
        num: "02",
        title: "NEON DEPTHS",
        status: "игра",
        filter: "game",
        image: "assets/project-game.jpeg",
        short: "Реалтайм-арена на Canvas: волны дронов, прокачка, уровни, лут и звук через Web Audio.",
        tags: ["JavaScript", "Canvas", "Web Audio", "События"],
        task: "Сделать браузерную игру, в которую интересно играть: движение, стрельба, враги и развитие.",
        solution: "Игровой цикл на requestAnimationFrame, управление WASD/мышью, волны врагов, система уровней и улучшений.",
        result: "Игра работает прямо в браузере: можно спускаться глубже, выбирать импланты и ультимейты каждые 10 уровней.",
        learned: "Функции, события, collision-логика, генерация врагов, синтез звука без внешних файлов.",
        changed: "Добавил меню улучшений при повышении уровня, три типа имплантов, ультимейты и собственную музыку через Web Audio.",
        demo: "projects/game/game.html",
        demoLabel: "Играть"
    },
    {
        num: "03",
        title: "Habit RPG — трекер привычек",
        status: "локально",
        filter: "web",
        image: "assets/project-habits.jpeg",
        short: "Трекер привычек с сеткой дней, сериями и прогрессом за 30 дней. Данные хранятся в браузере.",
        tags: ["HTML", "CSS", "JavaScript", "JSON", "localStorage"],
        task: "Создать приложение, которое помогает отмечать привычки по дням и видеть прогресс.",
        solution: "Список привычек с иконками, сетка последних дней, расчёт серий и процента выполнения, страницы «Прогресс» и «Мотивация».",
        result: "Привычки и отметки сохраняются между перезагрузками; каждая серия в 7 дней отмечается поздравлением.",
        learned: "JSON, localStorage, рендер интерфейса из данных, работа с датами и производными метриками.",
        changed: "Добавил общий прогресс, поздравление каждые 7 дней, RGB-палитру и звуковые эффекты.",
        demo: "projects/habit-tracker/habits.html",
        demoLabel: "Открыть трекер"
    },
    {
        num: "04",
        title: "Telegram Smart Tasks",
        status: "облако",
        filter: "cloud",
        image: "assets/project-smart-web.png",
        extraImage: "assets/project-smart-tg.png",
        short: "Сайт и Telegram-бот работают с одними данными в Google Sheets: статистика, стрики и колесо баланса.",
        tags: ["Apps Script", "Google Sheets", "Telegram API", "Webhook", "SVG"],
        task: "Сделать облачный трекер с двумя интерфейсами — веб и Telegram — и общим источником данных.",
        solution: "Google Apps Script как backend, Google Sheets как хранилище, HtmlService для сайта и webhook для бота.",
        result: "Изменения сразу видны и на сайте, и в боте; есть стрики, статистика за 7/30 дней и колесо баланса по 8 сферам.",
        learned: "API и webhook, серверные функции, безопасное хранение токенов, миграция схемы данных без потери истории.",
        changed: "Сам добавил getStats() со стриками, категории и авто-классификацию, колесо баланса, команды /stats и /wheel, мягкое удаление и исправление часового пояса в AI-экспорте.",
        demo: "https://script.google.com/macros/s/AKfycbw5F4qovI435KKTVdMyem-8aas6rgNCRQYZFXfqv7F0SW_0v0FDYQZOSGkDtGH_MTu3/exec",
        demoLabel: "Открыть демо",
        code: "projects/smart-tracker/Code.gs",
        codeLabel: "Код (Code.gs)"
    }
];

const SKILLS = [
    { glyph: "</>", title: "HTML + CSS", text: "Семантическая вёрстка, адаптив, CSS-переменные и анимации." },
    { glyph: "JS", title: "JavaScript", text: "Функции, события, DOM, работа с массивами и объектами." },
    { glyph: "◫", title: "Canvas API", text: "Игровой цикл, отрисовка и обработка ввода в NEON DEPTHS." },
    { glyph: "{}", title: "JSON + localStorage", text: "Сохранение данных привычек прямо в браузере." },
    { glyph: "⇄", title: "API + Webhook", text: "Telegram Bot API, google.script.run, обмен данными между сервисами." },
    { glyph: "▤", title: "Sheets + SVG", text: "Облачное хранилище, статистика, кольцо прогресса и колесо баланса." }
];

const GOALS = [
    { glyph: "▶", title: "MovieMatch", text: "Сервис рекомендаций фильмов на основе внешних API и обработки данных." },
    { glyph: "py", title: "Python + SQLite", text: "Локальные приложения и база данных вместо таблицы." },
    { glyph: "⌁", title: "REST API", text: "Собственный backend и понимание HTTP-запросов." },
    { glyph: "#", title: "TypeScript", text: "Более строгий JavaScript и компонентный подход." }
];

const TICKER = [
    "// AI написал, я проверил",
    "// 90% работы — это поиск опечатки",
    "// баги не уходят, баги спят",
    "// у меня «оно работало» на компьютере",
    "// код не работает? а кто работает?",
    "// лучший дебаггер — это сон",
    "// четыре проекта, один репозиторий",
    "// сделано с помощью AI, понято вручную"
];

// Добавьте свои ссылки здесь — они появятся в разделе «Мои ссылки».
const LINKS = {
    github: "",   // например: https://github.com/username
    telegram: "", // например: https://t.me/username
    email: ""     // например: mailto:you@example.com
};

/* ---------- Утилиты ---------- */
const $ = (id) => document.getElementById(id);

function iconSvg(glyph) {
    return '<div class="card-icon"><span class="mono" style="font-size:18px;font-weight:700">' + glyph + '</span></div>';
}

function renderSkills() {
    $("skills-grid").innerHTML = SKILLS.map(function (s) {
        return '<div class="skill-card">' + iconSvg(s.glyph) +
            '<span class="card-tag">// skill</span><h3>' + s.title + '</h3><p>' + s.text + '</p></div>';
    }).join("");
}

function renderGoals() {
    $("goals-grid").innerHTML = GOALS.map(function (g, i) {
        return '<div class="card">' + iconSvg(g.glyph) +
            '<span class="card-tag">next[' + i + ']</span><h3>' + g.title + '</h3><p>' + g.text + '</p></div>';
    }).join("");
}

function renderTicker() {
    const items = TICKER.concat(TICKER).map(function (t) { return "<span>" + t + "</span>"; }).join("");
    $("ticker-track").innerHTML = items;
}

/* ---------- Проекты и фильтр ---------- */
const FILTERS = [
    { id: "all", label: "все проекты" },
    { id: "web", label: "веб" },
    { id: "game", label: "игра" },
    { id: "cloud", label: "API / облако" }
];

let currentFilter = "all";

function renderFilters() {
    $("filters").innerHTML = FILTERS.map(function (f) {
        return '<button class="filter' + (f.id === currentFilter ? " active" : "") +
            '" data-filter="' + f.id + '">' + f.label + "</button>";
    }).join("");
    $("filters").querySelectorAll(".filter").forEach(function (btn) {
        btn.addEventListener("click", function () {
            currentFilter = btn.dataset.filter;
            renderFilters();
            renderProjects();
        });
    });
}

function renderProjects() {
    const list = PROJECTS.filter(function (p) {
        return currentFilter === "all" || p.filter === currentFilter;
    });
    $("projects-grid").innerHTML = list.map(function (p, i) {
        const codeLink = p.code
            ? '<a class="link-btn" href="' + p.code + '" target="_blank" rel="noopener">' + (p.codeLabel || "Код") + "</a>"
            : "";
        return '<article class="project" data-title="' + p.title + '" style="animation-delay:' + (i * 0.08) + 's">' +
            '<img class="shot" src="' + p.image + '" alt="Скриншот: ' + p.title + '" loading="lazy">' +
            '<div class="body">' +
            '<div class="head"><h3>' + p.title + '</h3><span class="status">' + p.status + "</span></div>" +
            "<p>" + p.short + "</p>" +
            '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag">' + t + "</span>"; }).join("") + "</div>" +
            '<div class="actions">' +
            '<a class="link-btn" href="' + p.demo + '" target="_blank" rel="noopener">' + p.demoLabel + " ↗</a>" +
            codeLink +
            '<button class="link-btn" data-modal="' + p.num + '">Подробнее →</button>' +
            "</div>" +
            '<div class="counter">// проект ' + p.num + ' из 04</div>' +
            "</div></article>";
    }).join("");

    $("projects-grid").querySelectorAll("[data-modal]").forEach(function (btn) {
        btn.addEventListener("click", function () { openModal(btn.dataset.modal); });
    });
}

/* ---------- Модальное окно ---------- */
function openModal(num) {
    const p = PROJECTS.find(function (item) { return item.num === num; });
    if (!p) return;
    $("modal-num").textContent = "// кейс " + p.num;
    $("modal-title").textContent = p.title;
    $("modal-img").src = p.image;
    $("modal-img").alt = "Скриншот: " + p.title;
    const rows = [
        ["Задача", p.task], ["Решение", p.solution], ["Результат", p.result],
        ["Чему научился", p.learned], ["Что изменил самостоятельно", p.changed]
    ];
    $("modal-body").innerHTML = rows.map(function (r) {
        return "<h4>" + r[0] + "</h4><p>" + r[1] + "</p>";
    }).join("") + (p.extraImage ? '<h4>Ещё один скриншот</h4><img src="' + p.extraImage + '" alt="Telegram-бот">' : "");
    $("modal-links").innerHTML =
        '<a class="link-btn" href="' + p.demo + '" target="_blank" rel="noopener">' + p.demoLabel + " ↗</a>" +
        (p.code ? '<a class="link-btn" href="' + p.code + '" target="_blank" rel="noopener">' + (p.codeLabel || "Код") + " ↗</a>" : "");
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
}

function closeModal() {
    $("modal").hidden = true;
    document.body.style.overflow = "";
}

/* ---------- Ссылки ---------- */
function renderLinks() {
    const items = PROJECTS.map(function (p) {
        return { label: p.num + ". " + p.title, url: p.demo };
    });
    items.push({ label: "README проекта", url: "README.md" });
    if (LINKS.github) items.push({ label: "GitHub", url: LINKS.github });
    if (LINKS.telegram) items.push({ label: "Telegram", url: LINKS.telegram });
    if (LINKS.email) items.push({ label: "Почта", url: LINKS.email });
    $("socials").innerHTML = items.map(function (l) {
        return '<a class="social-btn" href="' + l.url + '" target="_blank" rel="noopener">' + l.label + "</a>";
    }).join("");
    $("github-hint").textContent = LINKS.github
        ? "// все ссылки проверены"
        : "// чтобы добавить GitHub/Telegram/почту, заполните объект LINKS в js/app.js";
}

/* ---------- Тема ---------- */
const themeToggle = $("theme-toggle");
themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark");
    try { localStorage.setItem("portfolio-theme", document.body.classList.contains("dark") ? "dark" : "light"); } catch (e) {}
    if (active) applyPaletteFromHSV();
});

(function initTheme() {
    try {
        const saved = localStorage.getItem("portfolio-theme");
        if (saved === "light") document.body.classList.remove("dark");
        if (saved === "dark") document.body.classList.add("dark");
    } catch (e) {}
})();

/* ---------- RGB-пикер (та же логика, что на первом сайте) ---------- */
const rgbBtn = $("rgb-toggle");
const rgbPanel = $("rgb-panel");
const sq = $("pick-square");
const handle = $("pick-handle");
const hueSlider = $("hue");
const codeInput = $("rgb-code");
const opSlider = $("rgb-op");
const swatchEl = $("rgb-swatch");
const rgbaLabel = $("rgb-rgba");
const overlay = $("rgb-overlay");

const hsv = { h: 0, s: 1, v: 1 };
let active = false;
let alpha = 100;
let dragging = false;

rgbBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    rgbPanel.classList.toggle("open");
});
document.addEventListener("click", function () { rgbPanel.classList.remove("open"); });

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function toHex(v) { return v.toString(16).padStart(2, "0"); }

function hsvToRgb(h, s, v) {
    h = ((h % 360) + 360) % 360 / 60;
    const i = Math.floor(h), f = h - i;
    const p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
    let r, g, b;
    switch (i) {
        case 0: r = v; g = t; b = p; break;
        case 1: r = q; g = v; b = p; break;
        case 2: r = p; g = v; b = t; break;
        case 3: r = p; g = q; b = v; break;
        case 4: r = t; g = p; b = v; break;
        default: r = v; g = p; b = q;
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h;
    if (d === 0) h = 0;
    else if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
    return { h: h, s: max === 0 ? 0 : d / max, v: max };
}

function paintSite(r, g, b) {
    const root = document.documentElement;
    const a = alpha / 100;
    const solid = "#" + toHex(r) + toHex(g) + toHex(b);
    const accent = alpha === 100 ? solid : "rgba(" + r + "," + g + "," + b + "," + a + ")";
    const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-text", brightness > 0.55 ? "#0c0c0c" : "#ffffff");
    root.style.setProperty("--glow", "rgba(" + r + "," + g + "," + b + "," + (0.22 * a).toFixed(3) + ")");
    root.style.setProperty("--dot", "rgba(" + r + "," + g + "," + b + "," + (0.10 * a).toFixed(3) + ")");
    overlay.style.background = solid;
    overlay.style.opacity = (0.5 * a).toFixed(3);
}

function syncPickerUI() {
    const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
    const solid = "#" + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
    sq.style.background = "hsl(" + hsv.h + ", 100%, 50%)";
    handle.style.left = (hsv.s * sq.clientWidth) + "px";
    handle.style.top = ((1 - hsv.v) * sq.clientHeight) + "px";
    swatchEl.style.background = solid;
    codeInput.value = solid.toUpperCase();
    rgbaLabel.textContent = "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + "," + (alpha / 100).toFixed(2) + ")";
}

function applyPaletteFromHSV() {
    const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
    paintSite(rgb.r, rgb.g, rgb.b);
    syncPickerUI();
}

function squareFromEvent(e) {
    const rect = sq.getBoundingClientRect();
    hsv.s = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    hsv.v = 1 - clamp((e.clientY - rect.top) / rect.height, 0, 1);
}

sq.addEventListener("pointerdown", function (e) {
    dragging = true; active = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    squareFromEvent(e); applyPaletteFromHSV();
});
sq.addEventListener("pointermove", function (e) {
    if (dragging) { squareFromEvent(e); applyPaletteFromHSV(); }
});
["pointerup", "pointercancel"].forEach(function (t) {
    sq.addEventListener(t, function () { dragging = false; });
});
hueSlider.addEventListener("input", function () {
    hsv.h = Number(hueSlider.value); active = true; applyPaletteFromHSV();
});
opSlider.addEventListener("input", function () {
    alpha = Number(opSlider.value); if (active) applyPaletteFromHSV();
});
codeInput.addEventListener("change", function () {
    const parsed = parseColorInput();
    if (parsed) {
        const h = rgbToHsv(parsed.r, parsed.g, parsed.b);
        hsv.h = h.h; hsv.s = h.s; hsv.v = h.v;
        hueSlider.value = h.h; active = true;
    }
    applyPaletteFromHSV();
});

function parseColorInput() {
    let str = codeInput.value.trim();
    const lower = str.toLowerCase();
    if (lower.charAt(0) === "#") {
        let hexOnly = lower.slice(1);
        if (hexOnly.length === 3) hexOnly = hexOnly.replace(/./g, function (c) { return c + c; });
        if (/^[0-9a-f]{6}$/.test(hexOnly)) {
            return {
                r: parseInt(hexOnly.slice(0, 2), 16),
                g: parseInt(hexOnly.slice(2, 4), 16),
                b: parseInt(hexOnly.slice(4, 6), 16)
            };
        }
    } else {
        const m = str.match(/^rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
        const m2 = str.match(/^(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})$/);
        const mm = m || m2;
        if (mm) {
            return {
                r: clamp(Number(mm[1]), 0, 255),
                g: clamp(Number(mm[2]), 0, 255),
                b: clamp(Number(mm[3]), 0, 255)
            };
        }
    }
    return null;
}

$("rgb-reset").addEventListener("click", function () {
    const root = document.documentElement;
    ["--accent", "--accent-text", "--glow", "--dot"].forEach(function (p) { root.style.removeProperty(p); });
    overlay.style.background = "#0c0c0c";
    overlay.style.opacity = "0";
    alpha = 100; opSlider.value = 100; active = false;
    const computed = getComputedStyle(root).getPropertyValue("--accent").trim();
    const m = computed.match(/#([0-9a-fA-F]{6})/);
    const r = m ? parseInt(m[1].slice(0, 2), 16) : 12;
    const g = m ? parseInt(m[1].slice(2, 4), 16) : 12;
    const b = m ? parseInt(m[1].slice(4, 6), 16) : 12;
    const h = rgbToHsv(r, g, b);
    hsv.h = h.h; hsv.s = h.s; hsv.v = h.v;
    hueSlider.value = h.h;
    syncPickerUI();
});

(function initPicker() {
    const root = document.documentElement;
    const computed = getComputedStyle(root).getPropertyValue("--accent").trim();
    const m = computed.match(/#([0-9a-fA-F]{6})/);
    if (m) {
        const h = rgbToHsv(parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16));
        hsv.h = h.h; hsv.s = h.s; hsv.v = h.v;
        hueSlider.value = h.h;
    }
    syncPickerUI();
})();

/* ---------- Навигация и анимации ---------- */
function scrollToProjects() {
    $("projects").scrollIntoView({ behavior: "smooth" });
}

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) entry.target.classList.add("visible");
    });
});
document.querySelectorAll(".reveal").forEach(function (el) { observer.observe(el); });

$("year").textContent = new Date().getFullYear();

document.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeModal);
});
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
});

/* ---------- Фоновые частицы ---------- */
function spawnParticles() {
    for (let i = 0; i < 16; i++) {
        const p = document.createElement("div");
        p.className = "particle" + (Math.random() < 0.4 ? " circle" : "");
        const size = 5 + Math.random() * 7;
        p.style.width = size + "px";
        p.style.height = (size * (0.5 + Math.random() * 1.2)) + "px";
        p.style.left = (Math.random() * 100) + "vw";
        p.style.setProperty("--sway", (Math.round(Math.random() * 120 - 60)) + "px");
        const dur = 12 + Math.random() * 16;
        p.style.animationDuration = dur + "s";
        p.style.animationDelay = (-Math.random() * dur) + "s";
        document.body.appendChild(p);
    }
}
spawnParticles();

function burst(x, y) {
    const colors = ["#0c0c0c", "#444444", "#888888", "#d1d1d1", "#ffffff"];
    for (let i = 0; i < 12; i++) {
        const p = document.createElement("div");
        p.className = "burst";
        const ang = Math.random() * Math.PI * 2;
        const dist = 18 + Math.random() * 48;
        p.style.left = x + "px";
        p.style.top = y + "px";
        p.style.background = colors[Math.floor(Math.random() * colors.length)];
        p.style.setProperty("--bx", (Math.cos(ang) * dist) + "px");
        p.style.setProperty("--by", (Math.sin(ang) * dist) + "px");
        p.style.animationDuration = (0.4 + Math.random() * 0.4) + "s";
        document.body.appendChild(p);
        setTimeout(function () { p.remove(); }, 900);
    }
}
document.addEventListener("pointerdown", function (e) { burst(e.clientX, e.clientY); });

/* ---------- Стартовый рендер ---------- */
renderTicker();
renderSkills();
renderGoals();
renderFilters();
renderProjects();
renderLinks();

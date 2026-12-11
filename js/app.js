/* =========================================================
   D.K. OS — виртуальный рабочий стол с окнами и приложениями.
   Все данные о проектах лежат в массиве PROJECTS.
   ========================================================= */

const PROJECTS = [
    {
        num: "01",
        title: "Мой первый сайт",
        image: "assets/project-site.jpeg",
        short: "Первая страница, с которой начался путь в веб-разработку. Моно-дизайн, точечная сетка, RGB-пикер.",
        tags: ["HTML", "CSS", "JavaScript", "AI Coding"],
        learned: "Структура страницы, CSS-переменные, адаптив и события JavaScript.",
        changed: "Добавил RGB-пикер с прозрачностью, частицы на фоне и отклик при нажатии.",
        demo: "projects/first-site/index.html"
    },
    {
        num: "02",
        title: "NEON DEPTHS",
        image: "assets/project-game.jpeg",
        short: "Реалтайм-арена на Canvas: волны дронов, уровни, улучшения, лут и звук через Web Audio.",
        tags: ["JavaScript", "Canvas", "Web Audio"],
        learned: "Игровой цикл, обработка ввода, столкновения и синтез звука без внешних файлов.",
        changed: "Добавил выбор улучшений при повышении уровня, импланты и ультимейты.",
        demo: "projects/game/game.html"
    },
    {
        num: "03",
        title: "Habit RPG",
        image: "assets/project-habits.jpeg",
        short: "Трекер привычек с сеткой дней, сериями и прогрессом. Данные хранятся в localStorage.",
        tags: ["HTML", "CSS", "JavaScript", "JSON", "localStorage"],
        learned: "Хранение данных в браузере, рендер интерфейса из массива и работа с датами.",
        changed: "Добавил общий прогресс, поздравление каждые 7 дней и RGB-палитру.",
        demo: "projects/habit-tracker/habits.html"
    },
    {
        num: "04",
        title: "Telegram Smart Tasks",
        image: "assets/project-smart-web.png",
        short: "Сайт и Telegram-бот работают с одними данными в Google Sheets: статистика, стрики, колесо баланса.",
        tags: ["Apps Script", "Sheets", "Telegram API", "Webhook"],
        learned: "API и webhook, серверные функции, безопасное хранение токенов.",
        changed: "Сам добавил стрики, категории, колесо баланса и команды /stats, /wheel.",
        demo: "https://script.google.com/macros/s/AKfycbw5F4qovI435KKTVdMyem-8aas6rgNCRQYZFXfqv7F0SW_0v0FDYQZOSGkDtGH_MTu3/exec"
    },
    {
        num: "05",
        title: "MovieMatch",
        image: "assets/project-moviematch.png",
        short: "Streamlit-приложение подбирает фильмы через API Кинопоиска по настроению, компании, рейтингу и году. Запускается локально: GitHub Pages не выполняет Python.",
        tags: ["Python", "Streamlit", "REST API", "JSON", "dotenv"],
        learned: "HTTP-запросы к внешнему API, разбор JSON, работа с ключом через .env, объединение результатов и устранение дубликатов.",
        changed: "Перешёл с TMDB на API Кинопоиска: привязал настроения к ID жанров, сделал несколько запросов для одного настроения, добавил карточки с описанием, диапазон количества фильмов, кнопку «Удиви меня», фильтр по длительности, избранное и разбор фразы в фильтры.",
        demo: "projects/moviematch/README.md"
    }
];

const SKILLS = [
    ["</>", "HTML + CSS", "Вёрстка, адаптив, переменные и анимации."],
    ["JS", "JavaScript", "Функции, события, DOM и работа с данными."],
    ["◫", "Canvas API", "Отрисовка и игровой цикл в NEON DEPTHS."],
    ["{}", "JSON + localStorage", "Сохранение привычек в браузере."],
    ["⇄", "API + Webhook", "Telegram Bot API и google.script.run."],
    ["▤", "Sheets + SVG", "Хранилище, статистика и колесо баланса."],
    ["py", "Python + Streamlit", "MovieMatch: HTTP-запросы, JSON и локальный запуск."]
];

const GOALS = [
    ["↑", "Деплой MovieMatch", "Опубликовать Streamlit-приложение, чтобы оно открывалось по ссылке."],
    ["py", "Python + SQLite", "Локальные приложения и настоящая база данных."],
    ["⌁", "Мультипользовательский бот", "Разные данные для каждого пользователя Telegram."],
    ["#", "TypeScript", "Более строгий JavaScript."]
];

// Ссылки на профили можно заполнить здесь.
const LINKS = { github: "", telegram: "", email: "" };

const $ = (id) => document.getElementById(id);

/* ---------- Интерактивные звуки: Web Audio, без внешних файлов ---------- */
let audioCtx = null;
let soundOn = true;
try { soundOn = localStorage.getItem("dkos-sound") !== "off"; } catch (e) {}
let lastClickSound = 0;
let lastHoverSound = 0;
let lastScrollSound = 0;
let lastKeySound = 0;
let userInteracted = false;
document.addEventListener("pointerdown", function () { userInteracted = true; }, { once: true });
document.addEventListener("keydown", function () { userInteracted = true; }, { once: true });

function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
}

function blip(freq, dur, type, vol, slideTo) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
}

function sound(kind) {
    if (!userInteracted) return;
    const now = Date.now();
    if (kind === "click") {
        if (now - lastClickSound < 60) return;
        lastClickSound = now;
        blip(880, 0.06, "square", 0.025, 520);
    } else if (kind === "open") {
        blip(520, 0.09, "triangle", 0.03, 780);
    } else if (kind === "close") {
        blip(420, 0.08, "sine", 0.025, 240);
    } else if (kind === "hover") {
        if (now - lastHoverSound < 120) return;
        lastHoverSound = now;
        blip(660, 0.04, "sine", 0.014);
    } else if (kind === "scroll") {
        if (now - lastScrollSound < 140) return;
        lastScrollSound = now;
        blip(240, 0.025, "triangle", 0.012, 300);
    } else if (kind === "key") {
        if (now - lastKeySound < 35) return;
        lastKeySound = now;
        blip(1200, 0.018, "square", 0.01);
    } else if (kind === "toggle") {
        blip(330, 0.07, "triangle", 0.025, 660);
    }
}

const soundBtn = $("sound-toggle");
function syncSoundButton() {
    soundBtn.classList.toggle("muted", !soundOn);
    soundBtn.title = soundOn ? "Выключить звук" : "Включить звук";
    soundBtn.setAttribute("aria-label", soundBtn.title);
}
soundBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    soundOn = !soundOn;
    try { localStorage.setItem("dkos-sound", soundOn ? "on" : "off"); } catch (err) {}
    syncSoundButton();
    if (soundOn) sound("toggle");
});
syncSoundButton();

/* ---------- Содержимое окон ---------- */
function welcomeContent() {
    return `
        <p class="section-num">// system readme</p>
        <h2>Добро пожаловать в D.K. OS</h2>
        <p>Это портфолио Данила Кольцова, собранное как виртуальный рабочий стол. Откройте папку «Проекты», чтобы посмотреть работы, или запустите терминал и введите <span class="mono">help</span>.</p>
        <div class="grid">
            <div class="tile"><div class="tile-glyph">▤</div><h3>Проекты</h3><p>Пять работ с реальными скриншотами и демо.</p></div>
            <div class="tile"><div class="tile-glyph">&gt;_</div><h3>Терминал</h3><p>Команды about, skills, projects, open, theme.</p></div>
            <div class="tile"><div class="tile-glyph">⚙</div><h3>Настройки</h3><p>Тема и цвет интерфейса.</p></div>
        </div>
        <div class="actions">
            <button class="app-btn" data-open="projects-folder">Открыть проекты</button>
            <button class="app-btn ghost" data-open="terminal">Открыть терминал</button>
        </div>`;
}

function aboutContent() {
    return `
        <p class="section-num">01 / пользователь</p>
        <h2>Обо мне</h2>
        <div class="avatar">ДК</div>
        <p>Мне 19 лет. Интересуюсь играми, технологиями и искусственным интеллектом. Учусь создавать собственные приложения и автоматизации с помощью AI — проверяю код, исправляю ошибки и добавляю своё.</p>
        <div class="grid">
            <div class="tile"><span class="card-tag">сейчас</span><h3>Учусь</h3><p>Frontend, API и работа с данными.</p></div>
            <div class="tile"><span class="card-tag">интерес</span><h3>Игры и AI</h3><p>Делаю то, во что интересно играть самому.</p></div>
            <div class="tile"><span class="card-tag">подход</span><h3>AI как помощник</h3><p>AI пишет, я проверяю и дорабатываю.</p></div>
        </div>`;
}

function skillsContent() {
    return `
        <p class="section-num">02 / установленное ПО</p>
        <h2>Навыки и технологии</h2>
        <p>Только то, что реально использовал в проектах.</p>
        <div class="grid">${SKILLS.map(function (s) {
            return '<div class="tile"><div class="tile-glyph">' + s[0] + '</div><h3>' + s[1] + '</h3><p>' + s[2] + '</p></div>';
        }).join("")}</div>`;
}

function projectsFolderContent() {
    return `
        <p class="section-num">03 / папка</p>
        <h2>Мои проекты</h2>
        <p>Двойной клик по файлу откроет разбор проекта. На телефоне — один тап.</p>
        <div class="file-grid">${PROJECTS.map(function (p) {
            return '<button class="file-item" data-open="project-' + p.num + '">' +
                '<img src="' + p.image + '" alt="' + p.title + '" loading="lazy">' +
                '<span>' + p.num + '. ' + p.title + '</span></button>';
        }).join("")}</div>`;
}

function projectContent(p) {
    return `
        <p class="section-num">// проект ${p.num}</p>
        <h2>${p.title}</h2>
        <img class="project-hero" src="${p.image}" alt="Скриншот: ${p.title}">
        <p>${p.short}</p>
        <div>${p.tags.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join("")}</div>
        <h4>Чему научился</h4><p>${p.learned}</p>
        <h4>Что изменил самостоятельно</h4><p>${p.changed}</p>
        <div class="actions">
            <a class="app-btn" href="${p.demo}" target="_blank" rel="noopener">Открыть ↗</a>
            <button class="app-btn ghost" data-open="projects-folder">Все проекты</button>
        </div>`;
}

function pathContent() {
    const steps = [
        ["01", "Первый сайт", "HTML, CSS, JavaScript и первый опыт с AI-помощником."],
        ["02", "Браузерная игра", "Функции, события, игровой цикл на Canvas."],
        ["03", "Трекер привычек", "JSON, localStorage, серии и прогресс."],
        ["04", "Облачный трекер", "Apps Script, таблица и Telegram-бот с общими данными."],
        ["05", "MovieMatch", "Python, Streamlit и внешнее API Кинопоиска."]
    ];
    return `
        <p class="section-num">04 / журнал</p>
        <h2>Мой путь</h2>
        <ul class="timeline">${steps.map(function (s) {
            return '<li><span class="step">' + s[0] + '</span><div><h3>' + s[1] + '</h3><p>' + s[2] + '</p></div></li>';
        }).join("")}</ul>`;
}

function goalsContent() {
    return `
        <p class="section-num">05 / планы</p>
        <h2>Следующие цели</h2>
        <p>Это планы, а не сделанные проекты.</p>
        <div class="grid">${GOALS.map(function (g) {
            return '<div class="tile"><div class="tile-glyph">' + g[0] + '</div><h3>' + g[1] + '</h3><p>' + g[2] + '</p></div>';
        }).join("")}</div>`;
}

function linksContent() {
    const items = PROJECTS.map(function (p) {
        return '<a class="app-btn ghost" href="' + p.demo + '" target="_blank" rel="noopener">' + p.num + '. ' + p.title + ' ↗</a>';
    });
    if (LINKS.github) items.push('<a class="app-btn ghost" href="' + LINKS.github + '" target="_blank" rel="noopener">GitHub ↗</a>');
    if (LINKS.telegram) items.push('<a class="app-btn ghost" href="' + LINKS.telegram + '" target="_blank" rel="noopener">Telegram ↗</a>');
    if (LINKS.email) items.push('<a class="app-btn ghost" href="' + LINKS.email + '">Почта</a>');
    return `
        <p class="section-num">06 / сеть</p>
        <h2>Мои ссылки</h2>
        <div class="actions">${items.join("")}</div>
        <p style="margin-top:18px">${LINKS.github ? "// профили добавлены" : "// GitHub и Telegram можно добавить в объект LINKS в js/app.js"}</p>`;
}

function terminalContent() {
    return `
        <div class="console" id="console-out"><span class="dim">D.K. OS [версия 2.0]</span>\n<span class="dim">Введите help, чтобы увидеть команды.</span>\n\n</div>
        <div class="console-input"><span>&gt;</span><input id="terminal-input" autocomplete="off" spellcheck="false" placeholder="команда..."></div>`;
}

function settingsContent() {
    return `
        <p class="section-num">// настройки системы</p>
        <h2>Внешний вид</h2>
        <div class="setting-row">
            <div><h3>Тема</h3><p style="margin:0">Светлая или тёмная. Выбор сохраняется.</p></div>
            <button class="mini-btn" id="settings-theme">Переключить</button>
        </div>
        <div class="setting-row">
            <div class="rgb-panel-compact">
                <p class="rgb-title">// цвет акцента</p>
                <div class="pick-square" id="pick-square">
                    <div class="sv-s"></div><div class="sv-v"></div><div class="pick-handle" id="pick-handle"></div>
                </div>
                <input type="range" id="hue" min="0" max="360" value="0" title="Оттенок">
                <input class="code-input" id="rgb-code" value="#0c0c0c" spellcheck="false">
            </div>
            <button class="mini-btn" id="rgb-reset">Сброс</button>
        </div>
        <div class="setting-row">
            <div><h3>Иконки</h3><p style="margin:0">Перетаскивайте их мышкой. Положение сохраняется.</p></div>
            <button class="mini-btn" id="icons-reset">Сбросить</button>
        </div>`;
}

const APPS = {
    welcome: { title: "readme.txt", glyph: "≡", build: welcomeContent },
    about: { title: "Обо мне", glyph: "DK", build: aboutContent },
    skills: { title: "Навыки", glyph: "{}", build: skillsContent },
    "projects-folder": { title: "Проекты", glyph: "▤", build: projectsFolderContent },
    "project-01": { title: "01 — Мой первый сайт", build: function () { return projectContent(PROJECTS[0]); } },
    "project-02": { title: "02 — NEON DEPTHS", build: function () { return projectContent(PROJECTS[1]); } },
    "project-03": { title: "03 — Habit RPG", build: function () { return projectContent(PROJECTS[2]); } },
    "project-04": { title: "04 — Telegram Smart Tasks", build: function () { return projectContent(PROJECTS[3]); } },
    "project-05": { title: "05 — MovieMatch", glyph: "▶", build: function () { return projectContent(PROJECTS[4]); } },
    path: { title: "Мой путь", glyph: "↗", build: pathContent },
    goals: { title: "Следующие цели", glyph: "◎", build: goalsContent },
    links: { title: "Ссылки", glyph: "@", build: linksContent },
    terminal: { title: "Терминал", glyph: ">_", build: terminalContent, onMount: initTerminal },
    settings: { title: "Настройки", glyph: "⚙", build: settingsContent, onMount: initSettings }
};

const DESKTOP_ICONS = ["welcome", "about", "skills", "projects-folder", "path", "goals", "links", "terminal", "settings", "project-05"];

/* ---------- Окна ---------- */
const layers = $("windows");
const taskButtons = $("task-buttons");
const openWindows = new Map();
let zTop = 20;
let cascade = 0;

function focusWindow(id) {
    const rec = openWindows.get(id);
    if (!rec) return;
    rec.el.style.zIndex = ++zTop;
    document.querySelectorAll(".window").forEach(function (w) { w.classList.toggle("active", w === rec.el); });
    taskButtons.querySelectorAll(".task-btn").forEach(function (b) { b.classList.toggle("active", b.dataset.win === id); });
}

function openApp(id) {
    const app = APPS[id];
    if (!app) return;
    sound("open");
    $("start-menu").hidden = true;
    if (openWindows.has(id)) {
        const rec = openWindows.get(id);
        rec.el.classList.remove("minimized");
        focusWindow(id);
        return;
    }

    const el = document.createElement("div");
    el.className = "window";
    el.dataset.id = id;
    el.innerHTML =
        '<div class="win-title"><span class="win-title-text">' + app.title + '</span>' +
        '<button class="win-btn" data-act="min" title="Свернуть">−</button>' +
        '<button class="win-btn" data-act="close" title="Закрыть">×</button></div>' +
        '<div class="win-body">' + app.build() + '</div>';
    layers.appendChild(el);

    const offset = (cascade++ % 6) * 26;
    const maxX = Math.max(4, layers.clientWidth - el.offsetWidth - 8);
    const maxY = Math.max(4, layers.clientHeight - el.offsetHeight - 8);
    el.style.left = Math.min((window.innerWidth < 760 ? 8 : 230) + offset, maxX) + "px";
    el.style.top = Math.min(30 + offset, maxY) + "px";

    el.querySelector(".win-title").addEventListener("pointerdown", function (e) {
        if (e.target.closest(".win-btn")) return;
        focusWindow(id);
        const rect = layers.getBoundingClientRect();
        const startX = e.clientX, startY = e.clientY;
        const x0 = el.offsetLeft, y0 = el.offsetTop;
        this.setPointerCapture(e.pointerId);
        function move(ev) {
            const nx = Math.max(0, Math.min(x0 + ev.clientX - startX, rect.width - el.offsetWidth));
            const ny = Math.max(0, Math.min(y0 + ev.clientY - startY, rect.height - el.offsetHeight));
            el.style.left = nx + "px";
            el.style.top = ny + "px";
        }
        function up() {
            this.removeEventListener("pointermove", move);
            this.removeEventListener("pointerup", up);
        }
        this.addEventListener("pointermove", move);
        this.addEventListener("pointerup", up);
    });

    el.querySelectorAll(".win-btn").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (btn.dataset.act === "close") { sound("close"); closeWindow(id); }
            else {
                sound("close");
                el.classList.add("minimized");
                taskButtons.querySelector('[data-win="' + id + '"]').classList.remove("active");
            }
        });
    });

    const taskBtn = document.createElement("button");
    taskBtn.className = "task-btn active";
    taskBtn.dataset.win = id;
    taskBtn.textContent = app.title;
    taskBtn.addEventListener("click", function () {
        const rec = openWindows.get(id);
        if (!rec) return;
        if (rec.el.classList.contains("minimized")) {
            rec.el.classList.remove("minimized");
            focusWindow(id);
        } else if (rec.el.classList.contains("active")) {
            rec.el.classList.add("minimized");
            taskBtn.classList.remove("active");
        } else {
            focusWindow(id);
        }
    });
    taskButtons.appendChild(taskBtn);

    openWindows.set(id, { el: el, title: app.title });
    focusWindow(id);
    if (app.onMount) app.onMount(el);
}

function closeWindow(id) {
    const rec = openWindows.get(id);
    if (!rec) return;
    rec.el.remove();
    const btn = taskButtons.querySelector('[data-win="' + id + '"]');
    if (btn) btn.remove();
    openWindows.delete(id);
}

/* ---------- Иконки рабочего стола и меню ---------- */
function renderDesktop() {
    $("desktop-icons").innerHTML = DESKTOP_ICONS.map(function (id) {
        const app = APPS[id];
        return '<button class="desktop-icon" data-open="' + id + '" title="Открыть: ' + app.title + '">' +
            '<span class="desktop-icon-glyph">' + (app.glyph || "▤") + '</span>' +
            '<span class="desktop-icon-label">' + app.title + '</span></button>';
    }).join("");

    $("start-apps").innerHTML = DESKTOP_ICONS.map(function (id) {
        const app = APPS[id];
        return '<button class="start-item" data-open="' + id + '"><span class="glyph">' +
            (app.glyph || "▤") + '</span>' + app.title + '</button>';
    }).join("");
}

/* ---------- Перетаскивание иконок ---------- */
const ICON_POS_KEY = "dkos-icon-pos-v2";
let lastIconDrag = 0;

function iconPositions() {
    try { return JSON.parse(localStorage.getItem(ICON_POS_KEY) || "{}"); } catch (e) { return {}; }
}

function saveIconPositions() {
    const data = {};
    document.querySelectorAll(".desktop-icon").forEach(function (el) {
        data[el.dataset.open] = {
            x: Math.round(parseFloat(el.style.left) || 0),
            y: Math.round(parseFloat(el.style.top) || 0)
        };
    });
    try { localStorage.setItem(ICON_POS_KEY, JSON.stringify(data)); } catch (e) {}
}

function clampIcon(el, x, y) {
    const box = $("desktop-icons");
    return {
        x: Math.max(0, Math.min(x, box.clientWidth - el.offsetWidth)),
        y: Math.max(0, Math.min(y, box.clientHeight - el.offsetHeight))
    };
}

function placeIcons() {
    const box = $("desktop-icons");
    const saved = iconPositions();
    const icons = Array.prototype.slice.call(box.querySelectorAll(".desktop-icon"));

    // Исходная раскладка задаётся явно: на широком экране два столбца,
    // на узком — одна горизонтальная строка. Не зависит от flex-потока.
    const twoColumns = box.clientWidth >= 200 && box.clientHeight >= 300;
    const perColumn = twoColumns ? Math.ceil(icons.length / 2) : icons.length;
    const flow = icons.map(function (el, i) {
        if (twoColumns) {
            return { x: i >= perColumn ? 112 : 0, y: (i % perColumn) * 84 };
        }
        return { x: i * 102, y: 0 };
    });

    icons.forEach(function (el, i) {
        const pos = saved[el.dataset.open] || flow[i];
        const fixed = clampIcon(el, pos.x, pos.y);
        el.style.left = fixed.x + "px";
        el.style.top = fixed.y + "px";
        el.classList.add("placed");
    });
}

function resetIconPositions() {
    try { localStorage.removeItem(ICON_POS_KEY); } catch (e) {}
    const box = $("desktop-icons");
    box.querySelectorAll(".desktop-icon").forEach(function (el) {
        el.classList.remove("placed");
        el.style.left = "";
        el.style.top = "";
    });
    void box.offsetHeight;
    placeIcons();
}

function initIconDrag() {
    document.querySelectorAll(".desktop-icon").forEach(function (el) {
        el.addEventListener("pointerdown", function (e) {
            if (e.button !== 0) return;
            const x0 = el.offsetLeft, y0 = el.offsetTop;
            const sx = e.clientX, sy = e.clientY;
            let moved = false;
            try { el.setPointerCapture(e.pointerId); } catch (err) {}

            function move(ev) {
                if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
                if (!moved) { moved = true; el.classList.add("dragging"); }
                const fixed = clampIcon(el, x0 + ev.clientX - sx, y0 + ev.clientY - sy);
                el.style.left = fixed.x + "px";
                el.style.top = fixed.y + "px";
            }
            function up() {
                el.removeEventListener("pointermove", move);
                el.removeEventListener("pointerup", up);
                el.classList.remove("dragging");
                if (moved) { lastIconDrag = Date.now(); saveIconPositions(); }
            }
            el.addEventListener("pointermove", move);
            el.addEventListener("pointerup", up);
        });
    });
}

window.addEventListener("resize", function () {
    document.querySelectorAll(".desktop-icon").forEach(function (el) {
        const fixed = clampIcon(el, el.offsetLeft, el.offsetTop);
        el.style.left = fixed.x + "px";
        el.style.top = fixed.y + "px";
    });
});

document.addEventListener("dblclick", function (e) {
    if (Date.now() - lastIconDrag < 300) return;
    const el = e.target.closest("[data-open]");
    if (el) openApp(el.dataset.open);
});
document.addEventListener("touchend", function (e) {
    if (Date.now() - lastIconDrag < 300) return;
    const el = e.target.closest("[data-open]");
    if (el) { e.preventDefault(); openApp(el.dataset.open); }
});
document.addEventListener("click", function (e) {
    if (Date.now() - lastIconDrag < 300) return;
    sound("click");
    const el = e.target.closest("[data-open]");
    if (e.detail > 1 && el) return; // dblclick обработает сам
    if (el && e.pointerType === "touch") return;
    if (el && e.target.closest(".desktop-icon")) return; // только по двойному клику
    if (el) openApp(el.dataset.open);

    if (!e.target.closest("#start-menu") && !e.target.closest("#start-btn")) {
        $("start-menu").hidden = true;
    }
});
document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && document.activeElement.matches("[data-open]")) {
        openApp(document.activeElement.dataset.open);
    }
});

$("start-btn").addEventListener("click", function (e) {
    e.stopPropagation();
    sound("click");
    $("start-menu").hidden = !$("start-menu").hidden;
});

document.addEventListener("mouseover", function (e) {
    if (!e.target.closest("button, a, .desktop-icon, .file-item, .task-btn")) return;
    sound("hover");
});

layers.addEventListener("scroll", function () { sound("scroll"); }, true);

function updateClock() {
    $("clock").textContent = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}
updateClock();
setInterval(updateClock, 20000);

/* ---------- Терминал ---------- */
function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

function initTerminal(win) {
    const out = win.querySelector("#console-out");
    const input = win.querySelector("#terminal-input");
    function print(text, cls) {
        out.innerHTML += '<span class="' + (cls || "") + '">' + text + "</span>\n";
        out.scrollTop = out.scrollHeight;
    }
    function run(raw) {
        const line = raw.trim();
        print('<span class="cmd">&gt; ' + esc(line) + "</span>");
        if (!line) return;
        const parts = line.split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const arg = parts.slice(1).join(" ");

        if (cmd === "help") {
            print("доступные команды:");
            print("  about        — о разработчике");
            print("  skills       — технологии");
            print("  projects     — список проектов");
            print("  open <n>     — открыть проект 1..4 или папку проектов");
            print("  theme        — переключить тему");
            print("  whoami       — кто я");
            print("  clear        — очистить экран");
        } else if (cmd === "about" || cmd === "whoami") {
            print("Данил Кольцов · начинающий AI-разработчик · 19 лет");
        } else if (cmd === "skills") {
            print(SKILLS.map(function (s) { return "  " + s[1]; }).join("\n"));
        } else if (cmd === "projects") {
            print(PROJECTS.map(function (p) { return "  " + p.num + ". " + p.title; }).join("\n"));
        } else if (cmd === "open") {
            const target = "project-" + arg.padStart(2, "0");
            if (arg && APPS[target]) openApp(target);
            else if (arg === "projects" || !arg) openApp("projects-folder");
            else print("неизвестный проект. попробуйте: open 1", "dim");
        } else if (cmd === "theme") {
            toggleTheme();
            print("тема переключена");
        } else if (cmd === "clear") {
            out.innerHTML = "";
        } else if (cmd === "exit") {
            closeWindow("terminal");
        } else {
            print("команда не найдена: " + esc(cmd) + " (help — список команд)", "dim");
        }
    }
    input.addEventListener("keydown", function (e) {
        if (e.key.length === 1 || e.key === "Backspace") sound("key");
        if (e.key === "Enter") {
            const value = input.value;
            input.value = "";
            sound("click");
            run(value);
        }
    });
    input.focus();
}

/* ---------- Тема и RGB ---------- */
const themeToggle = $("theme-toggle");
themeToggle.addEventListener("click", toggleTheme);

function toggleTheme() {
    document.body.classList.toggle("dark");
    try { localStorage.setItem("dkos-theme", document.body.classList.contains("dark") ? "dark" : "light"); } catch (e) {}
    if (typeof active !== "undefined" && active) applyPaletteFromHSV();
    const btn = $("settings-theme");
    if (btn) btn.textContent = document.body.classList.contains("dark") ? "Светлая" : "Тёмная";
}

(function initTheme() {
    try {
        const saved = localStorage.getItem("dkos-theme");
        if (saved === "light") document.body.classList.remove("dark");
        if (saved === "dark") document.body.classList.add("dark");
    } catch (e) {}
})();

const overlay = $("rgb-overlay");
const hsv = { h: 0, s: 1, v: 1 };
let active = false;
let dragging = false;

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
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
    const solid = "#" + toHex(r) + toHex(g) + toHex(b);
    const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    root.style.setProperty("--accent", solid);
    root.style.setProperty("--accent-text", brightness > 0.55 ? "#0c0c0c" : "#ffffff");
    root.style.setProperty("--glow", "rgba(" + r + "," + g + "," + b + ",0.22)");
    root.style.setProperty("--dot", "rgba(" + r + "," + g + "," + b + ",0.10)");
    overlay.style.background = solid;
    overlay.style.opacity = "0.35";
}
function syncPickerUI() {
    const sq = $("pick-square");
    if (!sq) return;
    const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
    const solid = "#" + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
    sq.style.background = "hsl(" + hsv.h + ",100%,50%)";
    $("pick-handle").style.left = (hsv.s * sq.clientWidth) + "px";
    $("pick-handle").style.top = ((1 - hsv.v) * sq.clientHeight) + "px";
    $("rgb-code").value = solid.toUpperCase();
    $("hue").value = hsv.h;
}
function applyPaletteFromHSV() {
    const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
    paintSite(rgb.r, rgb.g, rgb.b);
    syncPickerUI();
}

function initSettings(win) {
    const sq = win.querySelector("#pick-square");
    const hue = win.querySelector("#hue");
    const code = win.querySelector("#rgb-code");
    const themeBtn = win.querySelector("#settings-theme");
    themeBtn.textContent = document.body.classList.contains("dark") ? "Светлая" : "Тёмная";
    themeBtn.addEventListener("click", toggleTheme);

    function fromEvent(e) {
        const rect = sq.getBoundingClientRect();
        hsv.s = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        hsv.v = 1 - clamp((e.clientY - rect.top) / rect.height, 0, 1);
    }
    sq.addEventListener("pointerdown", function (e) {
        dragging = true; active = true;
        this.setPointerCapture(e.pointerId);
        fromEvent(e); applyPaletteFromHSV();
    });
    sq.addEventListener("pointermove", function (e) { if (dragging) { fromEvent(e); applyPaletteFromHSV(); } });
    sq.addEventListener("pointerup", function () { dragging = false; });
    hue.addEventListener("input", function () { hsv.h = Number(hue.value); active = true; applyPaletteFromHSV(); });
    code.addEventListener("change", function () {
        const m = code.value.trim().match(/^#?([0-9a-f]{6})$/i);
        if (m) {
            const h = rgbToHsv(parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16));
            hsv.h = h.h; hsv.s = h.s; hsv.v = h.v; active = true;
        }
        applyPaletteFromHSV();
    });
    win.querySelector("#rgb-reset").addEventListener("click", function () {
        const root = document.documentElement;
        ["--accent", "--accent-text", "--glow", "--dot"].forEach(function (p) { root.style.removeProperty(p); });
        overlay.style.opacity = "0";
        const computed = getComputedStyle(root).getPropertyValue("--accent").trim();
        const m = computed.match(/#([0-9a-fA-F]{6})/);
        const h = rgbToHsv(m ? parseInt(m[1].slice(0, 2), 16) : 12, m ? parseInt(m[1].slice(2, 4), 16) : 12, m ? parseInt(m[1].slice(4, 6), 16) : 12);
        hsv.h = h.h; hsv.s = h.s; hsv.v = h.v; active = false;
        syncPickerUI();
    });
    win.querySelector("#icons-reset").addEventListener("click", function () {
        resetIconPositions();
        sound("toggle");
    });
    syncPickerUI();
}

/* ---------- Старт ---------- */
/* ---------- Загрузочный экран: плавное скрытие задано в CSS ---------- */
const bootScreen = $("boot-screen");
setTimeout(function () {
    if (bootScreen && bootScreen.parentNode) bootScreen.remove();
}, 2800);

/* ---------- Падающие частицы на фоне рабочего стола ---------- */
function spawnParticles() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const desktop = $("desktop");
    for (let i = 0; i < 20; i++) {
        const p = document.createElement("span");
        p.className = "particle" + (Math.random() < 0.4 ? " circle" : "");
        const size = 4 + Math.random() * 7;
        p.style.width = size + "px";
        p.style.height = (size * (0.6 + Math.random() * 1.4)) + "px";
        p.style.left = (Math.random() * 100) + "%";
        p.style.setProperty("--sway", Math.round(Math.random() * 160 - 80) + "px");
        const duration = 14 + Math.random() * 18;
        p.style.animationDuration = duration + "s";
        p.style.animationDelay = (-Math.random() * duration) + "s";
        desktop.appendChild(p);
    }
}

renderDesktop();
placeIcons();
initIconDrag();
spawnParticles();
openApp("welcome");

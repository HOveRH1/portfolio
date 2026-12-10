const HABITS_SHEET = 'Habits';
const CHECKS_SHEET = 'Checks';
const HISTORY_DAYS = 14;

const CATEGORIES = [
  {
    key: 'health', label: 'Здоровье', icon: '💚', color: '#34d399',
    words: ['заряд', 'спорт', 'бег', 'прогул', 'сон', 'спать', 'кровать',
      'вод', 'пита', 'трениров', 'йог', 'медитац', 'отжим', 'плаван',
      'здоров', 'витамин', 'диет', 'шаг', 'физ', 'вес', 'завтрак']
  },
  {
    key: 'study', label: 'Учёба', icon: '📚', color: '#60a5fa',
    words: ['учеб', 'книг', 'чита', 'курс', 'лекц', 'урок', 'дз',
      'экзамен', 'язык', 'англий', 'english', 'повтор', 'конспект',
      'унвер', 'вуз', 'задач', 'зубр']
  },
  {
    key: 'work', label: 'Работа', icon: '💼', color: '#a78bfa',
    words: ['работ', 'проект', 'дедлайн', 'отчет', 'отчёт', 'встреч',
      'почт', 'менедж', 'код', 'программ', 'разработ', 'клиент',
      'офис', 'босс', 'резюме', 'собеседован']
  },
  {
    key: 'rest', label: 'Отдых', icon: '☕', color: '#fbbf24',
    words: ['отдых', 'сериал', 'фильм', 'кино', 'игр', 'кофе', 'чай',
      'леж', 'валя', 'парк', 'поход', 'отпуск', 'релакс', 'массаж',
      'спа', 'вечер']
  },
  {
    key: 'relations', label: 'Отношения', icon: '🤝', color: '#fb7185',
    words: ['друг', 'семь', 'мам', 'пап', 'жен', 'муж', 'ребен', 'ребён',
      'звон', 'позвон', 'свидан', 'общ', 'люб', 'поздрав', 'гост',
      'обнять']
  },
  {
    key: 'growth', label: 'Развитие', icon: '🌱', color: '#22d3ee',
    words: ['разви', 'навык', 'себе', 'план', 'цель', 'рефлекс',
      'дневник', 'тренинг', 'мастер', 'практик', 'улучш', 'привыч',
      'сам', 'журнал']
  },
  {
    key: 'creative', label: 'Творчество', icon: '🎨', color: '#f97316',
    words: ['твор', 'рис', 'музык', 'гитар', 'пиан', 'фото', 'видео',
      'писат', 'стих', 'иде', 'дизайн', 'леп', 'плет', 'ecraft',
      'плейлист']
  },
  {
    key: 'finance', label: 'Финансы', icon: '💰', color: '#84cc16',
    words: ['деньг', 'бюджет', 'сбереж', 'коп', 'инвест', 'акци',
      'трат', 'расход', 'доход', 'зарплат', 'счет', 'счёт', 'налог',
      'крипт', 'финанс']
  }
];

/* ---------- Инициализация ---------- */

function setupProject() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  PropertiesService
    .getScriptProperties()
    .setProperty('SPREADSHEET_ID', ss.getId());

  let habits = ss.getSheetByName(HABITS_SHEET);
  if (!habits) {
    habits = ss.insertSheet(HABITS_SHEET);
    habits.appendRow(['id', 'name', 'active', 'created_at']);
  }

  let checks = ss.getSheetByName(CHECKS_SHEET);
  if (!checks) {
    checks = ss.insertSheet(CHECKS_SHEET);
    checks.appendRow(['habit_id', 'date', 'done']);
  }

  ensureCategoryColumn_();

  return 'Готово. Таблицы Habits и Checks настроены.';
}

function getDB_() {
  const id = PropertiesService
    .getScriptProperties()
    .getProperty('SPREADSHEET_ID');
  return SpreadsheetApp.openById(id);
}

/* ---------- Категории ---------- */

function guessCategory_(name) {
  const n = String(name || '').toLowerCase();

  for (let i = 0; i < CATEGORIES.length; i++) {
    const words = CATEGORIES[i].words;
    for (let j = 0; j < words.length; j++) {
      if (n.indexOf(words[j]) !== -1) return CATEGORIES[i].key;
    }
  }

  return 'growth';
}

function normalizeCategory_(value, name) {
  const raw = String(value || '').trim().toLowerCase();

  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    if (
      raw === c.key ||
      raw === c.label.toLowerCase() ||
      raw === c.icon
    ) {
      return c.key;
    }
  }

  return guessCategory_(name);
}

function categoryLabel_(key) {
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].key === key) return CATEGORIES[i].label;
  }
  return 'Развитие';
}

// Добавляем столбец category к старой версии таблицы (миграция)
function ensureCategoryColumn_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('CATEGORY_MIGRATED') === '1') return;

  const sheet = getDB_().getSheetByName(HABITS_SHEET);
  const header = sheet
    .getRange(1, 1, 1, sheet.getLastColumn())
    .getValues()[0];

  if (header.indexOf('category') === -1) {
    const col = header.length + 1;
    sheet.getRange(1, col).setValue('category');

    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      sheet
        .getRange(i + 1, col)
        .setValue(guessCategory_(String(rows[i][1])));
    }
  }

  props.setProperty('CATEGORY_MIGRATED', '1');
}

/* ---------- Работа с датами ---------- */

function today_() {
  const db = getDB_();
  return Utilities.formatDate(
    new Date(),
    db.getSpreadsheetTimeZone(),
    'yyyy-MM-dd'
  );
}

function shiftDay_(key, delta) {
  const p = String(key).split('-').map(Number);
  const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  d.setUTCDate(d.getUTCDate() + delta);
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}

function weekday_(key) {
  const p = String(key).split('-').map(Number);
  const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  return ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][d.getUTCDay()];
}

function normalizeDate_(value, timezone) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, timezone, 'yyyy-MM-dd');
  }
  return String(value).trim();
}

/* ---------- Чтение данных ---------- */

function readData_() {
  ensureCategoryColumn_();

  const db = getDB_();
  const timezone = db.getSpreadsheetTimeZone();

  const habits = db
    .getSheetByName(HABITS_SHEET)
    .getDataRange()
    .getValues()
    .slice(1)
    .filter(row => row[2] === true)
    .map(row => ({
      id: String(row[0]),
      name: String(row[1]),
      createdAt: row[3],
      category: normalizeCategory_(row[4], String(row[1]))
    }));

  const checks = db
    .getSheetByName(CHECKS_SHEET)
    .getDataRange()
    .getValues()
    .slice(1);

  return { timezone, habits, checks };
}

function buildDoneMap_(checks, timezone, activeIds) {
  const valid = {};
  activeIds.forEach(id => { valid[id] = true; });

  const byDate = {};

  checks.forEach(row => {
    if (row[2] !== true) return;

    const id = String(row[0]);
    if (!valid[id]) return;

    const key = normalizeDate_(row[1], timezone);
    if (!byDate[key]) byDate[key] = {};
    byDate[key][id] = true;
  });

  return byDate;
}

function countFor_(byDate, key) {
  return byDate[key] ? Object.keys(byDate[key]).length : 0;
}

/* ---------- Привычки на сегодня ---------- */

function getHabits() {
  const data = readData_();
  const byDate = buildDoneMap_(
    data.checks,
    data.timezone,
    data.habits.map(h => h.id)
  );
  const date = today_();
  const done = byDate[date] || {};

  return data.habits.map(h => ({
    id: h.id,
    name: h.name,
    category: h.category,
    done: !!done[h.id]
  }));
}

function getDashboard() {
  return {
    habits: getHabits(),
    stats: getStats()
  };
}

/* ---------- Статистика, стрики, колесо баланса ---------- */

function getStats() {
  const data = readData_();
  const ids = data.habits.map(h => h.id);
  const byDate = buildDoneMap_(data.checks, data.timezone, ids);

  const today = today_();
  const total = data.habits.length;

  const days = [];
  for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
    const key = shiftDay_(today, -i);
    const count = countFor_(byDate, key);
    days.push({
      date: key,
      label: weekday_(key),
      short: key.slice(8) + '.' + key.slice(5, 7),
      count: count,
      percent: total ? Math.round(count / total * 100) : 0,
      perfect: total > 0 && count === total
    });
  }

  function currentStreak_(predicate) {
    let cursor = today;
    if (!predicate(cursor)) cursor = shiftDay_(cursor, -1);

    let streak = 0;
    let guard = 0;
    while (predicate(cursor) && guard < 3650) {
      streak++;
      cursor = shiftDay_(cursor, -1);
      guard++;
    }
    return streak;
  }

  function bestStreak_(predicate) {
    const keys = Object.keys(byDate)
      .filter(predicate)
      .sort();

    let best = 0;
    let run = 0;
    let prev = null;

    keys.forEach(key => {
      if (prev && shiftDay_(prev, 1) === key) run++;
      else run = 1;
      if (run > best) best = run;
      prev = key;
    });

    return best;
  }

  const anyDone_ = key => countFor_(byDate, key) > 0;
  const allDone_ = key => total > 0 && countFor_(byDate, key) === total;

  const streak = currentStreak_(anyDone_);
  const bestStreak = Math.max(bestStreak_(anyDone_), streak);

  const perHabit = data.habits.map(h => {
    const doneOn_ = key => !!(byDate[key] && byDate[key][h.id]);
    const cur = currentStreak_(doneOn_);

    let done7 = 0;
    for (let i = 0; i < 7; i++) {
      if (doneOn_(shiftDay_(today, -i))) done7++;
    }

    return {
      id: h.id,
      name: h.name,
      category: h.category,
      streak: cur,
      best: Math.max(bestStreak_(doneOn_), cur),
      done7: done7
    };
  });

  function rate_(period) {
    let done = 0;
    for (let i = 0; i < period; i++) {
      done += countFor_(byDate, shiftDay_(today, -i));
    }
    return total ? Math.round(done / (period * total) * 100) : 0;
  }

  const totalDone = Object.keys(byDate)
    .reduce((sum, key) => sum + countFor_(byDate, key), 0);

  let perfect30 = 0;
  for (let i = 0; i < 30; i++) {
    if (allDone_(shiftDay_(today, -i))) perfect30++;
  }

  /* Колесо баланса: оценка сферы = выполнено за 7 дней / (7 * число привычек) */
  const wheel = CATEGORIES.map(cat => {
    const items = data.habits.filter(h => h.category === cat.key);

    let done7 = 0;
    let sphereStreak = 0;

    items.forEach(h => {
      const doneOn_ = key => !!(byDate[key] && byDate[key][h.id]);
      for (let i = 0; i < 7; i++) {
        if (doneOn_(shiftDay_(today, -i))) done7++;
      }
      const cur = currentStreak_(doneOn_);
      if (cur > sphereStreak) sphereStreak = cur;
    });

    const max = items.length * 7;

    return {
      key: cat.key,
      label: cat.label,
      icon: cat.icon,
      color: cat.color,
      habits: items.length,
      done7: done7,
      score: max ? Math.round(done7 / max * 100) : 0,
      streak: sphereStreak
    };
  });

  const balanceScore = Math.round(
    wheel.reduce((sum, w) => sum + w.score, 0) / wheel.length
  );

  const weakest = wheel.reduce((min, w) =>
    w.score < min.score ? w : min, wheel[0]
  );

  return {
    date: today,
    totalHabits: total,
    todayDone: countFor_(byDate, today),
    percentToday: total ? Math.round(countFor_(byDate, today) / total * 100) : 0,
    streak: streak,
    bestStreak: bestStreak,
    rate7: rate_(7),
    rate30: rate_(30),
    totalDone: totalDone,
    perfect30: perfect30,
    days: days,
    habits: perHabit,
    wheel: wheel,
    balanceScore: balanceScore,
    weakest: {
      key: weakest.key,
      label: weakest.label,
      score: weakest.score
    }
  };
}

/* ---------- Действия ---------- */

function clearTodayChecks_(sheet, rows, id, date, timezone) {
  for (let i = rows.length - 1; i >= 1; i--) {
    if (
      String(rows[i][0]) === String(id) &&
      normalizeDate_(rows[i][1], timezone) === date &&
      rows[i][2] === true
    ) {
      sheet.deleteRow(i + 1);
    }
  }
}

function toggleHabit(id) {
  const db = getDB_();
  const timezone = db.getSpreadsheetTimeZone();
  const sheet = db.getSheetByName(CHECKS_SHEET);
  const rows = sheet.getDataRange().getValues();
  const date = today_();

  for (let i = 1; i < rows.length; i++) {
    if (
      String(rows[i][0]) === String(id) &&
      normalizeDate_(rows[i][1], timezone) === date &&
      rows[i][2] === true
    ) {
      clearTodayChecks_(sheet, rows, id, date, timezone);
      return getDashboard();
    }
  }

  sheet.appendRow([id, date, true]);
  return getDashboard();
}

function addHabit(name, category) {
  name = String(name || '').trim();
  if (!name) throw new Error('Введите название');

  ensureCategoryColumn_();

  const sheet = getDB_().getSheetByName(HABITS_SHEET);
  sheet.appendRow([
    'H' + Date.now(),
    name,
    true,
    new Date(),
    normalizeCategory_(category, name)
  ]);

  return getDashboard();
}

function renameHabit(id, name) {
  name = String(name || '').trim();
  if (!name) throw new Error('Введите название');

  const sheet = getDB_().getSheetByName(HABITS_SHEET);
  const rows = sheet.getDataRange().getValues();

  for (let i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][0]) === String(id)) {
      sheet.getRange(i + 1, 2).setValue(name);
      return getDashboard();
    }
  }

  throw new Error('Привычка не найдена');
}

function setHabitCategory(id, category) {
  ensureCategoryColumn_();

  const sheet = getDB_().getSheetByName(HABITS_SHEET);
  const rows = sheet.getDataRange().getValues();

  for (let i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][0]) === String(id)) {
      sheet.getRange(i + 1, 5).setValue(normalizeCategory_(category, ''));
      return getDashboard();
    }
  }

  throw new Error('Привычка не найдена');
}

// Мягкое удаление: история выполнений сохраняется
function deleteHabit(id) {
  const sheet = getDB_().getSheetByName(HABITS_SHEET);
  const rows = sheet.getDataRange().getValues();

  for (let i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][0]) === String(id)) {
      sheet.getRange(i + 1, 3).setValue(false);
      return getDashboard();
    }
  }

  throw new Error('Привычка не найдена');
}

/* ---------- Web app ---------- */

function doGet() {
  return HtmlService
    .createHtmlOutputFromFile('Index')
    .setTitle('Smart Tracker');
}

/* ---------- Telegram ---------- */

function telegramToken_() {
  return PropertiesService
    .getScriptProperties()
    .getProperty('TELEGRAM_TOKEN');
}

function sendTelegram_(chatId, text) {
  UrlFetchApp.fetch(
    `https://api.telegram.org/bot${telegramToken_()}/sendMessage`,
    {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        chat_id: chatId,
        text: text
      })
    }
  );
}

function hasSeenTelegramUpdate_(updateId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cache = CacheService.getScriptCache();
    const key = 'telegram_update_' + updateId;
    if (cache.get(key)) return true;
    cache.put(key, '1', 21600);
    return false;
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  try {
    const update = JSON.parse(e.postData.contents);

    if (hasSeenTelegramUpdate_(update.update_id)) {
      return HtmlService.createHtmlOutput('ok');
    }
    if (!update.message) {
      return HtmlService.createHtmlOutput('ok');
    }

    const chatId = update.message.chat.id;
    const text = String(update.message.text || '').trim();

    if (text === '/start') {
      sendTelegram_(
        chatId,
        '🔥 Smart Tracker\n\n' +
        '/list — список на сегодня\n' +
        '/add текст — добавить привычку\n' +
        '/done номер — выполнить / снять\n' +
        '/stats — статистика и стрик\n' +
        '/wheel — колесо баланса\n' +
        '/ai — экспорт для AI'
      );
    }

    else if (text === '/list') {
      sendHabitList_(chatId);
    }

    else if (text.startsWith('/add ')) {
      const name = text.substring(5).trim();
      addHabit(name);
      sendTelegram_(
        chatId,
        '✅ Добавлено в «' + categoryLabel_(guessCategory_(name)) +
        '»:\n' + name
      );
    }

    else if (text.startsWith('/done ')) {
      const number = Number(text.substring(6).trim());
      toggleHabitByNumber_(number);
      sendHabitList_(chatId);
    }

    else if (text === '/stats') {
      sendTelegram_(chatId, statsForTelegram_());
    }

    else if (text === '/wheel') {
      sendTelegram_(chatId, wheelForTelegram_());
    }

    else if (text === '/ai') {
      sendTelegram_(chatId, exportForAI());
    }

    else {
      sendTelegram_(chatId, 'Не понимаю команду.\nИспользуйте /start');
    }
  } catch (error) {
    console.error(error.stack || error);
  }

  return HtmlService.createHtmlOutput('ok');
}

function sendHabitList_(chatId) {
  const habits = getHabits();
  if (habits.length === 0) {
    sendTelegram_(chatId, 'Список пока пуст.');
    return;
  }

  const stats = getStats();
  const streaks = {};
  stats.habits.forEach(h => { streaks[h.id] = h.streak; });

  let text = '🔥 Сегодня\n\n';
  habits.forEach((habit, index) => {
    const cat = CATEGORIES.filter(c => c.key === habit.category)[0];
    const icon = cat ? cat.icon : '🌱';
    text +=
      (habit.done ? '✅' : '⬜') + ' ' +
      (index + 1) + '. ' + icon + ' ' + habit.name +
      (streaks[habit.id] ? ' · 🔥' + streaks[habit.id] : '') + '\n';
  });
  text +=
    '\nВыполнено: ' + stats.todayDone + '/' + stats.totalHabits +
    '\n/done номер · /wheel';

  sendTelegram_(chatId, text);
}

function toggleHabitByNumber_(number) {
  const habits = getHabits();
  if (!number || number < 1 || number > habits.length) {
    throw new Error('Нет такой привычки');
  }
  return toggleHabit(habits[number - 1].id);
}

function statsForTelegram_() {
  const s = getStats();
  return (
    '📊 Статистика\n\n' +
    '🔥 Текущий стрик: ' + s.streak + ' дн.\n' +
    '🏆 Лучший стрик: ' + s.bestStreak + ' дн.\n' +
    '📅 Сегодня: ' + s.todayDone + '/' + s.totalHabits +
    ' (' + s.percentToday + '%)\n' +
    '📈 7 дней: ' + s.rate7 + '% · 30 дней: ' + s.rate30 + '%\n' +
    '✅ Всего выполнений: ' + s.totalDone + '\n' +
    '💯 Идеальных дней за 30: ' + s.perfect30 + '\n' +
    '🎯 Баланс: ' + s.balanceScore + '/100'
  );
}

function wheelForTelegram_() {
  const s = getStats();
  let text = '🎯 Колесо баланса\n\n';

  s.wheel.forEach(w => {
    const filled = Math.round(w.score / 10);
    const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);
    text +=
      w.icon + ' ' + w.label + ' ' + bar + ' ' + w.score + '%' +
      (w.habits ? ' (' + w.habits + ')' : '') + '\n';
  });

  text +=
    '\nСбалансированность: ' + s.balanceScore + '/100' +
    '\nСлабое место: ' + s.weakest.label +
    ' — начните с одной привычки в этой сфере.';

  return text;
}

function checkTelegramWebhook() {
  const token = telegramToken_();
  const response = UrlFetchApp.fetch(
    `https://api.telegram.org/bot${token}/getWebhookInfo`
  );
  const info = JSON.parse(response.getContentText()).result;
  console.log(JSON.stringify({
    url: info.url,
    pending_update_count: info.pending_update_count,
    last_error_date: info.last_error_date || null,
    last_error_message: info.last_error_message || null
  }, null, 2));
}

function setTelegramWebhook() {
  const token = telegramToken_();
  const webAppUrl = PropertiesService
    .getScriptProperties()
    .getProperty('WEB_APP_URL');

  const response = UrlFetchApp.fetch(
    `https://api.telegram.org/bot${token}/setWebhook`,
    {
      method: 'post',
      payload: {
        url: webAppUrl,
        max_connections: 1
      }
    }
  );
  console.log(response.getContentText());
}

/* ---------- Экспорт для AI ---------- */

function exportForAI() {
  const data = readData_();
  const byDate = buildDoneMap_(
    data.checks,
    data.timezone,
    data.habits.map(h => h.id)
  );
  const today = today_();

  let text =
    'Проанализируй мои привычки за последние 7 дней.\n\n';

  data.habits.forEach(h => {
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const key = shiftDay_(today, -i);
      if (byDate[key] && byDate[key][h.id]) count++;
    }
    text +=
      h.name + ' [' + categoryLabel_(h.category) + ']: ' +
      count + '/7\n';
  });

  const s = getStats();
  text +=
    '\nТекущий стрик: ' + s.streak + ' дн.' +
    ' · Лучший: ' + s.bestStreak + ' дн.' +
    '\nСегодня: ' + s.todayDone + '/' + s.totalHabits +
    ' (' + s.percentToday + '%)' +
    '\nИдеальных дней за 30: ' + s.perfect30 +
    '\n\nКолесо баланса (оценка сферы за 7 дней):';

  s.wheel.forEach(w => {
    text += '\n' + w.icon + ' ' + w.label + ': ' + w.score + '%';
  });

  text +=
    '\n\nОтветь кратко:\n' +
    '1. Какая сфера отстаёт сильнее всего и почему?\n' +
    '2. Что получается лучше всего?\n' +
    '3. Какой один небольшой шаг ' +
    'стоит попробовать на следующей неделе?';

  return text;
}

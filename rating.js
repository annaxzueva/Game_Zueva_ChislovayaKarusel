// Находит элемент страницы по его id.
const el = (id) => document.getElementById(id);
const prefix = 'carousel.game.';
const records = new Map();
let current;

// Читает результат партии из фрагмента адреса.
try {
  current = JSON.parse(decodeURIComponent(location.hash.slice(1)) || 'null');
  if (
    !current?.id ||
    typeof current.player !== 'string' ||
    !Number.isFinite(current.score)
  )
    current = null;
} catch {
  current = null;
}

// Показывает итог в центре экрана, затем запускает эффект над результатом.
function showFinishEffect(result) {
  const banner = el('finish-banner');
  const effect = el('finish-effect');
  let outcome;

  if (result.passed === 3) {
    outcome = 'victory';
  } else if (result.reason === 'Время вышло' || result.reason === 'Уровень не пройден') {
    outcome = 'defeat';
  } else {
    return;
  }

  el('finish-banner-text').textContent = result.reason;
  banner.classList.add(outcome);
  banner.hidden = false;

  banner.addEventListener('animationend', () => {
    banner.hidden = true;
    effect.classList.add(outcome);
    effect.hidden = false;
  }, { once: true });
}

if (current) {
  showFinishEffect(current);
  el('final').hidden = false;
  el('reason').textContent = current.reason;
  el('summary').textContent =
    current.player +
    ' · Баллы ' +
    current.score +
    ' · Верно ' +
    current.correct +
    ' из ' +
    current.attempts +
    ' завершённых заданий · Пройдено уровней ' +
    current.passed +
    '/3';
  for (let i = 0; i < Math.min(3, current.passed); i++) {
    const star = document.createElement('img');
    star.src = 'reward.png';
    star.alt = '';
    el('stars').append(star);
  }
  el('restart').href = 'index.html#' + new URLSearchParams({ name: current.player });
  if (!current.practice) records.set(current.id, current);
}

// Сохраняет текущую партию и загружает историю игр.
try {
  // Отдельный ключ для каждой партии исключает дубли при обновлении страницы.
  if (current && !current.practice) localStorage.setItem(prefix + current.id, JSON.stringify(current));
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(prefix)) continue;
    const record = JSON.parse(localStorage.getItem(key));
    records.set(record.id, record);
  }
} catch {
  el('warning').textContent =
    'Не удалось сохранить или прочитать рейтинг. Проверь доступ к хранилищу браузера.';
}

// Сортирует по баллам, затем по пройденным уровням и имени.
const sorted = [...records.values()].sort(
  (a, b) =>
    b.score - a.score || b.passed - a.passed || a.player.localeCompare(b.player, 'ru')
);
const names = new Set();

// Выводит лучший результат каждого игрока.
for (const record of sorted) {
  const name = record.player.toLowerCase();
  if (names.has(name) || !record.attempts) continue;
  names.add(name);
  const row = el('rows').insertRow();
  if (name === current?.player.toLowerCase()) row.className = 'current';
  for (const value of [names.size, record.player, record.passed + '/3', record.score]) {
    row.insertCell().textContent = value;
  }
}
if (!names.size) {
  const cell = el('rows').insertRow().insertCell();
  cell.colSpan = 4;
  cell.textContent = 'Для места в рейтинге заверши хотя бы одно задание.';
}

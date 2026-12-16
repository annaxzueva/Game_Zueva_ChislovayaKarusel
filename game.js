const player = new URLSearchParams(location.hash.slice(1))
  .get('name')
  ?.trim()
  .slice(0, 24);
if (!player) location.replace('index.html');
el('name').textContent = player;
console.log('Имя игрока:', player);

// result хранит имя, очки, число ответов и пройденных уровней одной партии.
const result = {
  id: Date.now() + '-' + Math.random(),
  player,
  score: 0,
  passed: 0,
  correct: 0,
  attempts: 0
};
// remaining — очередь вопросов, current — текущий вопрос, deadline — время окончания.
let level, remaining, current, hits, deadline, timer, transition;
let turns = 0;
let phase, target;

// Обновляет счёт и индикаторы времени.
function status(seconds) {
  el('clock').textContent = seconds + ' с';
  el('time').value = seconds;
  el('points').textContent = 'Баллы ' + result.score;
}

// Проверяет остаток времени и завершает игру, если оно вышло.
function tick() {
  const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  status(left);
  if (!left) finish('Время вышло');
  return left;
}

// Выбирает по заданию каждой темы и запускает таймер уровня.
el('start').onclick = () => {
  if (phase !== 'ready') return;
  hits = 0;
  remaining = pickQuestions(result.passed);
  if (Math.random() < 0.8) {
    remaining[Math.floor(Math.random() * remaining.length)].comet = true;
  }
  el('intro').hidden = true;
  el('play').hidden = false;
  deadline = Date.now() + level.seconds * 1000;
  timer = setInterval(tick, 100);
  question();
};

// Останавливает таймеры и передаёт итог на страницу рейтинга.
function finish(reason) {
  if (phase === 'done') return;
  phase = 'done';
  clearInterval(timer);
  clearTimeout(transition);
  result.reason = result.passed === 3 ? 'Все уровни пройдены!' : reason;
  // Фрагмент адреса работает и при запуске через file://.
  location.replace('rating.html#' + encodeURIComponent(JSON.stringify(result)));
}

// Завершает партию по просьбе игрока.
el('quit').onclick = () => finish('Игра завершена досрочно');

// data-level хранит индекс выбранного уровня; тренировочная партия начинается заново.
for (const button of el('debug').querySelectorAll('[data-level]')) {
  button.onclick = () => {
    clearInterval(timer);
    clearTimeout(transition);
    Object.assign(result, { practice: true, passed: Number(button.dataset.level), score: 0, correct: 0, attempts: 0 });
    el('debug').open = false;
    prepare();
  };
}

// Пропуск сохраняет счёт и переводит партию в тренировочный режим.
el('skip-task').onclick = () => {
  if (!['turn', 'answer', 'feedback'].includes(phase)) return;
  result.practice = true;
  el('debug').open = false;
  if (phase !== 'feedback') {
    if (!tick()) return;
    clearTimeout(transition);
    clearInterval(timer);
    pausedAt = Date.now();
    phase = 'feedback';
    if (!remaining.length && hits >= 4) result.passed++;
  }
  advance();
};
prepare();

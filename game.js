const player = new URLSearchParams(location.hash.slice(1))
  .get('name')
  ?.trim()
  .slice(0, 24);
if (!player) location.replace('index.html');
el('name').textContent = player;

const result = {
  id: Date.now() + '-' + Math.random(),
  player,
  score: 0,
  passed: 0,
  correct: 0,
  attempts: 0
};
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

prepare();

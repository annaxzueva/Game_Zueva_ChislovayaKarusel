const levels = [
  {
    title: 'Разминка',
    seconds: 90,
    reward: 10,
    fine: 3,
    speed: 650
  },
  {
    title: 'Два действия',
    seconds: 105,
    reward: 20,
    fine: 6,
    speed: 500
  },
  {
    title: 'Головоломки',
    seconds: 150,
    reward: 30,
    fine: 9,
    speed: 350
  }
];
// Показывает правила уровня перед запуском таймера.
function prepare() {
  phase = 'ready';
  level = levels[result.passed];
  el('intro').hidden = false;
  el('play').hidden = true;
  el('time').max = level.seconds;
  status(level.seconds);
  el('step').textContent = 'Уровень ' + (result.passed + 1) + ' из 3';
  el('task').textContent = level.title;
  el('rules').textContent =
    (result.passed ? 'Предыдущий уровень пройден! ' : '') +
    'Нужно 4 из 5 верных заданий за ' +
    level.seconds +
    ' с. За верное задание +' +
    level.reward +
    ', за ошибку −' +
    level.fine +
    '.';
  el('center').textContent = '';
  for (const button of cabins) {
    button.hidden = false;
    button.disabled = true;
    button.className = 'cabin';
    button.textContent = '?';
  }
  rotor.style.setProperty('--speed', level.speed + 'ms');
  el('start').focus();
}


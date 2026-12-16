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
    seconds: 225,
    reward: 30,
    fine: 9,
    speed: 350
  }
];


// Показывает правила уровня перед запуском таймера.
function prepare() {
  board.classList.remove('stormy');
  clearTrig();
  phase = 'ready';
  el('skip-task').disabled = true;
  el('comet').hidden = true;
  rotor.classList.toggle('workshop', result.passed === 2);
  document.querySelector('.review-next')?.remove();
  el('pieces').replaceChildren();
  rotor.classList.remove('turbo', 'jam');
  el('next').hidden = true;
  el('guide').textContent = [
    'Выбери кабинку мышью или стрелками и Enter.',
    'Заполни оба пропуска в любом порядке. Карточки можно менять местами и возвращать в колесо. Затем нажми «Проверить».',
    'Расставь восемь операций так, чтобы все восемь выражений дали число в центре. Можно выбрать карточку и кабинку по очереди.'
  ][result.passed];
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
    button.hidden = result.passed < 2 && button.dataset.position % 2 === 1;
    button.disabled = true;
    button.className = 'cabin';
    button.textContent = '?';
  }
  rotor.style.setProperty('--speed', level.speed + 'ms');
  el('start').focus();
}


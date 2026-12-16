const board = rotor.parentElement;

// После грозы облака продолжают движение с места остановки.
board.addEventListener('animationend', event => {
  if (event.animationName === 'storm-sky') board.classList.remove('stormy');
});

// Перемешивает элементы массива на месте.
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Берёт один случайный пример каждой темы и перемешивает пятёрку.
function pickQuestions(levelIndex) {
  if (levelIndex === 2) {
    // Пятое задание с равной вероятностью достаётся любому типу.
    const count = Math.random() < 0.5 ? 2 : 3;
    const angles = shuffle([...trigBank]).slice(0, count).map(trigQuestion);
    const expressions = shuffle([5, 6, 7, 8, 9]).slice(0, 5 - count).map(makeWorkshop);
    return shuffle([...angles, ...expressions]);
  }
  if (levelIndex === 1) return shuffle(pairThemes.map(makePair));
  const selected = topics.map(topic => {
    const pool = topic.levels[0];
    return { ...pool[Math.floor(Math.random() * pool.length)], title: topic.title };
  });
  return shuffle(selected);
}

// Показывает условие и варианты ответа на кабинках.
function question() {
  board.classList.remove('stormy');
  if (!tick()) return;
  clearTrig();
  phase = 'turn';
  el('skip-task').disabled = false;
  current = remaining.pop();
  el('pieces').removeAttribute('inert');
  el('step').textContent = 'Уровень ' + (result.passed + 1) + ' · Задание ' +
    (5 - remaining.length) + '/5 · Верно ' + hits;
  el('task').textContent = current.title;
  el('sequence').textContent = current.text;
  target = el('answer-slot');
  target.textContent = '?';
  target.className = 'active';
  el('message').textContent = 'Выбери верный ответ на колесе.';
  document.querySelector('.review-next')?.remove();
  el('pieces').replaceChildren();
  rotor.classList.remove('turbo', 'jam');
  rotor.classList.toggle('workshop', Boolean(current.symbol));
  target.parentElement.hidden = Boolean(current.symbol || current.pair || current.trig);
  el('center').textContent = current.goal || '';

  const comet = el('comet');
  comet.hidden = !current.comet;
  if (current.trig) return startTrig();
  const values = shuffle([...current.options]);
  cabins.forEach((button, i) => {
    button.disabled = true;
    button.hidden = i >= values.length;
    button.className = 'cabin';
    button.textContent = values[i] || '';
    button.dataset.fragment = button.textContent;

  });
  if (current.pair || current.symbol) {
    startCards();
    el('message').textContent = 'Перетаскивай карточки или нажми источник и место назначения. Две занятые ячейки обменяются карточками.';
  } else {
    cabins.forEach(bindAnswer);
  }
  const direction = Math.random() < 0.5 ? 1 : -1;
  turns += direction;
  console.log('Поворот:', direction === 1 ? 'вправо' : 'влево');
  rotor.style.setProperty('--angle', turns * 90 + 'deg');
  transition = setTimeout(() => {
    if (!tick()) return;
    phase = 'answer';
    cabins.forEach(button => button.disabled = button.hidden);
  }, level.speed);
  
}

let pausedAt;

// Проверяет выбор, начисляет баллы и определяет следующий шаг.
function choose(button, action) {
  if (phase !== 'answer' || button.disabled || !tick()) return;
if (phase !== 'answer' || button.disabled || !tick()) return;
// console.log('Нажата кабинка:', button.textContent);

  grade(button, (current.accepted || [current.answer]).includes(button.textContent));

  console.log('нажали кнопку', button.textContent);
}

// correct хранит итог всей попытки, включая обе части парного задания.
function grade(button, correct) {
  el('pieces').setAttribute('inert', '');
  target.classList.remove('active');
  if (!current.trig && !current.pair && !current.symbol) target.textContent = current.answer;
  if (!correct) board.classList.add('stormy');
  else if (!current.trig) rotor.classList.add('turbo');
  button.classList.add(correct ? 'good' : 'bad');
  button.disabled = true;
  phase = 'feedback';
  cabins.forEach((item) => (item.disabled = true));
  result.attempts++;
  if (correct) {
    hits++;
    result.correct++;
  }
  const reward = level.reward;
  result.score += correct ? reward : -level.fine;
  console.log('Ответ верный:', correct, 'Всего баллов:', result.score);
  el('points').textContent = 'Баллы ' + result.score;
  el('message').textContent = correct
    ? 'Верно! +' + reward
    : 'Ошибка. −' + level.fine;
  if (!(correct && (current.symbol || current.trig))) el('message').textContent += ' · ' + current.hint;
  clearInterval(timer);
  pausedAt = Date.now();
  if (!remaining.length && hits >= 4) result.passed++;
  el('next').hidden = false;
  el('next').focus({ preventScroll: true });
}

// Возобновляет отсчёт после чтения объяснения.
function advance() {
  if (phase !== 'feedback') return;
  el('next').hidden = true;
  if (remaining.length) {
    deadline += Date.now() - pausedAt;
    timer = setInterval(tick, 100);
    question();
  } else if (hits < 4) {
    finish('Уровень не пройден');
  } else if (result.passed === 3) {
    finish('Все уровни пройдены!');
  } else {
    prepare();
  }
}

el('next').onclick = advance;
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  if (event.repeat) {
    event.preventDefault();
    return;
  }
  if (phase !== 'feedback' || event.target.closest('#debug') || event.target === el('quit') || event.target.closest('button.bad')) return;
  event.preventDefault();
  advance();
});

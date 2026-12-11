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
  const selected = topics.map(topic => {
    const pool = topic.levels[levelIndex];
    const example = pool[Math.floor(Math.random() * pool.length)];
    return { ...example, title: topic.title };
  });
  return shuffle(selected);
}

// Показывает условие и варианты ответа на кабинках.
function question() {
  if (!tick()) return;
  phase = 'turn';
  current = remaining.pop();
  el('step').textContent = 'Уровень ' + (result.passed + 1) + ' · Задание ' +
    (5 - remaining.length) + '/5 · Верно ' + hits;
  el('task').textContent = current.title;
  el('sequence').textContent = current.text;
  target = el('answer-slot');
  target.textContent = '?';
  target.className = 'active';
  const doubleBlank = current.text.split('_').length === 3;
  el('message').textContent = doubleBlank
    ? (current.title === 'Вставь знак' ? 'Выбери два знака слева направо.' : 'В обоих пропусках одна цифра.')
    : 'Выбери ответ на колесе.';
  const values = shuffle([...current.options]);
  cabins.forEach((button, i) => {
    button.disabled = true;
    button.hidden = i >= values.length;
    button.className = 'cabin';
    button.textContent = values[i] || '';
  });
  turns += Math.random() < 0.5 ? 1 : -1;
  rotor.style.setProperty('--angle', turns * 90 + 'deg');
  transition = setTimeout(() => {
    if (!tick()) return;
    phase = 'answer';
    cabins.forEach(button => button.disabled = button.hidden);
  }, level.speed);
}

let pausedAt;

// Проверяет выбор, начисляет баллы и определяет следующий шаг.
function choose(button) {
  if (phase !== 'answer' || button.disabled || !tick()) return;
  const correct = button.textContent === current.answer;
  target.className = '';
  target.textContent = current.answer;
  button.classList.add(correct ? 'good' : 'bad');
  button.disabled = true;
  phase = 'feedback';
  cabins.forEach((item) => (item.disabled = true));
  result.attempts++;
  if (correct) {
    hits++;
    result.correct++;
  }
  result.score += correct ? level.reward : -level.fine;
  el('points').textContent = 'Баллы ' + result.score;
  el('message').textContent = correct
    ? 'Верно! +' + level.reward
    : 'Ошибка. −' + level.fine;
  el('message').textContent += ' · ' + current.hint;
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
  if (phase !== 'feedback' || event.target === el('quit')) return;
  event.preventDefault();
  advance();
});

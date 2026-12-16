// Угол хранится целым числом шагов: один шаг равен π/6.
function angleLabel(step) {
  if (!step) return '0';
  const n = Math.abs(step);
  const divisor = [6, 3, 2, 1].find(d => n % d === 0);
  const top = n / divisor, bottom = 6 / divisor;
  return (step < 0 ? '−' : '') + (top === 1 ? '' : top) + 'π' + (bottom === 1 ? '' : '/' + bottom);
}

const trigBank = [
    ['cos x = 1/2', '0 ≤ x ≤ π', 2],
    ['sin x = 1/2', 'π/2 ≤ x ≤ π', 5],
    ['cos x = 0', '2π ≤ x ≤ 3π', 15],
    ['sin x = −1/2', '−π/2 ≤ x ≤ 0', -1],
    ['cos x = −1/2', '2π ≤ x ≤ 3π', 16],
    ['sin x = √3/2', '0 ≤ x ≤ π/2', 2],
    ['cos x = −√3/2', '0 ≤ x ≤ π', 5],
    ['2 sin x = −2', 'π ≤ x ≤ 2π', 9],
    ['2 cos x + 1 = 0', 'π ≤ x ≤ 2π', 8],
    ['sin x = 1', '2π ≤ x ≤ 4π', 15],
    ['tg x = √3', '−π < x < −π/2', -4],
    ['2 sin x − 1 = 0', '2π ≤ x ≤ 5π/2', 13]
  ];

function trigQuestion([equation, interval, step]) {
  return { trig: true, title: 'Тригонометрический круг', text: equation + ',   ' + interval,
    step, hint: 'На указанном промежутке x = ' + angleLabel(step) + '.' };
}

function clearTrig() {
  document.querySelectorAll('.trig-layer, .trig-cabin').forEach(node => node.remove());
  rotor.classList.remove('trig-mode');
}

// Неподвижная шкала показывает направления, rotor поворачивается вместе с кабинками.
function startTrig() {
  phase = 'answer';
  rotor.classList.add('trig-mode');
  const board = rotor.parentElement;
  const layer = document.createElement('div');
  layer.className = 'trig-layer';
  board.append(layer);
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const label = document.createElement('span');
    label.textContent = angleLabel(i);
    label.style.left = (49.5 + 41 * Math.cos(angle)) + '%';
    label.style.top = (45 - 40 * Math.sin(angle)) + '%';
    layer.append(label);
    const cabin = document.createElement('img');
    cabin.className = 'cabin trig-cabin' + (i === 0 ? ' marker' : '');
    cabin.src = i === 0 ? 'c7.png' : 'c8.png';
    cabin.alt = i === 0 ? 'Указатель угла' : '';
    cabin.style.left = (49.5 + 32 * Math.cos(angle)) + '%';
    cabin.style.top = (45 - 32 * Math.sin(angle)) + '%';
    rotor.append(cabin);
  }

  const ring = document.createElement('button');
  ring.className = 'angle-ring';
  ring.setAttribute('aria-label', 'Поворот колеса. Стрелки вправо и влево меняют угол.');
  layer.append(ring);
  const counter = document.createElement('strong');
  const reset = document.createElement('button');
  reset.textContent = 'Сбросить угол';
  const check = document.createElement('button');
  check.textContent = 'Проверить';
  check.className = 'primary';
  el('pieces').append(counter, reset, check);
  el('message').textContent = 'Зажми зелёное кольцо и поверни отмеченную кабинку к решению. Против часовой стрелки угол растёт.';
  let radians = 0, previous = null, steps = 0;
  function draw() {
    steps = Math.round(radians / (Math.PI / 6));
    rotor.style.setProperty('--angle', -30 * steps + 'deg');
    el('center').textContent = angleLabel(steps);
    counter.textContent = 'Полных оборотов: ' + Math.trunc(steps / 12);
  }
  function pointerAngle(event) {
    const r = ring.getBoundingClientRect();
    return Math.atan2(r.top + r.height / 2 - event.clientY, event.clientX - r.left - r.width / 2);
  }
  ring.onpointerdown = event => {
    if (phase !== 'answer' || event.button !== 0 || !event.isPrimary) return;
    previous = pointerAngle(event);
    ring.setPointerCapture(event.pointerId);
  };
  ring.onpointermove = event => {
    if (previous === null || !ring.hasPointerCapture(event.pointerId)) return;
    const now = pointerAngle(event), delta = now - previous;
    radians += Math.atan2(Math.sin(delta), Math.cos(delta));
    previous = now;
    draw();
  };
  ring.onlostpointercapture = () => { previous = null; radians = steps * Math.PI / 6; };
  ring.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    radians = (steps + (event.key === 'ArrowRight' ? 1 : -1)) * Math.PI / 6;
    draw();
  };
  reset.onclick = () => { radians = 0; draw(); ring.focus(); };
  check.onclick = () => {
    if (phase !== 'answer' || !tick()) return;
    ring.disabled = true;
    grade(check, steps === current.step);
  };
  draw();
}

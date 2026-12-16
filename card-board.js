// Первые count чисел образуют выражение. Остальные видны справа от него.
const operations = [
  { name: '√', count: 1, format: a => '√(' + a + ')', value: Math.sqrt },
  { name: '∛', count: 1, format: a => '∛(' + a + ')', value: Math.cbrt },
  { name: 'log', count: 2, format: (a,b) => 'log' + String(a).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) + '(' + b + ')', value: (a,b) => Math.log(b) / Math.log(a) },
  { name: '×', count: 2, format: (a,b) => a + ' × ' + b, value: (a,b) => a*b },
  { name: '+', count: 2, format: (a,b) => a + ' + ' + b, value: (a,b) => a+b },
  { name: '−', count: 2, format: (a,b) => a + ' − ' + b, value: (a,b) => a-b },
  { name: 'abs', count: 1, format: a => '|' + a + '|', value: Math.abs },
  { name: '∫', count: 3, format: (a,b,c) => '∫[' + a + ',' + b + '] ' + c + ' dx', value: (a,b,c) => (b-a)*c }
];

// Для каждой операции существует хотя бы одна подходящая тройка чисел.
function makeWorkshop(goal) {
  const groups = [
    [goal ** 2], [goal ** 3], [2, 2 ** goal],
    [goal / 2, 2], [goal - 2, 2], [goal + 3, 3],
    [-goal], [1, goal + 1, 1]
  ];
  return { title: 'Рассади операции', text: 'Цель — ' + goal + '. Операция берёт числа слева направо. Используй все числа в кабинке.',
    goal, symbol: true, groups, options: groups.map(group => group.join(', ')),
    hint: 'У log первое число — основание. У ∫ первые два числа — пределы, третье — постоянная под интегралом.' };
}

// cells хранит места карточек, selected — источник для переноса двумя нажатиями.
function startCards() {
  const cells = new Map();
  let selected = null;
  const destinations = [];
  const tray = el('pieces');
  const board = current.symbol;
  const expression = el('sequence');

  function cell(node, card, numbers, destination) {
    cells.set(node, { card, numbers, destination });
    if (destination) destinations.push(node);
    node.classList.add('movable');
    node.onpointermove = node.onpointerup = node.onlostpointercapture = null;
    node.onclick = event => {
      if (phase !== 'answer' || (event.detail && node.justDragged)) return;
      if (selected === node) selected = null;
      else if (selected) move(selected, node);
      else if (cells.get(node).card) selected = node;
      render();
    };
    node.onpointerdown = event => {
      node.justDragged = false;
      if (phase !== 'answer' || !cells.get(node).card || event.button !== 0) return;
      node.setPointerCapture(event.pointerId);
      const x = event.clientX, y = event.clientY;
      let ghost;
      node.onpointermove = moveEvent => {
        if (!ghost && Math.hypot(moveEvent.clientX-x, moveEvent.clientY-y) < 6) return;
        if (!ghost) {
          ghost = document.createElement('span');
          ghost.className = 'ghost';
          ghost.textContent = cells.get(node).card;
          document.body.append(ghost);
        }
        node.justDragged = true;
        ghost.style.left = moveEvent.clientX + 'px';
        ghost.style.top = moveEvent.clientY + 'px';
      };
      node.onpointerup = up => {
        const end = document.elementFromPoint(up.clientX, up.clientY)?.closest('.movable');
        if (phase === 'answer' && ghost && cells.has(end)) move(node, end);
      };
      node.onlostpointercapture = () => {
        ghost?.remove();
        node.onpointermove = node.onpointerup = null;
      };
    };
  }

  function move(from, to) {
    const source = cells.get(from), target = cells.get(to);
    [source.card, target.card] = [target.card, source.card];
    selected = null;
    render();
  }

  function render() {
    for (const [node, place] of cells) {
      let label = place.card || '_';
      if (place.numbers) {
        const op = operations.find(item => item.name === place.card);
        const numbers = place.numbers;
        label = op ? [op.format(...numbers.concat(Array(op.count).fill('_'))), ...numbers.slice(op.count)].join(', ') : numbers.join(', ');
      }
      node.textContent = label;
      node.setAttribute('aria-pressed', String(node === selected));
    }
    check.disabled = destinations.some(node => !cells.get(node).card);
  }

  if (board) {
    for (const cabin of cabins) {
      cell(cabin, null, cabin.dataset.fragment.split(', ').map(Number), true);
    }
    for (const operation of shuffle([...operations])) {
      const chip = document.createElement('button');
      tray.append(chip);
      cell(chip, operation.name, null, false);
    }
  } else {
    expression.replaceChildren();
    current.text.split('_').forEach((part, i) => {
      if (i) {
        const slot = document.createElement('button');
        slot.className = 'blank';
        expression.append(slot);
        cell(slot, null, null, true);
      }
      part.split('\n').forEach((line, index) => {
        if (index) expression.append(document.createElement('br'));
        expression.append(line);
      });
    });
    for (const cabin of cabins.filter(node => !node.hidden)) cell(cabin, cabin.textContent, null, false);
  }
  const check = document.createElement('button');
  check.textContent = 'Проверить';
  check.className = 'primary';
  tray.append(check);
  check.onclick = () => {
    if (phase !== 'answer' || !tick() || check.disabled) return;
    let correct;
    if (board) {
      const errors = [];
      for (const node of destinations) {
        const {card, numbers} = cells.get(node);
        const op = operations.find(item => item.name === card);
        const value = op.value(...numbers);
        const valid = numbers.length === op.count && Math.abs(value - current.goal) < 0.000001;
        node.classList.add(valid ? 'good' : 'bad');
        if (valid) continue;
        let reason;
        if (numbers.length !== op.count) reason = 'Для операции ' + card + ' нужно чисел: ' + op.count + ', в кабинке: ' + numbers.length + '.';
        else if (!Number.isFinite(value)) reason = 'Для этих чисел выражение не определено.';
        else reason = op.format(...numbers) + ' ≈ ' + Number(value.toFixed(5)) + ', цель — ' + current.goal + '.';
        errors.push({node, text: 'Числа ' + numbers.join(', ') + '. ' + reason});
      }
      correct = errors.length === 0;
      grade(correct ? destinations[0] : errors[0].node, correct);

      if (errors.length) el('message').textContent = 'Нажми красную кабинку, чтобы разобрать ошибку.';
      for (const {node, text} of errors) {
        node.disabled = false;
        node.onclick = () => {
          for (const error of errors) error.node.classList.remove('review-error');
          node.classList.add('review-error');
          el('message').textContent = text;
        };
      }
      return;    } else {
      const [a,b] = destinations.map(node => cells.get(node).card);
      correct = current.accepts ? current.accepts(a,b) : a === current.pair[0] && b === current.pair[1];
    }
    grade(destinations[0], correct);
  };
  render();
}

// Каждая тема строит одно выражение с двумя пропусками по числу n.
const pairThemes = [
  n => ({
    title: 'Вставь два знака', text: '(' + n + ' _ 2) _ 3 = ' + (n + 2) * 3,
    pair: ['+', '×'], options: ['+', '−', '×', '÷'],
    accepts: (a, b) => calculate(calculate(n, a, 2), b, 3) === (n + 2) * 3
  }),
  n => ({
    title: 'Продолжи ряд', text: n + ', _, ' + (n + 4) + ', _, ' + (n + 8),
    pair: [n + 2, n + 6], options: [n + 1, n + 2, n + 5, n + 6]
  }),
  n => ({
    title: 'Собери число', text: '10 × _ + _ = ' + (10 * n + n + 1),
    pair: [n, n + 1], options: [n - 1, n, n + 1, n + 2]
  }),
  n => ({
    title: 'Восстанови дробь', text: '_ / _ = ' + n + ' / ' + (n + 1),
    pair: [2 * n, 2 * n + 2], options: [2 * n, 2 * n + 1, 2 * n + 2, 2 * n + 3]
  }),
  n => {

    const signs = n % 3 === 0 ? ['≤', '≥'] : ['<', '>'];
    const chains = [
      ['x + 1 _ 2x − 1 _ 3x + 2', [signs[0], signs[0]]],
      ['3x + 2 _ 2x − 1 _ x + 1', [signs[1], signs[1]]],
      ['2x − 1 _ 3x + 2 _ x + 1', signs]
    ];
    const [chain, pair] = chains[n % chains.length];
    return {
      title: 'Сравни три выражения',
      text: 'Реши уравнение 2x + 3 = ' + (2 * n + 3) + '. Подставь x и сравни:\n' + chain,
      pair,
      options: [...signs, '=', pair[0]],
      solution: 'x = ' + n + '. '
    };
  }
];

function calculate(left, sign, right) {
  switch (sign) {
    case '+': return left + right;
    case '−': return left - right;
    case '×': return left * right;
    case '÷': return left / right;
  }
}

// pair — правильные вставки слева направо.
function makePair(build) {
  const task = build(3 + Math.floor(Math.random() * 5));
  task.pair = task.pair.map(String);
  task.options = task.options.map(String);
  task.hint = (task.solution || '') + task.text.replace('_', task.pair[0]).replace('_', task.pair[1]);
  return task;
}


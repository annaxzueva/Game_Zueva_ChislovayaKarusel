const player = el('player');
player.value = new URLSearchParams(location.hash.slice(1)).get('name') || '';

// Снимает сообщение об ошибке при редактировании имени.
player.oninput = () => player.setCustomValidity('');

// Проверяет имя и передаёт его на страницу игры.
el('entry').onsubmit = (event) => {
  event.preventDefault();
  const name = player.value.trim();
  if (!name) {
    player.setCustomValidity('Введи имя');
    player.reportValidity();
    return;
  }
  location.href = 'game.html#' + new URLSearchParams({ name });
};

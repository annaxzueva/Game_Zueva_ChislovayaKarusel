// Переводит фокус на кабинку в направлении стрелки.
document.addEventListener('keydown', (event) => {
  const position = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(event.key);
  if (position < 0 || phase !== 'answer') return;
  event.preventDefault();
  // Учитываем поворот, чтобы стрелка указывала на видимую кабинку.
  cabins[(((position - turns) % 4) + 4) % 4].focus();
});

// Восстанавливает управление обычным ответом после тренировочного перехода.
function bindAnswer(button) {
  button.removeAttribute('aria-pressed');
  // origin хранит точку нажатия, ghost — копию ответа под указателем.
  let origin, ghost;

  // Принимает клик или Enter, исключая клик после перетаскивания.
  button.onclick = (event) => {
    if (event.detail === 0 || !origin?.dragged) choose(button, event.detail === 0 ? 'keyboard' : 'click');
  };

  // Запоминает точку нажатия и захватывает указатель.
  button.onpointerdown = (event) => {
    if (current?.symbol || button.disabled || !event.isPrimary || event.button !== 0) return;
    origin = { x: event.clientX, y: event.clientY, id: event.pointerId };
    button.setPointerCapture(event.pointerId);
  };

  // Перемещает копию числа и подсвечивает ячейку под указателем.
  button.onpointermove = (event) => {
    if (!button.hasPointerCapture(event.pointerId) || !origin) return;
    if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 7 && !ghost)
      return;
    origin.dragged = true;
    if (!ghost) {
      ghost = document.createElement('strong');
      ghost.className = 'ghost';
      ghost.textContent = button.textContent;
      document.body.append(ghost);
    }
    ghost.style.left = event.clientX + 'px';
    ghost.style.top = event.clientY + 'px';
    target.classList.toggle(
      'over',
      document.elementFromPoint(event.clientX, event.clientY) === target
    );
  };

  // Принимает число, отпущенное над активной ячейкой.
  button.onpointerup = (event) => {
    if (ghost && document.elementFromPoint(event.clientX, event.clientY) === target)
      choose(button, 'drag');
  };

  // Убирает копию числа и подсветку после перетаскивания.
  button.onlostpointercapture = () => {
    ghost?.remove();
    ghost = null;
    target?.classList.remove('over');
  };
}

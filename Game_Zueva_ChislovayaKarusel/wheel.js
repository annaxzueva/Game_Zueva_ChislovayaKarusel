// Находит элемент страницы по его id.
const el = (id) => document.getElementById(id);
const rotor = el('rotor');
// cabins хранит кнопки ответов в исходном порядке по часовой стрелке.
const cabins = [];
const spokes = rotor.querySelector('.spokes');

// Расставляет 16 кабинок по кругу. В игре каждая вторая может быть кнопкой.
for (let i = 0; i < 16; i++) {
  const active = i % 2 === 0 && el('play');
  const cabin = document.createElement(active ? 'button' : 'img');
  const angle = i * 360 / 16;
  const radians = angle * Math.PI / 180;

  // Луч и кабинка используют один угол поворота.
  const ray = document.createElement('span');
  ray.className = 'ray';
  ray.style.transform = 'rotate(' + angle + 'deg)';
  spokes.append(ray);
  cabin.className = 'cabin';
  cabin.style.left = 49.5 + 32 * Math.sin(radians) + '%';
  cabin.style.top = 45 - 32 * Math.cos(radians) + '%';
  if (active) {
    cabin.dataset.position = i / 2;
    cabins.push(cabin);
    cabin.disabled = true;
    cabin.textContent = '?';
  } else {
    cabin.src = 'c' + [4, 7, 8, 9][i % 4] + '.png';
    cabin.alt = '';
  }
  if (active && i % 4 === 2) {
    const decor = document.createElement('img');
    decor.className = 'cabin diagonal-decor';
    decor.src = 'c8.png';
    decor.alt = '';
    decor.style.cssText = cabin.style.cssText;
    rotor.append(decor);
  }
  rotor.append(cabin);
}


// Основные направления идут первыми, затем четыре диагонали.
cabins.sort((a, b) => a.dataset.position % 2 - b.dataset.position % 2);

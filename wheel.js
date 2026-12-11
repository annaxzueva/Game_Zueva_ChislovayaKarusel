// Находит элемент страницы по его id.
const el = (id) => document.getElementById(id);
const rotor = el('rotor');
const cabins = [];
const spokes = rotor.querySelector('.spokes');

// Расставляет 16 кабинок по кругу. В игре каждая четвёртая — кнопка.
for (let i = 0; i < 16; i++) {
  const active = i % 4 === 0 && el('play');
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
    cabins.push(cabin);
    cabin.disabled = true;
    cabin.textContent = '?';
  } else {
    cabin.src = 'c' + [4, 7, 8, 9][i % 4] + '.png';
    cabin.alt = '';
  }
  rotor.append(cabin);
}


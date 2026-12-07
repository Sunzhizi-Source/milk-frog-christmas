const tree = document.getElementById('tree');
const effects = document.getElementById('effects');
const snowfall = document.getElementById('snow');
const snowButton = document.getElementById('snow-button');
const jumpButton = document.getElementById('jump-all');
const status = document.getElementById('status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const tiers = [
  // Baseline, frog width, then horizontal position and sprite for each frog.
  [21, 13.8, [[50, 0]]],
  [31, 13.5, [[44.5, 2], [55.5, 0]]],
  [40.7, 13.8, [[39, 0], [50, 3], [61, 5]]],
  [50.5, 13.8, [[33.5, 3], [44.5, 4], [55.5, 2], [66.5, 0]]],
  [60.3, 14, [[28, 5], [39, 2], [50, 0], [61, 3], [72, 1]]],
  [70.2, 14, [[22.5, 2], [33.5, 3], [44.5, 1], [55.5, 5], [66.5, 0], [77.5, 2]]],
  [80.2, 14, [[16, 3], [27.3, 0], [38.6, 4], [50, 2], [61.4, 3], [72.7, 5], [84, 0]]],
  [92, 13.8, [[39, 5], [50, 4], [61, 2]]],
];
const frogAnimations = new WeakMap();
const frogs = [];

function setVars(element, variables) {
  for (const [name, value] of Object.entries(variables)) element.style.setProperty('--' + name, value);
}

for (const [row, [baseline, width, members]] of tiers.entries()) {
  for (const [column, [x, sprite]] of members.entries()) {
    const frog = document.createElement('button');
    frog.className = 'frog';
    frog.type = 'button';
    frog.setAttribute('aria-label', row === 0 ? '树尖的奶蛙，点一下跳跃' : '第' + (frogs.length + 1) + '只奶蛙，点一下跳跃');

    const y = baseline + (row > 0 ? ((column * 7 + row * 3) % 5 - 2) * .45 : 0);
    const size = width + (row > 0 ? ((column * 3 + row) % 7 - 3) * .28 : 0);
    setVars(frog, {
      x: x + '%', y: y + '%', width: size + '%', layer: row + 1,
      lean: (1.7 + column % 3 * .75) * (column % 2 ? 1 : -1) + 'deg',
      duration: (2.6 + (row * 3 + column) % 6 * .26) + 's',
      delay: -((row * 5 + column * 3) % 11) * .25 + 's',
    });
    const motion = document.createElement('span');
    motion.className = 'frog-motion';
    const body = document.createElement('span');
    body.className = 'frog-body';
    const art = document.createElement('span');
    art.className = 'frog-art';
    const hit = document.createElement('span');
    hit.className = 'frog-hit';
    body.append(art);
    if (row === 0) {
      const hat = document.createElement('span');
      hat.className = 'hat';
      body.append(hat);
    }
    motion.append(body);
    frog.append(motion, hit);
    tree.append(frog);

    const piece = { frog, motion, row, x, y, size, sprite, phase: frogs.length * 863 };
    setFrame(piece, 3, sprite);
    frogs.push(piece);
    frog.addEventListener('click', () => {
      hop(piece);
      addCroak(piece);
      scatter(x, y - size * .59, 6);
      status.textContent = '呱！';
    });
  }
}

function setFrame(member, row, column) {
  const frame = row * 6 + column;
  if (member.frame === frame) return;
  member.frame = frame;
  setVars(member.frog, { 'sprite-x': column * 20 + '%', 'sprite-y': row * 100 / 3 + '%' });
  if (member.row === 0) {
    const hatTop = row === 2 ? [12, 3, -10, -1, 7, 7][column] : 7;
    member.frog.style.setProperty('--hat-top', hatTop + '%');
  }
}

function animateFrames() {
  if (document.hidden) return;
  const now = performance.now();
  for (const member of frogs) {
    if (reducedMotion.matches) {
      setFrame(member, 3, member.sprite);
      continue;
    }
    const jumpAge = now - member.jumpAt;
    if (jumpAge >= 0 && jumpAge < 600) {
      setFrame(member, 2, Math.floor(jumpAge / 100));
      continue;
    }
    const cycle = (now + member.phase) % (4100 + member.phase % 1650);
    const wave = member.sprite === 1 && cycle < 720;
    const blink = member.sprite === 0 && cycle < 420;
    if (wave || blink) setFrame(member, wave ? 1 : 0, Math.floor(cycle / (wave ? 120 : 70)));
    else setFrame(member, 3, member.sprite);
  }
}
setInterval(animateFrames, 50);

const sky = document.getElementById('distant-stars');
const highlights = [[13, 28], [24, 17], [40, 6], [62, 7], [81, 20], [91, 42], [84, 62], [10, 61], [19, 87], [82, 86], [67, 92], [51, 1]];
for (let index = 0; index < 51; index++) {
  const star = document.createElement('i');
  const major = index < highlights.length;
  const [x, y] = highlights[index] ?? [6 + Math.random() * 88, 6 + Math.random() * 87];
  star.className = 'star';
  star.textContent = major ? '✦' : '·';
  setVars(star, {
    x: x + '%', y: y + '%',
    color: index % 3 ? '#fbe2a3' : '#c9f4b8',
    size: major ? (2.15 + index % 3 * .69) + 'cqi' : (1 + Math.random() * 2) + 'cqi',
    duration: (2.6 + Math.random() * 4.2) + 's', delay: (-Math.random() * 5) + 's',
  });
  sky.append(star);
}

for (let index = 0; index < 49; index++) {
  const flake = document.createElement('i');
  flake.className = 'flake';
  setVars(flake, {
    x: Math.random() * 100 + '%',
    size: (1 + Math.random() ** 2 * 3.1) + 'px',
    opacity: .18 + Math.random() * .54,
    drift: (20 + Math.random() * 100) * (index % 3 ? 1 : -1) + 'px',
    duration: (7 + Math.random() * 14) + 's', delay: (-Math.random() * 22) + 's',
  });
  snowfall.append(flake);
}

function setSnow(on) {
  snowfall.hidden = !on;
  snowButton.setAttribute('aria-pressed', String(on));
}
setSnow(!reducedMotion.matches);
snowButton.addEventListener('click', () => setSnow(snowfall.hidden));
reducedMotion.addEventListener('change', (event) => setSnow(!event.matches));

function hop(member, delay = 0) {
  const { frog, motion } = member;
  member.jumpAt = performance.now() + delay;
  const last = frogAnimations.get(frog);
  last?.cancel();
  frog.classList.add('jumping');
  const keys = reducedMotion.matches
    ? [{ filter: 'brightness(1)' }, { filter: 'brightness(1.48)', offset: .34 }, { filter: 'brightness(1)' }]
    : [
        { transform: 'translateY(0) scale(1)', offset: 0 },
        { transform: 'translateY(2%) scale(1.035,.97)', offset: .17 },
        { transform: 'translateY(-15%) scale(.98,1.035)', offset: .46 },
        { transform: 'translateY(-10%) scale(1.01,.99)', offset: .62 },
        { transform: 'translateY(1%) scale(1.025,.975)', offset: .82 },
        { transform: 'translateY(0) scale(1)', offset: 1 },
      ];
  const animation = motion.animate(keys, { duration: 600, delay, easing: 'ease-in-out' });
  frogAnimations.set(frog, animation);
  animation.finished.then(
    () => frog.classList.remove('jumping'),
    () => {} // A second tap restarts the jump from its baseline.
  );
}

function addCroak({ x, y, size }) {
  const label = document.createElement('span');
  label.className = 'croak';
  label.textContent = '呱！';
  setVars(label, { x: x + '%', y: y - size * .55 + '%' });
  effects.append(label);
  setTimeout(() => label.remove(), 810);
}

function scatter(x, y, count) {
  if (reducedMotion.matches) return;
  for (let index = 0; index < count; index++) {
    const particle = document.createElement('i');
    const angle = (index + Math.random() * .6) * Math.PI * 2 / count;
    const distance = 3 + Math.random() * 7;
    particle.className = 'spark';
    particle.textContent = index % 3 ? '·' : '✦';
    setVars(particle, {
      x: x + '%', y: y + '%',
      dx: Math.cos(angle) * distance + 'cqi',
      dy: Math.sin(angle) * distance + 'cqi',
      size: (2 + Math.random() * 2) + 'cqi',
      color: index % 2 ? '#f9cb82' : '#e0ffc0',
    });
    effects.append(particle);
    particle.addEventListener('animationend', () => particle.remove(), { once: true });
  }
}

let waveTimer;
jumpButton.addEventListener('click', () => {
  clearTimeout(waveTimer);
  for (const member of frogs) hop(member, (tiers.length - 1 - member.row) * 65);
  waveTimer = setTimeout(() => {
    addCroak(frogs[0]);
    scatter(50, 12, 16);
  }, 620);
  status.textContent = '31 只奶蛙一起蹦起来了！';
});

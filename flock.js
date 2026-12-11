/* Positions belong to the scene. Egg production and inventory use the game clock. */
function createFlock(grainLayer) {
  const birds = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let previous = 0;
  let frame = 0;
  let clearGrainAt = 0;
  const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  const between = (low, high) => low + Math.random() * (high - low);

  function position(bird) {
    bird.node.style.left = bird.x + '%';
    bird.node.style.top = bird.y + '%';
    bird.node.style.setProperty('--depth', Math.round(bird.y * 10));
  }

  function pose(bird, mode) {
    bird.mode = mode;
    bird.node.dataset.motion = mode;
  }

  function travel(bird, x, y, duration, forFood) {
    bird.startX = bird.x;
    bird.startY = bird.y;
    bird.endX = x;
    bird.endY = y;
    bird.start = elapsed;
    bird.until = elapsed + duration;
    bird.forFood = forFood;
    if (Math.abs(x - bird.x) > 0.3) bird.node.style.setProperty('--facing', x > bird.x ? 1 : -1);
    pose(bird, 'walking');
  }

  function advance(bird) {
    if (bird.mode === 'walking') {
      const fraction = clamp((elapsed - bird.start) / (bird.until - bird.start), 0, 1);
      bird.x = bird.startX + (bird.endX - bird.startX) * fraction;
      bird.y = bird.startY + (bird.endY - bird.startY) * fraction;
      position(bird);
      if (fraction === 1) {
        if (bird.forFood) bird.node.style.setProperty('--facing', bird.face);
        pose(bird, 'pecking');
        bird.until = elapsed + (bird.forFood ? between(4.4, 6.2) : between(1.2, 2.7));
      }
      return;
    }
    if (elapsed < bird.until) return;
    if (bird.mode === 'pecking') {
      pose(bird, 'resting');
      bird.until = elapsed + between(.9, 3.3);
    } else if (bird.mode === 'called') {
      travel(bird, bird.foodX, bird.foodY, bird.approach, true);
    } else {
      // A home range keeps the flock spread across the meadow between meals.
      const x = clamp(bird.homeX + between(-14, 14), 8, 92);
      const y = between(77, 90);
      travel(bird, x, y, clamp(Math.hypot(x - bird.x, (y - bird.y) * .45) / 4.2, 1.4, 5.5), false);
    }
  }

  function update(time) {
    if (motion.matches || document.hidden) {
      resume();
      return;
    }
    frame = requestAnimationFrame(update);
    if (!previous) previous = time;
    if (time - previous < 40) return;
    elapsed += Math.min((time - previous) / 1000, .15);
    previous = time;
    for (const bird of birds.values()) advance(bird);
    if (clearGrainAt && elapsed >= clearGrainAt) {
      grainLayer.replaceChildren();
      clearGrainAt = 0;
    }
  }

  function resume() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (motion.matches) {
      grainLayer.replaceChildren();
      for (const bird of birds.values()) {
        pose(bird, 'resting');
        bird.until = elapsed + 1;
      }
    } else if (!document.hidden) frame = requestAnimationFrame(update);
  }
  document.addEventListener('visibilitychange', resume);
  motion.addEventListener('change', resume);
  resume();

  function scatter(x = 54, y = 85) {
    const flock = [...birds.values()].sort((a, b) => a.x - b.x);
    if (!flock.length || motion.matches) return;
    const radius = clamp((flock.length + 2) * 1.8, 7, 17);
    x = clamp(x, 8 + radius, 92 - radius);
    y = clamp(y, 80, 87);
    const places = flock.map((_, index) => {
      const angle = 2 * Math.PI * index / flock.length + .28;
      return { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * 4.5 };
    }).sort((a, b) => a.x - b.x);
    const grains = document.createDocumentFragment();
    flock.forEach((bird, i) => {
      const target = places[i];
      bird.face = target.x > x ? -1 : 1;
      bird.foodX = target.x;
      bird.foodY = target.y;
      bird.approach = clamp(Math.hypot(target.x - bird.x, (target.y - bird.y) * .45) / 12, .55, 3.1);
      pose(bird, 'called');
      bird.until = elapsed + i * .12;
      for (let j = 0; j < 5; j++) {
        const seed = document.createElement('i');
        seed.style.left = (target.x + bird.face * 2.3 + between(-1.2, 1.2)) + '%';
        seed.style.top = (target.y + between(-1, 1)) + '%';
        grains.append(seed);
      }
    });
    grainLayer.replaceChildren(grains);
    clearGrainAt = elapsed + 9;
  }

  return {
    add(id, node, x, y) {
      const bird = { node, x, y: Math.min(y, 91), homeX: x, until: elapsed + .4 + (id % 6) * .42 };
      pose(bird, 'resting');
      position(bird);
      birds.set(id, bird);
      return bird;
    },
    remove(id) { birds.delete(id); },
    scatter,
  };
}

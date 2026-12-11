(() => {
  'use strict';

  const SECOND = 1000;
  const MAX_HENS = 8;
  const FEED_DURATION = 45 * SECOND;
  const BREEDS = {
    white: { label: '奶油白', egg: 'cream', seconds: 64 },
    brown: { label: '焦糖棕', egg: 'speckled', seconds: 74 },
    blue: { label: '雾霭蓝', egg: 'jade', seconds: 84 },
  };
  const EGGS = {
    cream: { label: '奶油蛋', description: '暖白色的蛋壳', sprite: 'cream' },
    speckled: { label: '斑点蛋', description: '撒了细细的棕色雀斑', sprite: 'speckled' },
    jade: { label: '翡翠蛋', description: '像一颗圆润的浅绿色石子', sprite: 'jade' },
    gold: { label: '晨光金蛋', description: '偶尔会出现的金色蛋', sprite: 'gold' },
  };

  function makeHen(id, name, breed, nextAt) {
    return { id, name, breed, nextAt, fedUntil: 0, egg: null };
  }

  function newGame(now = Date.now()) {
    return {
      version: 1,
      startedAt: now,
      nextId: 4,
      dryStreak: 0,
      eggs: { cream: 0, speckled: 0, jade: 0, gold: 0 },
      hens: [
        makeHen(1, '糯米', 'white', now + 24 * SECOND),
        makeHen(2, '栗子', 'brown', now + 39 * SECOND),
        makeHen(3, '蓝莓', 'blue', now + 54 * SECOND),
      ],
      journal: [{ stamp: now, type: 'home', text: '糯米、栗子和蓝莓搬进了小院。' }],
    };
  }

  function note(state, stamp, type, text) {
    state.journal.unshift({ stamp, type, text });
    state.journal.length = Math.min(state.journal.length, 8);
  }

  function advance(state, now, random = Math.random) {
    const due = state.hens
      .filter(hen => !hen.egg && hen.nextAt <= now)
      .sort((a, b) => a.nextAt - b.nextAt || a.id - b.id);
    for (const hen of due) {
      const lucky = state.dryStreak >= 11 || random() < 0.07;
      hen.egg = lucky ? 'gold' : BREEDS[hen.breed].egg;
      state.dryStreak = lucky ? 0 : state.dryStreak + 1;
    }
    return due.length;
  }

  function feed(state, now) {
    advance(state, now);
    const hungry = state.hens.filter(hen => hen.fedUntil <= now);
    for (const hen of hungry) {
      hen.fedUntil = now + FEED_DURATION;
      if (!hen.egg) {
        hen.nextAt = Math.min(hen.nextAt, now + Math.max(4 * SECOND, (hen.nextAt - now) * 0.55));
      }
    }
    if (hungry.length) note(state, now, 'feed', `给 ${hungry.length} 只小鸡撒了一把谷子。`);
    return hungry.length;
  }

  function collect(state, now, henId) {
    advance(state, now);
    const picked = state.hens.filter(hen => hen.egg && (henId === undefined || hen.id === henId));
    const types = new Set();
    for (const hen of picked) {
      state.eggs[hen.egg] += 1;
      types.add(hen.egg);
      hen.egg = null;
      const delay = BREEDS[hen.breed].seconds * SECOND;
      hen.nextAt = now + (hen.fedUntil > now ? Math.round(delay * 0.7) : delay);
    }
    if (picked.length) {
      const kinds = Array.from(types, type => EGGS[type].label).join('、');
      note(state, now, 'egg', `捡到 ${picked.length} 颗蛋，收进了篮子。`);
      return { count: picked.length, kinds };
    }
    return { count: 0, kinds: '' };
  }

  function adopt(state, now, name, breed) {
    const cleanName = String(name).trim().slice(0, 12);
    if (state.hens.length >= MAX_HENS || !Object.hasOwn(BREEDS, breed) || !cleanName) return null;
    const hen = makeHen(state.nextId++, cleanName, breed, now + (BREEDS[breed].seconds / 2) * SECOND);
    state.hens.push(hen);
    note(state, now, 'home', `${hen.name}搬进了小院。`);
    return hen;
  }

  function dayNumber(startedAt, now) {
    const dateNumber = stamp => {
      const date = new Date(stamp);
      return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
    };
    return Math.max(1, dateNumber(now) - dateNumber(startedAt) + 1);
  }

  function read(raw) {
    try {
      const state = JSON.parse(raw);
      if (state?.version !== 1 || !Array.isArray(state.hens) || !state.hens.length || state.hens.length > MAX_HENS ||
          !Array.isArray(state.journal) || !state.eggs || !Number.isFinite(state.startedAt) ||
          !Number.isInteger(state.nextId) || !Number.isInteger(state.dryStreak)) return null;
      if (state.hens.some(hen => !hen || !Number.isInteger(hen.id) ||
          typeof hen.name !== 'string' || !Object.hasOwn(BREEDS, hen.breed) ||
          !Number.isFinite(hen.nextAt) || !Number.isFinite(hen.fedUntil) ||
          (hen.egg !== null && !Object.hasOwn(EGGS, hen.egg)))) return null;
      if (Object.keys(EGGS).some(egg => !Number.isInteger(state.eggs[egg]) || state.eggs[egg] < 0)) return null;
      if (state.journal.some(entry => !entry || !Number.isFinite(entry.stamp) || typeof entry.text !== 'string')) return null;
      return state;
    } catch {
      return null;
    }
  }

  globalThis.CoopGame = { MAX_HENS, BREEDS, EGGS, newGame, advance, feed, collect, adopt, dayNumber, read };
})();

(() => {
  'use strict';

  const SECOND = 1000;
  const MAX_HENS = 8;
  const FEED_DURATION = 45 * SECOND;
  const BREEDS = {
    white: { label: '白来航', egg: 'cream', seconds: 64 },
    brown: { label: '斑羽苏塞克斯', egg: 'speckled', seconds: 74 },
    blue: { label: '蓝色柯钦', egg: 'jade', seconds: 84 },
    silkie: { label: '丝羽乌骨鸡', egg: 'cream', seconds: 72 },
    marans: { label: '黑铜马朗', egg: 'speckled', seconds: 56 },
    polish: { label: '银边波兰鸡', egg: 'jade', seconds: 78 },
  };
  const ROUTES = {
    orchard: { name: '杏园早餐桌', place: 'Palo Alto', memory: '自行车靠在杏树旁。主人留了一格空蛋盒，让两个孩子各挑一颗蛋，再把空盒带回家。', needs: { cream: 1, speckled: 1 }, breed: 'silkie', specialty: '绒球冠羽，金蛋概率 14%' },
    garden: { name: '社区菜园', place: 'Santa Clara', memory: '菜畦和鸡舍共用一扇矮门。今天轮值的园丁把种子折进纸包，铅笔写下播种的日子。', needs: { cream: 1, jade: 1 }, breed: 'marans', specialty: '铜颈墨羽，每 56 秒产蛋' },
    cottage: { name: '林边木工坊', place: 'Menlo Park', memory: '木匠推开镶旧玻璃的巢箱门。晨光落在银边冠羽上，啄木声从后院的工作台传来。', needs: { speckled: 1, jade: 1 }, breed: 'polish', specialty: '银边高冠，进食后剩余时间缩至 35%' },
  };
  const CROPS = {
    clover: { name: '三叶草', seconds: 40, reward: '草地觅食，每只正在等蛋的鸡提早 15 秒' },
    buckwheat: { name: '荞麦', seconds: 90, reward: '下一颗新产的蛋必为金蛋' },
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
      visits: { orchard: 0, garden: 0, cottage: 0 }, reserve: [],
      seeds: 1, plot: null, goldenHarvest: 0,
      given: { cream: 0, speckled: 0, jade: 0, gold: 0 },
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
      const lucky = state.goldenHarvest > 0 || state.dryStreak >= 11 || random() < (hen.breed === 'silkie' ? 0.14 : 0.07);
      if (state.goldenHarvest > 0) state.goldenHarvest--;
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
        const fraction = hen.breed === 'polish' ? 0.35 : 0.55;
        hen.nextAt = Math.min(hen.nextAt, now + Math.max(4 * SECOND, (hen.nextAt - now) * fraction));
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

  function unlocked(state, breed) {
    const entry = Object.entries(ROUTES).find(([, route]) => route.breed === breed);
    return !entry || state.visits[entry[0]] > 0;
  }

  function adopt(state, now, name, breed, swapId, returnId) {
    const cleanName = String(name).trim().slice(0, 12);
    const returning = state.reserve.find(hen => hen.id === returnId);
    if (!returning && (!Object.hasOwn(BREEDS, breed) || !cleanName || !unlocked(state, breed))) return null;
    const slot = state.hens.findIndex(hen => hen.id === swapId);
    if (state.hens.length >= MAX_HENS && slot < 0) return null;
    const hen = returning || makeHen(state.nextId++, cleanName, breed, now + (BREEDS[breed].seconds / 2) * SECOND);
    if (returning) state.reserve.splice(state.reserve.indexOf(returning), 1);
    if (slot >= 0) state.reserve.push(...state.hens.splice(slot, 1, hen));
    else state.hens.push(hen);
    note(state, now, 'home', `${hen.name}搬进了小院。`);
    return hen;
  }

  function visit(state, now, key) {
    const route = ROUTES[key];
    if (!route) return false;
    const cost = Object.entries(route.needs);
    if (cost.some(([egg, n]) => state.eggs[egg] < n)) return false;
    for (const [egg, n] of cost) {
      state.eggs[egg] -= n;
      state.given[egg] += n;
    }
    state.visits[key]++;
    state.seeds++;
    note(state, now, 'home', `骑车到${route.name}送了一盒蛋，带回一包种子。`);
    return true;
  }

  function tend(state, now, crop) {
    if (!Object.hasOwn(CROPS, crop)) return false;
    if (!state.plot) {
      if (state.seeds < 1) return false;
      state.seeds--;
      state.plot = { crop, ready: now + CROPS[crop].seconds * SECOND };
      note(state, now, 'feed', `播下了一畦${CROPS[crop].name}。`);
      return true;
    }
    if (state.plot.ready > now || state.plot.crop !== crop) return false;
    advance(state, now);
    if (crop === 'buckwheat') state.goldenHarvest++;
    else for (const hen of state.hens) {
      if (!hen.egg) hen.nextAt = Math.max(now, hen.nextAt - 15 * SECOND);
    }
    state.plot = null;
    note(state, now, 'feed', `收获${CROPS[crop].name}，已给鸡群加餐。`);
    return true;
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
      state.visits ??= { orchard: 0, garden: 0, cottage: 0 };
      state.given ??= { cream: 0, speckled: 0, jade: 0, gold: 0 };
      state.reserve ??= [];
      state.seeds ??= 1;
      state.plot ??= null;
      state.goldenHarvest ??= 0;
      return state;
    } catch {
      return null;
    }
  }

  globalThis.CoopGame = { MAX_HENS, BREEDS, EGGS, ROUTES, CROPS, unlocked, visit, tend, newGame, advance, feed, collect, adopt, dayNumber, read };
})();

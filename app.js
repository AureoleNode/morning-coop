(() => {
  'use strict';

  const game = globalThis.CoopGame;
  const saveKey = 'morning-coop:save:v1';
  const soundKey = 'morning-coop:sound';
  const $ = id => document.getElementById(id);
  const timeFormat = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  const yardSlots = [
    [43, 81, 1], [63, 91, -1], [81, 79, 1], [91, 91, -1],
    [25, 91, 1], [58, 75, 1], [79, 94, -1], [11, 85, 1],
  ];
  const journalIcons = { home: 'house', feed: 'feed', egg: 'basket' };
  const hens = new Map();
  const cards = new Map();
  const nameInput = $('hen-name');
  const adoptDialog = $('adopt-dialog');
  let soundOn = load(soundKey) === 'on';
  let state = game.read(load(saveKey)) || game.newGame();
  let audioContext;
  let lastJournal = '';

  function load(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function save() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(state));
    } catch {
      $('save-indicator').textContent = '当前浏览器无法保存进度';
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#i-${name}`);
    svg.append(use);
    return svg;
  }

  function sprite(type, name) {
    const img = element('img');
    img.src = `./assets/${type}-${name}.png`;
    img.alt = '';
    img.draggable = false;
    return img;
  }

  function buildEggCards() {
    for (const [type, egg] of Object.entries(game.EGGS)) {
      const card = element('div', 'egg-card');
      const portrait = element('div', 'egg-portrait');
      const count = element('span', 'egg-tally');
      card.dataset.type = type;
      card.title = egg.description;
      portrait.append(sprite('egg', egg.sprite));
      card.append(portrait, element('strong', '', egg.label), count);
      $('egg-grid').append(card);
      cards.set(type, { card, count });
    }
  }

  function buildBreedOptions() {
    for (const [index, [breed, info]] of Object.entries(game.BREEDS).entries()) {
      const label = element('label', 'breed-option');
      const input = element('input');
      input.type = 'radio';
      input.name = 'breed';
      input.value = breed;
      input.defaultChecked = index === 0;
      label.append(input, sprite('hen', breed), element('span', '', info.label));
      $('breed-list').append(label);
    }
  }

  function createHen(hen, index) {
    const [x, y, facing] = yardSlots[index];
    const spot = element('div', 'yard-slot hen-spot');
    const eggSpot = element('div', 'yard-slot egg-spot');
    const button = element('button', 'hen-sprite');
    const name = element('span', 'hen-name', hen.name);
    for (const slot of [spot, eggSpot]) {
      slot.style.left = `${x}%`;
      slot.style.setProperty('--yard-top', `${y}%`);
      slot.style.setProperty('--mobile-top', `${Math.min(y, 91)}%`);
    }
    spot.style.setProperty('--depth', y);
    spot.style.setProperty('--facing', facing);
    spot.style.setProperty('--idle-delay', `${index * -1.13}s`);
    eggSpot.classList.toggle('near-edge', x >= 90);
    button.type = 'button';
    button.setAttribute('aria-label', `和${hen.name}打招呼`);
    button.append(sprite('hen', hen.breed));
    button.addEventListener('click', () => {
      const currentHen = state.hens.find(item => item.id === hen.id);
      if (!currentHen) return;
      animateHen(spot, 'greet');
      effect('♥', x, y - 19);
      showTip(currentHen.egg ? `${hen.name}有一颗蛋等你来捡。` : `${hen.name}咕咕叫了两声。`);
      chirp('hello');
    });
    spot.append(element('span', 'hen-shadow'), button, name);
    $('flock').append(spot);
    $('yard-eggs').append(eggSpot);
    return { spot, eggSpot, button, eggType: null, eggButton: null };
  }

  function renderHens() {
    const liveIds = new Set(state.hens.map(hen => hen.id));
    for (const [id, view] of hens) {
      if (!liveIds.has(id)) {
        view.spot.remove();
        view.eggSpot.remove();
        hens.delete(id);
      }
    }
    state.hens.forEach((hen, index) => {
      if (!hens.has(hen.id)) hens.set(hen.id, createHen(hen, index));
      const view = hens.get(hen.id);
      if (view.eggType === hen.egg) return;
      const focusedEgg = view.eggButton && document.activeElement === view.eggButton;
      view.eggButton?.remove();
      view.eggType = hen.egg;
      view.eggButton = null;
      if (hen.egg) {
        const egg = element('button', 'egg-on-grass');
        egg.type = 'button';
        egg.setAttribute('aria-label', `捡起${hen.name}的${game.EGGS[hen.egg].label}`);
        egg.append(sprite('egg', game.EGGS[hen.egg].sprite));
        egg.addEventListener('click', () => pickUp(hen.id));
        view.eggSpot.append(egg);
        view.eggButton = egg;
      }
      if (focusedEgg) (view.eggButton || view.button).focus();
    });
  }

  function render(now) {
    const ready = state.hens.filter(hen => hen.egg).length;
    const soonest = Math.min(...state.hens.filter(hen => !hen.egg).map(hen => hen.nextAt));
    const total = Object.values(state.eggs).reduce((sum, count) => sum + count, 0);
    const found = Object.values(state.eggs).filter(Boolean).length;
    $('day-label').textContent = `第 ${game.dayNumber(state.startedAt, now)} 天`;
    $('hen-count').textContent = `${state.hens.length} / ${game.MAX_HENS} 只鸡`;
    $('nest-count').textContent = ready;
    $('nest-count').hidden = ready === 0;
    $('adopt-button').disabled = state.hens.length >= game.MAX_HENS;
    $('next-egg').textContent = ready ? `有 ${ready} 颗蛋等你捡` : `下颗蛋约 ${Math.max(0, Math.ceil((soonest - now) / 1000))} 秒`;
    $('total-eggs').textContent = total;
    $('discovery-count').textContent = `${found} / ${cards.size} 已发现`;
    for (const [type, { card, count }] of cards) {
      card.classList.toggle('found', state.eggs[type] > 0);
      count.textContent = state.eggs[type] ? `已收集 × ${state.eggs[type]}` : '待发现';
    }
    renderHens();

    const journal = JSON.stringify(state.journal);
    if (journal !== lastJournal) {
      const rows = state.journal.slice(0, 3).map(entry => {
        const li = element('li');
        const time = element('time', '', timeFormat.format(entry.stamp));
        time.dateTime = new Date(entry.stamp).toISOString();
        li.append(icon(journalIcons[entry.type] || 'book'), element('span', '', entry.text), time);
        return li;
      });
      $('journal').replaceChildren(...rows);
      lastJournal = journal;
    }
  }

  function sync(now) {
    const stored = game.read(load(saveKey));
    if (stored) state = stored;
    if (game.advance(state, now)) save();
  }

  function showTip(message) {
    $('stage-tip').textContent = message;
  }

  function animateHen(spot, animation) {
    spot.classList.remove(animation);
    void spot.offsetWidth;
    spot.classList.add(animation);
    setTimeout(() => spot.classList.remove(animation), 1000);
  }

  function effect(text, x, y, className = '') {
    const node = element('span', `effect ${className}`, text);
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    $('effects').append(node);
    setTimeout(() => node.remove(), 1000);
  }

  function pickUp(henId) {
    const now = Date.now();
    sync(now);
    const { count, kinds } = game.collect(state, now, henId);
    if (count) {
      save();
      showTip(`收进篮子了！${kinds}`);
      chirp('collect');
    } else {
      showTip('鸡窝还空着，再等一小会儿。');
    }
    render(now);
  }

  async function chirp(kind) {
    if (!soundOn) return;
    try {
      audioContext ||= new AudioContext();
      if (audioContext.state === 'suspended') await audioContext.resume();
      const notes = { hello: [440, 392], feed: [330, 440, 554], collect: [523, 659, 784] }[kind];
      notes.forEach((frequency, index) => {
        const start = audioContext.currentTime + index * .085;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(.001, start);
        gain.gain.exponentialRampToValueAtTime(.065, start + .014);
        gain.gain.exponentialRampToValueAtTime(.001, start + .15);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + .16);
      });
    } catch {
      // Audio can be unavailable in an embedded or muted browser.
    }
  }

  function renderSound() {
    $('sound-button').setAttribute('aria-pressed', String(soundOn));
    $('sound-icon').setAttribute('href', soundOn ? '#i-sound' : '#i-muted');
    $('sound-label').textContent = soundOn ? '音效开' : '音效关';
  }

  $('feed-button').addEventListener('click', () => {
    const now = Date.now();
    sync(now);
    const willEat = state.hens.filter(hen => hen.fedUntil <= now);
    const fed = game.feed(state, now);
    if (fed) {
      save();
      for (const hen of willEat) {
        const index = state.hens.indexOf(hen);
        const [x, y] = yardSlots[index];
        if (hens.has(hen.id)) animateHen(hens.get(hen.id).spot, 'peck');
        for (let offset = -4; offset <= 4; offset += 4) effect('', x + offset, y - 2, 'seed');
      }
      showTip(`${fed} 只小鸡吃饱了，下蛋会更快。`);
      chirp('feed');
    } else {
      const seconds = Math.max(1, Math.ceil((Math.min(...state.hens.map(hen => hen.fedUntil)) - now) / 1000));
      showTip(`小鸡们还饱着，约 ${seconds} 秒后再来撒谷子。`);
    }
    render(now);
  });

  $('collect-button').addEventListener('click', () => pickUp());
  $('sound-button').addEventListener('click', () => {
    soundOn = !soundOn;
    try {
      localStorage.setItem(soundKey, soundOn ? 'on' : 'off');
    } catch {
      // The toggle still works for the current page.
    }
    renderSound();
    chirp('hello');
  });
  $('help-button').addEventListener('click', () => $('help-dialog').showModal());
  $('adopt-button').addEventListener('click', () => {
    $('adopt-form').reset();
    nameInput.setCustomValidity('');
    adoptDialog.showModal();
    nameInput.focus();
  });
  nameInput.addEventListener('input', () => nameInput.setCustomValidity(''));
  $('adopt-form').addEventListener('submit', event => {
    event.preventDefault();
    const now = Date.now();
    sync(now);
    if (state.hens.length === game.MAX_HENS) {
      adoptDialog.close();
      showTip('小院已经住满啦。');
      render(now);
      return;
    }
    const form = new FormData(event.currentTarget);
    const hen = game.adopt(state, now, form.get('name'), form.get('breed'));
    if (!hen) {
      nameInput.setCustomValidity('给小鸡取一个名字吧。');
      nameInput.reportValidity();
      return;
    }
    save();
    adoptDialog.close();
    showTip(`欢迎${hen.name}搬进小院！`);
    chirp('hello');
    render(now);
    animateHen(hens.get(hen.id).spot, 'greet');
    if ($('adopt-button').disabled) hens.get(hen.id).button.focus();
  });

  document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });

  function tick() {
    const now = Date.now();
    sync(now);
    render(now);
  }

  buildEggCards();
  buildBreedOptions();
  renderSound();
  save();
  tick();
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  window.addEventListener('storage', event => {
    if (event.key === saveKey) tick();
  });
})();

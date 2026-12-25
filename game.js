let state = JSON.parse(localStorage.getItem('so2_pro_v1')) || {
  gold: 1000,
  inv: [],
  unlocked: [],
  doneAch: [],
  promos: [],
  stats: { opened: 0, upgrades: 0, crafts: 0, arcanes: 0, nameless: 0 }
};

let currentCase = CASES[0];
let spinMulti = 1;
let isSpinning = false;
let spinTimer = null;
let pendingDrops = [];
let pendingCost = 0;

let upgSrcIdx = -1;
let upgDstSkin = null;
let upgSpinning = false;
let pickMode = 'src';

let craftSelected = [];

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq = 600, dur = 0.04, type = 'sine', vol = 0.08) {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

function save() {
  checkAchievements();
  localStorage.setItem('so2_pro_v1', JSON.stringify(state));
  document.getElementById('gold').innerText = state.gold.toFixed(2);
  document.getElementById('ach-stat').innerText = `${state.doneAch.length}/${ACHIEVEMENTS.length}`;
  document.getElementById('idx-stat').innerText = `${state.unlocked.length}/${ALL_SKINS.length}`;
}

function registerSkin(skin) {
  if (!state.unlocked.includes(skin.name)) {
    state.unlocked.push(skin.name);
  }
  if (skin.rarity === 'arcane') state.stats.arcanes++;
  if (skin.rarity === 'nameless') state.stats.nameless++;
}

function checkAchievements() {
  let gotNew = false;
  ACHIEVEMENTS.forEach(a => {
    if (!state.doneAch.includes(a.id) && a.req(state)) {
      state.doneAch.push(a.id);
      state.gold += a.rew;
      gotNew = true;
    }
  });
  if (gotNew) playTone(880, 0.25, 'triangle', 0.12);
}

/* --- CASES --- */
function renderShowcase() {
  const list = document.getElementById('cases-list');
  list.innerHTML = CASES.map(c => `
    <div class="case-card" onclick="openCaseRoom('${c.id}')">
      <div class="case-art">${getCaseSVG(c.c1, c.c2, c.badge)}</div>
      <div class="case-name">${c.name}</div>
      <div class="case-price">${c.price} G</div>
    </div>
  `).join('');
}

function openCaseRoom(id) {
  currentCase = CASES.find(c => c.id === id);
  document.getElementById('cases-showcase').style.display = 'none';
  document.getElementById('case-room').style.display = 'block';
  document.getElementById('room-name').innerText = currentCase.name;
  updateOpenBtn();
  fillIdleTrack();
  document.getElementById('case-preview').innerHTML = currentCase.items.map(it => `
    <div class="item-card" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
      <div class="item-title">${it.name}</div>
      <div class="item-price">${it.price} G</div>
    </div>
  `).join('');
}

function backToCases() {
  if (isSpinning) return;
  document.getElementById('case-room').style.display = 'none';
  document.getElementById('cases-showcase').style.display = 'block';
}

function setMulti(m, btn) {
  if (isSpinning) return;
  spinMulti = m;
  document.querySelectorAll('.m-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateOpenBtn();
}

function updateOpenBtn() {
  const btn = document.getElementById('open-btn');
  if (isSpinning) {
    btn.className = 'btn btn-skip';
    btn.innerText = '⏩ Пропустить анимацию';
  } else {
    btn.className = 'btn btn-open';
    btn.innerText = `Открыть x${spinMulti} (${currentCase.price * spinMulti} G)`;
  }
}

function rollFromCase(caseObj) {
  const raritiesInCase = [...new Set(caseObj.items.map(i => i.rarity))];
  let totalWeight = 0;
  raritiesInCase.forEach(r => totalWeight += RARITIES[r].chance);
  let rnd = Math.random() * totalWeight;
  let pickedRar = raritiesInCase[0];
  for (const r of raritiesInCase) {
    rnd -= RARITIES[r].chance;
    if (rnd <= 0) { pickedRar = r; break; }
  }
  const pool = caseObj.items.filter(i => i.rarity === pickedRar);
  return pool[Math.floor(Math.random() * pool.length)];
}

function fillIdleTrack() {
  const track = document.getElementById('track');
  track.style.transition = 'none';
  track.style.transform = 'translateX(0px)';
  let html = '';
  for (let i = 0; i < 12; i++) {
    const it = currentCase.items[i % currentCase.items.length];
    html += `<div class="r-item" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
      <div class="r-name">${it.name}</div>
    </div>`;
  }
  track.innerHTML = html;
}

function handleSpinBtn() {
  if (isSpinning) {
    finishSpin();
    return;
  }
  const totalCost = currentCase.price * spinMulti;
  if (state.gold < totalCost) {
    alert('Недостаточно голды! Зайди во вкладку «Прогресс -> Бонусы» и натапай или введи промокод SO2.');
    return;
  }
  state.gold -= totalCost;
  pendingCost = totalCost;
  pendingDrops = [];
  for (let i = 0; i < spinMulti; i++) {
    pendingDrops.push(rollFromCase(currentCase));
  }
  save();

  isSpinning = true;
  updateOpenBtn();

  const track = document.getElementById('track');
  const winIdx = 32;
  const mainDrop = pendingDrops[0];
  let html = '';
  for (let i = 0; i < 40; i++) {
    const it = (i === winIdx) ? mainDrop : rollFromCase(currentCase);
    html += `<div class="r-item" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
      <div class="r-name">${it.name}</div>
    </div>`;
  }

  track.style.transition = 'none';
  track.style.transform = 'translateX(0px)';
  track.innerHTML = html;

  const itemW = 114;
  const center = track.parentElement.offsetWidth / 2;
  const offset = Math.floor(Math.random() * 50) - 25;
  const targetX = (winIdx * itemW) + (itemW / 2) - center + offset;

  let lastStep = 0;
  const start = performance.now();
  const dur = 3800;

  function tickAnim(now) {
    if (!isSpinning) return;
    const p = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 4);
    const step = Math.floor((ease * targetX) / itemW);
    if (step > lastStep) {
      playTone(480 + (1 - p) * 240, 0.03);
      lastStep = step;
    }
    if (p < 1) requestAnimationFrame(tickAnim);
  }
  requestAnimationFrame(tickAnim);

  setTimeout(() => {
    if (!isSpinning) return;
    track.style.transition = `transform ${dur}ms cubic-bezier(0.1, 0.85, 0.15, 1)`;
    track.style.transform = `translateX(-${targetX}px)`;
  }, 25);

  spinTimer = setTimeout(finishSpin, dur + 120);
}

function finishSpin() {
  if (!isSpinning) return;
  clearTimeout(spinTimer);
  isSpinning = false;
  updateOpenBtn();

  state.stats.opened += pendingDrops.length;
  pendingDrops.forEach(d => {
    registerSkin(d);
    state.inv.push({ ...d, uid: Date.now() + Math.random() });
  });
  save();
  playTone(820, 0.2, 'triangle', 0.1);
  showDropModal();
}

function showDropModal() {
  const modal = document.getElementById('win-modal');
  const singleView = document.getElementById('single-win-view');
  const multiView = document.getElementById('multi-win-view');
  const sum = pendingDrops.reduce((a, b) => a + b.price, 0);
  const diff = sum - pendingCost;

  if (pendingDrops.length === 1) {
    singleView.style.display = 'block';
    multiView.style.display = 'none';
    const it = pendingDrops[0];
    const r = RARITIES[it.rarity];
    document.getElementById('modal-border').style.borderColor = r.color;
    document.getElementById('win-rarity').style.color = r.color;
    document.getElementById('win-rarity').innerText = r.name;
    document.getElementById('win-svg').innerHTML = getWeaponSVG(it.type, it.c1, it.c2, it.pat);
    document.getElementById('win-name').innerText = it.name;
    document.getElementById('win-price').innerText = `${it.price} G`;

    const badge = document.getElementById('win-profit');
    if (diff >= 0) {
      badge.className = 'win-badge win';
      badge.innerText = `WIN • ОКУП (+${diff.toFixed(0)} G)`;
    } else {
      badge.className = 'win-badge lose';
      badge.innerText = `LOSE • НЕОКУП (${diff.toFixed(0)} G)`;
    }
  } else {
    singleView.style.display = 'none';
    multiView.style.display = 'block';
    document.getElementById('modal-border').style.borderColor = 'var(--gold)';
    document.getElementById('multi-sum').innerText = sum.toFixed(0);
    document.getElementById('multi-grid').innerHTML = pendingDrops.map(it => `
      <div class="m-drop" style="border-color:${RARITIES[it.rarity].color}">
        ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
        <div>${it.name}</div>
        <div style="color:var(--gold);">${it.price} G</div>
      </div>
    `).join('');

    const badge = document.getElementById('multi-profit');
    if (diff >= 0) {
      badge.className = 'win-badge win';
      badge.innerText = `WIN • ОБЩИЙ ОКУП (+${diff.toFixed(0)} G)`;
    } else {
      badge.className = 'win-badge lose';
      badge.innerText = `LOSE • НЕОКУП (${diff.toFixed(0)} G)`;
    }
  }
  modal.classList.add('show');
}

function closeModal() {
  document.getElementById('win-modal').classList.remove('show');
  pendingDrops = [];
}

function sellWon() {
  if (pendingDrops.length === 1) {
    state.gold += pendingDrops[0].price;
    state.inv.pop();
    save();
    playTone(720, 0.08);
  }
  closeModal();
}

function sellMultiWon() {
  const cnt = pendingDrops.length;
  if (cnt > 0) {
    const sum = pendingDrops.reduce((a, b) => a + b.price, 0);
    state.gold += sum;
    state.inv.splice(state.inv.length - cnt, cnt);
    save();
    playTone(720, 0.12);
  }
  closeModal();
}

/* --- INVENTORY --- */
function renderInv() {
  const grid = document.getElementById('inv-grid');
  document.getElementById('inv-count').innerText = state.inv.length;
  const total = state.inv.reduce((a, b) => a + b.price, 0);
  document.getElementById('inv-total').innerText = total.toFixed(0);

  if (state.inv.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#666;padding:30px;">Инвентарь пуст</div>';
    return;
  }
  grid.innerHTML = state.inv.map((it, idx) => `
    <div class="item-card" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
      <div class="item-title">${it.name}</div>
      <div class="item-price">${it.price} G</div>
      <button class="sell-one" onclick="sellOne(${idx})">Продать</button>
    </div>
  `).reverse().join('');
}

function sellOne(idx) {
  state.gold += state.inv[idx].price;
  state.inv.splice(idx, 1);
  if (upgSrcIdx === idx) upgSrcIdx = -1;
  save();
  renderInv();
  playTone(700, 0.06);
}

function sellAll() {
  if (!state.inv.length) return;
  state.gold += state.inv.reduce((a, b) => a + b.price, 0);
  state.inv = [];
  upgSrcIdx = -1;
  craftSelected = [];
  save();
  renderInv();
  playTone(800, 0.12);
}

/* --- UPGRADE --- */
function updateUpgUI() {
  const srcBody = document.getElementById('upg-src-body');
  const dstBody = document.getElementById('upg-dst-body');
  const srcItem = state.inv[upgSrcIdx];

  if (srcItem) {
    srcBody.innerHTML = `${getWeaponSVG(srcItem.type, srcItem.c1, srcItem.c2, srcItem.pat)}<div><b>${srcItem.name}</b></div><div style="color:var(--gold)">${srcItem.price} G</div>`;
  } else {
    upgSrcIdx = -1;
    srcBody.innerHTML = 'Нажми, чтобы выбрать';
  }

  if (upgDstSkin) {
    dstBody.innerHTML = `${getWeaponSVG(upgDstSkin.type, upgDstSkin.c1, upgDstSkin.c2, upgDstSkin.pat)}<div><b>${upgDstSkin.name}</b></div><div style="color:var(--gold)">${upgDstSkin.price} G</div>`;
  } else {
    dstBody.innerHTML = 'Нажми, чтобы выбрать';
  }

  let chance = 0;
  if (srcItem && upgDstSkin && upgDstSkin.price > srcItem.price) {
    chance = Math.min(80, Math.max(1, (srcItem.price / upgDstSkin.price) * 85));
  }
  document.getElementById('upg-pct').innerText = chance.toFixed(1) + '%';
  const circ = 314.16;
  document.getElementById('upg-ring').style.strokeDashoffset = circ - (circ * chance / 100);
}

function openUpgPicker(mode) {
  if (upgSpinning) return;
  pickMode = mode;
  const grid = document.getElementById('pick-grid');
  document.getElementById('pick-title').innerText = mode === 'src' ? 'Выбери свой скин' : 'Выбери цель апгрейда';

  if (mode === 'src') {
    if (!state.inv.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;padding:20px;color:#888;">Инвентарь пуст</div>';
    } else {
      grid.innerHTML = state.inv.map((it, idx) => `
        <div class="item-card" style="border-color:${RARITIES[it.rarity].color}" onclick="selectUpgSrc(${idx})">
          ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
          <div class="item-title">${it.name}</div>
          <div class="item-price">${it.price} G</div>
        </div>
      `).reverse().join('');
    }
  } else {
    const minP = upgSrcIdx > -1 && state.inv[upgSrcIdx] ? state.inv[upgSrcIdx].price : 0;
    const pool = ALL_SKINS.filter(s => s.price > minP);
    grid.innerHTML = pool.map((it, idx) => `
      <div class="item-card" style="border-color:${RARITIES[it.rarity].color}" onclick="selectUpgDst('${it.name.replace(/'/g, "\'")}')">
        ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
        <div class="item-title">${it.name}</div>
        <div class="item-price">${it.price} G</div>
      </div>
    `).join('');
  }
  document.getElementById('pick-modal').classList.add('show');
}

function closePickModal() {
  document.getElementById('pick-modal').classList.remove('show');
}

function selectUpgSrc(idx) {
  upgSrcIdx = idx;
  if (upgDstSkin && upgDstSkin.price <= state.inv[idx].price) upgDstSkin = null;
  closePickModal();
  updateUpgUI();
}

function selectUpgDst(name) {
  upgDstSkin = ALL_SKINS.find(s => s.name === name);
  closePickModal();
  updateUpgUI();
}

function setUpgMult(mult) {
  if (upgSpinning) return;
  const srcItem = state.inv[upgSrcIdx];
  if (!srcItem) { alert('Сначала выбери свой скин слева!'); return; }
  const targetPrice = srcItem.price * mult;
  let best = ALL_SKINS.find(s => s.price >= targetPrice) || ALL_SKINS[ALL_SKINS.length - 1];
  if (best.price <= srcItem.price) { alert('Нет скинов дороже этого!'); return; }
  upgDstSkin = best;
  updateUpgUI();
}

function startUpgrade() {
  if (upgSpinning) return;
  const srcItem = state.inv[upgSrcIdx];
  if (!srcItem || !upgDstSkin || upgDstSkin.price <= srcItem.price) {
    alert('Выбери свой скин и более дорогую цель!');
    return;
  }
  const chance = Math.min(80, Math.max(1, (srcItem.price / upgDstSkin.price) * 85));
  const win = (Math.random() * 100) <= chance;

  upgSpinning = true;
  document.getElementById('upg-btn').disabled = true;

  const winAngle = (chance / 100) * 360;
  const stopDeg = win
    ? Math.floor(Math.random() * Math.max(1, winAngle - 4)) + 2
    : Math.floor(winAngle + 5 + Math.random() * Math.max(1, 350 - winAngle));
  const totalRot = 1440 + stopDeg;

  const arrow = document.getElementById('upg-arrow');
  arrow.style.transition = 'none';
  arrow.style.transform = 'rotate(0deg)';

  let lastDeg = 0;
  const t0 = performance.now();
  const dur = 2800;
  function tickWheel(now) {
    const p = Math.min((now - t0) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const cur = ease * totalRot;
    if (cur - lastDeg > 32) {
      playTone(550 + (1 - p) * 200, 0.03);
      lastDeg = cur;
    }
    if (p < 1 && upgSpinning) requestAnimationFrame(tickWheel);
  }
  requestAnimationFrame(tickWheel);

  setTimeout(() => {
    arrow.style.transition = `transform ${dur}ms cubic-bezier(0.12, 0.85, 0.2, 1)`;
    arrow.style.transform = `rotate(${totalRot}deg)`;
  }, 20);

  setTimeout(() => {
    upgSpinning = false;
    document.getElementById('upg-btn').disabled = false;
    state.inv.splice(upgSrcIdx, 1);
    upgSrcIdx = -1;

    if (win) {
      state.stats.upgrades++;
      registerSkin(upgDstSkin);
      state.inv.push({ ...upgDstSkin, uid: Date.now() + Math.random() });
      playTone(900, 0.25, 'triangle', 0.12);
      alert(`УСПЕХ! Ты выбил ${upgDstSkin.name} (${upgDstSkin.price} G)!`);
    } else {
      playTone(180, 0.3, 'sawtooth', 0.1);
      alert('НЕУДАЧА! Скин сгорел в апгрейде.');
    }
    save();
    updateUpgUI();
  }, dur + 120);
}

/* --- CRAFT --- */
function renderCraft() {
  document.getElementById('craft-cnt').innerText = craftSelected.length;
  document.getElementById('craft-btn').disabled = craftSelected.length !== 10;

  let slotsHtml = '';
  for (let i = 0; i < 10; i++) {
    const invIdx = craftSelected[i];
    const it = invIdx !== undefined ? state.inv[invIdx] : null;
    slotsHtml += `<div class="c-slot">${it ? getWeaponSVG(it.type, it.c1, it.c2, it.pat) : ''}</div>`;
  }
  document.getElementById('craft-slots').innerHTML = slotsHtml;

  const invGrid = document.getElementById('craft-inv');
  if (!state.inv.length) {
    invGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#666;padding:20px;">Нет скинов для контракта</div>';
    return;
  }
  invGrid.innerHTML = state.inv.map((it, idx) => {
    const sel = craftSelected.includes(idx);
    return `<div class="item-card ${sel ? 'selected' : ''}" style="border-color:${RARITIES[it.rarity].color}" onclick="toggleCraftItem(${idx})">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
      <div class="item-title">${it.name}</div>
      <div class="item-price">${it.price} G</div>
    </div>`;
  }).reverse().join('');
}

function toggleCraftItem(idx) {
  const pos = craftSelected.indexOf(idx);
  if (pos > -1) {
    craftSelected.splice(pos, 1);
  } else if (craftSelected.length < 10) {
    craftSelected.push(idx);
  }
  renderCraft();
}

function clearCraft() {
  craftSelected = [];
  renderCraft();
}

function doCraft() {
  if (craftSelected.length !== 10) return;
  const items = craftSelected.map(i => state.inv[i]);
  const avgPrice = items.reduce((a, b) => a + b.price, 0) / 10;
  const targetPrice = avgPrice * 2.4;

  const candidates = ALL_SKINS.filter(s => s.price >= targetPrice * 0.8 && s.price <= targetPrice * 1.8);
  const reward = candidates.length
    ? candidates[Math.floor(Math.random() * candidates.length)]
    : ALL_SKINS[ALL_SKINS.length - 1];

  craftSelected.sort((a, b) => b - a).forEach(i => state.inv.splice(i, 1));
  craftSelected = [];
  upgSrcIdx = -1;

  state.stats.crafts++;
  registerSkin(reward);
  state.inv.push({ ...reward, uid: Date.now() + Math.random() });
  save();
  renderCraft();
  playTone(860, 0.25, 'triangle', 0.12);
  alert(`КОНТРАКТ ВЫПОЛНЕН! Получен: ${reward.name} (${reward.price} G)!`);
}

/* --- PROGRESS, INDEX, BONUS --- */
function renderAchievements() {
  document.getElementById('ach-list').innerHTML = ACHIEVEMENTS.map(a => {
    const done = state.doneAch.includes(a.id);
    return `<div class="ach-card ${done ? 'done' : ''}">
      <div class="ach-info"><b>${a.title}</b><span>${a.desc}</span></div>
      <div class="ach-rew">${done ? '✓ Готово' : `+${a.rew} G`}</div>
    </div>`;
  }).join('');
}

function renderIndex() {
  document.getElementById('idx-grid').innerHTML = ALL_SKINS.map(it => {
    const has = state.unlocked.includes(it.name);
    return `<div class="item-card ${has ? '' : 'locked'}" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
      <div class="item-title">${has ? it.name : '???'}</div>
      <div class="item-price">${it.price} G</div>
    </div>`;
  }).join('');
}

function clickGold() {
  state.gold += 25;
  save();
  playTone(660, 0.04);
}

function usePromo() {
  const inp = document.getElementById('promo-in');
  const code = inp.value.trim().toUpperCase();
  if (!code) return;
  if (state.promos.includes(code)) {
    alert('Промокод уже активирован!');
    return;
  }
  if (PROMO_CODES[code]) {
    state.gold += PROMO_CODES[code];
    state.promos.push(code);
    inp.value = '';
    save();
    playTone(850, 0.15);
    alert(`Промокод активирован! +${PROMO_CODES[code]} G`);
  } else {
    alert('Неверный промокод!');
  }
}

function resetSave() {
  if (confirm('Точно сбросить весь прогресс?')) {
    localStorage.removeItem('so2_pro_v1');
    location.reload();
  }
}

/* --- NAVIGATION --- */
function setTab(name, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('t-' + name).classList.add('active');
  btn.classList.add('active');

  if (name === 'inv') renderInv();
  if (name === 'upg') updateUpgUI();
  if (name === 'craft') renderCraft();
  if (name === 'more') { renderAchievements(); renderIndex(); }
}

function setSubTab(name, btn) {
  document.querySelectorAll('.sub-view').forEach(v => v.style.display = 'none');
  document.querySelectorAll('.s-tab').forEach(b => b.classList.remove('active'));
  document.getElementById('sub-' + name).style.display = 'block';
  btn.classList.add('active');
  if (name === 'ach') renderAchievements();
  if (name === 'idx') renderIndex();
}

save();
renderShowcase();

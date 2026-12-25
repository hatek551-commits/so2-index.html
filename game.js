let state = JSON.parse(localStorage.getItem('so2_pro_v1')) || {
  gold: 1000, inv: [], unlocked: [], doneAch: [], promos: [],
  stats: { opened: 0, upgrades: 0, crafts: 0, arcanes: 0, nameless: 0 }
};

let currentCase = CASES[0];
let spinMulti = 1, isSpinning = false, spinTimer = null;
let pendingDrops = [], pendingCost = 0;
let upgSrcIdx = -1, upgDstSkin = null, upgSpinning = false, pickPool = [];
let craftSelected = [];

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq = 600, dur = 0.04, type = 'sine', vol = 0.08) {
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

function save() {
  let gotNew = false;
  ACHIEVEMENTS.forEach(a => {
    if (!state.doneAch.includes(a.id) && a.req(state)) {
      state.doneAch.push(a.id); state.gold += a.rew; gotNew = true;
    }
  });
  if (gotNew) playTone(880, 0.25, 'triangle', 0.12);
  localStorage.setItem('so2_pro_v1', JSON.stringify(state));
  document.getElementById('gold').innerText = state.gold.toFixed(2);
  document.getElementById('ach-stat').innerText = `${state.doneAch.length}/${ACHIEVEMENTS.length}`;
  document.getElementById('idx-stat').innerText = `${state.unlocked.length}/${ALL_SKINS.length}`;
}

function regSkin(s) {
  if (!state.unlocked.includes(s.name)) state.unlocked.push(s.name);
  if (s.rarity === 'arcane') state.stats.arcanes++;
  if (s.rarity === 'nameless') state.stats.nameless++;
}

function renderShowcase() {
  document.getElementById('cases-list').innerHTML = CASES.map(c => `
    <div class="case-card" onclick="openCaseRoom('${c.id}')">
      <div class="case-art">${getCaseSVG(c.c1, c.c2, c.badge)}</div>
      <div class="case-name">${c.name}</div>
      <div class="case-price">${c.price} G</div>
    </div>`).join('');
}

function openCaseRoom(id) {
  currentCase = CASES.find(c => c.id === id);
  document.getElementById('cases-showcase').style.display = 'none';
  document.getElementById('case-room').style.display = 'block';
  document.getElementById('room-name').innerText = currentCase.name;
  updateOpenBtn(); fillIdleTrack();
  document.getElementById('case-preview').innerHTML = currentCase.items.map(it => `
    <div class="item-card" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}
      <div class="item-title">${it.name}</div>
      <div class="item-price">${it.price} G</div>
    </div>`).join('');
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
  btn.className = isSpinning ? 'btn btn-skip' : 'btn btn-open';
  btn.innerText = isSpinning ? '⏩ Пропустить анимацию' : `Открыть x${spinMulti} (${currentCase.price * spinMulti} G)`;
}

function rollFromCase(c) {
  const rars = [...new Set(c.items.map(i => i.rarity))];
  let w = 0; rars.forEach(r => w += RARITIES[r].chance);
  let rnd = Math.random() * w, picked = rars[0];
  for (const r of rars) { rnd -= RARITIES[r].chance; if (rnd <= 0) { picked = r; break; } }
  const pool = c.items.filter(i => i.rarity === picked);
  return pool[Math.floor(Math.random() * pool.length)];
}

function fillIdleTrack() {
  const t = document.getElementById('track');
  t.style.transition = 'none'; t.style.transform = 'translateX(0px)';
  t.innerHTML = Array.from({ length: 12 }, (_, i) => {
    const it = currentCase.items[i % currentCase.items.length];
    return `<div class="r-item" style="border-color:${RARITIES[it.rarity].color}">${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div class="r-name">${it.name}</div></div>`;
  }).join('');
}

function handleSpinBtn() {
  if (isSpinning) { finishSpin(); return; }
  const cost = currentCase.price * spinMulti;
  if (state.gold < cost) { alert('Недостаточно голды! Зайди в Прогресс -> Бонусы.'); return; }
  state.gold -= cost; pendingCost = cost;
  pendingDrops = Array.from({ length: spinMulti }, () => rollFromCase(currentCase));
  save(); isSpinning = true; updateOpenBtn();

  const t = document.getElementById('track'), winIdx = 32;
  t.style.transition = 'none'; t.style.transform = 'translateX(0px)';
  t.innerHTML = Array.from({ length: 40 }, (_, i) => {
    const it = i === winIdx ? pendingDrops[0] : rollFromCase(currentCase);
    return `<div class="r-item" style="border-color:${RARITIES[it.rarity].color}">${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div class="r-name">${it.name}</div></div>`;
  }).join('');

  const itemW = 114, center = t.parentElement.offsetWidth / 2;
  const targetX = (winIdx * itemW) + (itemW / 2) - center + (Math.floor(Math.random() * 50) - 25);
  let lastStep = 0; const start = performance.now(), dur = 3800;

  function tick(now) {
    if (!isSpinning) return;
    const p = Math.min((now - start) / dur, 1);
    const step = Math.floor(((1 - Math.pow(1 - p, 4)) * targetX) / itemW);
    if (step > lastStep) { playTone(480 + (1 - p) * 240, 0.03); lastStep = step; }
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  setTimeout(() => { if (isSpinning) { t.style.transition = `transform ${dur}ms cubic-bezier(0.1,0.85,0.15,1)`; t.style.transform = `translateX(-${targetX}px)`; } }, 25);
  spinTimer = setTimeout(finishSpin, dur + 120);
}

function finishSpin() {
  if (!isSpinning) return;
  clearTimeout(spinTimer); isSpinning = false; updateOpenBtn();
  state.stats.opened += pendingDrops.length;
  pendingDrops.forEach(d => { regSkin(d); state.inv.push({ ...d, uid: Date.now() + Math.random() }); });
  save(); playTone(820, 0.2, 'triangle', 0.1);

  const sum = pendingDrops.reduce((a, b) => a + b.price, 0), diff = sum - pendingCost;
  const sView = document.getElementById('single-win-view'), mView = document.getElementById('multi-win-view');
  if (pendingDrops.length === 1) {
    sView.style.display = 'block'; mView.style.display = 'none';
    const it = pendingDrops[0], r = RARITIES[it.rarity];
    document.getElementById('modal-border').style.borderColor = r.color;
    document.getElementById('win-rarity').style.color = r.color;
    document.getElementById('win-rarity').innerText = r.name;
    document.getElementById('win-svg').innerHTML = getWeaponSVG(it.type, it.c1, it.c2, it.pat);
    document.getElementById('win-name').innerText = it.name;
    document.getElementById('win-price').innerText = `${it.price} G`;
    const b = document.getElementById('win-profit');
    b.className = diff >= 0 ? 'win-badge win' : 'win-badge lose';
    b.innerText = diff >= 0 ? `WIN • ОКУП (+${diff.toFixed(0)} G)` : `LOSE • НЕОКУП (${diff.toFixed(0)} G)`;
  } else {
    sView.style.display = 'none'; mView.style.display = 'block';
    document.getElementById('modal-border').style.borderColor = 'var(--gold)';
    document.getElementById('multi-sum').innerText = sum.toFixed(0);
    document.getElementById('multi-grid').innerHTML = pendingDrops.map(it => `
      <div class="m-drop" style="border-color:${RARITIES[it.rarity].color}">${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div>${it.name}</div><div style="color:var(--gold)">${it.price} G</div></div>`).join('');
    const b = document.getElementById('multi-profit');
    b.className = diff >= 0 ? 'win-badge win' : 'win-badge lose';
    b.innerText = diff >= 0 ? `WIN • ОБЩИЙ ОКУП (+${diff.toFixed(0)} G)` : `LOSE • НЕОКУП (${diff.toFixed(0)} G)`;
  }
  document.getElementById('win-modal').classList.add('show');
}

function closeModal() { document.getElementById('win-modal').classList.remove('show'); pendingDrops = []; }
function sellWon() { if (pendingDrops.length === 1) { state.gold += pendingDrops[0].price; state.inv.pop(); save(); playTone(720, 0.08); } closeModal(); }
function sellMultiWon() { const c = pendingDrops.length; if (c > 0) { state.gold += pendingDrops.reduce((a, b) => a + b.price, 0); state.inv.splice(state.inv.length - c, c); save(); playTone(720, 0.12); } closeModal(); }

function renderInv() {
  const g = document.getElementById('inv-grid');
  document.getElementById('inv-count').innerText = state.inv.length;
  document.getElementById('inv-total').innerText = state.inv.reduce((a, b) => a + b.price, 0).toFixed(0);
  g.innerHTML = state.inv.length ? state.inv.map((it, idx) => `
    <div class="item-card" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div class="item-title">${it.name}</div><div class="item-price">${it.price} G</div>
      <button class="sell-one" onclick="sellOne(${idx})">Продать</button>
    </div>`).reverse().join('') : '<div style="grid-column:1/-1;text-align:center;color:#666;padding:30px;">Инвентарь пуст</div>';
}

function sellOne(idx) { state.gold += state.inv[idx].price; state.inv.splice(idx, 1); if (upgSrcIdx === idx) upgSrcIdx = -1; save(); renderInv(); playTone(700, 0.06); }
function sellAll() { if (!state.inv.length) return; state.gold += state.inv.reduce((a, b) => a + b.price, 0); state.inv = []; upgSrcIdx = -1; craftSelected = []; save(); renderInv(); playTone(800, 0.12); }

function updateUpgUI() {
  const sB = document.getElementById('upg-src-body'), dB = document.getElementById('upg-dst-body'), s = state.inv[upgSrcIdx];
  sB.innerHTML = s ? `${getWeaponSVG(s.type, s.c1, s.c2, s.pat)}<div><b>${s.name}</b></div><div style="color:var(--gold)">${s.price} G</div>` : 'Нажми, чтобы выбрать';
  if (!s) upgSrcIdx = -1;
  dB.innerHTML = upgDstSkin ? `${getWeaponSVG(upgDstSkin.type, upgDstSkin.c1, upgDstSkin.c2, upgDstSkin.pat)}<div><b>${upgDstSkin.name}</b></div><div style="color:var(--gold)">${upgDstSkin.price} G</div>` : 'Нажми, чтобы выбрать';
  let ch = (s && upgDstSkin && upgDstSkin.price > s.price) ? Math.min(80, Math.max(1, (s.price / upgDstSkin.price) * 85)) : 0;
  document.getElementById('upg-pct').innerText = ch.toFixed(1) + '%';
  document.getElementById('upg-ring').style.strokeDashoffset = 314.16 - (314.16 * ch / 100);
}

function openUpgPicker(mode) {
  if (upgSpinning) return;
  const g = document.getElementById('pick-grid');
  document.getElementById('pick-title').innerText = mode === 'src' ? 'Выбери свой скин' : 'Выбери цель апгрейда';
  if (mode === 'src') {
    g.innerHTML = state.inv.length ? state.inv.map((it, idx) => `
      <div class="item-card" style="border-color:${RARITIES[it.rarity].color}" onclick="selectUpgSrc(${idx})">
        ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div class="item-title">${it.name}</div><div class="item-price">${it.price} G</div>
      </div>`).reverse().join('') : '<div style="grid-column:1/-1;padding:20px;color:#888;">Инвентарь пуст</div>';
  } else {
    const minP = (upgSrcIdx > -1 && state.inv[upgSrcIdx]) ? state.inv[upgSrcIdx].price : 0;
    pickPool = ALL_SKINS.filter(s => s.price > minP);
    g.innerHTML = pickPool.length ? pickPool.map((it, idx) => `
      <div class="item-card" style="border-color:${RARITIES[it.rarity].color}" onclick="selectUpgDst(${idx})">
        ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div class="item-title">${it.name}</div><div class="item-price">${it.price} G</div>
      </div>`).join('') : '<div style="grid-column:1/-1;padding:20px;color:#888;">Нет скинов дороже!</div>';
  }
  document.getElementById('pick-modal').classList.add('show');
}

function closePickModal() { document.getElementById('pick-modal').classList.remove('show'); }
function selectUpgSrc(idx) { upgSrcIdx = idx; if (upgDstSkin && upgDstSkin.price <= state.inv[idx].price) upgDstSkin = null; closePickModal(); updateUpgUI(); }
function selectUpgDst(idx) { upgDstSkin = pickPool[idx]; closePickModal(); updateUpgUI(); }

function setUpgMult(mult) {
  if (upgSpinning) return;
  const s = state.inv[upgSrcIdx];
  if (!s) { alert('Сначала выбери свой скин слева!'); return; }
  const best = ALL_SKINS.find(x => x.price >= s.price * mult) || ALL_SKINS[ALL_SKINS.length - 1];
  if (best.price <= s.price) { alert('Нет скинов дороже этого!'); return; }
  upgDstSkin = best; updateUpgUI();
}

function startUpgrade() {
  if (upgSpinning) return;
  const s = state.inv[upgSrcIdx];
  if (!s || !upgDstSkin || upgDstSkin.price <= s.price) { alert('Выбери свой скин и более дорогую цель!'); return; }
  const ch = Math.min(80, Math.max(1, (s.price / upgDstSkin.price) * 85));
  const win = (Math.random() * 100) <= ch;
  upgSpinning = true; document.getElementById('upg-btn').disabled = true;

  const winAng = (ch / 100) * 360;
  const stopDeg = win ? Math.floor(Math.random() * Math.max(1, winAng - 4)) + 2 : Math.floor(winAng + 5 + Math.random() * Math.max(1, 350 - winAng));
  const totalRot = 1440 + stopDeg;
  const arrow = document.getElementById('upg-arrow');
  arrow.style.transition = 'none'; arrow.style.transform = 'rotate(0deg)';

  let lastD = 0; const t0 = performance.now(), dur = 2800;
  function tickW(now) {
    const p = Math.min((now - t0) / dur, 1), cur = (1 - Math.pow(1 - p, 3)) * totalRot;
    if (cur - lastD > 32) { playTone(550 + (1 - p) * 200, 0.03); lastD = cur; }
    if (p < 1 && upgSpinning) requestAnimationFrame(tickW);
  }
  requestAnimationFrame(tickW);

  setTimeout(() => { arrow.style.transition = `transform ${dur}ms cubic-bezier(0.12,0.85,0.2,1)`; arrow.style.transform = `rotate(${totalRot}deg)`; }, 20);
  setTimeout(() => {
    upgSpinning = false; document.getElementById('upg-btn').disabled = false;
    state.inv.splice(upgSrcIdx, 1); upgSrcIdx = -1;
    if (win) {
      state.stats.upgrades++; regSkin(upgDstSkin);
      state.inv.push({ ...upgDstSkin, uid: Date.now() + Math.random() });
      playTone(900, 0.25, 'triangle', 0.12);
      alert(`УСПЕХ! Выбит ${upgDstSkin.name} (${upgDstSkin.price} G)!`);
    } else {
      playTone(180, 0.3, 'sawtooth', 0.1);
      alert('НЕУДАЧА! Скин сгорел.');
    }
    save(); updateUpgUI();
  }, dur + 120);
}

function renderCraft() {
  document.getElementById('craft-cnt').innerText = craftSelected.length;
  document.getElementById('craft-btn').disabled = craftSelected.length !== 10;
  document.getElementById('craft-slots').innerHTML = Array.from({ length: 10 }, (_, i) => {
    const it = craftSelected[i] !== undefined ? state.inv[craftSelected[i]] : null;
    return `<div class="c-slot">${it ? getWeaponSVG(it.type, it.c1, it.c2, it.pat) : ''}</div>`;
  }).join('');
  document.getElementById('craft-inv').innerHTML = state.inv.length ? state.inv.map((it, idx) => `
    <div class="item-card ${craftSelected.includes(idx) ? 'selected' : ''}" style="border-color:${RARITIES[it.rarity].color}" onclick="toggleCraftItem(${idx})">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div class="item-title">${it.name}</div><div class="item-price">${it.price} G</div>
    </div>`).reverse().join('') : '<div style="grid-column:1/-1;text-align:center;color:#666;padding:20px;">Нет скинов</div>';
}

function toggleCraftItem(idx) {
  const p = craftSelected.indexOf(idx);
  if (p > -1) craftSelected.splice(p, 1);
  else if (craftSelected.length < 10) craftSelected.push(idx);
  renderCraft();
}

function clearCraft() { craftSelected = []; renderCraft(); }

function doCraft() {
  if (craftSelected.length !== 10) return;
  const avg = craftSelected.reduce((a, i) => a + state.inv[i].price, 0) / 10;
  const cands = ALL_SKINS.filter(s => s.price >= avg * 1.9 && s.price <= avg * 4.3);
  const rew = cands.length ? cands[Math.floor(Math.random() * cands.length)] : ALL_SKINS[ALL_SKINS.length - 1];
  craftSelected.sort((a, b) => b - a).forEach(i => state.inv.splice(i, 1));
  craftSelected = []; upgSrcIdx = -1; state.stats.crafts++; regSkin(rew);
  state.inv.push({ ...rew, uid: Date.now() + Math.random() });
  save(); renderCraft(); playTone(860, 0.25, 'triangle', 0.12);
  alert(`КОНТРАКТ ВЫПОЛНЕН! Получен: ${rew.name} (${rew.price} G)!`);
}

function renderAchievements() {
  document.getElementById('ach-list').innerHTML = ACHIEVEMENTS.map(a => {
    const done = state.doneAch.includes(a.id);
    return `<div class="ach-card ${done ? 'done' : ''}"><div class="ach-info"><b>${a.title}</b><span>${a.desc}</span></div><div class="ach-rew">${done ? '✓ Готово' : `+${a.rew} G`}</div></div>`;
  }).join('');
}

function renderIndex() {
  document.getElementById('idx-grid').innerHTML = ALL_SKINS.map(it => {
    const has = state.unlocked.includes(it.name);
    return `<div class="item-card ${has ? '' : 'locked'}" style="border-color:${RARITIES[it.rarity].color}">
      ${getWeaponSVG(it.type, it.c1, it.c2, it.pat)}<div class="item-title">${has ? it.name : '???'}</div><div class="item-price">${it.price} G</div>
    </div>`;
  }).join('');
}

function clickGold() { state.gold += 25; save(); playTone(660, 0.04); }
function usePromo() {
  const inp = document.getElementById('promo-in'), code = inp.value.trim().toUpperCase();
  if (!code) return;
  if (state.promos.includes(code)) { alert('Промокод уже активирован!'); return; }
  if (PROMO_CODES[code]) { state.gold += PROMO_CODES[code]; state.promos.push(code); inp.value = ''; save(); playTone(850, 0.15); alert(`+${PROMO_CODES[code]} G!`); }
  else alert('Неверный промокод!');
}
function resetSave() { if (confirm('Точно сбросить прогресс?')) { localStorage.removeItem('so2_pro_v1'); location.reload(); } }

function setTab(name, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('t-' + name).classList.add('active'); btn.classList.add('active');
  if (name === 'inv') renderInv();
  if (name === 'upg') updateUpgUI();
  if (name === 'craft') renderCraft();
  if (name === 'more') { renderAchievements(); renderIndex(); }
}

function setSubTab(name, btn) {
  document.querySelectorAll('.sub-view').forEach(v => v.style.display = 'none');
  document.querySelectorAll('.s-tab').forEach(b => b.classList.remove('active'));
  document.getElementById('sub-' + name).style.display = 'block'; btn.classList.add('active');
  if (name === 'ach') renderAchievements();
  if (name === 'idx') renderIndex();
}

save(); renderShowcase();

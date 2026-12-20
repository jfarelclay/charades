'use strict';
/* Charades: word banks (built-in + your own), clusters with on/off toggles,
   share/add banks by QR code, a quick word drawer and a timed team game. */

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const keyOf = w => w.trim().toLowerCase();

/* ---------- saved state ---------- */
const KEY = 'charades.v1';
const DEF_SET = { noRep: true, cat: true, hide: false, sound: true, qTime: 60, gTime: 60, goal: 'free', teams: ['Team 1', 'Team 2'] };
let S = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  return { on: s.on || {}, custom: s.custom || [], used: s.used || [], collapsed: s.collapsed || {}, parts: s.parts || {}, set: Object.assign({}, DEF_SET, s.set) };
})();
let usedSet = new Set(S.used);
function save() {
  S.used = [...usedSet];
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save on this device'); }
}

/* ---------- banks & clusters ---------- */
const allBanks = () => DEFAULT_BANKS.map(b => Object.assign({ builtin: true }, b)).concat(S.custom.map(b => Object.assign({ builtin: false }, b)));
const bankById = id => allBanks().find(b => b.id === id);
const isOn = b => (b.id in S.on) ? S.on[b.id] : (b.builtin ? !!b.on : true);
function clusters() {
  const m = new Map();
  for (const b of allBanks()) { const c = b.cluster || 'My banks'; if (!m.has(c)) m.set(c, []); m.get(c).push(b); }
  return m;
}
/* every distinct word from the banks that are switched on */
function pool() {
  const seen = new Map();
  for (const b of allBanks()) if (isOn(b)) for (const w of b.words) { const k = keyOf(w); if (k && !seen.has(k)) seen.set(k, { w, bank: b.name, k }); }
  return [...seen.values()];
}
function draw(avoidKey) {
  const p = pool();
  if (!p.length) return null;
  let c = S.set.noRep ? p.filter(x => !usedSet.has(x.k)) : p;
  if (!c.length) { for (const x of p) usedSet.delete(x.k); c = p; toast('Every word has been used. Shuffling them all back in.'); }
  if (c.length > 1 && avoidKey) c = c.filter(x => x.k !== avoidKey);
  const pick = c[Math.floor(Math.random() * c.length)];
  usedSet.add(pick.k); save();
  return pick;
}

/* ---------- navigation ---------- */
let stack = ['home'];
function show(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === id));
  const hook = onShow[id]; if (hook) hook();
  if (id !== 'quick' && id !== 'ground') releaseWake();
}
function go(id) { stack.push(id); show(id); }
function back() { leave(stack[stack.length - 1]); if (stack.length > 1) stack.pop(); show(stack[stack.length - 1]); }
function home() { leave(stack[stack.length - 1]); stack = ['home']; show('home'); }
function leave(id) { if (id === 'quick') qStopTimer(); if (id === 'scan') stopScan(); }
document.querySelectorAll('.back').forEach(b => b.addEventListener('click', back));
const onShow = {};

/* ---------- toast ---------- */
let toastT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- sound, buzz, keep screen on ---------- */
let actx;
function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
document.addEventListener('pointerdown', () => audio(), { once: true });
function tone(freq, dur, type = 'sine', vol = 0.25) {
  if (!S.set.sound) return; const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const buzz = ms => { if (S.set.sound && navigator.vibrate) navigator.vibrate(ms); };
const sTick = () => tone(950, 0.06, 'square', 0.12);
const sGot = () => { tone(880, 0.09); setTimeout(() => tone(1320, 0.14), 80); buzz(30); };
const sSkip = () => tone(260, 0.12, 'triangle', 0.2);
const sBuzzer = () => { tone(150, 0.8, 'sawtooth', 0.3); tone(156, 0.8, 'sawtooth', 0.2); buzz([300, 100, 300]); };
let wake = null;
async function keepAwake() { try { if (!wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) {} }
function releaseWake() { if (wake) { wake.release().catch(() => {}); wake = null; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden && (stack.at(-1) === 'quick' || stack.at(-1) === 'ground')) keepAwake(); });

/* ---------- countdown timer ---------- */
function Timer(el, secs, onEnd) {
  const fill = el.querySelector('.fill'), num = el.querySelector('.s');
  let left = secs * 1000, last = 0, id = 0, lastSec = null;
  const paint = () => {
    const s = Math.ceil(left / 1000);
    num.textContent = s; fill.style.width = (left / (secs * 1000) * 100) + '%';
    el.classList.toggle('low', s <= 10);
    if (s !== lastSec && s <= 5 && s > 0 && id) sTick();
    lastSec = s;
  };
  const step = () => {
    const now = Date.now(); left -= now - last; last = now;
    if (left <= 0) { left = 0; paint(); stop(); onEnd(); return; }
    paint();
  };
  const start = () => { if (id) return; last = Date.now(); id = setInterval(step, 100); paint(); };
  const stop = () => { clearInterval(id); id = 0; };
  paint();
  return { start, stop, get running() { return !!id; } };
}

/* ---------- word card ---------- */
function paintCard(card, entry, { hidden = false, hint = '' } = {}) {
  const w = card.querySelector('.w');
  card.classList.remove('empty', 'pop'); void card.offsetWidth;
  if (!entry) {
    card.classList.add('empty'); card.classList.remove('hidden');
    card.querySelector('.cat').textContent = '';
    w.textContent = 'No words switched on. Turn on some word banks first.'; w.style.fontSize = '';
    card.querySelector('.hint').textContent = ''; return;
  }
  card.classList.add('pop');
  card.classList.toggle('hidden', hidden);
  card.querySelector('.cat').textContent = S.set.cat ? entry.bank : '';
  card.querySelector('.hint').textContent = hint;
  w.textContent = entry.w;
  // size the word to fill the card without breaking long words
  const width = Math.max(240, card.clientWidth - 44), longest = Math.max(...entry.w.split(/\s+/).map(x => x.length));
  let size = entry.w.length > 28 ? 34 : entry.w.length > 18 ? 42 : entry.w.length > 10 ? 52 : 64;
  size = Math.min(size, width / (longest * 0.62));
  w.style.fontSize = Math.max(22, Math.floor(size)) + 'px';
}

/* ================= HOME ================= */
onShow.home = () => {
  const p = pool(), onBanks = allBanks().filter(isOn), left = S.set.noRep ? p.filter(x => !usedSet.has(x.k)).length : p.length;
  $('poolN').textContent = p.length;
  $('poolSub').textContent = `${onBanks.length} word bank${onBanks.length === 1 ? '' : 's'} on` + (S.set.noRep && p.length ? ` · ${left} not played yet` : '');
};
$('goBanks').onclick = () => go('banks');
$('goQuick').onclick = () => go('quick');
$('goGame').onclick = () => go('gsetup');
$('goScan').onclick = () => openScan();
$('goSettings').onclick = () => go('settings');

/* ================= WORD BANKS ================= */
const ICON_QR = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h3v-3"/></svg>';
onShow.banks = () => {
  const p = pool(), on = allBanks().filter(isOn).length;
  $('banksSum').textContent = `${p.length} words from ${on} bank${on === 1 ? '' : 's'} switched on`;
  let h = '';
  for (const [c, banks] of clusters()) {
    const nOn = banks.filter(isOn).length, words = banks.reduce((a, b) => a + b.words.length, 0);
    h += `<div class="cluster${S.collapsed[c] ? ' closed' : ''}" data-c="${esc(c)}">
      <div class="chead">
        <button class="name" data-act="fold"><svg class="tw" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
          <span><span class="t">${esc(c)}</span><br><span class="n">${nOn} of ${banks.length} on · ${words} words</span></span></button>
        <button class="ib" data-act="sharec" aria-label="Share this cluster as a QR code">${ICON_QR}</button>
        <label class="sw"><input type="checkbox" data-act="cl" ${nOn === banks.length ? 'checked' : ''} ${nOn && nOn < banks.length ? 'data-ind="1"' : ''} aria-label="Switch the ${esc(c)} cluster on or off"><span></span></label>
      </div><div class="blist">` +
      banks.map(b => `<div class="brow" data-id="${esc(b.id)}">
        <button class="open" data-act="open"><span class="t">${esc(b.name)}${b.builtin ? '' : '<span class="tag">MINE</span>'}</span><span class="n">${b.words.length} words</span></button>
        <label class="sw"><input type="checkbox" data-act="bk" ${isOn(b) ? 'checked' : ''} aria-label="Switch ${esc(b.name)} on or off"><span></span></label></div>`).join('') +
      `</div></div>`;
  }
  h += `<div class="foot"><button class="btn" data-act="new">+ New word bank</button><button class="btn ghost" data-act="scan">Scan a QR code to add a bank</button></div>`;
  $('clusters').innerHTML = h;
  $('clusters').querySelectorAll('[data-ind]').forEach(i => { i.indeterminate = true; });
  $('clusterList').innerHTML = [...clusters().keys()].map(c => `<option value="${esc(c)}">`).join('');
};
$('clusters').addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const act = t.dataset.act, cl = t.closest('.cluster')?.dataset.c, id = t.closest('.brow')?.dataset.id;
  if (act === 'fold') { S.collapsed[cl] = !S.collapsed[cl]; save(); t.closest('.cluster').classList.toggle('closed'); }
  else if (act === 'sharec') shareBanks(clusters().get(cl), cl, 'cluster');
  else if (act === 'open') openBank(id);
  else if (act === 'new') openEdit(null);
  else if (act === 'scan') openScan();
});
$('clusters').addEventListener('change', e => {
  const t = e.target, act = t.dataset.act;
  if (act === 'bk') { S.on[t.closest('.brow').dataset.id] = t.checked; }
  else if (act === 'cl') { for (const b of clusters().get(t.closest('.cluster').dataset.c)) S.on[b.id] = t.checked; }
  save(); onShow.banks();
});
$('bNew').onclick = () => openEdit(null);
$('bScan').onclick = () => openScan();

/* ----- one bank ----- */
let curBank = null;
function openBank(id) { curBank = id; go('bank'); }
onShow.bank = () => {
  const b = bankById(curBank); if (!b) return back();
  $('bkName').textContent = b.name;
  $('bkOn').checked = isOn(b);
  $('bkMeta').textContent = `${b.cluster} · ${b.words.length} words · ${b.builtin ? 'built in' : 'your bank'}` + (S.set.noRep ? ' · crossed out = already played' : '');
  $('bkWords').innerHTML = b.words.map(w => `<span class="chip${usedSet.has(keyOf(w)) ? ' used' : ''}">${esc(w)}</span>`).join('');
  $('bkEdit').textContent = b.builtin ? 'Make my own copy' : 'Edit';
  $('bkDel').style.display = b.builtin ? 'none' : '';
};
$('bkOn').onchange = e => { S.on[curBank] = e.target.checked; save(); };
$('bkShare').onclick = () => { const b = bankById(curBank); shareBanks([b], b.name, 'bank'); };
$('bkEdit').onclick = () => { const b = bankById(curBank); b.builtin ? openEdit(null, { name: b.name + ' (mine)', cluster: 'My banks', words: b.words }) : openEdit(b.id); };
$('bkDel').onclick = () => {
  const b = bankById(curBank);
  if (!confirm(`Delete “${b.name}”? Its ${b.words.length} words will be removed from this phone.`)) return;
  S.custom = S.custom.filter(x => x.id !== b.id); delete S.on[b.id]; save(); toast('Deleted'); back();
};

/* ----- create / edit ----- */
let editId = null;
const parseWords = txt => { const seen = new Set(), out = []; for (let w of txt.split(/[\n,;]+/)) { w = w.replace(/\s+/g, ' ').trim().slice(0, 60); const k = keyOf(w); if (k && !seen.has(k)) { seen.add(k); out.push(w); } } return out.slice(0, 1000); };
function openEdit(id, prefill) {
  editId = id;
  const b = id ? bankById(id) : prefill || { name: '', cluster: 'My banks', words: [] };
  $('edTitle').textContent = id ? 'Edit word bank' : 'New word bank';
  $('edName').value = b.name; $('edCluster').value = b.cluster; $('edWords').value = b.words.join('\n');
  $('clusterList').innerHTML = [...clusters().keys()].map(c => `<option value="${esc(c)}">`).join('');
  go('edit'); edCount();
}
const edCount = () => { const n = parseWords($('edWords').value).length; $('edCount').textContent = `${n} word${n === 1 ? '' : 's'}`; };
$('edWords').addEventListener('input', edCount);
$('edSave').onclick = () => {
  const name = $('edName').value.trim(), cluster = $('edCluster').value.trim() || 'My banks', words = parseWords($('edWords').value);
  if (!name) { toast('Give the bank a name'); $('edName').focus(); return; }
  if (!words.length) { toast('Add at least one word'); $('edWords').focus(); return; }
  if (editId) Object.assign(S.custom.find(x => x.id === editId), { name, cluster, words });
  else { const id = newId(); S.custom.push({ id, name, cluster, words }); S.on[id] = true; curBank = id; }
  save(); toast('Saved');
  if (editId) back();
  else { stack.pop(); if (stack.at(-1) === 'bank') stack.pop(); stack.push('bank'); show('bank'); }
};
const newId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ================= QUICK DRAW ================= */
let qHist = [], qIdx = -1, qTimer = null, qTimerOn = false, qHidden = false;
onShow.quick = () => { keepAwake(); if (qIdx < 0 || !pool().length) qNew(); else qPaint(); paintQTimerBtn(); };
function qPaint() {
  const e = qHist[qIdx] || null;
  paintCard($('qCard'), e, { hidden: qHidden, hint: e ? `${qIdx + 1} drawn` : '' });
  $('qPrev').disabled = qIdx <= 0;
}
function qNew() {
  const e = draw(qHist[qIdx]?.k);
  if (e) { qHist = qHist.slice(0, qIdx + 1); qHist.push(e); qIdx = qHist.length - 1; }
  qHidden = !!(e && S.set.hide);
  qPaint();
  if (qTimerOn && e) { qHidden ? qStopTimer(true) : qStartTimer(); }
}
$('qNext').onclick = () => { if (qIdx < qHist.length - 1) { qIdx++; qHidden = false; qPaint(); } else qNew(); };
$('qPrev').onclick = () => { if (qIdx > 0) { qIdx--; qHidden = false; qPaint(); } };
$('qCard').onclick = () => {
  if (!qHist[qIdx]) return go('banks');
  qHidden = !qHidden; $('qCard').classList.toggle('hidden', qHidden);
  if (!qHidden && qTimerOn && !qTimer?.running) qStartTimer();
};
function qStartTimer() {
  qStopTimer(); $('qTimer').style.display = '';
  qTimer = Timer($('qTimer'), S.set.qTime, () => { sBuzzer(); toast("Time's up!"); });
  qTimer.start();
}
function qStopTimer(keepBar) { qTimer?.stop(); qTimer = null; if (!keepBar) $('qTimer').style.display = qTimerOn ? '' : 'none'; }
function paintQTimerBtn() { $('qTimerBtn').textContent = qTimerOn ? `Timer: ${S.set.qTime}s` : 'Timer off'; $('qTimerBtn').classList.toggle('gold', qTimerOn); $('qTimer').style.display = qTimerOn ? '' : 'none'; }
$('qTimerBtn').onclick = () => { qTimerOn = !qTimerOn; paintQTimerBtn(); if (qTimerOn && qHist[qIdx] && !qHidden) qStartTimer(); else qStopTimer(); };

/* ================= TEAM GAME ================= */
const TIMES = [30, 45, 60, 90, 120], GOALS = [['free', 'No limit'], ['r3', '3 rounds'], ['r5', '5 rounds'], ['p25', '25 points']];
function seg(el, items, cur, onPick) {
  el.innerHTML = items.map(([v, l]) => `<button data-v="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${l}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); onPick(b.dataset.v); };
}
onShow.gsetup = () => {
  const t = S.set.teams;
  $('gsTeams').innerHTML = t.map((n, i) => `<div class="team"><input value="${esc(n)}" data-i="${i}" maxlength="24" aria-label="Team ${i + 1} name">${t.length > 2 ? `<button class="ib" data-del="${i}" aria-label="Remove team"><svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg></button>` : ''}</div>`).join('');
  seg($('gsTime'), TIMES.map(s => [s, s + 's']), S.set.gTime, v => { S.set.gTime = +v; save(); });
  seg($('gsGoal'), GOALS, S.set.goal, v => { S.set.goal = v; save(); });
  $('gsAdd').disabled = t.length >= 6;
};
$('gsTeams').addEventListener('input', e => { const i = e.target.dataset.i; if (i != null) { S.set.teams[i] = e.target.value; save(); } });
$('gsTeams').addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d) { S.set.teams.splice(+d.dataset.del, 1); save(); onShow.gsetup(); } });
$('gsAdd').onclick = () => { S.set.teams.push('Team ' + (S.set.teams.length + 1)); save(); onShow.gsetup(); };

let G = null, gTimer = null, gCur = null, gPaused = false;
$('gsStart').onclick = () => {
  if (!pool().length) { toast('Switch on some word banks first'); return go('banks'); }
  G = { teams: S.set.teams.map((n, i) => ({ name: n.trim() || 'Team ' + (i + 1), score: 0 })), cur: 0, round: 1, goal: S.set.goal, secs: S.set.gTime, words: [] };
  stack = ['home', 'gturn']; show('gturn');
};
const goalText = () => G.goal === 'free' ? 'Play as long as you like' : G.goal[0] === 'r' ? `Round ${G.round} of ${G.goal.slice(1)}` : `First to ${G.goal.slice(1)} points wins`;
function teamsHtml(cur) { return G.teams.map((t, i) => `<div class="team${i === cur ? ' cur' : ''}"><span class="nm">${esc(t.name)}</span><span class="sc">${t.score}</span></div>`).join(''); }
onShow.gturn = () => {
  $('gtRound').textContent = 'Round ' + G.round;
  $('gtName').textContent = G.teams[G.cur].name;
  $('gtGoal').textContent = goalText();
  $('gtTeams').innerHTML = teamsHtml(G.cur);
};
$('gtGo').onclick = () => {
  G.words = []; gPaused = false; paintPause();
  stack = ['home', 'ground']; show('ground'); keepAwake();
  gTimer = Timer($('grTimer'), G.secs, endTurn);
  gNext(); gTimer.start();
};
$('gtExit').onclick = () => { if (confirm('End the game and see the scores?')) finish(); };
function gNext() {
  gCur = draw(gCur?.k);
  paintCard($('grCard'), gCur, { hidden: !!S.set.hide, hint: S.set.hide ? '' : '' });
  const got = G.words.filter(x => x.ok).length;
  $('grGot').textContent = got + ' got'; $('grSkip').textContent = (G.words.length - got) + ' skipped';
}
$('grGotB').onclick = () => { if (gPaused || !gCur) return; G.words.push({ w: gCur.w, k: gCur.k, ok: true }); sGot(); gNext(); };
$('grSkipB').onclick = () => { if (gPaused || !gCur) return; G.words.push({ w: gCur.w, k: gCur.k, ok: false }); usedSet.delete(gCur.k); save(); sSkip(); gNext(); };
$('grCard').onclick = () => { if (!gPaused) $('grCard').classList.toggle('hidden'); };
function paintPause() {
  $('grPause').innerHTML = gPaused ? '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>';
  $('grGotB').disabled = $('grSkipB').disabled = gPaused;
  $('grCard').classList.toggle('hidden', gPaused);
}
$('grPause').onclick = () => { gPaused = !gPaused; gPaused ? gTimer.stop() : gTimer.start(); paintPause(); };
function endTurn() {
  sBuzzer();
  if (gCur) { G.words.push({ w: gCur.w, k: gCur.k, ok: false, last: true }); usedSet.delete(gCur.k); save(); gCur = null; }
  releaseWake();
  stack = ['home', 'gsum']; show('gsum');
}
onShow.gsum = () => {
  const got = G.words.filter(x => x.ok).length;
  $('gsmTitle').textContent = `Time's up! ${G.teams[G.cur].name}: +${got}`;
  $('gsmList').innerHTML = G.words.length ? G.words.map((x, i) => `<button class="sumitem ${x.ok ? 'ok' : 'no'}" data-i="${i}"><span class="mk">${x.ok ? '✓' : '✕'}</span><span class="tx">${esc(x.w)}${x.last ? ' <span class="mute">(on screen at the buzzer)</span>' : ''}</span></button>`).join('') : '<div class="mute">No words this turn.</div>';
};
$('gsmList').onclick = e => {
  const b = e.target.closest('[data-i]'); if (!b) return;
  const x = G.words[+b.dataset.i]; x.ok = !x.ok;
  x.ok ? usedSet.add(x.k) : usedSet.delete(x.k); save(); onShow.gsum();
};
$('gsmNext').onclick = () => {
  G.teams[G.cur].score += G.words.filter(x => x.ok).length;
  G.cur++;
  if (G.cur >= G.teams.length) {
    G.cur = 0;
    const done = (G.goal[0] === 'r' && G.round >= +G.goal.slice(1)) || (G.goal[0] === 'p' && G.teams.some(t => t.score >= +G.goal.slice(1)));
    if (done) return finish();
    G.round++;
  }
  stack = ['home', 'gturn']; show('gturn');
};
function finish() {
  gTimer?.stop(); releaseWake();
  stack = ['home', 'gfinal']; show('gfinal');
}
onShow.gfinal = () => {
  const sorted = [...G.teams].sort((a, b) => b.score - a.score), top = sorted[0].score, winners = sorted.filter(t => t.score === top);
  $('gfName').textContent = G.teams.length === 1 ? `${top} points!` : winners.length > 1 ? "It's a tie!" : `${winners[0].name} wins!`;
  G.teams = sorted; $('gfTeams').innerHTML = teamsHtml(-1);
};
$('gfHome').onclick = () => home();
$('gfAgain').onclick = () => { stack = ['home', 'gsetup']; show('gsetup'); };

/* ================= SETTINGS ================= */
onShow.settings = () => {
  $('stNoRep').checked = S.set.noRep; $('stCat').checked = S.set.cat; $('stHide').checked = S.set.hide; $('stSound').checked = S.set.sound;
  seg($('stQTime'), TIMES.map(s => [s, s + 's']), S.set.qTime, v => { S.set.qTime = +v; save(); });
  $('stResetUsed').textContent = `Bring back used words (${usedSet.size} used)`;
};
for (const [id, k] of [['stNoRep', 'noRep'], ['stCat', 'cat'], ['stHide', 'hide'], ['stSound', 'sound']]) $(id).onchange = e => { S.set[k] = e.target.checked; save(); };
$('stResetUsed').onclick = () => { usedSet.clear(); save(); onShow.settings(); toast('All words are back in play'); };
$('stResetBanks').onclick = () => { for (const b of DEFAULT_BANKS) delete S.on[b.id]; save(); toast('Built-in banks reset'); };

/* ================= SHARING BY QR ================= */
/* A shared code is a link to this app: …/?add=<data>. The data is the banks as JSON,
   compressed and base64url-encoded. Big ones are split over several codes (&part=2-3&id=…). */
const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
async function encodeBanks(banks) {
  const json = new TextEncoder().encode(JSON.stringify({ v: 1, b: banks.map(b => [b.name, b.cluster, b.words]) }));
  if (window.CompressionStream) { try { return 'z' + b64u(await pipe(json, new CompressionStream('deflate-raw'))); } catch (e) {} }
  return 'j' + b64u(json);
}
async function decodeBanks(data) {
  let bytes = unb64u(data.slice(1));
  if (data[0] === 'z') { if (!window.DecompressionStream) throw new Error('This browser is too old to open this code'); bytes = await pipe(bytes, new DecompressionStream('deflate-raw')); }
  else if (data[0] !== 'j') throw new Error('Unknown code');
  const o = JSON.parse(new TextDecoder().decode(bytes));
  return (o.b || []).map(([name, cluster, words]) => ({ name: String(name || 'Shared words').slice(0, 40), cluster: String(cluster || 'Shared').slice(0, 30), words: parseWords((words || []).join('\n')) })).filter(b => b.words.length);
}
const appBase = () => location.origin + location.pathname.replace(/index\.html$/, '');
let shareCodes = [], sharePart = 0, shareTitle = '';
async function shareBanks(banks, title, kind) {
  banks = banks.filter(Boolean);
  const data = await encodeBanks(banks), CH = 900, n = Math.ceil(data.length / CH), id = Math.random().toString(36).slice(2, 7);
  shareCodes = [];
  for (let i = 0; i < n; i++) shareCodes.push(appBase() + '?add=' + data.slice(i * CH, (i + 1) * CH) + (n > 1 ? `&part=${i + 1}-${n}&id=${id}` : ''));
  sharePart = 0; shareTitle = title;
  const words = banks.reduce((a, b) => a + b.words.length, 0);
  $('shTitle').textContent = title;
  $('shSub').textContent = (kind === 'cluster' ? `${banks.length} bank${banks.length === 1 ? '' : 's'} · ` : '') + `${words} words` + (n > 1 ? ` · ${n} codes: scan them all, in any order` : '');
  $('shNav').style.display = n > 1 ? '' : 'none';
  $('share').classList.add('on'); paintQR();
}
function paintQR() {
  const qr = qrcode(0, shareCodes[sharePart].length > 600 ? 'L' : 'M');
  qr.addData(shareCodes[sharePart]); qr.make();
  const n = qr.getModuleCount(), q = 2, cell = Math.max(4, Math.floor(900 / (n + q * 2))), size = (n + q * 2) * cell, cv = $('shCanvas'), x = cv.getContext('2d');
  cv.width = cv.height = size; x.fillStyle = '#fff'; x.fillRect(0, 0, size, size); x.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) x.fillRect((c + q) * cell, (r + q) * cell, cell, cell);
  $('shPart').textContent = `Code ${sharePart + 1} of ${shareCodes.length}`;
}
$('shPrev').onclick = () => { sharePart = (sharePart + shareCodes.length - 1) % shareCodes.length; paintQR(); };
$('shNextP').onclick = () => { sharePart = (sharePart + 1) % shareCodes.length; paintQR(); };
$('shDone').onclick = () => $('share').classList.remove('on');
$('share').onclick = e => { if (e.target.id === 'share') $('share').classList.remove('on'); };
$('shCopy').onclick = async () => {
  const text = shareCodes.length > 1 ? shareCodes.join('\n') : shareCodes[0];
  try { if (navigator.share && shareCodes.length === 1) { await navigator.share({ title: 'Charades: ' + shareTitle, url: text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast(shareCodes.length > 1 ? 'Links copied' : 'Link copied'); } catch (e) { prompt('Copy this link:', text); }
};

/* ----- reading a code: link, part of a link, or a plain list of words ----- */
// returns 'done' (import sheet shown), 'partial' (waiting for more codes) or 'invalid'
async function handleCode(text) {
  text = (text || '').trim(); if (!text) return 'invalid';
  let u = null; try { u = new URL(text); } catch (e) {}
  if (u && u.searchParams.has('add')) {
    const data = u.searchParams.get('add'), part = u.searchParams.get('part'), id = u.searchParams.get('id');
    if (part && id) {
      const [i, n] = part.split('-').map(Number);
      if (!(i >= 1 && n >= i && n <= 40)) return 'invalid';
      for (const k in S.parts) if (Date.now() - S.parts[k].t > 864e5) delete S.parts[k];   // forget day-old halves
      const p = S.parts[id] = S.parts[id] || { n, got: {}, t: Date.now() };
      p.got[i] = data; save();
      const have = Object.keys(p.got).length;
      if (have < n) { scanMsg(`Got code ${have} of ${n}. Now scan the next one.`); toast(`Code ${have} of ${n} saved`); return 'partial'; }
      const all = Array.from({ length: n }, (_, k) => p.got[k + 1]).join('');
      delete S.parts[id]; save();
      return offerImport(all);
    }
    return offerImport(data);
  }
  if (u) return 'invalid';   // some other website's QR code
  const words = parseWords(text);
  if (!words.length) return 'invalid';
  showImport([{ name: words.length === 1 ? words[0] : 'Scanned words', cluster: 'My banks', words }]);
  return 'done';
}
async function offerImport(data) {
  try { const banks = await decodeBanks(data); if (!banks.length) return 'invalid'; showImport(banks); return 'done'; }
  catch (e) { toast(e.message && e.message.length < 60 ? e.message : "Couldn't read that code"); return 'invalid'; }
}
let pending = [];
const sameBank = b => S.custom.find(x => keyOf(x.name) === keyOf(b.name) && keyOf(x.cluster) === keyOf(b.cluster));
function showImport(banks) {
  pending = banks;
  const words = banks.reduce((a, b) => a + b.words.length, 0);
  $('impSub').textContent = `${banks.length} bank${banks.length === 1 ? '' : 's'}, ${words} words`;
  $('impList').innerHTML = banks.map(b => `<div class="card"><b>${esc(b.name)}</b> <span class="mute">· ${esc(b.cluster)}</span><div class="mute" style="font-size:14px;margin-top:4px">${b.words.length} words: ${esc(b.words.slice(0, 6).join(', '))}${b.words.length > 6 ? '…' : ''}${sameBank(b) ? '<br><b style="color:var(--gold)">You have this bank: new words will be added to it.</b>' : ''}</div></div>`).join('');
  $('imp').classList.add('on');
}
$('impNo').onclick = () => { $('imp').classList.remove('on'); pending = []; };
$('impYes').onclick = () => {
  let added = 0;
  for (const b of pending) {
    const have = sameBank(b);
    if (have) { const k = new Set(have.words.map(keyOf)); for (const w of b.words) if (!k.has(keyOf(w))) { have.words.push(w); added++; } S.on[have.id] = true; }
    else { const id = newId(); S.custom.push({ id, name: b.name, cluster: b.cluster, words: b.words }); S.on[id] = true; added += b.words.length; }
  }
  save(); $('imp').classList.remove('on');
  toast(`Added ${pending.length} bank${pending.length === 1 ? '' : 's'} (${added} new words)`); pending = [];
  if (stack.at(-1) === 'scan') { stopScan(); stack.pop(); }
  if (stack.at(-1) !== 'banks') { stack = ['home', 'banks']; }
  show('banks');
};

/* ----- camera scanner ----- */
let scanStream = null, scanning = false, detect = null, lastText = '', lastAt = 0;
const scanMsg = m => { $('scMsg').textContent = m; };
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }); }
async function getDetector() {
  if (detect) return detect;
  try {
    if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) {
      const bd = new BarcodeDetector({ formats: ['qr_code'] });
      return detect = async src => (await bd.detect(src))[0]?.rawValue || null;
    }
  } catch (e) {}
  if (!window.jsQR) await loadScript('vendor/jsQR.js');
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  return detect = async (src, max = 720) => {
    const w0 = src.videoWidth || src.width, h0 = src.videoHeight || src.height; if (!w0) return null;
    const k = Math.min(1, max / Math.max(w0, h0)); cv.width = Math.round(w0 * k); cv.height = Math.round(h0 * k);
    cx.drawImage(src, 0, 0, cv.width, cv.height);
    const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'attemptBoth' });
    return r ? r.data : null;
  };
}
async function openScan() {
  go('scan'); scanMsg('Starting the camera…');
  getDetector().catch(() => {});
  try {
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  } catch (e) { scanMsg('No camera here. Use “From photo” or “Paste link”.'); return; }
  if (stack.at(-1) !== 'scan') { stopScan(); return; }
  const v = $('scVideo'); v.srcObject = scanStream; await v.play().catch(() => {});
  scanMsg('Point at a Charades QR code'); scanning = true; scanLoop();
}
async function scanLoop() {
  if (!scanning) return;
  const v = $('scVideo');
  try {
    if (v.readyState >= 2) {
      const d = await getDetector(), text = await d(v);
      if (text && (text !== lastText || Date.now() - lastAt > 4000)) {
        lastText = text; lastAt = Date.now();
        const r = await handleCode(text);
        if (r === 'done') { buzz(40); scanning = false; return; }
        if (r === 'invalid') scanMsg("That QR code isn't a Charades word bank");
        else buzz(40);
      }
    }
  } catch (e) {}
  setTimeout(scanLoop, 180);
}
function stopScan() { scanning = false; scanStream?.getTracks().forEach(t => t.stop()); scanStream = null; $('scVideo').srcObject = null; }
$('scClose').onclick = back;
$('impNo').addEventListener('click', () => { if (stack.at(-1) === 'scan' && scanStream && !scanning) { scanning = true; lastText = ''; scanLoop(); } });
$('scPhoto').onclick = () => $('scFile').click();
$('scFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  scanMsg('Reading the photo…');
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(f); });
    const d = await getDetector();
    let text = null; for (const max of [1600, 1000, 2400]) { text = await d(img, max); if (text) break; }
    URL.revokeObjectURL(img.src);
    if (!text) { scanMsg('No QR code found in that photo'); return; }
    const r = await handleCode(text);
    if (r === 'done') scanning = false;
    else if (r === 'invalid') scanMsg("That QR code isn't a Charades word bank");
  } catch (err) { scanMsg("Couldn't open that photo"); }
};
$('scPaste').onclick = async () => {
  const t = prompt('Paste a Charades link, or a list of words (one per line or separated by commas):');
  if (t == null) return;
  const r = await handleCode(t);
  if (r === 'done') scanning = false; else if (r === 'invalid') toast("That isn't a Charades link");
};

/* ----- a code opened by the phone's own camera arrives as ?add=… ----- */
(async () => {
  const q = new URLSearchParams(location.search);
  if (!q.has('add')) return;
  const link = location.href;
  ['add', 'part', 'id'].forEach(k => q.delete(k));
  history.replaceState(null, '', location.pathname + ([...q].length ? '?' + q : ''));
  const r = await handleCode(link);
  if (r === 'invalid') toast("Couldn't read that word bank link");
})();

/* ================= START ================= */
show('home');

/* ---------- installable app: offline cache and updates ---------- */
const BUILD = window.BUILD, LOCAL = BUILD.startsWith('__');
$('appV').textContent = LOCAL ? 'local' : BUILD;
let swReg = null, newBuild = null;
{ const q = new URLSearchParams(location.search); if (q.has('v')) { q.delete('v'); history.replaceState(history.state, '', location.pathname + ([...q].length ? '?' + q : '')); } }
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !LOCAL) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { swReg = r; }).catch(() => {});
}
try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {}
async function latestBuild() { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0; return (await r.json()).version; }
/* the ?v= skips the saved copy of the old page; the address is tidied again on load */
function goUpdate(v) {
  if (['ground', 'gturn', 'gsum'].includes(stack.at(-1)) && !confirm('Update now? The game in progress will end.')) return;
  const p = new URLSearchParams(location.search); p.set('v', v || Date.now()); location.replace(location.pathname + '?' + p);
}
function showUpd(v) {
  newBuild = v; if ($('updBanner')) return;
  const b = document.createElement('button'); b.id = 'updBanner'; b.className = 'upd-banner';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 4v5h-5"/></svg>New version available · Tap to update';
  b.onclick = () => goUpdate(newBuild); document.body.append(b);
}
async function autoCheck() { if (LOCAL) return; try { const v = await latestBuild(); if (v && v !== BUILD) showUpd(v); } catch (e) {} }
setTimeout(autoCheck, 2500); setInterval(() => { if (!document.hidden) autoCheck(); }, 6e5);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { autoCheck(); swReg?.update().catch(() => {}); } });
/* launch screen: fade into the app once it has drawn */
{ let done = false; const hide = () => { if (done) return; done = true; setTimeout(() => { const s = $('splash'); if (!s) return; s.classList.add('gone'); setTimeout(() => s.remove(), 400); }, 250); };
  if (document.readyState === 'complete') hide(); else addEventListener('load', hide); setTimeout(hide, 2500); }
$('bUpd').addEventListener('click', async () => {
  const m = $('updMsg'); m.textContent = 'Checking…';
  try { if (LOCAL) { m.textContent = 'Updates are checked on the published app.'; return; } const v = await latestBuild(); if (v && v !== BUILD) { m.textContent = 'Updating…'; goUpdate(v); } else m.textContent = 'You have the latest version.'; }
  catch (e) { m.textContent = "Offline: can't check right now."; }
});

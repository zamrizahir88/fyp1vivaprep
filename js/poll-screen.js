// Live poll — presenter screen (Firebase Firestore)
// Each .poll element: data-poll="start|end", optional data-compare="start" (before/after chart), data-duration (s)
// Firestore: polls/{pollId}/responses (words, many per phone) and polls/{pollId}/ratings/{deviceId} (1-5, once per phone)
import { firebaseConfig } from './firebase-config.js';
import { cleanText, RATING_FACES } from './poll-common.js';

const FB = 'https://www.gstatic.com/firebasejs/12.6.0/';
let fbPromise = null;
function firebase(){
  if (!fbPromise) fbPromise = Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-firestore.js')])
    .then(([a, f]) => { const app = a.initializeApp(firebaseConfig); return { app, db: f.getFirestore(app), ...f }; })
    .catch(e => { fbPromise = null; throw e; });
  return fbPromise;
}
// Presenter sign-in (Google). Only this account may list and delete sessions (see firestore.rules).
const PRESENTER = 'zamrizahir@unimap.edu.my';
let authPromise = null;
function auth(){
  if (!authPromise) authPromise = Promise.all([firebase(), import(FB + 'firebase-auth.js')])
    .then(([fb, au]) => {
      const a = au.getAuth(fb.app);
      return new Promise(res => { const off = au.onAuthStateChanged(a, () => { off(); res({ a, au }); }); });
    })
    .catch(e => { authPromise = null; throw e; });
  return authPromise;
}
async function signIn(){
  const { a, au } = await auth();
  const p = new au.GoogleAuthProvider(); p.setCustomParameters({ login_hint: PRESENTER, prompt: 'select_account' });
  await au.signInWithPopup(a, p);
  return a.currentUser;
}
async function signOut(){ const { a, au } = await auth(); await au.signOut(a); }
// sessions this browser has opened, newest first, so they can be reopened even before signing in
function history(name){ try { return JSON.parse(localStorage.getItem('vivaprep-poll-history-' + name)) || []; } catch(e){ return []; } }
function remember(name, id){
  const h = history(name).filter(x => x.id !== id); h.unshift({ id, t: Date.now() });
  localStorage.setItem('vivaprep-poll-history-' + name, JSON.stringify(h.slice(0, 40)));
}
function forget(name, id){ localStorage.setItem('vivaprep-poll-history-' + name, JSON.stringify(history(name).filter(x => x.id !== id))); }
const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const EMBED = new URLSearchParams(location.search).has('embed');

const STOP = new Set(('a an the and or but of to in on at for with is are was were be been am i im i\'m my me we our you your it its this that ' +
  'will would can could should if when what how why do does did not no so very too just about from by as than then there they them ' +
  'saya aku kami kita nak mahu akan yang dan atau tak tidak ke di dengan untuk pada ini itu jadi kalau bila apa macam sangat lah pun ada ' +
  'takut fear afraid scared worry worried feel feeling viva presentation').split(/\s+/));

function makeId(prefix){ return prefix + '-' + Math.random().toString(36).slice(2,8); }
function pollIdFor(name){
  const k = 'vivaprep-poll-' + name;
  let id = localStorage.getItem(k);
  if (!id || !/^[a-z0-9-]{1,40}$/.test(id)) { id = makeId(name); localStorage.setItem(k, id); }
  return id;
}

// ratings of each poll, shared so the end poll can compare with the start poll
const ratingStore = {};           // name -> [1..5 values]
const ratingListeners = {};       // name -> [fn]
function setRatings(name, arr){ ratingStore[name] = arr; (ratingListeners[name] || []).forEach(fn => fn()); }
function onRatings(name, fn){ (ratingListeners[name] = ratingListeners[name] || []).push(fn); }

const ICON = n => `<span class="material-symbols-rounded">${n}</span>`;
$$('.poll').forEach(el => {
  const name = el.dataset.poll;
  const WORDS = name === 'start' ? 'fears' : 'words';
  const compare = el.dataset.compare || '';
  let dur = parseInt(el.dataset.duration || '90', 10);
  const minIn = $('.poll-min', el), hintEl = $('.poll-count .hint2', el);
  let pollId = pollIdFor(name);
  remember(name, pollId);

  const qrBox = $('.qr-box', el), urlEl = $('.poll-url', el);
  const numEl = $('.poll-count .num', el), rnumEl = $('.poll-count .rnum', el), cdEl = $('.poll-count .cd', el), countWrap = $('.poll-count', el);
  const sessBox = $('.poll-sessions', el), wall = $('.poll-wall', el), cloud = $('.poll-cloud', el), chart = $('.poll-chart', el), mood = $('.poll-mood', el), status = $('.poll-status', el);
  let moodFilter = 0, scrollTimer = null;
  let docs = [], ratings = [], unsubs = null, left = dur, timer = null, mode = 'count', placed = [], shownIds = new Set();

  function pollUrl(){
    const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
    return base + 'poll.html?p=' + encodeURIComponent(pollId);
  }
  function renderQR(){
    const u = pollUrl();
    window.makeQR && window.makeQR(qrBox, u);
    urlEl.innerHTML = 'or open <b>' + u.replace(/^https?:\/\//,'') + '</b>';
  }
  function setStatus(){
    status.innerHTML = `<span class="dot live"></span> live · ${ratings.length} rating${ratings.length===1?'':'s'} · ${docs.length} answer${docs.length===1?'':'s'}`;
  }
  function stop(){ if (unsubs) unsubs.forEach(f => f && f()); unsubs = null; }
  async function listen(){
    stop(); unsubs = [];
    docs = []; ratings = []; shownIds.clear(); placed = []; wall.innerHTML = ''; cloud.innerHTML = '';
    numEl.textContent = '0'; if (rnumEl) rnumEl.textContent = '0';
    setRatings(name, []);
    if (EMBED) { status.innerHTML = '<span class="dot"></span> preview (live on the main screen)'; return; }
    status.innerHTML = '<span class="dot"></span> connecting…';
    let fb;
    try { fb = await firebase(); } catch (e) { status.innerHTML = '<span class="dot"></span> cannot reach Firebase — check internet'; unsubs = null; return; }
    if (!unsubs) return;
    const { db, collection, onSnapshot } = fb;
    const myId = pollId;
    unsubs.push(onSnapshot(collection(db, 'polls', pollId, 'responses'), snap => {
      if (myId !== pollId) return;
      docs = snap.docs.map(d => { const x = d.data(); return { id: d.id, text: cleanText(x.text || ''), mood: Number.isInteger(x.mood) ? x.mood : 0, t: x.createdAt?.toMillis?.() || 0 }; })
                      .filter(d => d.text).sort((a,b) => a.t - b.t);
      numEl.textContent = docs.length; setStatus();
      if (mode === 'wall') addBubbles();
      if (mode === 'cloud') renderCloud();
      if (mode === 'mood') renderMood();
    }, err => { status.innerHTML = '<span class="dot"></span> offline: ' + err.code; }));
    unsubs.push(onSnapshot(collection(db, 'polls', pollId, 'ratings'), snap => {
      if (myId !== pollId) return;
      ratings = snap.docs.map(d => d.data().rating).filter(r => Number.isInteger(r) && r >= 1 && r <= 5);
      if (rnumEl) rnumEl.textContent = ratings.length; setStatus();
      setRatings(name, ratings);
      if (mode === 'chart') renderChart();
      if (mode === 'mood') renderMood();
    }, err => { status.innerHTML = '<span class="dot"></span> offline: ' + err.code; }));
  }
  function setMode(m){
    mode = m; closeSessions();
    countWrap.style.opacity = m === 'count' ? 1 : 0;
    wall.classList.toggle('show', m === 'wall');
    cloud.classList.toggle('show', m === 'cloud');
    if (chart) chart.classList.toggle('show', m === 'chart');
    if (mood) mood.classList.toggle('show', m === 'mood');
    if (m === 'mood') setQR(false);
    if (m !== 'mood') stopScroll();
    $$('[data-act]', el).forEach(b => b.classList.toggle('on', b.dataset.act === m || (m === 'wall' && b.dataset.act === 'reveal')));
    if (m === 'wall') addBubbles();
    if (m === 'cloud') renderCloud();
    if (m === 'chart') renderChart();
    if (m === 'mood') renderMood();
  }
  function fmt(s){ return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); }
  function readDur(){ const v = parseFloat(minIn && minIn.value); if (v > 0) dur = Math.round(Math.min(v, 30) * 60); return dur; }
  function startTimer(){
    clearInterval(timer); left = readDur(); cdEl.textContent = fmt(left); if (hintEl) hintEl.textContent = ''; setMode('count');
    timer = setInterval(() => {
      left--; cdEl.textContent = left > 0 ? fmt(left) : "Time's up!";
      if (left <= 0) { clearInterval(timer); if (hintEl) hintEl.textContent = 'Open a result when you are ready →'; }
    }, 1000);
  }
  if (minIn) minIn.addEventListener('input', () => { if (!timer || left <= 0) { readDur(); cdEl.textContent = fmt(dur); } });
  function setQR(show){
    el.classList.toggle('qr-hidden', !show);
    const b = $('[data-act="qr"] span:last-child', el); if (b) b.textContent = show ? 'Hide QR' : 'Show QR';
  }
  const MOOD_COL = ['#94a3b8','#ef4444','#f97316','#eab308','#22c55e','#06b6d4'];
  function stopScroll(){ clearInterval(scrollTimer); scrollTimer = null; }
  function renderMood(){
    if (!mood) return;
    const h = [0,0,0,0,0]; ratings.forEach(r => h[r-1]++);
    const n = ratings.length, max = Math.max(...h);
    const before = compare ? (ratingStore[compare] || []) : null;
    const avgTxt = arr => arr.length ? (arr.reduce((a,b)=>a+b,0)/arr.length).toFixed(1) : '–';
    const div = before
      ? `Before <b>${avgTxt(before)}</b> → after <b>${avgTxt(ratings)}</b> / 5`
      : `Average confidence <b>${avgTxt(ratings)}</b> / 5 · ${n} rating${n===1?'':'s'}`;
    const list = moodFilter ? docs.filter(d => d.mood === moodFilter) : docs;
    const fs = list.length <= 8 ? 26 : list.length <= 16 ? 23 : 20;
    const top = RATING_FACES.map((f, i) => `<button class="mood-col${h[i] && h[i] === max ? ' top' : ''}${moodFilter === f.v ? ' sel' : ''}" data-mood="${f.v}" title="Show only these answers"><span class="em e${f.v}">${f.e}</span><b>${h[i]}</b><small>${f.l}</small><i><s style="width:${n ? h[i]/n*100 : 0}%;background:${MOOD_COL[f.v]}"></s></i></button>`).join('');
    const filt = moodFilter ? ` · showing ${RATING_FACES[moodFilter-1].e} only (click again for all)` : (docs.length ? ' · click an emoji to filter' : '');
    const cards = list.length ? list.map(d => `<div class="mood-card" data-id="${d.id}" style="font-size:${fs}px;border-left-color:${MOOD_COL[d.mood]}"></div>`).join('') : `<div class="mood-empty">${moodFilter ? 'No answers from this group yet' : 'Waiting for answers…'}</div>`;
    const keepScroll = mood.querySelector('.mood-words')?.scrollTop || 0;
    mood.classList.toggle('filtering', !!moodFilter);
    mood.innerHTML = `<div class="mood-top">${top}</div><div class="mood-div"><span>${div}${filt}</span></div><div class="mood-words"><div class="mood-track">${cards}</div></div>`;
    list.forEach(d => { const c = mood.querySelector(`.mood-card[data-id="${d.id}"]`); if (c) c.textContent = d.text; });
    const box = mood.querySelector('.mood-words'); box.scrollTop = keepScroll;
    stopScroll();
    if (box.scrollHeight > box.clientHeight + 4) {
      let pause = 60;
      scrollTimer = setInterval(() => {
        if (pause > 0) { pause--; return; }
        box.scrollTop += 1;
        if (box.scrollTop + box.clientHeight >= box.scrollHeight - 1) { pause = 90; setTimeout(() => { box.scrollTop = 0; }, 2500); }
      }, 40);
    }
  }
  if (mood) mood.addEventListener('click', e => {
    const c = e.target.closest('.mood-col');
    if (c) { const v = +c.dataset.mood; moodFilter = moodFilter === v ? 0 : v; renderMood(); return; }
    const k = e.target.closest('.mood-card');
    if (k) { $$('.mood-card.picked', mood).forEach(x => x !== k && x.classList.remove('picked')); k.classList.toggle('picked'); }
  });
  if (mood) mood.addEventListener('dblclick', e => { const k = e.target.closest('.mood-card'); if (k) k.remove(); });
  function place(w, h){
    const W = wall.clientWidth - 40, H = wall.clientHeight - 40;
    let best = null, bestOv = Infinity;
    for (let k = 0; k < 40; k++) {
      const x = 20 + Math.random() * Math.max(10, W - w), y = 36 + Math.random() * Math.max(10, H - h - 16);
      let ov = 0; for (const p of placed) { const ox = Math.max(0, Math.min(x+w, p.x+p.w) - Math.max(x, p.x)); const oy = Math.max(0, Math.min(y+h, p.y+p.h) - Math.max(y, p.y)); ov += ox*oy; }
      if (ov < bestOv) { bestOv = ov; best = { x, y, w, h }; if (ov === 0) break; }
    }
    placed.push(best); return best;
  }
  function addBubbles(){
    docs.forEach((d, i) => {
      if (shownIds.has(d.id)) return; shownIds.add(d.id);
      const b = document.createElement('div'); b.className = 'poll-bubble'; b.textContent = d.text;
      b.style.visibility = 'hidden'; wall.appendChild(b);
      const p = place(b.offsetWidth, b.offsetHeight);
      b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.style.animationDelay = Math.min(i * 0.06, 2) + 's'; b.style.visibility = '';
      b.title = 'Click to highlight · double-click to hide';
      b.addEventListener('click', () => { $$('.poll-bubble.picked', wall).forEach(x => x !== b && x.classList.remove('picked')); b.classList.toggle('picked'); });
      b.addEventListener('dblclick', () => b.remove());
    });
  }
  function renderCloud(){
    const freq = {};
    docs.forEach(d => d.text.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, ' ').split(/\s+/).forEach(w => {
      w = w.replace(/^'+|'+$/g,''); if (w.length < 3 || STOP.has(w)) return; freq[w] = (freq[w] || 0) + 1;
    }));
    const words = Object.entries(freq).sort((a,b) => b[1]-a[1]).slice(0, 45);
    if (!words.length) { cloud.innerHTML = '<span style="font-size:30px;color:var(--muted)">Not enough words yet…</span>'; return; }
    const max = words[0][1];
    const cols = ['var(--aqua)','var(--amber)','var(--green)','#7dd3fc','var(--violet)','#f9a8d4','#eaf2ff'];
    words.sort(() => Math.random() - .5);
    cloud.innerHTML = words.map(([w,c], i) => `<span style="font-size:${26 + 70*(c/max)}px;color:${cols[i%cols.length]};animation-delay:${i*0.04}s" title="${c}">${w}</span>`).join('');
  }
  function hist(arr){ const h = [0,0,0,0,0]; arr.forEach(r => h[r-1]++); return h; }
  function avg(arr){ return arr.length ? arr.reduce((a,b) => a+b, 0) / arr.length : 0; }
  function renderChart(){
    if (!chart) return;
    const after = ratings;
    const before = compare ? (ratingStore[compare] || []) : null;
    const pct = arr => { const h = hist(arr), n = arr.length || 1; return h.map(c => c / n * 100); };
    const pa = pct(after), pb = before ? pct(before) : null;
    const max = Math.max(10, ...pa, ...(pb || [0]));
    const cnt = hist(after), cntB = before ? hist(before) : null;
    let head;
    if (before) {
      const d = avg(after) - avg(before);
      head = `<div><div class="pc-legend"><span><i style="background:#3b82f6"></i>Before (${before.length})</span></div><div class="avg" style="color:#7dd3fc">${before.length ? avg(before).toFixed(1) : '–'}</div></div>
              <div><div class="pc-legend"><span><i style="background:var(--aqua)"></i>After (${after.length})</span></div><div class="avg" style="color:var(--aqua)">${after.length ? avg(after).toFixed(1) : '–'}</div></div>
              <div><div class="pc-legend">Change in average confidence</div><div class="avg" style="color:${d >= 0 ? 'var(--green)' : 'var(--amber)'}">${before.length && after.length ? (d >= 0 ? '+' : '') + d.toFixed(1) : '–'}</div></div>`;
    } else {
      head = `<div><div class="pc-legend">Average confidence (${after.length} rating${after.length===1?'':'s'})</div><div class="avg" style="color:var(--aqua)">${after.length ? avg(after).toFixed(1) + ' / 5' : '–'}</div></div>`;
    }
    const cols = RATING_FACES.map((f, i) => {
      const bar = (cls, p, c) => `<div class="pc-bar ${cls}" style="height:${(p / max * 100).toFixed(1)}%"><span>${c}</span></div>`;
      return `<div class="pc-col"><div class="pc-pair">${before ? bar('before', pb[i], cntB[i]) : ''}${bar(before ? 'after' : 'single', pa[i], cnt[i])}</div></div>`;
    }).join('');
    const lbls = RATING_FACES.map(f => `<div><span class="em">${f.e}</span>${f.l}</div>`).join('');
    chart.innerHTML = `<div class="pc-head">${head}</div><div class="pc-bars">${cols}</div><div class="pc-lbl">${lbls}</div>`;
  }
  if (compare) onRatings(compare, () => { if (mode === 'chart') renderChart(); if (mode === 'mood') renderMood(); });

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'start') startTimer();
    else if (a === 'reveal') { clearInterval(timer); setMode('wall'); }
    else if (a === 'cloud') { clearInterval(timer); setMode('cloud'); }
    else if (a === 'chart') { clearInterval(timer); setMode('chart'); }
    else if (a === 'mood') { clearInterval(timer); setMode('mood'); }
    else if (a === 'qr') setQR(el.classList.contains('qr-hidden'));
    else if (a === 'count') setMode('count');
    else if (a === 'reset') {
      const lab = b.querySelector('span:last-child');
      if (!b.dataset.confirm) { b.dataset.confirm = '1'; lab.textContent = 'Click again'; setTimeout(() => { delete b.dataset.confirm; lab.textContent = 'New session'; }, 2500); return; }
      delete b.dataset.confirm; lab.textContent = 'New session';
      openSession(makeId(name));
      return;
    }
    else if (a === 'sessions') { if (sessBox.classList.contains('show')) closeSessions(); else openSessions(); }
    else if (a === 'sess-close') closeSessions();
    else if (a === 'sess-signin') { signIn().then(loadSessions).catch(err => sessMsg('Sign-in did not finish (' + (err.code || err.message) + ').')); }
    else if (a === 'sess-signout') { signOut().then(loadSessions); }
    else if (a === 'sess-open') { openSession(b.dataset.id); closeSessions(); }
    else if (a === 'sess-del') {
      const lab = b.querySelector('span:last-child');
      if (!b.dataset.confirm) { b.dataset.confirm = '1'; lab.textContent = 'Click again to delete'; setTimeout(() => { if (b.isConnected) { delete b.dataset.confirm; lab.textContent = 'Delete'; } }, 3000); return; }
      deleteSession(b.dataset.id, b);
    }
  });
  function openSession(id){
      pollId = id; localStorage.setItem('vivaprep-poll-' + name, pollId); remember(name, pollId);
      clearInterval(timer); moodFilter = 0; readDur(); cdEl.textContent = fmt(dur); if (hintEl) hintEl.textContent = ''; renderQR(); listen(); setMode('count');
  }

  // ---- Past sessions panel ----
  let sessRows = [];
  function sessMsg(t){ const m = $('.sess-msg', sessBox); if (m) m.textContent = t; }
  function fmtTime(t){ return t ? new Date(t).toLocaleString([], { day:'numeric', month:'short', year:'numeric', hour:'numeric', minute:'2-digit' }) : 'time unknown'; }
  function openSessions(){ sessBox.classList.add('show'); el.classList.add('sess-open'); $$('[data-act="sessions"]', el).forEach(x => x.classList.add('on')); loadSessions(); }
  function closeSessions(){ sessBox.classList.remove('show'); el.classList.remove('sess-open'); $$('[data-act="sessions"]', el).forEach(x => x.classList.remove('on')); }
  function drawSessions(user, note){
    const who = user
      ? `<span class="sess-who">${ICON('verified_user')} Signed in as ${esc(user.email)}</span><button class="btn ghost" data-act="sess-signout">${ICON('logout')}<span>Sign out</span></button>`
      : `<span class="sess-who muted">Sign in to see every session and delete tests</span><button class="btn solid" data-act="sess-signin">${ICON('login')}<span>Presenter sign-in</span></button>`;
    const rows = sessRows.map(r => `<div class="sess-row${r.id === pollId ? ' cur' : ''}">
        <div class="sess-info"><b>${fmtTime(r.t)}</b>${r.id === pollId ? '<span class="sess-cur">on screen</span>' : ''}<span class="sess-id">${esc(r.id)}</span></div>
        <div class="sess-n">${r.known ? `${r.nr} rating${r.nr===1?'':'s'} · ${r.nw} ${esc(WORDS)}` : 'counts after sign-in'}</div>
        <div class="sess-act">
          <button class="btn" data-act="sess-open" data-id="${esc(r.id)}">${ICON('open_in_new')}<span>Open</span></button>
          ${user ? `<button class="btn ghost danger" data-act="sess-del" data-id="${esc(r.id)}">${ICON('delete')}<span>Delete</span></button>` : ''}
        </div></div>`).join('') || '<div class="muted" style="padding:20px">No sessions yet.</div>';
    sessBox.innerHTML = `<div class="sess-head"><h3>${ICON('history')} Past sessions</h3>${who}<button class="btn ghost" data-act="sess-close">${ICON('close')}<span>Close</span></button></div>
      <div class="sess-msg muted">${note || ''}</div><div class="sess-list">${rows}</div>`;
  }
  async function loadSessions(){
    const local = history(name).map(x => ({ id: x.id, t: x.t, nr: 0, nw: 0, known: false }));
    sessRows = local; drawSessions(null, 'Loading…');
    let A;
    try { A = await auth(); } catch (e) { drawSessions(null, 'Cannot reach Firebase — showing sessions saved on this laptop.'); return; }
    const user = A.a.currentUser;
    if (!user) { drawSessions(null, 'Sessions opened on this laptop. Reopen any of them to see its results again.'); return; }
    try {
      const { db, collectionGroup, getDocs } = await firebase();
      const [rs, rt] = await Promise.all([getDocs(collectionGroup(db, 'responses')), getDocs(collectionGroup(db, 'ratings'))]);
      const map = new Map(local.map(r => [r.id, { ...r, known: true, t: 0, lt: r.t }]));
      const add = (snap, key) => snap.forEach(d => {
        const id = d.ref.parent.parent && d.ref.parent.parent.id; if (!id || !id.startsWith(name + '-')) return;
        const r = map.get(id) || { id, t: 0, nr: 0, nw: 0, known: true };
        r[key]++; const c = d.data().createdAt?.toMillis?.() || 0; if (c && (!r.t || c < r.t)) r.t = c;
        map.set(id, r);
      });
      add(rs, 'nw'); add(rt, 'nr');
      sessRows = [...map.values()].map(r => ({ ...r, t: r.t || r.lt || 0 })).sort((x, y) => y.t - x.t);
      drawSessions(user, 'Every session of this poll. Open one to see its results again; delete the ones that were tests.' + (compare ? ' Before / after compares with the session open on the opening-poll slide.' : ''));
    } catch (e) {
      drawSessions(user, e.code === 'permission-denied' ? 'This Google account cannot manage sessions. Sign in as ' + PRESENTER + '.' : 'Could not load sessions (' + (e.code || e.message) + ').');
    }
  }
  async function deleteSession(id, btn){
    btn.disabled = true; btn.querySelector('span:last-child').textContent = 'Deleting…';
    try {
      const { db, collection, getDocs, writeBatch } = await firebase();
      for (const sub of ['responses', 'ratings']) {
        const snap = await getDocs(collection(db, 'polls', id, sub));
        for (let i = 0; i < snap.docs.length; i += 400) {
          const wb = writeBatch(db); snap.docs.slice(i, i + 400).forEach(d => wb.delete(d.ref)); await wb.commit();
        }
      }
      forget(name, id);
      if (id === pollId) { openSession(makeId(name)); openSessions(); }
      else loadSessions();
    } catch (e) { btn.disabled = false; btn.querySelector('span:last-child').textContent = 'Delete'; sessMsg('Could not delete (' + (e.code || e.message) + ').'); }
  }

  readDur(); cdEl.textContent = fmt(dur);
  renderQR();
  // connect when the slide is first shown (and right away if it is the current slide)
  const slide = el.closest('.slide');
  const onShow = () => { if (!unsubs) listen(); };
  document.addEventListener('slidechange', ev => { if (ev.detail.slide === slide) onShow(); });
  if (slide.classList.contains('active')) onShow();
  // the end poll needs the start ratings even if the start slide was skipped
  if (name !== compare) document.addEventListener('slidechange', ev => {
    const cmpEl = document.querySelector(`.poll[data-poll="${compare}"]`);
    if (compare && ev.detail.slide === slide && cmpEl) cmpEl.dispatchEvent(new CustomEvent('poll-wake'));
  });
  el.addEventListener('poll-wake', onShow);
});

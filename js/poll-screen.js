// Live poll — presenter screen (Firebase Firestore)
import { firebaseConfig } from './firebase-config.js';
import { cleanText } from './poll-common.js';

// Firebase is loaded lazily so the QR codes still render if the network is slow.
const FB = 'https://www.gstatic.com/firebasejs/12.6.0/';
let fbPromise = null;
function firebase(){
  if (!fbPromise) fbPromise = Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-firestore.js')])
    .then(([a, f]) => ({ db: f.getFirestore(a.initializeApp(firebaseConfig)), collection: f.collection, onSnapshot: f.onSnapshot }));
  return fbPromise;
}
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

const STOP = new Set(('a an the and or but of to in on at for with is are was were be been am i im i\'m my me we our you your it its this that ' +
  'will would can could should if when what how why do does did not no so very too just about from by as than then there they them ' +
  'saya aku kami kita nak mahu akan yang dan atau tak tidak ke di dengan untuk pada ini itu jadi kalau bila apa macam sangat lah pun ada ' +
  'takut fear afraid scared worry worried feel feeling viva presentation').split(/\s+/));

function makeId(prefix){ return prefix + '-' + Math.random().toString(36).slice(2,8); }

$$('.poll').forEach(el => {
  const name = el.dataset.poll;                    // e.g. "fears"
  const dur = parseInt(el.dataset.duration || '90', 10);
  const lsKey = 'vivaprep-poll-' + name;
  let pollId = localStorage.getItem(lsKey) || makeId(name);
  localStorage.setItem(lsKey, pollId);

  const qrBox = $('.qr-box', el), urlEl = $('.poll-url', el);
  const numEl = $('.poll-count .num', el), cdEl = $('.poll-count .cd', el), countWrap = $('.poll-count', el);
  const wall = $('.poll-wall', el), cloud = $('.poll-cloud', el), status = $('.poll-status', el);
  let docs = [], unsub = null, left = dur, timer = null, mode = 'count', placed = [], shownIds = new Set();

  function pollUrl(){
    const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
    return base + 'poll.html?p=' + encodeURIComponent(pollId);
  }
  function renderQR(){
    const u = pollUrl();
    window.makeQR && window.makeQR(qrBox, u);
    urlEl.innerHTML = 'or open <b>' + u.replace(/^https?:\/\//,'') + '</b>';
  }
  async function listen(){
    if (unsub) unsub();
    unsub = () => {};
    docs = []; shownIds.clear(); placed = []; wall.innerHTML = ''; cloud.innerHTML=''; numEl.textContent = '0';
    status.innerHTML = '<span class="dot"></span> connecting…';
    let fb;
    try { fb = await firebase(); } catch (e) { status.innerHTML = '<span class="dot"></span> cannot reach Firebase — check internet'; unsub = null; return; }
    const { db, collection, onSnapshot } = fb;
    unsub = onSnapshot(collection(db, 'polls', pollId, 'responses'), snap => {
      docs = snap.docs.map(d => ({ id: d.id, text: cleanText(d.data().text || ''), t: d.data().createdAt?.toMillis?.() || 0 }))
                      .filter(d => d.text).sort((a,b) => a.t - b.t);
      numEl.textContent = docs.length;
      status.innerHTML = `<span class="dot live"></span> live · ${docs.length} response${docs.length===1?'':'s'}`;
      if (mode === 'wall') addBubbles();
      if (mode === 'cloud') renderCloud();
    }, err => { status.innerHTML = '<span class="dot"></span> offline: ' + err.code; });
  }
  function setMode(m){
    mode = m;
    countWrap.style.opacity = m === 'count' ? 1 : 0;
    wall.classList.toggle('show', m === 'wall');
    cloud.classList.toggle('show', m === 'cloud');
    if (m === 'wall') addBubbles();
    if (m === 'cloud') renderCloud();
  }
  function fmt(s){ return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); }
  function startTimer(){
    clearInterval(timer); left = dur; cdEl.textContent = fmt(left); setMode('count');
    timer = setInterval(() => { left--; cdEl.textContent = left > 0 ? fmt(left) : "Time's up!"; if (left <= 0) { clearInterval(timer); setTimeout(() => setMode('wall'), 900); } }, 1000);
  }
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

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'start') startTimer();
    else if (a === 'reveal') { clearInterval(timer); setMode('wall'); }
    else if (a === 'cloud') setMode(mode === 'cloud' ? 'wall' : 'cloud');
    else if (a === 'count') setMode('count');
    else if (a === 'reset') {
      if (!b.dataset.confirm) { b.dataset.confirm = '1'; b.querySelector('span:last-child').textContent = 'Click again'; setTimeout(() => { delete b.dataset.confirm; b.querySelector('span:last-child').textContent = 'New session'; }, 2500); return; }
      delete b.dataset.confirm; b.querySelector('span:last-child').textContent = 'New session';
      pollId = makeId(name); localStorage.setItem(lsKey, pollId); clearInterval(timer); cdEl.textContent = fmt(dur); renderQR(); listen(); setMode('count');
    }
  });

  cdEl.textContent = fmt(dur);
  renderQR();
  // connect when the slide is first shown (and right away if it is the current slide)
  const slide = el.closest('.slide');
  const onShow = () => { if (!unsub) listen(); };
  document.addEventListener('slidechange', ev => { if (ev.detail.slide === slide) onShow(); });
  if (slide.classList.contains('active')) onShow();
});

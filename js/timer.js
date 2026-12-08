/* Shared countdown timer (deck + presenter view). State lives in localStorage so it
   survives a refresh and stays in sync between windows. */
(function(){
  const KEY = 'vivaprep-timer';
  function read(){ try { return JSON.parse(localStorage.getItem(KEY)) || { total: 0, running: false, endAt: null, remaining: 0 }; } catch(e){ return { total: 0, running: false, endAt: null, remaining: 0 }; } }
  function write(s){ localStorage.setItem(KEY, JSON.stringify(s)); }
  function left(s){ return s.running ? Math.round((s.endAt - Date.now()) / 1000) : s.remaining; }
  const T = {
    parse(str){
      str = String(str || '').trim(); if (!str) return 0;
      const p = str.split(':').map(x => parseInt(x, 10));
      if (p.some(isNaN)) return 0;
      if (p.length === 1) return p[0] * 60;                 // "90"      -> 90 min
      if (p.length === 2) return p[0] * 3600 + p[1] * 60;   // "1:30"    -> 1 h 30 min
      return p[0] * 3600 + p[1] * 60 + p[2];                // "1:30:00" -> h:m:s
    },
    set(sec){ write({ total: sec, running: false, endAt: null, remaining: sec }); },
    start(){ const s = read(); if (!s.total || s.running) return; s.running = true; s.endAt = Date.now() + s.remaining * 1000; write(s); },
    pause(){ const s = read(); if (!s.running) return; s.remaining = left(s); s.running = false; s.endAt = null; write(s); },
    toggle(){ read().running ? T.pause() : T.start(); },
    reset(){ const s = read(); write({ total: s.total, running: false, endAt: null, remaining: s.total }); },
    clear(){ write({ total: 0, running: false, endAt: null, remaining: 0 }); },
    get(){ const s = read(); return { total: s.total, running: s.running, left: left(s) }; },
    fmt(sec){
      const neg = sec < 0; sec = Math.abs(sec);
      const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
      return (neg ? '−' : '') + (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
    },
    level(st){
      if (!st.total) return '';
      if (st.left <= 0) return 'over';
      const warn = st.total > 1200 ? 600 : st.total * 0.2, danger = st.total > 1200 ? 300 : st.total * 0.1;
      return st.left <= danger ? 'danger' : st.left <= warn ? 'warn' : '';
    }
  };
  window.VivaTimer = T;
})();

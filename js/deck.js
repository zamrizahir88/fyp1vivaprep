/* Viva Presentation Preparation — deck engine + interactive widgets */
(function(){
  'use strict';
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const EMBED = params.has('embed');
  if (EMBED) document.body.classList.add('embed');
  const stage = $('#stage');
  const slides = $$('.slide', stage);
  let cur = 0;

  /* ---------- scaling ---------- */
  function fit(){
    const s = Math.min(window.innerWidth/1600, window.innerHeight/900);
    stage.style.transform = `scale(${s})`;
  }
  window.addEventListener('resize', fit); fit();

  /* ---------- ambient ocean ---------- */
  (function ocean(){
    const o = $('#ocean'); if(!o) return;
    for(let i=0;i<3;i++){ const r=document.createElement('div'); r.className='ray'; r.style.left=(10+i*32)+'%'; r.style.animationDelay=(-i*4)+'s'; o.appendChild(r); }
    for(let i=0;i<22;i++){
      const b=document.createElement('div'); b.className='bubble';
      const sz = 6+Math.random()*22; b.style.width=b.style.height=sz+'px';
      b.style.left = Math.random()*100+'%';
      b.style.animationDuration = (14+Math.random()*20)+'s';
      b.style.animationDelay = (-Math.random()*30)+'s';
      b.style.opacity = .35+Math.random()*.5;
      o.appendChild(b);
    }
  })();

  /* ---------- rubric bar ---------- */
  const CODES = ['A1','A2','A3','A4','A5','A6','B1','C1','C2','C3','C4','C5','C6'];
  const rb = $('#rubricbar');
  if(rb){
    rb.innerHTML = '<span class="lbl">Rubric</span>' + CODES.map(c=>`<span class="chip ${c[0]}" data-c="${c}">${c}</span>`).join('');
  }
  function updateRubric(){
    const on = (slides[cur].dataset.rubric||'').split(/\s+/).filter(Boolean);
    $$('#rubricbar .chip').forEach(ch => ch.classList.toggle('on', on.includes(ch.dataset.c)));
  }

  /* ---------- navigation ---------- */
  function steps(sl){ return $$('.step', sl); }
  const VIEW_ORDER = ['howto','weak','best'];
  function wbViews(sl){ const wb = sl.classList.contains('wb') ? sl : null; if(!wb) return null; return VIEW_ORDER.filter(v => $(`.seg button[data-v="${v}"]`, wb)); }
  function wbCurrent(sl){ const b = $('.seg button.on', sl); return b ? b.dataset.v : null; }
  function go(n, opts={}){
    n = Math.max(0, Math.min(slides.length-1, n));
    const prev = cur;
    slides.forEach((s,i)=>{ s.classList.toggle('active', i===n); s.classList.toggle('past', i<n); });
    cur = n;
    const st = steps(slides[n]);
    st.forEach(e => e.classList.toggle('shown', !!opts.allSteps));
    const vs = wbViews(slides[n]); if (vs && slides[n]._showView) slides[n]._showView(opts.allSteps ? vs[vs.length-1] : vs[0]);
    slides[n].dispatchEvent(new CustomEvent('stepchange'));
    // restart entrance animations
    $$('.reveal-up', slides[n]).forEach(el=>{ el.style.animation='none'; void el.offsetWidth; el.style.animation=''; });
    $('#progress').style.width = ((n)/(slides.length-1)*100)+'%';
    $('#slideNum').textContent = `${n+1} / ${slides.length}`;
    $('#sectionName').textContent = slides[n].dataset.section || '';
    updateRubric();
    if(location.hash !== '#'+(n+1)) history.replaceState(null,'','#'+(n+1));
    document.dispatchEvent(new CustomEvent('slidechange',{detail:{index:n, prev, slide:slides[n]}}));
    $$('.ov-item').forEach((it,i)=>it.classList.toggle('cur', i===n));
    broadcast();
  }
  function stepInfo(){
    const sl = slides[cur]; const st = steps(sl); const vs = wbViews(sl);
    let done = st.filter(e=>e.classList.contains('shown')).length, total = st.length;
    if (vs){ total += vs.length-1; done += Math.max(0, vs.indexOf(wbCurrent(sl))); }
    return { done, total };
  }
  function next(){
    const sl = slides[cur];
    const vs = wbViews(sl);
    if (vs){ const i = vs.indexOf(wbCurrent(sl)); if (i < vs.length-1){ sl._showView(vs[i+1]); broadcast(); return; } }
    const hidden = steps(sl).filter(e=>!e.classList.contains('shown'));
    if(hidden.length){ hidden[0].classList.add('shown'); sl.dispatchEvent(new CustomEvent('stepchange')); broadcast(); return; }
    if(cur < slides.length-1) go(cur+1);
  }
  function prev(){
    const sl = slides[cur];
    const shown = steps(sl).filter(e=>e.classList.contains('shown'));
    if(shown.length){ shown[shown.length-1].classList.remove('shown'); sl.dispatchEvent(new CustomEvent('stepchange')); broadcast(); return; }
    const vs = wbViews(sl);
    if (vs){ const i = vs.indexOf(wbCurrent(sl)); if (i > 0){ sl._showView(vs[i-1]); broadcast(); return; } }
    if(cur > 0) go(cur-1, {allSteps:true});
  }
  /* ---------- presenter sync ---------- */
  const chan = (!EMBED && 'BroadcastChannel' in window) ? new BroadcastChannel('vivaprep-sync') : null;
  function broadcast(){ if (chan) chan.postMessage({ type:'state', index: cur, step: stepInfo(), count: slides.length }); }
  if (chan) chan.onmessage = e => {
    const m = e.data || {};
    if (m.type === 'hello') broadcast();
    else if (m.type === 'cmd'){ if (m.cmd==='next') next(); else if (m.cmd==='prev') prev(); else if (m.cmd==='go') go(m.index); }
  };
  function openPresenter(){ window.open('presenter.html', 'vivaprep-presenter', 'popup,width=1320,height=840'); }
  window.addEventListener('hashchange', ()=>{ const n=parseInt(location.hash.slice(1),10); if(!isNaN(n) && n-1!==cur) go(n-1, {allSteps: EMBED && params.get('steps')==='all'}); });
  window.Deck = { go, next, prev, get index(){return cur;}, slides };

  document.addEventListener('keydown', e=>{
    const tag = (e.target.tagName||'').toLowerCase();
    if(tag==='input' || tag==='textarea' || e.target.isContentEditable) return;
    if(e.ctrlKey||e.metaKey||e.altKey) return;
    const k = e.key;
    if(['ArrowRight','PageDown',' ','Enter','ArrowDown'].includes(k)){ e.preventDefault(); next(); }
    else if(['ArrowLeft','PageUp','Backspace','ArrowUp'].includes(k)){ e.preventDefault(); prev(); }
    else if(k==='Home'){ go(0); }
    else if(k==='End'){ go(slides.length-1); }
    else if(k==='o'||k==='O'||k==='m'||k==='M'||k==='Escape'){ toggleOverview(k==='Escape'?false:undefined); }
    else if(k==='f'||k==='F'){ toggleFS(); }
    else if(k==='t'||k==='T'){ $('#timer').classList.toggle('open'); }
    else if(k==='b'||k==='B'||k==='.'){ $('#blackout').classList.toggle('on'); }
    else if(k==='h'||k==='H'||k==='?'){ $('#help').classList.toggle('open'); }
    else if(k==='c'||k==='C'){ document.body.classList.toggle('clean-mode'); }
    else if(k==='p'||k==='P'){ openPresenter(); }
    else if(k==='r'||k==='R'){ $('.reveal-all', slides[cur])?.click(); }
    else if(k==='l'||k==='L'){ toggleTheme(); }
  });
  // swipe
  let tx=null;
  document.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
  document.addEventListener('touchend',e=>{ if(tx===null) return; const dx=e.changedTouches[0].clientX-tx; if(Math.abs(dx)>60){ dx<0?next():prev(); } tx=null; });
  $('#blackout').addEventListener('click',()=>$('#blackout').classList.remove('on'));

  function toggleFS(){
    if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.();
  }

  /* ---------- overview ---------- */
  const ov = $('#overview');
  (function buildOverview(){
    let html = '<div style="display:flex;justify-content:space-between;align-items:center"><h3>Jump to a slide</h3><button class="btn ghost" id="ovClose"><span class="material-symbols-rounded">close</span>Close (Esc)</button></div>';
    let lastSec = null, open = false;
    slides.forEach((s,i)=>{
      const sec = s.dataset.section || '';
      if(sec !== lastSec){ if(open) html += '</div>'; html += `<div class="ov-sec" style="margin:18px 0 8px">${sec}</div><div class="ov-grid">`; open = true; lastSec = sec; }
      html += `<div class="ov-item" data-i="${i}"><span class="n">${i+1}</span><span class="t">${s.dataset.title||'Slide '+(i+1)}</span></div>`;
    });
    if(open) html += '</div>';
    ov.innerHTML = html;
    ov.addEventListener('click', e=>{
      const it = e.target.closest('.ov-item'); if(it){ go(+it.dataset.i); toggleOverview(false); }
      if(e.target.closest('#ovClose')) toggleOverview(false);
    });
  })();
  function toggleOverview(force){ ov.classList.toggle('open', force); }
  $('#btnOverview')?.addEventListener('click',()=>toggleOverview());
  $('#btnFS')?.addEventListener('click',toggleFS);
  $('#btnTimer')?.addEventListener('click',()=>$('#timer').classList.toggle('open'));
  $('#btnHelp')?.addEventListener('click',()=>$('#help').classList.toggle('open'));
  $('#btnPresenter')?.addEventListener('click',openPresenter);
  $('#btnTheme')?.addEventListener('click',()=>toggleTheme());
  function toggleTheme(force){
    const light = force!==undefined ? force : !document.body.classList.contains('light');
    document.body.classList.toggle('light', light);
    try{ localStorage.setItem('vivaprep-theme', light?'light':'dark'); }catch(e){}
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  // keep other windows (presenter previews) in step
  window.addEventListener('storage', e=>{ if(e.key==='vivaprep-theme'){ document.body.classList.toggle('light', e.newValue==='light'); document.dispatchEvent(new CustomEvent('themechange')); } });
  $('#btnPrev')?.addEventListener('click',prev);
  $('#btnNext')?.addEventListener('click',next);
  // internal links: data-goto="slide-id"
  document.addEventListener('click', e=>{
    const g = e.target.closest('[data-goto]'); if(!g) return;
    const idx = slides.findIndex(s=>s.id===g.dataset.goto); if(idx>=0) go(idx);
  });

  /* ---------- countdown timer (shared with presenter view) ---------- */
  (function timer(){
    const T = window.VivaTimer; if(!T) return;
    const box = $('#timer'), t = $('.t', box), chip = $('#timeChip'), inp = $('#timerInput');
    function render(){
      const st = T.get(), lv = T.level(st);
      t.textContent = st.total ? T.fmt(st.left) : '--:--';
      box.classList.remove('warn','danger','over'); if(lv) box.classList.add(lv);
      chip.classList.toggle('show', !!st.total);
      chip.className = 'show'.repeat(st.total?1:0) + (lv?' '+lv:'') + (st.running?'':' paused');
      chip.querySelector('b').textContent = st.total ? T.fmt(st.left) : '';
      $('[data-a="start"]', box).textContent = st.running ? '❚❚ Pause' : '▶ Start';
    }
    box.addEventListener('click', e=>{
      const b=e.target.closest('button'); if(!b) return;
      const a=b.dataset.a;
      if(a==='start') T.toggle();
      else if(a==='reset') T.reset();
      else if(a==='close') box.classList.remove('open');
      else if(a==='set'){ const sec=T.parse(inp.value); if(sec>0) T.set(sec); }
      else if(a==='clear') T.clear();
      else T.set(+a*60);
      render();
    });
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ const sec=T.parse(inp.value); if(sec>0){ T.set(sec); render(); } } });
    chip.addEventListener('click', ()=>box.classList.toggle('open'));
    setInterval(render, 250); render();
  })();

  /* ---------- weak vs best toggles + spot the mistake ---------- */
  $$('.wb').forEach(wb=>{
    const btns = $$('.seg button', wb), views = $$('.frame .v', wb), notes = $$('.wb-notes .note', wb);
    function show(which){
      btns.forEach(b=>b.classList.toggle('on', b.dataset.v===which));
      views.forEach(v=>v.classList.toggle('hide', v.dataset.v!==which));
      notes.forEach(n=>n.classList.toggle('show', n.dataset.v===which));
      const fc = $('.found-counter', wb), ra = $('.reveal-all', wb), rs = $('.reset-mistakes', wb);
      [fc,ra,rs].forEach(x=>{ if(x) x.style.visibility = which==='weak' ? 'visible' : 'hidden'; });
    }
    wb._showView = show;
    btns.forEach(b=>b.addEventListener('click',()=>{ show(b.dataset.v); broadcast(); }));
    show(btns[0]?.dataset.v || 'weak');
    const ms = $$('.mistake', wb), list = $$('.mlist li', wb), cnt = $('.found-counter b', wb);
    function upd(){ const n=ms.filter(m=>m.classList.contains('found')).length; if(cnt) cnt.textContent = `${n} / ${ms.length}`; }
    ms.forEach((m,i)=>{
      m.insertAdjacentHTML('afterbegin', `<span class="mk">${i+1}</span>`);
      m.addEventListener('click', ev=>{ ev.stopPropagation(); const on = !m.classList.contains('found'); m.classList.toggle('found', on); list[i]?.classList.toggle('found', on); upd(); });
    });
    $('.reveal-all', wb)?.addEventListener('click',()=>{ ms.forEach((m,i)=>{m.classList.add('found'); list[i]?.classList.add('found');}); upd(); });
    $('.reset-mistakes', wb)?.addEventListener('click',()=>{ ms.forEach((m,i)=>{m.classList.remove('found'); list[i]?.classList.remove('found');}); upd(); });
    upd();
  });

  /* ---------- flip cards ---------- */
  $$('.flip').forEach(f=>f.addEventListener('click',()=>f.classList.toggle('flipped')));
  $$('[data-flip-all]').forEach(b=>b.addEventListener('click',()=>{
    const scope = b.closest('.slide'); const fl = $$('.flip', scope); const any = fl.some(f=>!f.classList.contains('flipped'));
    fl.forEach(f=>f.classList.toggle('flipped', any));
  }));

  /* ---------- quizzes ---------- */
  $$('.quiz').forEach(q=>{
    const opts = $$('.quiz-opt', q);
    opts.forEach(o=>o.addEventListener('click',()=>{
      opts.forEach(x=>{ if(x.dataset.right!==undefined) x.classList.add('right'); else if(x===o) x.classList.add('wrong'); });
      $('.quiz-explain', q)?.classList.add('show');
    }));
  });

  /* ---------- rubric explorer ---------- */
  const RUBRIC = {
    A1:{n:'Ability to respond to questions, comments & knowledge',w:'×2 (10 marks)',five:'Extensive knowledge — responds clearly, confidently, precisely and appropriately to questions and feedback.',one:'Incomplete knowledge — unable to respond to questions and feedback.',tip:'Prepare a backup-slide bank and rehearse answers to likely questions.'},
    A2:{n:'Problem solving ability',w:'×2 (10 marks)',five:'Successfully maps theory concepts to practical problem-solving approaches.',one:'Improper mapping of theory to practical problem solving.',tip:'Show WHY each design choice solves a specific problem (theory → design decision).'},
    A3:{n:'Objectives, problem statement & scopes',w:'×2 (10 marks)',five:'Excellent understanding demonstrated — original synthesis of ideas.',one:'Misunderstanding of materials.',tip:'Problem → Objective → Scope must link one-to-one. Use SMART objectives.'},
    A4:{n:'Literature outcomes',w:'×2 (10 marks)',five:'More than 10 quality major references, highly related to the project, majority up to date.',one:'Almost non-quality references.',tip:'Show a grouped SoTA table, highlight 2–3 key works, state the gap. Keep the full list as backup.'},
    A5:{n:'Methodology & project flowchart',w:'×2 (10 marks)',five:'Methodology clearly appropriate and critically linked to background; excellent, clear, detailed flowchart.',one:'Inappropriate methodology; inadequate, very unclear flowchart.',tip:'Make the flowchart readable from the back row. Link every method to an objective.'},
    A6:{n:'Results & discussion',w:'×2 (10 marks)',five:'Excellent results, critically elaborated.',one:'Poor results, no discussion.',tip:'Every graph needs a "so what?" — explain, compare, and link back to objectives.'},
    B1:{n:'Awareness of societal & global issues',w:'×2 (10 marks)',five:'Comprehensive, critical understanding of societal, health, safety, legal & cultural issues; integrated into design; aligned with SDGs; mitigation and compliance with standards.',one:'No awareness of societal, health, safety, legal or cultural issues.',tip:'Give it its OWN slide: issues + mitigation + standards + SDGs. Logos alone are not enough.'},
    C1:{n:'Clarity of presentation',w:'×1 (5 marks)',five:'Clear direction and planning; speaks clearly, effectively and confidently with suitable volume and pace.',one:'Not present.',tip:'Signpost: "Now I move to my methodology…". Slow down, project your voice.'},
    C2:{n:'Visual aid creativity (slides)',w:'×1 (5 marks)',five:'Effectively and creatively uses visual aids to enhance the presentation.',one:'Inappropriate use of visual aids.',tip:'High contrast, big fonts, diagrams over paragraphs, consistent design.'},
    C3:{n:'Time management',w:'×1 (5 marks)',five:'Nicely tailored to the allotted time with appropriate pacing and effective time management.',one:'Not tailored to the allotted time.',tip:'Rehearse with a timer. Finish within ±30 seconds of your slot.'},
    C4:{n:'Self-confidence',w:'×1 (5 marks)',five:'Confidently presents and defends project decisions; engages stakeholders effectively.',one:'Unable to demonstrate confidence at all.',tip:'Know your first 60 seconds by heart. Eye contact with every examiner.'},
    C5:{n:'Professional presentation & appearance',w:'×1 (5 marks)',five:'Attire and grooming highly professional — enhances credibility.',one:'No effort towards professional appearance.',tip:'Dress as if for a job interview. Neat, simple, comfortable.'},
    C6:{n:'Adaptability & feedback response',w:'×1 (5 marks)',five:'Actively seeks and applies feedback; clear evidence of personal and project growth.',one:'No feedback engagement.',tip:'Thank, note, respond calmly. Show what you changed after supervisor feedback.'}
  };
  window.RUBRIC = RUBRIC;
  const rc = $('#rubricCards'), rd = $('#rubricDetail');
  if(rc){
    rc.innerHTML = Object.entries(RUBRIC).map(([c,r])=>`<button class="rcard ${c[0]}" data-c="${c}"><div class="code">${c}</div><div class="nm">${r.n}</div><div class="wt">${r.w}</div></button>`).join('');
    function sel(c){
      $$('.rcard', rc).forEach(b=>b.classList.toggle('sel', b.dataset.c===c));
      const r = RUBRIC[c];
      rd.innerHTML = `<div class="row" style="align-items:center;gap:14px"><span class="pill ${c[0]==='A'?'':c[0]==='B'?'green':'amber'}">${c} · ${r.w}</span><h3 style="font-size:26px">${r.n}</h3></div>
        <div class="five"><span class="green small"><b>Score 5 looks like:</b></span><div class="small">${r.five}</div></div>
        <div class="one"><span class="red small"><b>Score 1 looks like:</b></span><div class="small">${r.one}</div></div>
        <div class="small" style="margin-top:12px"><span class="material-symbols-rounded" style="vertical-align:-6px;color:var(--amber)">tips_and_updates</span> <b class="amber">Tip:</b> ${r.tip}</div>`;
    }
    rc.addEventListener('click', e=>{ const b=e.target.closest('.rcard'); if(b) sel(b.dataset.c); });
    sel('A3');
  }

  /* ---------- checklist with progress ring (localStorage) ---------- */
  $$('.checklist').forEach(cl=>{
    const key = 'vivaprep-'+(cl.dataset.key||'chk');
    const items = $$('.chk', cl);
    let saved = {}; try{ saved = JSON.parse(localStorage.getItem(key)||'{}'); }catch(e){}
    items.forEach((it,i)=>{ if(saved[i]) it.classList.add('on'); it.addEventListener('click',()=>{ it.classList.toggle('on'); save(); }); });
    function save(){ const o={}; items.forEach((it,i)=>{ if(it.classList.contains('on')) o[i]=1; }); localStorage.setItem(key, JSON.stringify(o)); ring(); }
    function ring(){
      const scope = cl.closest('.slide') || document;
      const r = $('.ring', scope); if(!r) return;
      const n = items.filter(i=>i.classList.contains('on')).length, p = n/items.length;
      const circ = 2*Math.PI*105;
      const arc = $('.arc', r); arc.setAttribute('stroke-dasharray', `${circ*p} ${circ}`);
      arc.setAttribute('stroke', p===1 ? 'var(--green)' : p>.5 ? 'var(--aqua)' : 'var(--amber)');
      $('.rv b', r).textContent = Math.round(p*100)+'%';
      $('.rv span', r).textContent = `${n} of ${items.length}`;
    }
    $('[data-reset]', cl.closest('.slide')||document)?.addEventListener('click',()=>{ items.forEach(i=>i.classList.remove('on')); save(); });
    ring();
  });

  /* ---------- contrast ratio tiles (WCAG formula) ---------- */
  function lum(hex){
    const v = hex.replace('#','').match(/../g).map(h=>parseInt(h,16)/255).map(c=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4));
    return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];
  }
  $$('.contrast-tile[data-fg]').forEach(t=>{
    const a=lum(t.dataset.fg), b=lum(t.dataset.bg); const r=(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    const el=$('.ratio',t); el.textContent = r.toFixed(1)+' : 1 '+(r>=4.5?'✓':'✗'); el.classList.add(r>=4.5?'ok':'bad');
  });

  /* ---------- font-size "back row" demo ---------- */
  const sd = $('#sizeDemo');
  if(sd){
    const rng = $('#sizeRange'), lbl = $('#sizeLbl'), dist = $('#distRange'), dl = $('#distLbl');
    function upd(){
      const pt = +rng.value, d = +dist.value;
      lbl.textContent = pt+' pt'; dl.textContent = d+' m';
      const px = pt * 1.6 * (3/Math.max(d,3)) ; // apparent size shrinks with distance
      $$('.sz', sd).forEach(e=>e.style.fontSize = px+'px');
      $$('.szh', sd).forEach(e=>e.style.fontSize = (px*1.6)+'px');
      const ok = pt >= 24 || (pt>=18 && d<=6);
      $('#sizeVerdict').innerHTML = ok ? '<span class="pill green">Readable from the back</span>' : '<span class="pill red">Too small for the back row</span>';
    }
    rng.addEventListener('input',upd); dist.addEventListener('input',upd); upd();
  }

  /* ---------- simplified fuzzy-style WQI demo (illustrative only) ---------- */
  const fz = $('#fuzzyDemo');
  if(fz){
    const ph=$('#fzPh'), tu=$('#fzTu'), td=$('#fzTd');
    const tri=(x,a,b,c)=>Math.max(0,Math.min((x-a)/(b-a||1e-9),(c-x)/(c-b||1e-9),1));
    function upd(){
      const p=+ph.value, t=+tu.value, d=+td.value;
      $('#fzPhV').textContent=p.toFixed(1); $('#fzTuV').textContent=t+' NTU'; $('#fzTdV').textContent=d+' ppm';
      // degree of "good" per input (simplified shoulders)
      const gPh = p<=5||p>=9.5?0: tri(p,5,7.25,9.5)**0.6;
      const clamp = v => Math.max(0, Math.min(1, v));
      const gTu = clamp(1-(t-15)/90);
      const gTd = clamp(1-(d-150)/600);
      const wqi = Math.round(100*Math.min(gPh, (gTu+gTd)/2*0.6 + Math.min(gTu,gTd)*0.4));
      let st='NORMAL', act='No action — keep monitoring', col='var(--green)';
      if(wqi<20){st='CRITICAL';act='Emergency drain';col='var(--red)';}
      else if(wqi<40){st='HIGH';act='Large water exchange';col='#f97316';}
      else if(wqi<70){st='MEDIUM';act='Small drain';col='#facc15';}
      $('#fzWqi').textContent = wqi+'%'; $('#fzSt').textContent=st; $('#fzSt').style.color=col; $('#fzAct').textContent=act;
      $('#fzNeedle').style.left = `calc(${wqi}% - 2px)`;
    }
    [ph,tu,td].forEach(i=>i.addEventListener('input',upd)); upd();
  }

  /* ---------- examiner question spinner ---------- */
  const wheel = $('#wheel');
  if(wheel){
    const Q = window.VIVA_QUESTIONS || [];
    const ctx = wheel.getContext('2d'); const N = Q.length; const R = 280;
    wheel.width = 1120; wheel.height = 1120; ctx.scale(2,2);
    const cols = ['#0e5a7a','#127a8a','#1a4f86','#0f6b6b','#24427a','#14636f'];
    for(let i=0;i<N;i++){
      const a0 = -Math.PI/2 + i*2*Math.PI/N - Math.PI/N, a1 = a0 + 2*Math.PI/N;
      ctx.beginPath(); ctx.moveTo(R,R); ctx.arc(R,R,R-4,a0,a1); ctx.closePath();
      ctx.fillStyle = cols[i%cols.length]; ctx.fill(); ctx.strokeStyle='rgba(46,230,214,.5)'; ctx.lineWidth=2; ctx.stroke();
      ctx.save(); ctx.translate(R,R); ctx.rotate((a0+a1)/2); ctx.textAlign='right'; ctx.fillStyle='#eaf2ff'; ctx.font='600 17px Poppins, sans-serif';
      ctx.fillText(Q[i].short, R-22, 6); ctx.restore();
    }
    let rot = 0, spinning=false;
    function spin(){
      if(spinning||!N) return; spinning=true;
      const pick = Math.floor(Math.random()*N);
      const target = 360*6 + (360 - pick*360/N);
      rot = rot - (rot%360) + target;
      wheel.style.transform = `rotate(${rot}deg)`;
      $('#qOut').innerHTML = '<div class="muted" style="font-size:26px">Spinning…</div>';
      setTimeout(()=>{
        spinning=false; const q=Q[pick];
        $('#qOut').innerHTML = `<span class="pill amber">${q.tag}</span><div class="q" style="margin:14px 0">“${q.q}”</div><div class="small"><b class="green">How to answer well:</b> ${q.tip}</div>`;
      }, 4600);
    }
    $('#wheelHub').addEventListener('click', spin);
    $('#spinBtn')?.addEventListener('click', spin);
  }

  /* ---------- examiner morph (step-driven) ---------- */
  $$('.morph').forEach(m=>{
    const sl = m.closest('.slide'); const trig = $('.morph-trigger', sl);
    const upd = ()=> m.classList.toggle('is-friendly', !!trig && trig.classList.contains('shown'));
    sl.addEventListener('stepchange', upd); m.addEventListener('click', ()=>{ if(trig){ trig.classList.toggle('shown'); upd(); broadcast(); } }); upd();
  });
  /* ---------- breathing guide ---------- */
  $$('.breath').forEach(b=>{
    const sl = b.closest('.slide'); const word = $('.breath-word', sl); const btn = $('.breath-btn', sl);
    let timer=null, t0=0;
    function phase(){ const t=((Date.now()-t0)/1000)%14; word.textContent = t<4 ? 'Breathe in… '+(4-Math.floor(t)) : t<8 ? 'Hold… '+(8-Math.floor(t)) : 'Breathe out… '+(14-Math.floor(t)); }
    function start(){ b.classList.remove('run'); void b.offsetWidth; b.classList.add('run'); t0=Date.now(); clearInterval(timer); timer=setInterval(phase,200); phase(); if(btn) btn.innerHTML='<span class="material-symbols-rounded">stop_circle</span>Stop'; }
    function stop(){ b.classList.remove('run'); clearInterval(timer); timer=null; word.textContent='Ready when you are'; if(btn) btn.innerHTML='<span class="material-symbols-rounded">play_circle</span>Start breathing'; }
    btn?.addEventListener('click', ()=> timer?stop():start());
    document.addEventListener('slidechange', e=>{ if(e.detail.slide!==sl) stop(); });
    stop();
  });

  /* ---------- QR helper (global) ---------- */
  window.makeQR = function(el, text, cell){
    if(!window.qrcode) return;
    const q = qrcode(0,'M'); q.addData(text); q.make();
    el.innerHTML = q.createSvgTag({cellSize: cell||8, margin:0, scalable:true});
  };
  $$('[data-qr]').forEach(el=>{
    const rel = el.dataset.qr;
    const url = new URL(rel, location.href.replace(/#.*$/,'')).href;
    makeQR(el, url);
    const lab = el.parentElement.querySelector('[data-qr-label]'); if(lab) lab.textContent = url.replace(/^https?:\/\//,'');
  });

  /* ---------- start ---------- */
  const start = parseInt((location.hash||'').slice(1),10);
  go(isNaN(start)?0:start-1);
})();

/* Olympus app: screens and interactions. */
(function () {
  const O = window.O;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => O.esc(s == null ? '' : s);
  const ICON = {
    log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 2.5v3M16 2.5v3M8 11h8M8 15h5"/></svg>',
    ranks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2.8l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.2 6.8 19l1-5.9L3.5 9l5.9-.8z"/></svg>',
    progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18M5 16l5-5 3.5 3L20 7"/><path d="M15 7h5v5"/></svg>',
    balance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3l8 5.5-3 9.5H7L4 8.5z"/><path d="M12 7.5l4 3-1.5 4.5h-5L8 10.5z"/></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };
  const TABS = [['log', 'Log'], ['ranks', 'Ranks'], ['progress', 'Progress'], ['balance', 'Balance'], ['profile', 'Profile']];
  const FRONT_ONLY = ['chest', 'front_delts', 'biceps', 'abs', 'obliques', 'quads'];
  const BACK_ONLY = ['rear_delts', 'upper_back', 'lower_back', 'glutes', 'hamstrings', 'triceps'];

  const UI = (O.UI = { tab: 'log', week: null, sel: null, progSeg: 'overall', progGroup: 'chest', progEx: null, libCat: 'All', libQ: '', libTarget: null });

  O.toast = function (msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  };
  const tierFinish = (lv, trained) => (trained ? O.tierIndex(lv) + 1 : 0);
  const sw = (lv, trained) => `<span class="swatch sw-${O.FINISHES[tierFinish(lv, trained)]}"></span>`;
  const fmtW = (kg) => (kg == null ? '' : O.toDisp(kg) + ' ' + O.unit());

  // ============================== shell ==============================
  function shell() {
    document.body.innerHTML = `
      <header class="top"><span class="brand">OLYMPUS</span><span class="sub" id="topsub"></span></header>
      <main id="main"></main>
      <nav class="tabs">${TABS.map(([k, n]) => `<button data-act="tab" data-k="${k}" class="${UI.tab === k ? 'on' : ''}">${ICON[k]}<span>${n}</span></button>`).join('')}</nav>`;
  }
  O.render = function () {
    if (!O.state.profile) return welcome();
    if (!$('#main')) shell();
    document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.k === UI.tab));
    const m = $('#main');
    ({ log: renderLog, ranks: renderRanks, progress: renderProgress, balance: renderBalance, profile: renderProfile })[UI.tab](m);
  };

  // ============================== welcome ==============================
  function welcome() {
    const unit = (O._wUnit = O._wUnit || 'lb');
    document.body.innerHTML = `<div class="welcome">
      <img src="img/front-marble.webp" alt="">
      <span class="brand">OLYMPUS</span>
      <div class="lead">Log your training. Turn your body into marble, then gold.</div>
      <div class="card">
        <label class="f">Sex (used for strength standards)</label>
        <div class="seg" id="wsex"><button class="on" data-v="male">Male</button><button data-v="female">Female</button></div>
        <label class="f">Age</label><input type="number" id="wage" inputmode="numeric" placeholder="Years">
        <label class="f">Bodyweight</label>
        <div class="row"><input type="number" id="wbw" inputmode="decimal" placeholder="Bodyweight" class="grow">
          <div class="seg" id="wunit"><button data-v="lb" class="${unit === 'lb' ? 'on' : ''}">lb</button><button data-v="kg" class="${unit === 'kg' ? 'on' : ''}">kg</button></div></div>
        <button class="btn primary block" id="wgo" style="margin-top:18px">Start</button>
      </div>
      <button class="btn ghost block" id="wload" style="margin-top:10px">Load a backup instead</button>
      ${O.demoData ? '<button class="btn ghost block" id="wdemo" style="margin-top:6px">Try it with 10 weeks of sample data</button>' : ''}
      <input type="file" id="wfile" accept=".json,application/json" class="hide">
      <div class="version">Olympus ${O.VERSION}</div></div>`;
    const segs = (id) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $(id).querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
    segs('#wsex'); segs('#wunit');
    $('#wgo').onclick = () => {
      const sex = $('#wsex .on').dataset.v, u = $('#wunit .on').dataset.v;
      const age = +$('#wage').value || null, bw = +$('#wbw').value;
      if (!(bw > 20)) return O.toast('Enter your bodyweight to start');
      O.state.profile = { sex, age, unit: u, created: O.today() };
      O.logBodyweight(u === 'kg' ? bw : bw * O.LB);
      O.save(true); shell(); O.render();
    };
    $('#wload').onclick = () => $('#wfile').click();
    if (O.demoData) $('#wdemo').onclick = () => { O.state = Object.assign(O.blank(), O.demoData(O.today())); O.indexCustom(); O.save(true); shell(); O.render(); };
    $('#wfile').onchange = (e) => readBackup(e.target.files[0], () => { shell(); O.render(); });
  }
  function readBackup(file, done) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => { try { O.importBackup(r.result); O.toast('Backup loaded'); done && done(); } catch (err) { O.toast(err.message || 'Could not read that file'); } };
    r.readAsText(file);
  }

  // ============================== LOG ==============================
  function workoutSummary(w) {
    const exs = w.exercises.length;
    const sets = w.exercises.reduce((a, we) => a + we.sets.filter(O.setFilled).length, 0);
    const names = w.exercises.slice(0, 3).map((we) => (O.exById(we.exId) || { name: '?' }).name).join(', ');
    const planned = !sets && w.exercises.some((we) => we.sets.some((st) => st.sug && Object.keys(st.sug).length));
    return `${exs} exercise${exs === 1 ? '' : 's'} · ${planned ? 'planned, tap to log' : sets + ' set' + (sets === 1 ? '' : 's')}${names ? ' · ' + esc(names) + (exs > 3 ? '…' : '') : ''}`;
  }
  function loggedWeeks() {
    const set = new Set([O.weekStart(O.today())]);
    O.state.workouts.forEach((w) => set.add(O.weekStart(w.date)));
    Object.keys(O.state.weeks).forEach((k) => { if ((O.state.weeks[k].note || '').trim()) set.add(k); });
    return [...set].sort().reverse();
  }
  function weekStats(ws) {
    const we = O.addDays(ws, 6);
    const wos = O.state.workouts.filter((w) => w.date >= ws && w.date <= we).sort((a, b) => (a.date < b.date ? -1 : 1));
    const sets = wos.reduce((a, w) => a + w.exercises.reduce((b, x) => b + x.sets.filter(O.setFilled).length, 0), 0);
    return { we, wos, sets };
  }
  function weekLabel(ws) {
    const t = O.weekStart(O.today());
    if (ws === t) return 'This week';
    if (ws === O.addDays(t, -7)) return 'Last week';
    if (ws === O.addDays(t, 7)) return 'Next week';
    return 'Week of ' + O.fmtDate(ws);
  }
  function weekBody(ws, st) {
    const today = O.today();
    let h = '';
    for (let i = 0; i < 7; i++) {
      const d = O.addDays(ws, i);
      const wos = O.workoutsOn(d);
      h += `<div class="day${d === today ? ' today' : ''}"><div class="dh"><span class="dn">${O.DAYS[i]}</span><span class="small dim grow">${O.fmtDate(d)}</span><button class="addmini" data-act="newwo" data-d="${d}" aria-label="Add a workout on ${O.DAYS[i]}">+ Workout</button></div>`;
      wos.forEach((w) => (h += `<div class="wo" data-act="openwo" data-id="${w.id}"><div class="wn">${esc(w.name || 'Workout')}</div><div class="ws">${workoutSummary(w)}</div>${w.note ? `<div class="ws dim">${esc(w.note)}</div>` : ''}</div>`));
      h += `</div>`;
    }
    const wk = O.state.weeks[ws] || {};
    h += `<div class="small muted" style="margin:14px 0 6px">Week notes</div><textarea style="width:100%" rows="3" data-in="weeknote" data-ws="${ws}" placeholder="How did this week go?">${esc(wk.note || '')}</textarea>`;
    h += `<div class="row" style="margin-top:12px;gap:8px"><button class="btn grow" data-act="copyweek" data-ws="${ws}" ${st.wos.length ? '' : 'disabled style="opacity:.4"'}>Copy week to next week</button></div>`;
    return h;
  }
  function weekPeek(st) {
    if (!st.wos.length) return '<div class="small dim" style="padding:2px 0 4px">Nothing logged yet. Open the week to add a workout.</div>';
    return st.wos.map((w) => {
      const n = w.exercises.reduce((a, x) => a + x.sets.filter(O.setFilled).length, 0);
      return `<div class="peek" data-act="openwo" data-id="${w.id}"><span class="pd">${O.DAYS[(O.parse(w.date).getDay() + 6) % 7].slice(0, 3)}</span><span class="pn">${esc(w.name || 'Workout')}</span><span class="ps">${n ? n + ' set' + (n === 1 ? '' : 's') : 'planned'}</span></div>`;
    }).join('');
  }
  function renderLog(m) {
    UI.open = UI.open || new Set([O.weekStart(O.today())]);
    const weeks = loggedWeeks();
    let h = '', lastMonth = '';
    weeks.forEach((ws) => {
      const st = weekStats(ws);
      const mo = O.parse(ws).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (mo !== lastMonth) { h += `<div class="monthh">${mo}</div>`; lastMonth = mo; }
      const open = UI.open.has(ws);
      const sum = st.wos.length ? `${st.wos.length} workout${st.wos.length === 1 ? '' : 's'} · ${st.sets} set${st.sets === 1 ? '' : 's'}` : 'Nothing logged yet';
      h += `<section class="wk${open ? ' open' : ''}" id="wk-${ws}"><button class="wkh" data-act="togglewk" data-ws="${ws}" aria-expanded="${open}">
          <div class="grow"><b>${weekLabel(ws)}</b><span class="small muted">${O.fmtDate(ws)} to ${O.fmtDate(st.we, true)} · ${sum}</span></div><span class="chev">›</span></button>
        <div class="wkpeek">${weekPeek(st)}</div><div class="wkbody">${open ? weekBody(ws, st) : ''}</div></section>`;
    });
    h += `<button class="btn ghost block" data-act="otherday" style="margin-top:16px">+ Log a workout on another date</button>`;
    m.innerHTML = h;
    $('#topsub').textContent = '';
  }
  function openWeek(ws, scroll) {
    UI.open = UI.open || new Set(); UI.open.add(ws);
    if (UI.tab === 'log') O.render();
    if (scroll) { const el = document.getElementById('wk-' + ws); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }
  function newWorkoutSheet(date) {
    const tpls = O.state.templates;
    const past = O.state.workouts.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 25);
    half(`<h3 style="margin-bottom:4px">New workout</h3><div class="small muted">${O.DAYS[(O.parse(date).getDay() + 6) % 7]}, ${O.fmtDate(date, true)}</div>
      <div class="list" style="margin-top:14px"><div class="li tap" data-act="createwo" data-d="${date}" data-src="empty"><div class="grow"><b>Empty workout</b><div class="small muted">Start from scratch</div></div><span class="chev">›</span></div></div>
      <h2>From a template</h2>${tpls.length ? `<div class="list">${tpls.map((t) => `<div class="li tap" data-act="createwo" data-d="${date}" data-src="tpl" data-id="${t.id}"><div class="grow"><b>${esc(t.name)}</b><div class="small muted">${t.exercises.length} exercises</div></div><span class="chev">›</span></div>`).join('')}</div>` : '<div class="small dim">Save a workout as a template from its menu.</div>'}
      <h2>Copy a past workout</h2>${past.length ? `<div class="list">${past.map((w) => `<div class="li tap" data-act="createwo" data-d="${date}" data-src="copy" data-id="${w.id}"><div class="grow"><b>${esc(w.name || 'Workout')}</b><div class="small muted">${O.fmtDate(w.date, true)} · ${w.exercises.length} exercises</div></div><span class="chev">›</span></div>`).join('')}</div>` : '<div class="small dim">Nothing logged yet.</div>'}`);
  }
  function createWorkout(date, src, id) {
    const w = { id: O.uid(), date, name: 'Workout', note: '', exercises: [] };
    if (src === 'tpl') {
      const t = O.state.templates.find((x) => x.id === id);
      if (t) {
        w.name = t.name;
        // last numbers win over the template's own numbers
        w.exercises = t.exercises.map((te) => {
          const last = O.lastPerformance(te.exId, date);
          return O.cloneAsSuggestions([last ? last.we : te])[0];
        });
      }
    } else if (src === 'copy') {
      const p = O.state.workouts.find((x) => x.id === id);
      if (p) { w.name = p.name; w.exercises = O.cloneAsSuggestions(p.exercises); }
    }
    O.state.workouts.push(w); O.save();
    UI.open = UI.open || new Set(); UI.open.add(O.weekStart(date));
    closeSheets(); openWorkout(w.id);
  }

  // ---------- workout editor ----------
  let EDIT = null;
  function openWorkout(id) {
    EDIT = id;
    const s = document.createElement('div'); s.className = 'sheet'; s.id = 'editor';
    document.body.appendChild(s); document.body.style.overflow = 'hidden';
    renderEditor();
  }
  function curW() { return O.state.workouts.find((w) => w.id === EDIT); }
  function cols(ex, set) {
    const u = O.unit();
    switch (ex.type) {
      case 'weight': return [['kg', u], ['reps', 'Reps']];
      case 'bw': return [['kg', '+' + u], ['reps', 'Reps']];
      case 'hold': return [['kg', '+' + u], ['sec', 'Sec']];
      case 'skill': { const st = ex.stages[(set && set.stage) | 0] || ex.stages[0]; return [['stage', 'Stage'], [st[1] === 'sec' ? 'sec' : 'reps', st[1] === 'sec' ? 'Sec' : 'Reps']]; }
      case 'cardio': return [['min', 'Min'], ['km', u === 'kg' ? 'km' : 'mi'], ['intensity', 'Effort']];
      case 'sport': return [['min', 'Min'], ['intensity', 'Effort']];
    }
    return [['kg', u], ['reps', 'Reps']];
  }
  const KM_MI = 1.609344;
  function dispVal(k, v) {
    if (v == null || v === '') return '';
    if (k === 'kg') return O.toDisp(v);
    if (k === 'km') return O.unit() === 'kg' ? O.round(v, 2) : O.round(v / KM_MI, 2);
    return v;
  }
  function parseVal(k, raw) {
    if (raw === '' || raw == null) return null;
    const v = +raw; if (isNaN(v)) return null;
    if (k === 'kg') return O.fromDisp(v);
    if (k === 'km') return O.unit() === 'kg' ? v : v * KM_MI;
    return v;
  }
  function setText(ex, s) {
    const c = cols(ex, s);
    if (ex.type === 'skill') { const st = ex.stages[s.stage | 0]; const v = st[1] === 'sec' ? s.sec : s.reps; return `${st[0]}${v ? ' ' + v + (st[1] === 'sec' ? 's' : '') : ''}`; }
    if (ex.type === 'weight') return `${O.toDisp(s.kg) || 0}×${s.reps || 0}`;
    if (ex.type === 'bw') return `${s.kg ? 'BW' + (s.kg > 0 ? '+' : '') + O.toDisp(s.kg) : 'BW'}×${s.reps || 0}`;
    if (ex.type === 'hold') return `${s.kg ? '+' + O.toDisp(s.kg) + ' ' : ''}${s.sec || 0}s`;
    return c.map(([k, l]) => (s[k] != null ? dispVal(k, s[k]) + ' ' + l.toLowerCase() : '')).filter(Boolean).join(', ');
  }
  function lastLine(we, w) {
    const last = O.lastPerformance(we.exId, w.date, w.id);
    if (!last) return '<div class="last">First time logging this.</div>';
    const ex = O.exById(we.exId);
    const parts = last.we.sets.filter(O.setFilled).map((s) => setText(ex, s) + (s.tags && s.tags.length ? ` (${s.tags.join(', ')})` : '') + (s.note ? ` "${s.note}"` : ''));
    return `<div class="last">Last time, ${O.fmtDate(last.date)}: ${esc(parts.join(' · '))}${last.we.note ? `<br>Note: ${esc(last.we.note)}` : ''}</div>`;
  }
  function renderEditor() {
    const el = $('#editor'); if (!el) return;
    const w = curW(); if (!w) return closeEditor();
    const y = el.scrollTop;
    let h = `<div class="sheethead"><button class="btn sm" data-act="closeeditor">Done</button>
      <input type="text" data-in="woname" value="${esc(w.name)}" style="flex:1;font-weight:650;background:transparent;border:0;font-size:17px;padding:6px 4px" aria-label="Workout name">
      <button class="iconbtn" data-act="womenu" aria-label="Workout menu">${ICON.more}</button></div>
      <div class="sheetbody"><div class="row"><input type="date" data-in="wodate" value="${w.date}" style="max-width:180px"></div>
      <textarea class="note" data-in="wonote" rows="1" placeholder="Workout note" style="width:100%;margin-top:8px">${esc(w.note)}</textarea>`;
    w.exercises.forEach((we, ei) => {
      const ex = O.exById(we.exId) || { name: 'Unknown exercise', type: 'weight', p: [], s: [] };
      const c0 = cols(ex, we.sets[0]);
      h += `<div class="exb" data-ex="${we.id}"><div class="row between"><div class="grow"><div class="en">${esc(ex.name)}</div>
        <div class="tiny dim">${esc(ex.cat)}${ex.p && ex.p.length ? ' · ' + ex.p.map((g) => O.GROUPS[O.GROUP_INDEX[g] - 1].name).join(', ') : ''}</div></div>
        <button class="iconbtn" data-act="exmenu" data-ex="${we.id}" aria-label="Exercise menu">${ICON.more}</button></div>
        ${lastLine(we, w)}
        <table class="sets"><thead><tr><th>Set</th>${c0.map(([k, l]) => `<th style="text-align:center">${esc(ex.type === 'skill' && k !== 'stage' ? 'Reps / sec' : l)}</th>`).join('')}<th></th></tr></thead><tbody>`;
      we.sets.forEach((s, si) => {
        const c = cols(ex, s);
        const filled = O.setFilled(s);
        const hasSug = s.sug && !filled && Object.keys(s.sug).length;
        h += `<tr data-set="${s.id}"><td><button class="setno${filled ? ' done' : hasSug ? ' sug' : ''}" data-act="setno" data-ex="${we.id}" data-set="${s.id}" aria-label="Set ${si + 1}">${si + 1}</button></td>`;
        c.forEach(([k]) => {
          if (k === 'stage') {
            h += `<td><select data-in="set" data-k="stage" data-ex="${we.id}" data-set="${s.id}">${ex.stages.map((st, i) => `<option value="${i}" ${((s.stage != null ? s.stage : s.sug && s.sug.stage) | 0) === i ? 'selected' : ''}>${esc(st[0])}</option>`).join('')}</select></td>`;
          } else {
            const ph = s.sug && s.sug[k] != null ? dispVal(k, s.sug[k]) : k === 'intensity' ? '1-10' : ex.type === 'skill' ? 'goal ' + ex.stages[(s.stage | 0)][2] : '';
            h += `<td><input type="number" inputmode="decimal" step="any" data-in="set" data-k="${k}" data-ex="${we.id}" data-set="${s.id}" value="${dispVal(k, s[k])}" placeholder="${ph}"></td>`;
          }
        });
        h += `<td><button class="more" data-act="setmore" data-ex="${we.id}" data-set="${s.id}" aria-label="Tags and note">⋯</button></td></tr>`;
        const open = UI.openSet === s.id;
        if ((s.tags && s.tags.length) || s.note) h += `<tr><td colspan="${c.length + 2}"><div class="tagline">${esc([(s.tags || []).join(' · '), s.note ? '"' + s.note + '"' : ''].filter(Boolean).join('  '))}</div></td></tr>`;
        if (open) {
          h += `<tr><td colspan="${c.length + 2}"><div class="setx"><div class="chips">${O.state.tags.map((t) => `<button class="chip${(s.tags || []).includes(t) ? ' on' : ''}" data-act="settag" data-ex="${we.id}" data-set="${s.id}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
            <input type="text" data-in="setnote" data-ex="${we.id}" data-set="${s.id}" value="${esc(s.note || '')}" placeholder="Set note" style="margin-top:8px">
            <div class="row" style="margin-top:8px;gap:8px"><button class="btn sm ghost" data-act="dupset" data-ex="${we.id}" data-set="${s.id}">Duplicate set</button><button class="btn sm danger" data-act="delset" data-ex="${we.id}" data-set="${s.id}">Delete set</button></div></div></td></tr>`;
        }
      });
      h += `</tbody></table><div class="row" style="margin-top:6px"><button class="btn sm ghost" data-act="addset" data-ex="${we.id}">+ Set</button></div>
        <textarea class="note" data-in="exnote" data-ex="${we.id}" rows="1" placeholder="Exercise note" style="width:100%;margin-top:6px">${esc(we.note)}</textarea></div>`;
    });
    h += `<button class="btn primary block" data-act="addex" style="margin-top:16px">Add exercise</button></div>`;
    el.innerHTML = h;
    el.scrollTop = y;
  }
  function closeEditor() {
    const w = curW();
    if (w && !w.exercises.length && !w.note) { O.state.workouts = O.state.workouts.filter((x) => x !== w); }
    EDIT = null; UI.openSet = null;
    const e = $('#editor'); if (e) e.remove();
    document.body.style.overflow = '';
    O.save(); O.render();
  }
  function findSet(exId, setId) {
    const w = curW(); const we = w.exercises.find((x) => x.id === exId);
    return { w, we, set: we && we.sets.find((s) => s.id === setId) };
  }
  function addExercise(exId) {
    const w = curW(); if (!w) return;
    const last = O.lastPerformance(exId, w.date, w.id);
    const we = last ? O.cloneAsSuggestions([last.we])[0] : { id: O.uid(), exId, note: '', sets: [{ id: O.uid(), tags: [], note: '' }] };
    we.exId = exId;
    w.exercises.push(we); O.save(); renderEditor();
    setTimeout(() => { const el = $('#editor'); el && (el.scrollTop = el.scrollHeight); }, 30);
  }

  // ---------- library picker ----------
  function openLibrary(onPick, opts) {
    opts = opts || {};
    UI.libPick = onPick;
    const s = document.createElement('div'); s.className = 'sheet'; s.id = 'library';
    s.innerHTML = `<div class="sheethead"><button class="btn sm" data-act="closelib">Cancel</button><input type="search" id="libq" placeholder="Search ${O.LIBRARY.length + O.state.custom.length} exercises" style="flex:1" value="${esc(UI.libQ)}"></div>
      <div class="sheetbody" style="padding-top:10px"><div class="chips" id="libcats">${['All', 'Recent'].concat(O.CATS).map((c) => `<button class="chip${UI.libCat === c ? ' on' : ''}" data-act="libcat" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div id="libres" style="margin-top:12px"></div>
      ${opts.noCustom ? '' : '<button class="btn block" data-act="newcustom" style="margin-top:14px">Create a custom exercise</button>'}</div>`;
    document.body.appendChild(s);
    $('#libq').addEventListener('input', (e) => { UI.libQ = e.target.value; libResults(); });
    libResults();
    if (!('ontouchstart' in window)) $('#libq').focus();
  }
  function libResults() {
    const q = UI.libQ.trim().toLowerCase();
    let items = Object.values(O.EX);
    if (UI.libCat === 'Recent') {
      const seen = []; O.state.workouts.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).forEach((w) => w.exercises.forEach((we) => { if (!seen.includes(we.exId)) seen.push(we.exId); }));
      items = seen.map((id) => O.EX[id]).filter(Boolean);
    } else if (UI.libCat !== 'All') items = items.filter((e) => e.cat === UI.libCat);
    if (q) items = items.filter((e) => (e.name + ' ' + e.cat + ' ' + (e.p || []).join(' ')).toLowerCase().replace(/_/g, ' ').includes(q));
    const res = $('#libres'); if (!res) return;
    if (!items.length) { res.innerHTML = '<div class="empty">No matches.</div>'; return; }
    const shown = items.slice(0, 200);
    res.innerHTML = `<div class="list">${shown.map((e) => `<div class="li tap" data-act="pickex" data-id="${e.id}"><div class="grow"><div>${esc(e.name)}</div><div class="tiny dim">${esc(e.cat)}${e.p && e.p.length ? ' · ' + e.p.map((g) => O.GROUPS[O.GROUP_INDEX[g] - 1].name).join(', ') : ''}${e.custom ? ' · not ranked' : !e.ref && !e.stages && e.type !== 'cardio' && e.type !== 'sport' ? ' · not ranked' : ''}</div></div><span class="chev">+</span></div>`).join('')}</div>${items.length > 200 ? `<div class="small dim" style="margin-top:8px">Showing 200 of ${items.length}. Search to narrow.</div>` : ''}`;
  }
  function customForm(existing) {
    const c = existing || { name: '', type: 'weight', p: [], s: [] };
    const types = [['weight', 'Weight × reps'], ['bw', 'Bodyweight reps'], ['hold', 'Timed hold'], ['cardio', 'Cardio'], ['sport', 'Sport']];
    half(`<h3>${existing ? 'Edit' : 'New'} custom exercise</h3><div class="small muted" style="margin-top:4px">Custom exercises are tracked and charted, but they don't earn ranks.</div>
      <label class="f">Name</label><input type="text" id="cname" value="${esc(c.name)}" placeholder="e.g. Landmine row">
      <label class="f">How you log it</label><select id="ctype">${types.map(([k, n]) => `<option value="${k}" ${c.type === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <label class="f">Main muscles</label><div class="chips wrap" id="cp">${O.GROUPS.map((g) => `<button class="chip${c.p.includes(g.id) ? ' on' : ''}" data-g="${g.id}">${g.name}</button>`).join('')}</div>
      <label class="f">Also works</label><div class="chips wrap" id="cs">${O.GROUPS.map((g) => `<button class="chip${c.s.includes(g.id) ? ' on' : ''}" data-g="${g.id}">${g.name}</button>`).join('')}</div>
      <div class="row" style="margin-top:18px;gap:8px">${existing ? '<button class="btn danger" id="cdel">Delete</button>' : ''}<button class="btn primary grow" id="csave">Save</button></div>`);
    ['#cp', '#cs'].forEach((id) => $(id).addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) b.classList.toggle('on'); }));
    $('#csave').onclick = () => {
      const name = $('#cname').value.trim(); if (!name) return O.toast('Give it a name');
      const obj = { id: existing ? existing.id : 'custom-' + O.uid(), name, type: $('#ctype').value, p: [...document.querySelectorAll('#cp .on')].map((b) => b.dataset.g), s: [...document.querySelectorAll('#cs .on')].map((b) => b.dataset.g) };
      if (existing) Object.assign(O.state.custom.find((x) => x.id === existing.id), obj); else O.state.custom.push(obj);
      O.indexCustom(); O.save(); closeHalf(); libResults();
      if (UI.tab === 'profile' && !$('#library')) O.render();
    };
    if (existing) $('#cdel').onclick = async () => {
      const used = O.state.workouts.some((w) => w.exercises.some((we) => we.exId === existing.id));
      if (used && !(await ask({ title: 'Delete this exercise?', text: "It's in your log. Those entries will show as unknown.", ok: 'Delete', danger: true }))) return;
      O.state.custom = O.state.custom.filter((x) => x.id !== existing.id); O.indexCustom(); O.save(); closeHalf(); O.render();
    };
  }

  // ---------- in-app dialogs (no browser pop-ups) ----------
  function ask(opts) {
    return new Promise((resolve) => {
      const d = document.createElement('div'); d.className = 'sheet half'; d.id = 'dialog'; d.style.zIndex = 70;
      d.innerHTML = `<div class="panel"><div class="grab"></div><h3>${esc(opts.title)}</h3>${opts.text ? `<div class="small muted" style="margin-top:6px">${esc(opts.text)}</div>` : ''}
        ${opts.input != null ? `<input type="${opts.type || 'text'}" id="dlgin" value="${esc(opts.input)}" style="margin-top:14px">` : ''}
        <div class="row" style="margin-top:18px;gap:8px"><button class="btn ghost grow" id="dlgno">Cancel</button><button class="btn grow ${opts.danger ? 'danger' : 'primary'}" id="dlgok">${esc(opts.ok || 'OK')}</button></div></div>`;
      document.body.appendChild(d);
      const inp = d.querySelector('#dlgin'); if (inp) { inp.focus(); try { if (inp.type === 'text') inp.select(); } catch (e) {} }
      const done = (v) => { d.remove(); resolve(v); };
      d.querySelector('#dlgno').onclick = () => done(false);
      d.querySelector('#dlgok').onclick = () => done(inp ? inp.value.trim() || false : true);
      d.addEventListener('click', (e) => { if (e.target === d) done(false); });
      if (inp) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(inp.value.trim() || false); });
    });
  }
  O.ask = ask;

  // ---------- half sheets ----------
  function half(html) {
    closeHalf();
    const s = document.createElement('div'); s.className = 'sheet half'; s.id = 'half';
    s.innerHTML = `<div class="panel"><div class="grab"></div>${html}</div>`;
    s.addEventListener('click', (e) => { if (e.target === s) closeHalf(); });
    document.body.appendChild(s);
  }
  function closeHalf() { const h = $('#half'); if (h) h.remove(); }
  function closeSheets() { closeHalf(); const l = $('#library'); if (l) l.remove(); }
  function menu(items) {
    half(`<div class="list">${items.map((it, i) => `<div class="li tap" data-act="menuitem" data-i="${i}" style="${it.danger ? 'color:#ff8f8f' : ''}">${esc(it.label)}</div>`).join('')}</div><button class="btn block ghost" style="margin-top:10px" data-act="closehalf">Cancel</button>`);
    UI.menuItems = items;
  }

  // ============================== RANKS ==============================
  let statue = null;
  function renderRanks(m) {
    const R = O.ranks();
    const view = O.state.ui.view || 'front';
    const ov = R.overall;
    const sel = UI.sel;
    const ladder = O.TIERS.map((t, i) => `<div><span class="swatch sw-${t.id}"></span>${t.name}</div>`).join('');
    let list = O.GROUPS.map((g) => {
      const G = R.groups[g.id];
      return `<div class="li tap" data-act="selgroup" data-g="${g.id}" style="${sel === g.id ? 'background:var(--s2)' : ''}">${sw(G.level, G.trained)}<div class="grow"><div>${g.name}</div><div class="prog" style="margin-top:6px"><i style="width:${G.trained ? (O.levelFraction(G.level) * 100).toFixed(0) : 0}%"></i></div></div><span class="lvl">${O.levelName(G.level, G.trained)}</span></div>`;
    }).join('');
    m.innerHTML = `<div class="ranksgrid"><div class="statuecol">
        <div class="rankhero"><div class="row" style="gap:10px">${sw(ov, R.trained)}<span class="rn">${O.levelName(ov, R.trained).toUpperCase()}</span></div>
        <div class="rs">${R.trained ? `Overall level ${ov.toFixed(1)} of 30 · ${Math.round(O.levelFraction(ov) * 100)}% to the next division` : 'Log a workout to start ranking'}</div></div>
        <div class="statuewrap"><canvas id="statue" aria-label="Statue showing your rank on each muscle"></canvas><div class="loading" id="sload">Carving…</div>
          <div class="seg vt"><button data-act="view" data-v="front" class="${view === 'front' ? 'on' : ''}">Front</button><button data-act="view" data-v="back" class="${view === 'back' ? 'on' : ''}">Back</button></div></div>
        <div id="selcard"></div></div>
      <div><h2 style="margin-top:14px">Muscle groups</h2><div class="list">${list}</div>
        <h2>The ladder</h2><div class="card"><div class="ladder">${ladder}</div>
        <div class="small muted" style="margin-top:12px">Each tier has five divisions, V up to I. A muscle's rank comes from its best set in the last 12 weeks (older bests count at 90%), measured against published strength standards for your sex and the bodyweight you had logged on the day of that set, so a new weigh-in only affects lifts from then on. Your overall rank averages all 19 groups, so an untrained group counts as zero. Only the head shows your overall finish.</div></div></div></div>`;
    $('#topsub').textContent = '';
    statue = new O.Statue($('#statue'));
    drawStatue();
    $('#statue').addEventListener('click', (e) => {
      const g = statue.hit(e.clientX, e.clientY);
      UI.sel = g === UI.sel ? null : g;
      refreshSelection();
    });
    renderSelCard();
  }
  function drawStatue() {
    if (!statue) return;
    const R = O.ranks();
    const fin = {};
    O.GROUPS.forEach((g) => { const G = R.groups[g.id]; fin[g.id] = tierFinish(G.level, G.trained); });
    const base = tierFinish(R.overall, R.trained);
    statue.render(O.state.ui.view || 'front', fin, base, UI.sel).then(() => { const l = $('#sload'); if (l) l.remove(); }).catch((e) => { const l = $('#sload'); if (l) l.textContent = 'Could not load the statue images.'; });
  }
  function refreshSelection() {
    document.querySelectorAll('[data-act=selgroup]').forEach((el) => (el.style.background = el.dataset.g === UI.sel ? 'var(--s2)' : ''));
    drawStatue(); renderSelCard();
  }
  function renderSelCard() {
    const el = $('#selcard'); if (!el) return;
    if (!UI.sel) { el.innerHTML = '<div class="small dim" style="text-align:center;margin-top:8px">Tap a muscle to see its rank</div>'; return; }
    const R = O.ranks(); const g = O.GROUPS[O.GROUP_INDEX[UI.sel] - 1]; const G = R.groups[g.id];
    let h = `<div class="card selcard"><div class="row between"><div class="row">${sw(G.level, G.trained)}<div><h3>${g.name}</h3><div class="small muted">${O.levelName(G.level, G.trained)}${G.trained ? ' · level ' + G.level.toFixed(1) : ''}</div></div></div><button class="iconbtn" data-act="selgroup" data-g="${g.id}" aria-label="Clear">${ICON.x}</button></div>`;
    if (G.trained) {
      h += `<div class="prog" style="margin:12px 0 4px"><i style="width:${(O.levelFraction(G.level) * 100).toFixed(0)}%"></i></div>`;
      h += `<div class="small dim" style="margin-bottom:6px">${Math.round(O.levelFraction(G.level) * 100)}% to ${G.level >= 29 ? 'the top' : O.levelName(Math.floor(G.level) + 1, true)}</div>`;
      G.top.slice(0, 3).forEach((t) => {
        const ex = O.exById(t.exId);
        const nt = t.role === 'primary' ? O.nextTarget(O.state, t.exId, t.level) : null;
        let next = '';
        if (nt && nt.kg1rm) next = `Next: about ${O.toDisp(nt.kg1rm)} ${O.unit()} for 1 rep, or ${O.toDisp(nt.kg1rm / (1 + 5 / 30))} ${O.unit()} for 5`;
        else if (nt && nt.reps) next = `Next: ${nt.reps} reps at bodyweight`;
        else if (nt && nt.sec) next = `Next: ${Math.ceil(nt.sec)} seconds`;
        h += `<div class="kv" style="margin-top:6px"><span>${esc(ex.name)}${t.role === 'secondary' ? ' (helps)' : ''}</span><span class="lvl">${O.levelName(t.level, true)}</span></div>${next ? `<div class="tiny dim">${next}</div>` : ''}`;
      });
    } else {
      const sug = suggestFor(g.id).slice(0, 3).map((e) => e.name).join(', ');
      h += `<div class="small muted" style="margin-top:10px">Not trained yet. Try ${esc(sug)}.</div>`;
    }
    el.innerHTML = h + '</div>';
  }
  function suggestFor(gid) {
    const pref = ['Barbell', 'Calisthenics', 'Dumbbell', 'Cable', 'Machine', 'Kettlebell & other'];
    return O.LIBRARY.filter((e) => e.p[0] === gid && e.ref).sort((a, b) => pref.indexOf(a.cat) - pref.indexOf(b.cat));
  }

  // ============================== PROGRESS ==============================
  function snapshots(n) {
    const w = O.state.workouts; if (!w.length) return [];
    const first = w.reduce((a, x) => (x.date < a ? x.date : a), O.today());
    const today = O.today();
    let start = O.weekStart(first);
    const weeks = Math.max(1, Math.ceil((O.parse(today) - O.parse(start)) / (7 * 864e5)) + 1);
    const step = Math.max(1, Math.ceil(weeks / (n || 40)));
    const pts = [];
    for (let i = 0; i < weeks; i += step) { const d = O.addDays(start, i * 7 + 6); pts.push(d > today ? today : d); }
    if (pts[pts.length - 1] !== today) pts.push(today);
    return pts.map((d) => ({ d, r: O.computeRanks(O.state, d) }));
  }
  function renderProgress(m) {
    const segs = [['overall', 'Overall'], ['muscle', 'Muscles'], ['exercise', 'Exercises'], ['body', 'Body'], ['sport', 'Sport & cardio']];
    let h = `<div class="chips" style="margin:4px 0 14px">${segs.map(([k, n]) => `<button class="chip${UI.progSeg === k ? ' on' : ''}" data-act="progseg" data-k="${k}">${n}</button>`).join('')}</div>`;
    const seg = UI.progSeg;
    if (seg === 'overall') {
      const snaps = snapshots(40);
      const R = O.ranks();
      const ws = O.weekStart(O.today());
      const thisWeek = O.state.workouts.filter((w) => w.date >= ws).length;
      const month = O.state.workouts.filter((w) => w.date >= O.addDays(O.today(), -29)).length;
      const sets = O.state.workouts.reduce((a, w) => a + w.exercises.reduce((b, we) => b + we.sets.filter(O.setFilled).length, 0), 0);
      const hasWeek = (k) => { const a = O.addDays(ws, -7 * k), b = O.addDays(a, 6); return O.state.workouts.some((w) => w.date >= a && w.date <= b && w.exercises.length); };
      let streak = 0; for (let k = hasWeek(0) ? 0 : 1; k < 520 && hasWeek(k); k++) streak++;
      h += `<div class="card"><div class="row between"><div><div class="small muted">Overall rank</div><h3>${O.levelName(R.overall, R.trained)}</h3></div>${sw(R.overall, R.trained)}</div><div style="margin-top:10px">${O.lineChart(snaps.map((s) => ({ x: s.d, y: s.r.overall })), { bands: true, yMin: 0, yMax: Math.min(30, Math.max(10, Math.ceil((Math.max(0, ...snaps.map((s) => s.r.overall)) + 2) / 5) * 5)) })}</div></div>
        <div class="stat" style="margin-top:10px"><div class="card"><span class="small muted">This week</span><b>${thisWeek}</b><span class="tiny dim">workouts</span></div><div class="card"><span class="small muted">Last 30 days</span><b>${month}</b><span class="tiny dim">workouts</span></div>
        <div class="card"><span class="small muted">Week streak</span><b>${streak}</b><span class="tiny dim">weeks in a row</span></div><div class="card"><span class="small muted">All time</span><b>${sets}</b><span class="tiny dim">sets logged</span></div></div>`;
    } else if (seg === 'muscle') {
      const snaps = snapshots(40);
      const g = UI.progGroup; const R = O.ranks(); const G = R.groups[g];
      h += `<div class="chips">${O.GROUPS.map((x) => `<button class="chip${x.id === g ? ' on' : ''}" data-act="proggroup" data-g="${x.id}">${x.name}</button>`).join('')}</div>
        <div class="card" style="margin-top:12px"><div class="row between"><div><div class="small muted">${O.GROUPS[O.GROUP_INDEX[g] - 1].name}</div><h3>${O.levelName(G.level, G.trained)}</h3></div>${sw(G.level, G.trained)}</div>
        <div style="margin-top:10px">${O.lineChart(snaps.map((s) => ({ x: s.d, y: s.r.groups[g].level })), { bands: true, yMin: 0, yMax: Math.min(30, Math.max(10, Math.ceil((Math.max(0, ...snaps.map((s) => s.r.groups[g].level)) + 2) / 5) * 5)) })}</div></div>
        <h2>Best exercises</h2>${G.top.length ? `<div class="list">${G.top.map((t) => `<div class="li tap" data-act="gotoex" data-id="${t.exId}"><div class="grow">${esc(O.exById(t.exId).name)}<div class="tiny dim">${t.role === 'primary' ? 'Main mover' : 'Helps'} · best on ${O.fmtDate(t.date, true)}</div></div><span class="lvl">${O.levelName(t.level, true)}</span></div>`).join('')}</div>` : '<div class="empty">Nothing logged for this group yet.</div>'}`;
    } else if (seg === 'exercise') {
      const logged = [];
      O.state.workouts.forEach((w) => w.exercises.forEach((we) => { if (!logged.includes(we.exId) && we.sets.some(O.setFilled)) logged.push(we.exId); }));
      if (!logged.length) h += '<div class="empty">Log an exercise to see its history.</div>';
      else {
        if (!UI.progEx || !logged.includes(UI.progEx)) UI.progEx = logged[0];
        const ex = O.exById(UI.progEx) || { name: 'Unknown', type: 'weight' };
        h += `<select data-in="progex">${logged.map((id) => `<option value="${id}" ${id === UI.progEx ? 'selected' : ''}>${esc((O.exById(id) || { name: 'Unknown' }).name)}</option>`).sort((a, b) => (a.replace(/<[^>]+>/g, '') < b.replace(/<[^>]+>/g, '') ? -1 : 1)).join('')}</select>`;
        const sessions = O.state.workouts.filter((w) => w.exercises.some((we) => we.exId === UI.progEx)).sort((a, b) => (a.date < b.date ? -1 : 1));
        const metric = exMetric(ex);
        const pts = [];
        sessions.forEach((w) => {
          const bw = O.bodyweightOn(O.state, w.date);
          let best = 0;
          w.exercises.filter((we) => we.exId === UI.progEx).forEach((we) => we.sets.forEach((s) => { if (!O.setFilled(s) || (s.tags || []).includes('Warm-up')) return; best = Math.max(best, metric.fn(s, bw)); }));
          if (best > 0) pts.push({ x: w.date, y: best });
        });
        h += `<div class="card" style="margin-top:12px"><div class="small muted">${metric.label}</div><h3>${pts.length ? metric.fmt(Math.max(...pts.map((p) => p.y))) : '—'} <span class="small muted">best</span></h3><div style="margin-top:10px">${O.lineChart(pts, { yFmt: metric.axis })}</div></div>
          <h2>Every set</h2>`;
        h += sessions.slice().reverse().map((w) => w.exercises.filter((we) => we.exId === UI.progEx).map((we) => `<div class="card"><div class="row between"><b>${O.fmtDate(w.date, true)}</b><span class="small dim">${esc(w.name || '')}</span></div>
          ${we.sets.filter(O.setFilled).map((s, i) => `<div class="kv"><span>Set ${i + 1}</span><span>${esc(setText(ex, s))}${s.tags && s.tags.length ? ' <span class="dim">· ' + esc(s.tags.join(', ')) + '</span>' : ''}</span></div>${s.note ? `<div class="tiny muted" style="text-align:right">"${esc(s.note)}"</div>` : ''}`).join('')}
          ${we.note ? `<div class="small muted" style="margin-top:6px">${esc(we.note)}</div>` : ''}</div>`).join('')).join('');
      }
    } else if (seg === 'body') {
      const bw = O.state.bodyweight;
      h += `<div class="card"><div class="small muted">Bodyweight</div><h3>${fmtW(O.currentBW())}</h3><div style="margin-top:10px">${O.lineChart(bw.map((e) => ({ x: e.date, y: O.toDisp(e.kg) })), { yFmt: (v) => v.toFixed(0) })}</div>
        <div class="row" style="margin-top:12px"><input type="number" inputmode="decimal" id="bwin" placeholder="Today's weight (${O.unit()})" class="grow"><button class="btn primary" data-act="logbw">Log</button></div></div>
        <h2>Entries</h2><div class="list">${bw.slice().reverse().slice(0, 60).map((e) => `<div class="li"><span class="grow">${O.fmtDate(e.date, true)}</span><span class="lvl">${fmtW(e.kg)}</span><button class="iconbtn" data-act="delbw" data-d="${e.date}" aria-label="Delete entry" style="width:30px;height:30px">${ICON.x}</button></div>`).join('')}</div>`;
    } else if (seg === 'sport') {
      const ws = O.weekStart(O.today());
      const bars = [];
      for (let k = 11; k >= 0; k--) {
        const a = O.addDays(ws, -7 * k), b = O.addDays(a, 6);
        let min = 0;
        O.state.workouts.forEach((w) => { if (w.date < a || w.date > b) return; w.exercises.forEach((we) => { const ex = O.exById(we.exId); if (ex && (ex.type === 'cardio' || ex.type === 'sport')) we.sets.forEach((s) => (min += s.min || 0)); }); });
        bars.push({ label: O.fmtDate(a).replace(/ .*/, '') + ' ' + O.parse(a).getDate(), value: min });
      }
      const recent = [];
      O.state.workouts.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).forEach((w) => w.exercises.forEach((we) => { const ex = O.exById(we.exId); if (ex && (ex.type === 'cardio' || ex.type === 'sport')) recent.push({ w, we, ex }); }));
      h += `<div class="card"><div class="small muted">Minutes per week</div><h3>${bars[11].value} min <span class="small muted">this week</span></h3><div style="margin-top:10px">${O.barChart(bars.map((b) => ({ label: b.label.split(' ')[1], value: b.value })))}</div><div class="tiny dim">Sport and cardio are logged for your records. They don't change ranks.</div></div>
        <h2>Recent sessions</h2>${recent.length ? `<div class="list">${recent.slice(0, 30).map((r) => `<div class="li"><div class="grow">${esc(r.ex.name)}<div class="tiny dim">${O.fmtDate(r.w.date, true)}${r.we.note ? ' · ' + esc(r.we.note) : ''}</div></div><span class="small">${esc(r.we.sets.filter(O.setFilled).map((s) => setText(r.ex, s)).join(' · '))}</span></div>`).join('')}</div>` : '<div class="empty">No sport or cardio logged yet.</div>'}`;
    }
    m.innerHTML = h;
    $('#topsub').textContent = '';
  }
  function exMetric(ex) {
    const u = O.unit();
    if (ex.type === 'weight') return { label: 'Estimated 1-rep max (' + u + ')', fn: (s) => O.toDisp(O.epley(s.kg || 0, Math.min(s.reps || 0, 15))), fmt: (v) => v.toFixed(1) + ' ' + u, axis: (v) => v.toFixed(0) };
    if (ex.type === 'bw') return { label: 'Best set (reps, with added weight counted)', fn: (s, bw) => { const load = (ex.bw || 1) * (bw || 70) + (s.kg || 0); return Math.max(0, ((load * (1 + (s.reps || 0) / 30)) / ((ex.bw || 1) * (bw || 70)) - 1) * 30); }, fmt: (v) => v.toFixed(0) + ' rep equivalent', axis: (v) => v.toFixed(0) };
    if (ex.type === 'hold') return { label: 'Longest hold (seconds)', fn: (s) => s.sec || 0, fmt: (v) => v.toFixed(0) + ' s', axis: (v) => v.toFixed(0) };
    if (ex.type === 'skill') return { label: 'Skill level (0–30)', fn: (s) => O._skillLevel(ex, s), fmt: (v) => O.levelName(v, true), axis: (v) => v.toFixed(0) };
    return { label: 'Minutes', fn: (s) => s.min || 0, fmt: (v) => v.toFixed(0) + ' min', axis: (v) => v.toFixed(0) };
  }

  // ============================== BALANCE ==============================
  function renderBalance(m) {
    const R = O.ranks();
    const avg = R.overall;
    const behind = O.GROUPS.filter((g) => R.groups[g.id].level < avg - 2.5 || !R.groups[g.id].trained);
    const items = O.GROUPS.map((g) => ({ label: g.name, value: R.groups[g.id].level, behind: behind.includes(g) }));
    // sets per muscle, last 4 weeks
    const from = O.addDays(O.today(), -27);
    const sets = {}; O.GROUPS.forEach((g) => (sets[g.id] = 0));
    O.state.workouts.forEach((w) => {
      if (w.date < from) return;
      w.exercises.forEach((we) => { const ex = O.exById(we.exId); if (!ex) return; const n = we.sets.filter((s) => O.setFilled(s) && !(s.tags || []).includes('Warm-up')).length; (ex.p || []).forEach((g) => (sets[g] += n)); (ex.s || []).forEach((g) => (sets[g] += n * 0.5)); });
    });
    const maxSets = Math.max(1, ...Object.values(sets));
    const sum = (arr, o) => arr.reduce((a, g) => a + o[g], 0);
    const lv = {}; O.GROUPS.forEach((g) => (lv[g.id] = R.groups[g.id].level));
    const ratio = (a, b) => (b > 0 ? (a / b).toFixed(2) : a > 0 ? '∞' : '—');
    const pushS = sum(O.PUSH, sets), pullS = sum(O.PULL, sets), upS = sum(O.UPPER, sets) / O.UPPER.length, loS = sum(O.LOWER, sets) / O.LOWER.length;
    const pushL = sum(O.PUSH, lv) / O.PUSH.length, pullL = sum(O.PULL, lv) / O.PULL.length, upL = sum(O.UPPER, lv) / O.UPPER.length, loL = sum(O.LOWER, lv) / O.LOWER.length;
    let h = `<div class="twocol"><div><div class="card">${O.radar(items, avg)}<div class="tiny dim" style="text-align:center">Dashed ring: your average level. Bold names are behind.</div></div>
      <h2>Ratios</h2><div class="card"><div class="kv"><span>Push : pull, sets</span><span>${ratio(pushS, pullS)}</span></div><div class="kv"><span>Push : pull, level</span><span>${ratio(pushL, pullL)}</span></div>
      <div class="kv"><span>Upper : lower, sets per group</span><span>${ratio(upS, loS)}</span></div><div class="kv"><span>Upper : lower, level</span><span>${ratio(upL, loL)}</span></div>
      <div class="tiny dim" style="margin-top:8px">Close to 1.00 is balanced. Many coaches aim for a bit more pulling than pushing.</div></div></div>
      <div><h2 style="margin-top:4px">Behind the rest</h2>`;
    if (!R.trained) h += '<div class="empty">Log some training to see your balance.</div>';
    else if (!behind.length) h += '<div class="card small muted">Nothing is lagging more than half a tier behind your average. Nicely balanced.</div>';
    else h += `<div class="list">${behind.sort((a, b) => lv[a.id] - lv[b.id]).map((g) => `<div class="li tap" data-act="gotogroup" data-g="${g.id}">${sw(lv[g.id], R.groups[g.id].trained)}<div class="grow"><div>${g.name} <span class="small muted">· ${O.levelName(lv[g.id], R.groups[g.id].trained)}</span></div><div class="tiny dim">Try ${esc(suggestFor(g.id).slice(0, 3).map((e) => e.name).join(', '))}</div></div><span class="chev">›</span></div>`).join('')}</div>`;
    h += `<h2>Sets per muscle, last 4 weeks</h2><div class="card">${O.GROUPS.map((g) => `<div class="barrow"><span>${g.name}</span><span class="track"><i style="width:${((sets[g.id] / maxSets) * 100).toFixed(0)}%"></i></span><span class="v">${O.round(sets[g.id], 1)}</span></div>`).join('')}<div class="tiny dim" style="margin-top:6px">Sets where the muscle is a main mover count 1, sets where it helps count ½. Warm-ups are left out.</div></div></div></div>`;
    m.innerHTML = h;
    $('#topsub').textContent = '';
  }

  // ============================== PROFILE ==============================
  function renderProfile(m) {
    const p = O.state.profile;
    m.innerHTML = `<h1>Profile</h1><div class="card">
        <label class="f" style="margin-top:0">Sex (used for strength standards)</label><div class="seg"><button data-act="psex" data-v="male" class="${p.sex === 'male' ? 'on' : ''}">Male</button><button data-act="psex" data-v="female" class="${p.sex === 'female' ? 'on' : ''}">Female</button></div>
        <label class="f">Age</label><input type="number" inputmode="numeric" data-in="page" value="${p.age || ''}" placeholder="Years">
        <label class="f">Units</label><div class="seg"><button data-act="punit" data-v="lb" class="${p.unit === 'lb' ? 'on' : ''}">Pounds</button><button data-act="punit" data-v="kg" class="${p.unit === 'kg' ? 'on' : ''}">Kilograms</button></div>
        <label class="f">Bodyweight · now ${fmtW(O.currentBW())}</label><div class="row"><input type="number" inputmode="decimal" id="bwin" placeholder="Log today's weight (${O.unit()})" class="grow"><button class="btn primary" data-act="logbw">Log</button></div></div>
      <h2>Set tags</h2><div class="card"><div class="chips wrap">${O.state.tags.map((t) => `<button class="chip" data-act="deltag" data-t="${esc(t)}">${esc(t)} ✕</button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><input type="text" id="newtag" placeholder="New tag" class="grow"><button class="btn" data-act="addtag">Add</button></div><div class="tiny dim" style="margin-top:6px">Sets tagged Warm-up don't count toward ranks.</div></div>
      <h2>Templates</h2>${O.state.templates.length ? `<div class="list">${O.state.templates.map((t) => `<div class="li"><div class="grow">${esc(t.name)}<div class="tiny dim">${t.exercises.map((e) => (O.exById(e.exId) || { name: '?' }).name).join(', ')}</div></div><button class="btn sm ghost" data-act="renametpl" data-id="${t.id}">Rename</button><button class="btn sm danger" data-act="deltpl" data-id="${t.id}">Delete</button></div>`).join('')}</div>` : '<div class="card small muted">Open a workout and choose Save as template from its menu.</div>'}
      <h2>Custom exercises</h2><div class="list">${O.state.custom.map((c) => `<div class="li tap" data-act="editcustom" data-id="${c.id}"><div class="grow">${esc(c.name)}<div class="tiny dim">Tracked, not ranked</div></div><span class="chev">›</span></div>`).join('')}<div class="li tap" data-act="newcustom"><span class="grow">Create a custom exercise</span><span class="chev">+</span></div></div>
      <h2>Backup</h2><div class="card"><div class="small muted">Your data stays on this device. Save a backup file to move it between your iPhone and PC, or to keep it safe.</div>
        <div class="row" style="margin-top:12px;gap:8px"><button class="btn primary grow" data-act="savebackup">Save backup file</button><button class="btn grow" data-act="loadbackup">Load backup</button></div>
        <input type="file" id="pfile" accept=".json,application/json" class="hide"><div class="tiny dim" style="margin-top:8px">Loading a backup replaces everything on this device.</div></div>
      <h2>Install</h2><div class="card small muted">iPhone: open in Safari, tap Share, then Add to Home Screen. Windows: open in Edge, then Apps › Install this site as an app. It works offline once installed.</div>
      <h2>Danger zone</h2><button class="btn danger block" data-act="reset">Erase all data on this device</button>
      <div class="version">Olympus ${O.VERSION}</div>`;
    $('#pfile').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f || !(await ask({ title: 'Load this backup?', text: 'It replaces everything on this device.', ok: 'Load backup', danger: true }))) return; readBackup(f, () => { shell(); O.render(); }); };
    $('#topsub').textContent = '';
  }

  // ============================== actions ==============================
  const ACT = {
    tab: (el) => { UI.tab = el.dataset.k; window.scrollTo(0, 0); O.render(); },
    togglewk: (el) => {
      const ws = el.dataset.ws, sec = el.closest('.wk');
      UI.open = UI.open || new Set();
      if (UI.open.has(ws)) { UI.open.delete(ws); sec.classList.remove('open'); el.setAttribute('aria-expanded', 'false'); }
      else { UI.open.add(ws); sec.querySelector('.wkbody').innerHTML = weekBody(ws, weekStats(ws)); sec.classList.add('open'); el.setAttribute('aria-expanded', 'true'); }
    },
    otherday: async () => {
      const d = await ask({ title: 'Log a workout on another date', input: O.today(), type: 'date', ok: 'Next' });
      if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
      newWorkoutSheet(d);
    },
    newwo: (el) => newWorkoutSheet(el.dataset.d),
    createwo: (el) => createWorkout(el.dataset.d, el.dataset.src, el.dataset.id),
    openwo: (el) => openWorkout(el.dataset.id),
    closeeditor: () => closeEditor(),
    copyweek: async (el) => {
      const ws = el.dataset.ws, we = O.addDays(ws, 6);
      const src = O.state.workouts.filter((w) => w.date >= ws && w.date <= we);
      const target = O.state.workouts.filter((w) => w.date >= O.addDays(ws, 7) && w.date <= O.addDays(we, 7));
      if (target.length && !(await ask({ title: 'Next week already has workouts', text: `It has ${target.length}. Add copies anyway?`, ok: 'Add copies' }))) return;
      src.forEach((w) => O.state.workouts.push({ id: O.uid(), date: O.addDays(w.date, 7), name: w.name, note: '', exercises: O.cloneAsSuggestions(w.exercises) }));
      O.save(); openWeek(O.addDays(ws, 7), true); O.toast(`Copied ${src.length} workout${src.length > 1 ? 's' : ''} with last numbers as suggestions`);
    },
    womenu: () => menu([
      { label: 'Save as template', fn: async () => { const w = curW(); const name = await ask({ title: 'Save as template', input: w.name || 'Workout', ok: 'Save' }); if (!name) return; O.state.templates.push({ id: O.uid(), name, exercises: w.exercises.map((we) => ({ exId: we.exId, sets: we.sets.map((s) => { const o = {}; ['reps', 'kg', 'sec', 'stage', 'min', 'km', 'intensity'].forEach((k) => { const v = s[k] != null ? s[k] : s.sug && s.sug[k]; if (v != null) o[k] = v; }); return o; }) })) }); O.save(); O.toast('Template saved'); } },
      { label: 'Duplicate to today', fn: () => { const w = curW(); const n = { id: O.uid(), date: O.today(), name: w.name, note: '', exercises: O.cloneAsSuggestions(w.exercises) }; O.state.workouts.push(n); O.save(); EDIT = n.id; renderEditor(); O.toast('Copied to today'); } },
      { label: 'Delete workout', danger: true, fn: async () => { if (!(await ask({ title: 'Delete this workout?', ok: 'Delete', danger: true }))) return; O.state.workouts = O.state.workouts.filter((w) => w.id !== EDIT); O.save(); closeEditor(); } },
    ]),
    menuitem: (el) => { const it = UI.menuItems[+el.dataset.i]; closeHalf(); it && it.fn(); },
    closehalf: () => closeHalf(),
    exmenu: (el) => {
      const w = curW(); const i = w.exercises.findIndex((x) => x.id === el.dataset.ex);
      menu([
        { label: 'Move up', fn: () => { if (i > 0) { const a = w.exercises; [a[i - 1], a[i]] = [a[i], a[i - 1]]; O.save(); renderEditor(); } } },
        { label: 'Move down', fn: () => { const a = w.exercises; if (i < a.length - 1) { [a[i + 1], a[i]] = [a[i], a[i + 1]]; O.save(); renderEditor(); } } },
        { label: 'See history', fn: () => { UI.progEx = w.exercises[i].exId; UI.progSeg = 'exercise'; UI.tab = 'progress'; closeEditor(); } },
        { label: 'Remove exercise', danger: true, fn: () => { w.exercises.splice(i, 1); O.save(); renderEditor(); } },
      ]);
    },
    setno: (el) => {
      const { set } = findSet(el.dataset.ex, el.dataset.set); if (!set) return;
      if (set.sug && !O.setFilled(set)) { Object.keys(set.sug).forEach((k) => { if (set[k] == null) set[k] = set.sug[k]; }); delete set.sug; O.save(); renderEditor(); }
      else { UI.openSet = UI.openSet === set.id ? null : set.id; renderEditor(); }
    },
    setmore: (el) => { UI.openSet = UI.openSet === el.dataset.set ? null : el.dataset.set; renderEditor(); },
    settag: (el) => { const { set } = findSet(el.dataset.ex, el.dataset.set); const t = el.dataset.t; set.tags = set.tags || []; set.tags = set.tags.includes(t) ? set.tags.filter((x) => x !== t) : set.tags.concat(t); O.save(); renderEditor(); },
    addset: (el) => {
      const { we } = findSet(el.dataset.ex, ''); const prev = we.sets[we.sets.length - 1];
      const sug = {}; if (prev) ['reps', 'kg', 'sec', 'stage', 'min', 'km', 'intensity'].forEach((k) => { const v = prev[k] != null ? prev[k] : prev.sug && prev.sug[k]; if (v != null) sug[k] = v; });
      we.sets.push({ id: O.uid(), sug, tags: [], note: '' }); O.save(); renderEditor();
    },
    dupset: (el) => { const { we, set } = findSet(el.dataset.ex, el.dataset.set); const i = we.sets.indexOf(set); const c = JSON.parse(JSON.stringify(set)); c.id = O.uid(); we.sets.splice(i + 1, 0, c); UI.openSet = null; O.save(); renderEditor(); },
    delset: (el) => { const { we, set } = findSet(el.dataset.ex, el.dataset.set); we.sets = we.sets.filter((s) => s !== set); UI.openSet = null; O.save(); renderEditor(); },
    addex: () => openLibrary((id) => addExercise(id)),
    closelib: () => { const l = $('#library'); if (l) l.remove(); },
    libcat: (el) => { UI.libCat = el.dataset.c; document.querySelectorAll('#libcats .chip').forEach((c) => c.classList.toggle('on', c === el)); libResults(); },
    pickex: (el) => { const f = UI.libPick; const l = $('#library'); if (l) l.remove(); f && f(el.dataset.id); },
    newcustom: () => customForm(null),
    editcustom: (el) => customForm(O.state.custom.find((c) => c.id === el.dataset.id)),
    view: (el) => { O.state.ui.view = el.dataset.v; O.save(); document.querySelectorAll('[data-act=view]').forEach((b) => b.classList.toggle('on', b === el)); drawStatue(); },
    selgroup: (el) => {
      const g = el.dataset.g; UI.sel = UI.sel === g ? null : g;
      if (UI.sel) { const v = O.state.ui.view; if (v === 'front' && BACK_ONLY.includes(g)) O.state.ui.view = 'back'; if (v === 'back' && FRONT_ONLY.includes(g)) O.state.ui.view = 'front'; document.querySelectorAll('[data-act=view]').forEach((b) => b.classList.toggle('on', b.dataset.v === O.state.ui.view)); }
      refreshSelection();
      if (UI.sel && el.closest('.list') && window.innerWidth < 980) window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    gotogroup: (el) => { UI.tab = 'ranks'; UI.sel = el.dataset.g; const g = UI.sel; if (BACK_ONLY.includes(g)) O.state.ui.view = 'back'; if (FRONT_ONLY.includes(g)) O.state.ui.view = 'front'; window.scrollTo(0, 0); O.render(); },
    progseg: (el) => { UI.progSeg = el.dataset.k; O.render(); },
    proggroup: (el) => { UI.progGroup = el.dataset.g; O.render(); },
    gotoex: (el) => { UI.progEx = el.dataset.id; UI.progSeg = 'exercise'; O.render(); },
    logbw: () => { const v = +$('#bwin').value; if (!(v > 0)) return O.toast('Enter a weight'); O.logBodyweight(O.fromDisp(v)); O.toast('Logged ' + v + ' ' + O.unit()); O.render(); },
    delbw: (el) => { if (O.state.bodyweight.length <= 1) return O.toast('Keep at least one bodyweight entry'); O.state.bodyweight = O.state.bodyweight.filter((e) => e.date !== el.dataset.d); O.save(); O.render(); },
    psex: (el) => { O.state.profile.sex = el.dataset.v; O.save(); O.render(); },
    punit: (el) => { O.state.profile.unit = el.dataset.v; O.save(); O.render(); },
    deltag: (el) => { O.state.tags = O.state.tags.filter((t) => t !== el.dataset.t); O.save(); O.render(); },
    addtag: () => { const t = $('#newtag').value.trim(); if (!t || O.state.tags.includes(t)) return; O.state.tags.push(t); O.save(); O.render(); },
    renametpl: async (el) => { const t = O.state.templates.find((x) => x.id === el.dataset.id); const n = await ask({ title: 'Rename template', input: t.name, ok: 'Save' }); if (n) { t.name = n; O.save(); O.render(); } },
    deltpl: async (el) => { if (!(await ask({ title: 'Delete this template?', ok: 'Delete', danger: true }))) return; O.state.templates = O.state.templates.filter((x) => x.id !== el.dataset.id); O.save(); O.render(); },
    savebackup: () => O.exportBackup(),
    loadbackup: () => $('#pfile').click(),
    reset: async () => { if (!(await ask({ title: 'Erase all data?', text: 'Every workout, template and setting on this device goes. This cannot be undone, so save a backup first if you might want it.', ok: 'Erase everything', danger: true }))) return; O.state = O.blank(); O.indexCustom(); O.save(true); O.render(); },
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const f = ACT[el.dataset.act];
    if (f) { e.preventDefault(); f(el, e); }
  });

  // ---------- inputs ----------
  function onInput(e, committed) {
    const el = e.target; const k = el.dataset.in; if (!k) return;
    if (k === 'weeknote') { const ws = el.dataset.ws; O.state.weeks[ws] = Object.assign(O.state.weeks[ws] || {}, { note: el.value }); O.save(); return; }
    if (k === 'page') { O.state.profile.age = +el.value || null; O.save(); return; }
    if (k === 'progex') { UI.progEx = el.value; O.render(); return; }
    const w = curW(); if (!w) return;
    if (k === 'woname') { w.name = el.value; O.save(); return; }
    if (k === 'wonote') { w.note = el.value; O.save(); return; }
    if (k === 'wodate') { if (committed && el.value) { w.date = el.value; O.save(); renderEditor(); } return; }
    if (k === 'exnote') { const we = w.exercises.find((x) => x.id === el.dataset.ex); we.note = el.value; O.save(); return; }
    if (k === 'setnote') { const { set } = findSet(el.dataset.ex, el.dataset.set); set.note = el.value; O.save(); return; }
    if (k === 'set') {
      const { we, set } = findSet(el.dataset.ex, el.dataset.set); if (!set) return;
      const f = el.dataset.k;
      const v = f === 'stage' ? +el.value : parseVal(f, el.value);
      set[f] = v;
      if (set.sug && v != null) {
        // first number typed in a suggested set: take the rest of the suggestion too
        Object.keys(set.sug).forEach((kk) => { if (set[kk] == null) set[kk] = set.sug[kk]; });
        delete set.sug;
        const row = el.closest('tr');
        row.querySelectorAll('input[data-in=set]').forEach((inp) => { if (inp !== el && inp.value === '') inp.value = dispVal(inp.dataset.k, set[inp.dataset.k]); });
      }
      const btn = el.closest('tr').querySelector('.setno');
      if (btn) { btn.classList.toggle('done', O.setFilled(set)); btn.classList.toggle('sug', !O.setFilled(set) && !!set.sug); }
      O.save();
      if (f === 'stage' && committed) renderEditor();
    }
  }
  document.addEventListener('input', (e) => onInput(e, false));
  document.addEventListener('change', (e) => onInput(e, true));
  // auto-grow note boxes
  document.addEventListener('input', (e) => { if (e.target.classList.contains('note')) { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; } });

  // ============================== boot ==============================
  O.boot = function () {
    O.load();
    O.render();
    O.preloadStatue('front');
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  };
  O.openWorkout = openWorkout;
})();

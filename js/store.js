/* Olympus state, dates, units and backups. Everything lives in this device's storage. */
(function () {
  const O = window.O;
  O.VERSION = '1.0.3';
  const KEY = 'olympus-data-v1';

  // ---------- dates ----------
  const pad = (n) => String(n).padStart(2, '0');
  O.ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  O.parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  O.today = () => O.ymd(new Date());
  O.addDays = (s, n) => { const d = O.parse(s); d.setDate(d.getDate() + n); return O.ymd(d); };
  O.weekStart = (s) => { const d = O.parse(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return O.ymd(d); };
  O.DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  O.fmtDate = (s, withYear) => { const d = O.parse(s); return MON[d.getMonth()] + ' ' + d.getDate() + (withYear ? ', ' + d.getFullYear() : ''); };
  O.uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  // ---------- units ----------
  O.LB = 0.45359237;
  O.toDisp = (kg) => (kg == null || kg === '' ? '' : O.state.profile.unit === 'kg' ? round(kg, 1) : round(kg / O.LB, 1));
  O.fromDisp = (v) => { if (v === '' || v == null || isNaN(v)) return null; v = +v; return O.state.profile.unit === 'kg' ? v : v * O.LB; };
  O.unit = () => O.state.profile.unit;
  function round(v, d) { const p = Math.pow(10, d); return Math.round(v * p) / p; }
  O.round = round;

  // ---------- state ----------
  O.blank = () => ({
    app: 'olympus', version: O.VERSION,
    profile: null,
    bodyweight: [], // {date, kg}
    weeks: {}, // weekStart -> {note}
    workouts: [], // {id,date,name,note,exercises:[{id,exId,note,sets:[...]}]}
    templates: [], // {id,name,exercises:[{exId,sets:[...]}]}
    custom: [], // custom exercises
    tags: ['To failure', 'Paused', 'Warm-up', 'Drop set', 'Slow eccentric', 'Assisted'],
    ui: { view: 'front' },
  });
  O.load = function () {
    try {
      const raw = localStorage.getItem(KEY);
      O.state = raw ? Object.assign(O.blank(), JSON.parse(raw)) : O.blank();
    } catch (e) { O.state = O.blank(); }
    O.indexCustom();
  };
  let saveTimer = null;
  const write = () => { saveTimer = null; try { localStorage.setItem(KEY, JSON.stringify(O.state)); } catch (e) { O.toast('Could not save on this device'); } };
  O.save = function (now) {
    clearTimeout(saveTimer);
    if (now) write(); else saveTimer = setTimeout(write, 250);
    O._ranksCache = null;
  };
  // flush a pending save if the app is closed mid-typing
  const flush = () => { if (saveTimer) { clearTimeout(saveTimer); write(); } };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

  // ---------- exercises ----------
  O.indexCustom = function () {
    O.EX = {};
    O.LIBRARY.forEach((e) => (O.EX[e.id] = e));
    (O.state.custom || []).forEach((c) => (O.EX[c.id] = Object.assign({ custom: true, cat: 'Custom', p: [], s: [], ref: null }, c)));
  };
  O.exById = (id) => O.EX[id];

  // ---------- bodyweight ----------
  O.bodyweightOn = function (state, date) {
    const bw = state.bodyweight;
    if (!bw.length) return null;
    let best = bw[0];
    for (const e of bw) { if (e.date <= date) best = e; else break; }
    return best.kg;
  };
  O.currentBW = () => O.bodyweightOn(O.state, '9999-12-31');
  O.logBodyweight = function (kg, date) {
    date = date || O.today();
    const bw = O.state.bodyweight.filter((e) => e.date !== date);
    bw.push({ date, kg });
    bw.sort((a, b) => (a.date < b.date ? -1 : 1));
    O.state.bodyweight = bw;
    O.save();
  };

  // ---------- ranks (cached) ----------
  O.ranks = function () {
    if (!O._ranksCache) O._ranksCache = O.computeRanks(O.state, O.today());
    return O._ranksCache;
  };

  // ---------- workouts ----------
  O.workoutsOn = (date) => O.state.workouts.filter((w) => w.date === date);
  O.lastPerformance = function (exId, beforeDate, excludeWorkoutId) {
    let best = null;
    for (const w of O.state.workouts) {
      if (w.id === excludeWorkoutId || w.date > beforeDate) continue;
      for (const we of w.exercises) {
        if (we.exId !== exId) continue;
        if (!we.sets.some(O.setFilled)) continue;
        if (!best || w.date > best.date || (w.date === best.date && w.id > best.w.id)) best = { date: w.date, w, we };
      }
    }
    return best;
  };
  O.setFilled = (s) => s.reps > 0 || s.sec > 0 || s.min > 0 || (s.kg != null && s.kg !== 0 && s.reps > 0);
  // Copy a workout/template's exercises with last numbers as grey suggestions
  O.cloneAsSuggestions = function (exercises) {
    return exercises.map((we) => ({
      id: O.uid(), exId: we.exId, note: '',
      sets: (we.sets.length ? we.sets : [{}]).map((s) => ({ id: O.uid(), sug: pick(s.sug && !O.setFilled(s) ? s.sug : s), tags: [], note: '' })),
    }));
    function pick(s) { const o = {}; ['reps', 'kg', 'sec', 'stage', 'min', 'km', 'intensity'].forEach((k) => { if (s[k] != null && s[k] !== '') o[k] = s[k]; }); return o; }
  };

  // ---------- backup ----------
  O.exportBackup = async function () {
    const data = JSON.stringify(Object.assign({}, O.state, { exportedAt: new Date().toISOString(), version: O.VERSION }), null, 1);
    const blob = new Blob([data], { type: 'application/json' });
    const name = 'olympus-backup-' + O.today() + '.json';
    // On iPhone the share sheet is the reliable way to save a file (Save to Files, AirDrop, Mail)
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if ('ontouchstart' in window && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Olympus backup' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  O.importBackup = function (text) {
    const d = JSON.parse(text);
    if (!d || d.app !== 'olympus' || !Array.isArray(d.workouts)) throw new Error('This is not an Olympus backup file.');
    O.state = Object.assign(O.blank(), d);
    O.state.bodyweight = (O.state.bodyweight || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    delete O.state.exportedAt;
    O.indexCustom();
    O.save(true);
  };
})();

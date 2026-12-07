/* Olympus rank engine.
   Strength standards: bodyweight multiples for a one-rep max at five published levels
   (beginner, novice, intermediate, advanced, elite), compiled from crowd-sourced lifting
   databases (Strength Level, Symmetric Strength) and ExRx tables. Rep-based standards for
   bodyweight moves are converted to the same scale with the Epley formula.
   Ladder: 6 tiers x 5 divisions = 30 levels.
     Wood  0-5   (below beginner up to beginner)
     Stone 5-10  (beginner to novice)
     Iron 10-15  (novice to intermediate)
     Marble 15-20 (intermediate to advanced)
     Gold 20-25  (advanced to elite)
     Olympian 25-30 (elite and beyond, 1.2 x elite tops out the ladder) */
(function () {
  const O = window.O;
  O.TIERS = [
    { id: 'wood', name: 'Wood' },
    { id: 'stone', name: 'Stone' },
    { id: 'iron', name: 'Iron' },
    { id: 'marble', name: 'Marble' },
    { id: 'gold', name: 'Gold' },
    { id: 'olympian', name: 'Olympian' },
  ];
  const ROMAN = ['V', 'IV', 'III', 'II', 'I'];
  // kind 'load': 1RM / bodyweight. kind 'bw': reps at given fraction of bodyweight (converted).
  // kind 'hold': seconds.
  const S = {
    bench: { m: [0.5, 0.75, 1.25, 1.75, 2.0], f: [0.25, 0.5, 0.75, 1.0, 1.5] },
    squat: { m: [0.75, 1.25, 1.5, 2.25, 2.75], f: [0.5, 0.75, 1.25, 1.5, 2.0] },
    deadlift: { m: [1.0, 1.5, 2.0, 2.5, 3.0], f: [0.5, 1.0, 1.25, 1.75, 2.5] },
    ohp: { m: [0.35, 0.55, 0.8, 1.05, 1.35], f: [0.2, 0.35, 0.5, 0.75, 1.0] },
    row: { m: [0.5, 0.75, 1.0, 1.5, 1.75], f: [0.25, 0.4, 0.65, 0.9, 1.2] },
    curl: { m: [0.2, 0.4, 0.6, 0.85, 1.15], f: [0.1, 0.2, 0.4, 0.6, 0.85] },
    tricep: { m: [0.25, 0.45, 0.75, 1.0, 1.35], f: [0.15, 0.3, 0.5, 0.7, 0.95] },
    pulldown: { m: [0.5, 0.75, 1.0, 1.5, 1.75], f: [0.3, 0.45, 0.7, 0.95, 1.25] },
    legpress: { m: [1.0, 2.0, 3.0, 4.25, 5.5], f: [0.5, 1.0, 2.0, 3.0, 4.25] },
    hipthrust: { m: [0.5, 1.0, 1.75, 2.5, 3.25], f: [0.5, 1.0, 1.5, 2.5, 3.5] },
    calf: { m: [0.5, 1.0, 1.75, 2.5, 3.5], f: [0.25, 0.75, 1.25, 2.0, 2.75] },
    legext: { m: [0.5, 0.8, 1.15, 1.6, 2.1], f: [0.3, 0.55, 0.85, 1.2, 1.6] },
    legcurl: { m: [0.4, 0.65, 0.95, 1.3, 1.7], f: [0.25, 0.45, 0.7, 1.0, 1.3] },
    shrug: { m: [0.75, 1.25, 1.75, 2.25, 2.75], f: [0.4, 0.75, 1.1, 1.5, 2.0] },
    latraise: { m: [0.05, 0.1, 0.2, 0.3, 0.4], f: [0.03, 0.06, 0.12, 0.2, 0.28] },
    rearfly: { m: [0.05, 0.1, 0.18, 0.28, 0.38], f: [0.03, 0.06, 0.11, 0.18, 0.26] },
    fly: { m: [0.1, 0.2, 0.35, 0.5, 0.65], f: [0.05, 0.12, 0.22, 0.32, 0.45] },
    wrist: { m: [0.2, 0.35, 0.55, 0.8, 1.0], f: [0.1, 0.2, 0.35, 0.5, 0.7] },
    abduct: { m: [0.5, 1.0, 1.5, 2.2, 3.0], f: [0.4, 0.8, 1.3, 1.9, 2.6] },
    adduct: { m: [0.5, 0.9, 1.4, 2.0, 2.7], f: [0.4, 0.75, 1.2, 1.7, 2.3] },
    crunch: { m: [0.35, 0.6, 0.95, 1.35, 1.75], f: [0.2, 0.4, 0.65, 0.95, 1.25] },
    // bodyweight moves: reps at full bodyweight load fraction given by the exercise
    pullup: { kind: 'bw', m: [1, 5, 12, 20, 30], f: [0, 1, 5, 10, 18] },
    dip: { kind: 'bw', m: [1, 8, 16, 26, 37], f: [0, 2, 8, 16, 25] },
    pushup: { kind: 'bw', m: [5, 15, 30, 45, 60], f: [1, 5, 15, 30, 45] },
    invrow: { kind: 'bw', m: [3, 10, 18, 26, 36], f: [1, 6, 12, 20, 28] },
    airsquat: { kind: 'bw', m: [10, 25, 45, 70, 100], f: [8, 20, 40, 60, 90] },
    nordic: { kind: 'bw', m: [0, 1, 4, 8, 15], f: [0, 1, 3, 6, 12] },
    backext: { kind: 'bw', m: [5, 15, 25, 40, 55], f: [4, 12, 22, 35, 50] },
    legraise: { kind: 'bw', m: [1, 6, 12, 20, 30], f: [1, 4, 10, 16, 25] },
    crunchbw: { kind: 'bw', m: [10, 25, 45, 70, 100], f: [8, 20, 40, 60, 90] },
    calfbw: { kind: 'bw', m: [5, 12, 20, 30, 40], f: [4, 10, 18, 26, 35] },
    plank: { kind: 'hold', m: [20, 60, 120, 180, 300], f: [15, 45, 90, 150, 240] },
    sideplank: { kind: 'hold', m: [15, 40, 75, 120, 180], f: [10, 30, 60, 100, 150] },
    hang: { kind: 'hold', m: [10, 30, 60, 90, 120], f: [5, 20, 40, 70, 100] },
  };
  O.STANDARDS = S;

  const epley = (load, reps) => load * (1 + reps / 30);

  function anchors(ex, sex) {
    const st = S[ex.ref];
    if (!st) return null;
    const v = (sex === 'female' ? st.f : st.m).slice();
    let a;
    if (st.kind === 'bw') a = v.map((r) => epley(ex.bw || 1, r) * ex.k);
    else a = v.map((x) => x * ex.k);
    const lo = st.kind ? a[0] * 0.5 : a[0] * 0.4;
    return [lo, a[0], a[1], a[2], a[3], a[4], a[4] * 1.2];
  }
  function levelFromValue(value, A) {
    if (!(value > 0) || !A) return 0;
    if (value <= A[0]) return Math.max(0, (value / A[0]) * 0.5);
    for (let i = 0; i < 6; i++) {
      if (value < A[i + 1]) return i * 5 + ((value - A[i]) / (A[i + 1] - A[i])) * 5;
    }
    return 29.99;
  }
  // value of one set on the exercise's own scale
  function setValue(ex, set, bwKg) {
    if (!bwKg) return 0;
    const st = S[ex.ref];
    if (ex.type === 'weight') {
      if (!(set.kg > 0) || !(set.reps > 0)) return 0;
      return epley(set.kg, Math.min(set.reps, 15)) / bwKg;
    }
    if (ex.type === 'bw') {
      if (!(set.reps > 0)) return 0;
      const load = (ex.bw || 1) * bwKg + (set.kg || 0);
      if (load <= 0) return 0;
      return epley(load, Math.min(set.reps, 100)) / bwKg;
    }
    if (ex.type === 'hold') {
      if (!(set.sec > 0)) return 0;
      return set.sec * (1 + 1.5 * Math.max(-0.5, (set.kg || 0) / bwKg));
    }
    return 0;
  }
  function skillLevel(ex, set) {
    const st = ex.stages;
    const i = set.stage | 0;
    if (!st || !st[i]) return 0;
    const [, unit, target, lv] = st[i];
    const prev = i > 0 ? st[i - 1][3] : 0;
    const val = unit === 'sec' ? set.sec : set.reps;
    if (!(val > 0)) return prev * 0.9;
    return Math.min(29.99, prev + (lv - prev) * Math.min(1, val / target));
  }

  O.levelName = function (lv, trained) {
    if (!trained) return 'Untrained';
    const t = Math.min(5, Math.floor(lv / 5));
    const d = Math.min(4, Math.floor(lv - t * 5));
    return O.TIERS[t].name + ' ' + ROMAN[d];
  };
  O.tierIndex = (lv) => Math.min(5, Math.floor(lv / 5));
  O.levelFraction = (lv) => lv - Math.floor(lv); // progress toward next division

  /* Compute ranks as of a date (YYYY-MM-DD). Bests from the last 12 weeks count fully,
     older bests count at 90%. Warm-up sets are ignored. Custom exercises never rank. */
  O.computeRanks = function (state, asOf) {
    asOf = asOf || O.today();
    const sex = state.profile.sex;
    const cutoff = O.addDays(asOf, -84);
    const exBest = {}; // exId -> {level, set, date, value}
    for (const w of state.workouts) {
      if (w.date > asOf) continue;
      const bw = O.bodyweightOn(state, w.date);
      const decay = w.date < cutoff ? 0.9 : 1;
      for (const we of w.exercises) {
        const ex = O.exById(we.exId);
        if (!ex || ex.custom) continue;
        for (const set of we.sets) {
          if (set.tags && set.tags.includes('Warm-up')) continue;
          let lv = 0;
          if (ex.type === 'skill') lv = skillLevel(ex, set) * decay;
          else {
            const A = anchors(ex, sex);
            if (!A) continue;
            lv = levelFromValue(setValue(ex, set, bw) * decay, A);
          }
          if (lv > 0 && (!exBest[ex.id] || lv > exBest[ex.id].level)) exBest[ex.id] = { level: lv, set, date: w.date, exId: ex.id };
        }
      }
    }
    const groups = {};
    for (const g of O.GROUPS) groups[g.id] = { level: 0, trained: false, top: [] };
    for (const id in exBest) {
      const ex = O.exById(id);
      const b = exBest[id];
      ex.p.forEach((g) => credit(g, b.level, b, 'primary'));
      ex.s.forEach((g) => credit(g, b.level * 0.8, b, 'secondary'));
    }
    function credit(g, lv, b, role) {
      const G = groups[g];
      G.trained = true;
      G.top.push({ exId: b.exId, level: lv, role, set: b.set, date: b.date });
      if (lv > G.level) G.level = lv;
    }
    let sum = 0, any = false;
    for (const g of O.GROUPS) {
      const G = groups[g.id];
      G.top.sort((a, b) => b.level - a.level);
      G.top = G.top.slice(0, 5);
      sum += G.level;
      any = any || G.trained;
    }
    const overall = sum / O.GROUPS.length;
    return { groups, overall, trained: any, exBest };
  };

  // What set on this exercise would reach the next division?
  O.nextTarget = function (state, exId, currentLevel) {
    const ex = O.exById(exId);
    if (!ex || ex.type === 'skill') return null;
    const A = anchors(ex, state.profile.sex);
    if (!A) return null;
    const target = Math.min(29.99, Math.floor(currentLevel) + 1);
    // invert level -> value
    let i = Math.min(5, Math.floor(target / 5));
    const frac = (target - i * 5) / 5;
    const val = A[i] + (A[i + 1] - A[i]) * frac;
    const bw = O.bodyweightOn(state, O.today());
    if (ex.type === 'weight') return { level: target, kg1rm: val * bw };
    if (ex.type === 'hold') return { level: target, sec: val };
    if (ex.type === 'bw') {
      const reps = Math.ceil((val / (ex.bw || 1) - 1) * 30);
      return { level: target, reps: Math.max(1, reps) };
    }
    return null;
  };
  O._anchors = anchors;
  O._levelFromValue = levelFromValue;
  O._setValue = setValue;
  O._skillLevel = skillLevel;
  O.epley = epley;
})();

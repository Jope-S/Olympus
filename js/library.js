/* Olympus exercise library. Weights are stored in kg internally.
   type: weight (reps + load), bw (reps + added load), hold (seconds + added load),
         skill (progression stage + reps or seconds), cardio, sport.
   p = primary groups, s = secondary groups, ref = strength standard, k = scale vs that standard. */
(function () {
  const O = (window.O = window.O || {});

  O.GROUPS = [
    { id: 'chest', name: 'Chest', region: 'Push' },
    { id: 'front_delts', name: 'Front delts', region: 'Push' },
    { id: 'side_delts', name: 'Side delts', region: 'Push' },
    { id: 'rear_delts', name: 'Rear delts', region: 'Pull' },
    { id: 'traps', name: 'Traps', region: 'Pull' },
    { id: 'upper_back', name: 'Upper back', region: 'Pull' },
    { id: 'lats', name: 'Lats', region: 'Pull' },
    { id: 'lower_back', name: 'Lower back', region: 'Core' },
    { id: 'biceps', name: 'Biceps', region: 'Pull' },
    { id: 'triceps', name: 'Triceps', region: 'Push' },
    { id: 'forearms', name: 'Forearms', region: 'Pull' },
    { id: 'abs', name: 'Abs', region: 'Core' },
    { id: 'obliques', name: 'Obliques', region: 'Core' },
    { id: 'glutes', name: 'Glutes', region: 'Legs' },
    { id: 'abductors', name: 'Abductors', region: 'Legs' },
    { id: 'adductors', name: 'Adductors', region: 'Legs' },
    { id: 'quads', name: 'Quads', region: 'Legs' },
    { id: 'hamstrings', name: 'Hamstrings', region: 'Legs' },
    { id: 'calves', name: 'Calves', region: 'Legs' },
  ];
  O.GROUP_INDEX = {}; // 1-based, matches the statue label maps
  O.GROUPS.forEach((g, i) => (O.GROUP_INDEX[g.id] = i + 1));
  O.PUSH = ['chest', 'front_delts', 'side_delts', 'triceps'];
  O.PULL = ['lats', 'upper_back', 'rear_delts', 'biceps', 'traps'];
  O.UPPER = ['chest', 'front_delts', 'side_delts', 'rear_delts', 'traps', 'upper_back', 'lats', 'biceps', 'triceps', 'forearms'];
  O.LOWER = ['glutes', 'abductors', 'adductors', 'quads', 'hamstrings', 'calves'];

  const G = {
    ch: 'chest', fd: 'front_delts', sd: 'side_delts', rd: 'rear_delts', tr: 'traps', ub: 'upper_back',
    la: 'lats', lb: 'lower_back', bi: 'biceps', tri: 'triceps', fa: 'forearms', ab: 'abs', ob: 'obliques',
    gl: 'glutes', abd: 'abductors', add: 'adductors', q: 'quads', h: 'hamstrings', c: 'calves',
  };
  const gs = (s) => (s ? s.split(' ').map((x) => G[x]) : []);
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const L = [];
  // cat, type, name, primary, secondary, ref, k, bw(fraction of bodyweight moved, bw/hold types)
  function add(cat, type, name, p, s, ref, k, bw) {
    L.push({ id: slug(cat + ' ' + name), name, cat, type, p: gs(p), s: gs(s), ref: ref || null, k: k || 1, bw: bw || 0 });
  }
  const B = (n, p, s, r, k) => add('Barbell', 'weight', n, p, s, r, k);
  const D = (n, p, s, r, k) => add('Dumbbell', 'weight', n, p, s, r, k);
  const M = (n, p, s, r, k) => add('Machine', 'weight', n, p, s, r, k);
  const C = (n, p, s, r, k) => add('Cable', 'weight', n, p, s, r, k);
  const K = (n, p, s, r, k, bw) => add('Calisthenics', 'bw', n, p, s, r, k, bw);
  const H = (n, p, s, r, k) => add('Calisthenics', 'hold', n, p, s, r, k);
  const KB = (n, p, s, r, k) => add('Kettlebell & other', 'weight', n, p, s, r, k);

  // ---- Barbell ----
  B('Bench press', 'ch', 'tri fd', 'bench', 1);
  B('Incline bench press', 'ch fd', 'tri', 'bench', 0.82);
  B('Decline bench press', 'ch', 'tri', 'bench', 1.05);
  B('Close-grip bench press', 'tri ch', 'fd', 'bench', 0.88);
  B('Floor press', 'ch tri', 'fd', 'bench', 0.9);
  B('Paused bench press', 'ch', 'tri fd', 'bench', 0.92);
  B('Back squat', 'q gl', 'add lb', 'squat', 1);
  B('Front squat', 'q', 'gl ab', 'squat', 0.82);
  B('Pause squat', 'q gl', 'add', 'squat', 0.88);
  B('Box squat', 'q gl', 'h', 'squat', 0.95);
  B('Zercher squat', 'q gl', 'ab ub', 'squat', 0.8);
  B('Deadlift', 'h gl lb', 'tr fa q la', 'deadlift', 1);
  B('Sumo deadlift', 'gl add q', 'lb h fa', 'deadlift', 1);
  B('Romanian deadlift', 'h gl', 'lb fa', 'deadlift', 0.72);
  B('Stiff-leg deadlift', 'h', 'lb gl', 'deadlift', 0.68);
  B('Deficit deadlift', 'h gl lb', 'q fa', 'deadlift', 0.9);
  B('Rack pull', 'lb tr', 'gl fa', 'deadlift', 1.15);
  B('Good morning', 'h lb', 'gl', 'deadlift', 0.5);
  B('Overhead press', 'fd', 'sd tri', 'ohp', 1);
  B('Push press', 'fd', 'sd tri q', 'ohp', 1.2);
  B('Seated overhead press', 'fd', 'sd tri', 'ohp', 0.95);
  B('Behind-the-neck press', 'fd sd', 'tri', 'ohp', 0.85);
  B('Bent-over row', 'ub la', 'rd bi lb', 'row', 1);
  B('Pendlay row', 'ub la', 'rd bi', 'row', 0.95);
  B('Yates row', 'la ub', 'bi', 'row', 1.05);
  B('T-bar row', 'ub la', 'rd bi', 'row', 0.95);
  B('Barbell curl', 'bi', 'fa', 'curl', 1);
  B('EZ-bar curl', 'bi', 'fa', 'curl', 1);
  B('Reverse curl', 'fa bi', '', 'curl', 0.7);
  B('Preacher curl', 'bi', '', 'curl', 0.85);
  B('Skull crusher', 'tri', '', 'tricep', 0.75);
  B('Barbell shrug', 'tr', 'fa', 'shrug', 1);
  B('Upright row', 'sd tr', 'bi', 'row', 0.6);
  B('Hip thrust', 'gl', 'h', 'hipthrust', 1);
  B('Glute bridge', 'gl', 'h', 'hipthrust', 0.8);
  B('Barbell lunge', 'q gl', 'add', 'squat', 0.5);
  B('Bulgarian split squat (barbell)', 'q gl', 'add', 'squat', 0.45);
  B('Standing calf raise (barbell)', 'c', '', 'calf', 0.8);
  B('Wrist curl', 'fa', '', 'wrist', 1);
  B('Reverse wrist curl', 'fa', '', 'wrist', 0.7);
  B('Landmine press', 'fd ch', 'tri', 'ohp', 0.9);
  B('Power clean', 'tr q gl', 'h ub fa', 'deadlift', 0.6);
  B('Hang clean', 'tr q', 'ub fa', 'deadlift', 0.55);
  B('Snatch', 'tr q gl', 'sd h', 'deadlift', 0.45);
  B('Rollout (barbell)', 'ab', 'la', null);
  B('Seal row', 'ub la', 'rd bi', 'row', 0.85);
  B('Barbell hack squat', 'q', 'gl', 'squat', 0.6);

  // ---- Dumbbell (weight = one dumbbell) ----
  D('Dumbbell bench press', 'ch', 'tri fd', 'bench', 0.38);
  D('Incline dumbbell press', 'ch fd', 'tri', 'bench', 0.33);
  D('Decline dumbbell press', 'ch', 'tri', 'bench', 0.4);
  D('Dumbbell fly', 'ch', 'fd', 'fly', 1);
  D('Incline dumbbell fly', 'ch fd', '', 'fly', 0.9);
  D('Dumbbell pullover', 'la ch', 'tri', 'fly', 1.3);
  D('Dumbbell shoulder press', 'fd', 'sd tri', 'ohp', 0.38);
  D('Arnold press', 'fd sd', 'tri', 'ohp', 0.33);
  D('Lateral raise', 'sd', 'tr', 'latraise', 1);
  D('Front raise', 'fd', 'sd', 'latraise', 1.05);
  D('Rear delt fly', 'rd', 'ub', 'rearfly', 1);
  D('One-arm dumbbell row', 'la ub', 'rd bi', 'row', 0.5);
  D('Chest-supported dumbbell row', 'ub la', 'rd bi', 'row', 0.4);
  D('Dumbbell shrug', 'tr', 'fa', 'shrug', 0.42);
  D('Dumbbell curl', 'bi', 'fa', 'curl', 0.45);
  D('Hammer curl', 'bi fa', '', 'curl', 0.5);
  D('Incline dumbbell curl', 'bi', '', 'curl', 0.38);
  D('Concentration curl', 'bi', '', 'curl', 0.4);
  D('Spider curl', 'bi', '', 'curl', 0.38);
  D('Overhead triceps extension (dumbbell)', 'tri', '', 'tricep', 0.55);
  D('Triceps kickback', 'tri', '', 'tricep', 0.3);
  D('Dumbbell skull crusher', 'tri', '', 'tricep', 0.35);
  D('Goblet squat', 'q gl', 'ab', 'squat', 0.45);
  D('Dumbbell lunge', 'q gl', 'add', 'squat', 0.24);
  D('Walking lunge', 'q gl', 'add h', 'squat', 0.22);
  D('Bulgarian split squat', 'q gl', 'add', 'squat', 0.22);
  D('Step-up', 'q gl', 'h', 'squat', 0.2);
  D('Dumbbell Romanian deadlift', 'h gl', 'lb fa', 'deadlift', 0.33);
  D('Single-leg Romanian deadlift', 'h gl', 'lb abd', 'deadlift', 0.18);
  D('Dumbbell calf raise', 'c', '', 'calf', 0.35);
  D('Farmer carry', 'fa tr', 'ab ob', 'shrug', 0.45);
  D('Suitcase carry', 'ob fa', 'tr', 'shrug', 0.4);
  D('Renegade row', 'la ab', 'ub', 'row', 0.3);
  D('Dumbbell side bend', 'ob', '', 'crunch', 0.6);
  D('Dumbbell wrist curl', 'fa', '', 'wrist', 0.45);
  D('Zottman curl', 'bi fa', '', 'curl', 0.4);
  D('Seated dumbbell press', 'fd', 'sd tri', 'ohp', 0.37);
  D('Y-raise', 'sd rd', 'tr', 'latraise', 0.7);
  D('Dumbbell floor press', 'ch tri', 'fd', 'bench', 0.36);
  D('Dumbbell hip thrust', 'gl', 'h', 'hipthrust', 0.45);
  D('Dumbbell reverse fly (incline bench)', 'rd ub', '', 'rearfly', 1.0);

  // ---- Machine ----
  M('Chest press machine', 'ch', 'tri fd', 'bench', 1.0);
  M('Pec deck', 'ch', 'fd', 'fly', 2.4);
  M('Incline chest press machine', 'ch fd', 'tri', 'bench', 0.9);
  M('Shoulder press machine', 'fd', 'sd tri', 'ohp', 1.0);
  M('Lateral raise machine', 'sd', '', 'latraise', 2.2);
  M('Reverse pec deck', 'rd', 'ub', 'rearfly', 2.4);
  M('Lat pulldown machine', 'la', 'bi ub', 'pulldown', 1);
  M('Seated row machine', 'ub la', 'rd bi', 'row', 1.0);
  M('Chest-supported row machine', 'ub la', 'rd bi', 'row', 0.95);
  M('Assisted pull-up machine', 'la', 'bi ub', null);
  M('Assisted dip machine', 'tri ch', 'fd', null);
  M('Leg press', 'q gl', 'add', 'legpress', 1);
  M('Hack squat', 'q', 'gl', 'squat', 1.0);
  M('Pendulum squat', 'q', 'gl', 'squat', 0.9);
  M('Smith machine squat', 'q gl', 'add', 'squat', 1.0);
  M('Smith machine bench press', 'ch', 'tri fd', 'bench', 1.0);
  M('Leg extension', 'q', '', 'legext', 1);
  M('Lying leg curl', 'h', 'c', 'legcurl', 1);
  M('Seated leg curl', 'h', '', 'legcurl', 1.05);
  M('Hip abduction machine', 'abd', 'gl', 'abduct', 1);
  M('Hip adduction machine', 'add', '', 'adduct', 1);
  M('Glute kickback machine', 'gl', 'h', 'hipthrust', 0.45);
  M('Hip thrust machine', 'gl', 'h', 'hipthrust', 1.0);
  M('Standing calf raise machine', 'c', '', 'calf', 1);
  M('Seated calf raise', 'c', '', 'calf', 0.65);
  M('Calf press (leg press)', 'c', '', 'calf', 1.25);
  M('Back extension machine', 'lb', 'gl h', 'legcurl', 1.4);
  M('Ab crunch machine', 'ab', '', 'crunch', 1.1);
  M('Torso rotation machine', 'ob', 'ab', 'crunch', 0.9);
  M('Preacher curl machine', 'bi', '', 'curl', 1.0);
  M('Triceps extension machine', 'tri', '', 'tricep', 1.0);
  M('Shrug machine', 'tr', '', 'shrug', 1.0);
  M('Belt squat', 'q gl', 'add', 'squat', 1.0);
  M('Reverse hyper', 'lb gl', 'h', 'legcurl', 1.2);
  M('Nordic curl machine', 'h', '', null);

  // ---- Cable ----
  C('Cable fly', 'ch', 'fd', 'fly', 1.6);
  C('Low-to-high cable fly', 'ch fd', '', 'fly', 1.4);
  C('High-to-low cable fly', 'ch', '', 'fly', 1.6);
  C('Cable crossover', 'ch', 'fd', 'fly', 1.6);
  C('Lat pulldown', 'la', 'bi ub', 'pulldown', 1);
  C('Close-grip pulldown', 'la', 'bi', 'pulldown', 1.0);
  C('Straight-arm pulldown', 'la', 'tri', 'pulldown', 0.5);
  C('Seated cable row', 'ub la', 'rd bi', 'row', 1.0);
  C('One-arm cable row', 'la ub', 'bi', 'row', 0.5);
  C('Face pull', 'rd ub', 'tr', 'rearfly', 2.6);
  C('Cable rear delt fly', 'rd', 'ub', 'rearfly', 1.1);
  C('Cable lateral raise', 'sd', '', 'latraise', 0.9);
  C('Cable front raise', 'fd', '', 'latraise', 1.0);
  C('Cable curl', 'bi', 'fa', 'curl', 0.95);
  C('Bayesian curl', 'bi', '', 'curl', 0.45);
  C('Cable hammer curl', 'bi fa', '', 'curl', 1.0);
  C('Triceps pushdown', 'tri', '', 'tricep', 1);
  C('Rope pushdown', 'tri', '', 'tricep', 0.85);
  C('Overhead cable triceps extension', 'tri', '', 'tricep', 0.8);
  C('Cable crunch', 'ab', 'ob', 'crunch', 1);
  C('Woodchopper', 'ob', 'ab', 'crunch', 0.55);
  C('Pallof press', 'ob ab', '', 'crunch', 0.45);
  C('Cable pull-through', 'gl h', 'lb', 'hipthrust', 0.45);
  C('Cable glute kickback', 'gl', 'h', 'hipthrust', 0.18);
  C('Cable hip abduction', 'abd', 'gl', 'abduct', 0.25);
  C('Cable hip adduction', 'add', '', 'adduct', 0.25);
  C('Cable shrug', 'tr', '', 'shrug', 0.9);
  C('Cable upright row', 'sd tr', 'bi', 'row', 0.55);
  C('Cable wrist curl', 'fa', '', 'wrist', 0.9);
  C('Cable Y-raise', 'sd rd', 'tr', 'latraise', 0.7);
  C('Cable leg curl', 'h', '', 'legcurl', 0.35);
  C('Cable triceps kickback', 'tri', '', 'tricep', 0.25);
  C('Kneeling cable crunch (single arm)', 'ob ab', '', 'crunch', 0.5);

  // ---- Calisthenics (reps with optional added weight; assisted = negative) ----
  K('Pull-up', 'la', 'bi ub fa', 'pullup', 1, 1);
  K('Chin-up', 'la bi', 'ub', 'pullup', 1.05, 1);
  K('Neutral-grip pull-up', 'la', 'bi ub', 'pullup', 1.02, 1);
  K('Wide-grip pull-up', 'la', 'ub', 'pullup', 0.95, 1);
  K('Weighted pull-up', 'la', 'bi ub fa', 'pullup', 1, 1);
  K('Weighted chin-up', 'la bi', 'ub', 'pullup', 1.05, 1);
  K('Dip', 'tri ch', 'fd', 'dip', 1, 1);
  K('Weighted dip', 'tri ch', 'fd', 'dip', 1, 1);
  K('Ring dip', 'tri ch', 'fd', 'dip', 0.85, 1);
  K('Bench dip', 'tri', 'ch fd', 'dip', 1.5, 0.55);
  K('Push-up', 'ch', 'tri fd', 'pushup', 1, 0.64);
  K('Weighted push-up', 'ch', 'tri fd', 'pushup', 1, 0.64);
  K('Diamond push-up', 'tri ch', 'fd', 'pushup', 0.88, 0.64);
  K('Decline push-up', 'ch fd', 'tri', 'pushup', 0.9, 0.72);
  K('Pike push-up', 'fd', 'tri sd', 'pushup', 0.85, 0.7);
  K('Handstand push-up (wall)', 'fd', 'tri sd tr', 'pushup', 0.6, 0.95);
  K('Inverted row', 'ub la', 'rd bi', 'invrow', 1, 0.6);
  K('Squat (bodyweight)', 'q gl', '', 'airsquat', 1, 0.8);
  K('Jump squat', 'q gl', 'c', 'airsquat', 0.7, 0.8);
  K('Lunge (bodyweight)', 'q gl', 'add', 'airsquat', 0.8, 0.8);
  K('Bulgarian split squat (bodyweight)', 'q gl', 'add', 'airsquat', 0.55, 0.8);
  K('Glute bridge (bodyweight)', 'gl', 'h', 'airsquat', 1.4, 0.45);
  K('Single-leg glute bridge', 'gl', 'h', 'airsquat', 0.9, 0.45);
  K('Nordic hamstring curl', 'h', '', 'nordic', 1, 0.7);
  K('Back extension', 'lb', 'gl h', 'backext', 1, 0.5);
  K('Hanging knee raise', 'ab', 'ob', 'legraise', 1.4, 0.35);
  K('Hanging leg raise', 'ab', 'ob', 'legraise', 1, 0.35);
  K('Toes to bar', 'ab', 'ob la', 'legraise', 0.85, 0.35);
  K('Crunch', 'ab', '', 'crunchbw', 1, 0.3);
  K('Sit-up', 'ab', 'ob', 'crunchbw', 0.9, 0.35);
  K('Russian twist', 'ob', 'ab', 'crunchbw', 1.1, 0.3);
  K('Bicycle crunch', 'ob ab', '', 'crunchbw', 1.1, 0.3);
  K('Ab wheel rollout', 'ab', 'la ob', 'legraise', 0.85, 0.4);
  K('Single-leg calf raise', 'c', '', 'calfbw', 1, 1);
  K('Calf raise (bodyweight)', 'c', '', 'calfbw', 1.6, 1);
  K('Muscle-up', 'la tri', 'ch bi', 'pullup', 0.55, 1);
  K('Copenhagen plank raise', 'add', 'ob', 'legraise', 0.6, 0.35);
  K('Side-lying leg raise', 'abd', '', 'crunchbw', 1.5, 0.2);
  K('Australian chin-up', 'bi ub', 'la', 'invrow', 1.05, 0.6);
  K('Burpee', 'q ch', 'fd ab', 'airsquat', 0.6, 0.8);
  H('Plank', 'ab', 'ob', 'plank', 1);
  H('Side plank', 'ob', 'abd', 'sideplank', 1);
  H('Copenhagen plank', 'add', 'ob', 'sideplank', 0.6);
  H('Dead hang', 'fa', 'la', 'hang', 1);
  H('Hollow body hold', 'ab', '', 'plank', 0.5);
  H('Wall sit', 'q', 'gl', 'plank', 1.2);
  H('Superman hold', 'lb', 'gl', 'plank', 0.8);

  // ---- Kettlebell & other ----
  KB('Kettlebell swing', 'gl h', 'lb fa', 'hipthrust', 0.25);
  KB('Kettlebell goblet squat', 'q gl', 'ab', 'squat', 0.45);
  KB('Turkish get-up', 'fd ob', 'gl ab', 'ohp', 0.35);
  KB('Kettlebell press', 'fd', 'tri', 'ohp', 0.38);
  KB('Sled push', 'q gl', 'c', 'legpress', 0.4);
  KB('Trap bar deadlift', 'q gl h', 'lb tr fa', 'deadlift', 1.05);
  KB('Safety bar squat', 'q gl', 'ub', 'squat', 0.93);
  KB('Atlas stone lift', 'gl lb', 'bi ub', 'deadlift', 0.6);
  KB('Weighted carry (yoke)', 'tr ab', 'q', 'shrug', 1.0);
  KB('Grip trainer', 'fa', '', null);

  // ---- Skill progressions ----
  // stages: [name, unit ('reps'|'sec'), target, level reached at target]
  O.SKILLS = [
    { name: 'Push-up progression', p: 'ch', s: 'tri fd', stages: [['Wall push-up', 'reps', 20, 2], ['Incline push-up', 'reps', 20, 4], ['Knee push-up', 'reps', 20, 6], ['Push-up', 'reps', 20, 10], ['Diamond push-up', 'reps', 15, 12], ['Archer push-up', 'reps', 10, 15], ['Pseudo-planche push-up', 'reps', 10, 18], ['One-arm push-up', 'reps', 5, 22]] },
    { name: 'Pull-up progression', p: 'la', s: 'bi ub', stages: [['Scapular pull', 'reps', 15, 2], ['Negative pull-up', 'reps', 8, 5], ['Band pull-up', 'reps', 10, 7], ['Pull-up', 'reps', 10, 12], ['L-sit pull-up', 'reps', 8, 15], ['Archer pull-up', 'reps', 6, 19], ['One-arm negative', 'reps', 5, 22], ['One-arm pull-up', 'reps', 3, 27]] },
    { name: 'Dip progression', p: 'tri ch', s: 'fd', stages: [['Bench dip', 'reps', 20, 3], ['Negative dip', 'reps', 8, 5], ['Parallel bar dip', 'reps', 15, 11], ['Ring dip', 'reps', 12, 15], ['Korean dip', 'reps', 8, 19], ['Ring dip, turned out', 'reps', 10, 21]] },
    { name: 'Pistol squat progression', p: 'q gl', s: 'add c', stages: [['Assisted squat', 'reps', 20, 2], ['Full squat', 'reps', 30, 6], ['Split squat', 'reps', 15, 8], ['Bulgarian split squat', 'reps', 15, 10], ['Assisted pistol', 'reps', 10, 13], ['Pistol squat', 'reps', 10, 18], ['Shrimp squat', 'reps', 10, 20], ['Weighted pistol', 'reps', 5, 24]] },
    { name: 'Handstand', p: 'fd', s: 'tr tri ab', stages: [['Wall plank', 'sec', 30, 3], ['Chest-to-wall handstand', 'sec', 60, 8], ['Back-to-wall handstand', 'sec', 60, 10], ['Freestanding handstand', 'sec', 30, 16], ['Freestanding handstand', 'sec', 60, 20]] },
    { name: 'Handstand push-up progression', p: 'fd tri', s: 'sd tr', stages: [['Pike push-up', 'reps', 15, 6], ['Elevated pike push-up', 'reps', 12, 9], ['Wall HSPU, partial', 'reps', 10, 12], ['Wall HSPU, full', 'reps', 10, 16], ['Deficit wall HSPU', 'reps', 8, 20], ['Freestanding HSPU', 'reps', 5, 25]] },
    { name: 'L-sit progression', p: 'ab', s: 'ob tri q', stages: [['Foot-supported L-sit', 'sec', 30, 3], ['Tuck sit', 'sec', 30, 6], ['One-leg L-sit', 'sec', 20, 9], ['L-sit', 'sec', 30, 14], ['V-sit', 'sec', 15, 21], ['Manna', 'sec', 5, 28]] },
    { name: 'Front lever', p: 'la', s: 'ab ub rd', stages: [['Tuck front lever', 'sec', 20, 9], ['Advanced tuck', 'sec', 15, 13], ['One-leg front lever', 'sec', 10, 16], ['Straddle front lever', 'sec', 10, 20], ['Full front lever', 'sec', 10, 25]] },
    { name: 'Back lever', p: 'la ch', s: 'bi rd', stages: [['German hang', 'sec', 30, 5], ['Tuck back lever', 'sec', 20, 8], ['Advanced tuck', 'sec', 15, 11], ['Straddle back lever', 'sec', 10, 15], ['Full back lever', 'sec', 10, 19]] },
    { name: 'Planche', p: 'fd ch', s: 'tri ab', stages: [['Planche lean', 'sec', 30, 7], ['Frog stand', 'sec', 30, 9], ['Tuck planche', 'sec', 15, 14], ['Advanced tuck', 'sec', 15, 18], ['Straddle planche', 'sec', 10, 24], ['Full planche', 'sec', 5, 29]] },
    { name: 'Muscle-up', p: 'la tri', s: 'ch bi', stages: [['Explosive pull-up', 'reps', 8, 10], ['Kipping muscle-up', 'reps', 5, 13], ['Strict bar muscle-up', 'reps', 5, 17], ['Ring muscle-up', 'reps', 5, 19], ['Weighted muscle-up', 'reps', 3, 24]] },
    { name: 'Human flag', p: 'ob la', s: 'fd ab', stages: [['Vertical flag', 'sec', 15, 9], ['Tuck flag', 'sec', 10, 13], ['Straddle flag', 'sec', 10, 18], ['Full human flag', 'sec', 10, 23]] },
    { name: 'Dragon flag', p: 'ab', s: 'ob la', stages: [['Lying leg raise', 'reps', 20, 4], ['Tuck dragon flag', 'reps', 10, 9], ['One-leg dragon flag', 'reps', 8, 13], ['Straddle dragon flag', 'reps', 8, 16], ['Full dragon flag', 'reps', 8, 20]] },
    { name: 'Nordic curl progression', p: 'h', s: 'gl c', stages: [['Band negative', 'reps', 8, 6], ['Nordic negative', 'reps', 8, 11], ['Partial nordic', 'reps', 8, 14], ['Full nordic curl', 'reps', 8, 19], ['Weighted nordic', 'reps', 5, 24]] },
    { name: 'Leg raise progression', p: 'ab', s: 'ob', stages: [['Hanging knee raise', 'reps', 15, 5], ['Hanging leg raise', 'reps', 15, 10], ['Toes to bar', 'reps', 15, 14], ['Windshield wiper', 'reps', 10, 19]] },
    { name: 'Row progression', p: 'ub la', s: 'rd bi', stages: [['Incline row', 'reps', 20, 3], ['Horizontal row', 'reps', 15, 9], ['Archer row', 'reps', 10, 14], ['Tuck front lever row', 'reps', 10, 18], ['One-arm row', 'reps', 5, 22]] },
    { name: 'Bridge progression', p: 'lb gl', s: 'fd h', stages: [['Short bridge', 'reps', 30, 3], ['Straight bridge', 'reps', 20, 5], ['Head bridge', 'reps', 15, 8], ['Full bridge', 'reps', 15, 12], ['Wall walking bridge', 'reps', 8, 15], ['Stand-to-stand bridge', 'reps', 5, 19]] },
  ];
  O.SKILLS.forEach((sk) => {
    L.push({ id: slug('skill ' + sk.name), name: sk.name, cat: 'Skills', type: 'skill', p: gs(sk.p), s: gs(sk.s), stages: sk.stages, ref: null, k: 1 });
  });

  // ---- Cardio ----
  ['Running', 'Treadmill', 'Cycling', 'Stationary bike', 'Rowing machine', 'Elliptical', 'Stair climber', 'Swimming', 'Walking', 'Hiking', 'Jump rope', 'Assault bike', 'SkiErg', 'Incline walk', 'Sprints'].forEach((n) =>
    L.push({ id: slug('cardio ' + n), name: n, cat: 'Cardio', type: 'cardio', p: [], s: [], ref: null })
  );
  // ---- Sports ----
  ['Basketball', 'Soccer', 'Tennis', 'Pickleball', 'Padel', 'Squash', 'Badminton', 'Table tennis', 'Volleyball', 'Beach volleyball', 'Baseball', 'Softball', 'American football', 'Flag football', 'Rugby', 'Ice hockey', 'Field hockey', 'Lacrosse', 'Golf', 'Boxing', 'Kickboxing', 'Muay Thai', 'Brazilian jiu-jitsu', 'Wrestling', 'Judo', 'Karate', 'MMA', 'Rock climbing', 'Bouldering', 'Skiing', 'Snowboarding', 'Surfing', 'Skateboarding', 'Kayaking', 'Rowing (water)', 'Cricket', 'Handball', 'Ultimate frisbee', 'Dance', 'Yoga', 'Pilates', 'Gymnastics', 'CrossFit', 'Martial arts (other)', 'Mountain biking', 'Fencing'].forEach((n) =>
    L.push({ id: slug('sport ' + n), name: n, cat: 'Sports', type: 'sport', p: [], s: [], ref: null })
  );

  O.LIBRARY = L;
  O.CATS = ['Barbell', 'Dumbbell', 'Machine', 'Cable', 'Calisthenics', 'Kettlebell & other', 'Skills', 'Cardio', 'Sports', 'Custom'];
})();

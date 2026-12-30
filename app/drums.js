/* Estúdio de Harmonia: bateria (levadas sintetizadas com Web Audio)
   Uso: coloque <div data-drum-slot data-bpm="ID_DO_SLIDER_DE_BPM"></div> no rodapé e carregue este arquivo. */
(function () {
  const slot = document.querySelector('[data-drum-slot]');
  if (!slot) return;

  /* ---------- Levadas ----------
     Cada linha: um instrumento. x = nota normal, X = acento, o = nota fantasma, . = pausa.
     div = passos por tempo (4 = semicolcheias, 3 = tercinas). */
  const G16 = { k: 'x.......x.......', sn: '....xxxx........', tom: '........xx.x....', flo: '............x.xx' };
  const G12 = { k: 'x.....x.....', sn: '...xxx......', tom: '......xxx...', flo: '.........xxx' };
  const G12w = { k: 'x...........', sn: '....xxxx....', tom: '........xx..', flo: '..........xx' };

  const STYLES = [
    { g: 'Pop e worship', id: 'pop-balada', n: 'Pop balada', bpm: 72, div: 4, sig: '4/4',
      A: { k: 'x.......x.x.....', sn: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.' },
      B: { k: 'x.....x.x.x.....', sn: '....x.......x...', hh: 'x.x.x.x.x.x.x...', oh: '..............x.' } },
    { g: 'Pop e worship', id: 'pop-rock', n: 'Pop rock', bpm: 112, div: 4, sig: '4/4',
      A: { k: 'x.....x.x.......', sn: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.' },
      B: { k: 'x.....x.x.x...x.', sn: '....x.......x...', ride: 'X.x.X.x.X.x.X.x.' } },
    { g: 'Pop e worship', id: 'worship', n: 'Worship (meio tempo no verso)', bpm: 70, div: 4, sig: '4/4',
      A: { k: 'x.........x.....', rim: '........x.......', hh: 'x.x.x.x.x.x.x.x.' },
      B: { k: 'x...x...x...x...', sn: '....x.......x...', hh: 'XoxoXoxoXoxoXoxo', tom: '..............o.' } },
    { g: 'Pop e worship', id: 'dance', n: 'Pop dance (4 no chão)', bpm: 120, div: 4, sig: '4/4',
      A: { k: 'x...x...x...x...', cl: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.', oh: '..x...x...x...x.' },
      B: { k: 'x...x...x...x...', cl: '....x.......x...', sn: '....x.......x...', hh: 'xxxxxxxxxxxxxxxx', oh: '..x...x...x...x.' } },
    { g: 'Pop e worship', id: 'valsa', n: 'Valsa e hino (3/4)', bpm: 96, div: 4, sig: '3/4', fill: G12w,
      A: { k: 'x...........', sn: '....x...x...', hh: 'x.x.x.x.x.x.' },
      B: { k: 'x.......x...', sn: '....x...x...', ride: 'X.x.X.x.X.x.' } },

    { g: 'Gospel, soul e R&B', id: 'gospel-shuffle', n: 'Gospel tradicional (shuffle)', bpm: 84, div: 3, sig: '4/4 em tercina', fill: G12,
      A: { k: 'x.....x.....', sn: '...x.....x..', hh: 'X.xX.xX.xX.x' },
      B: { k: 'x....xx....x', sn: '...x.....x..', cl: '...x.....x..', hh: 'X.xX.xX.xX.x' } },
    { g: 'Gospel, soul e R&B', id: 'gospel-moderno', n: 'Gospel moderno', bpm: 96, div: 4, sig: '4/4', swing: 0.12,
      A: { k: 'x..x..x...x..x..', sn: '....x..o.o..x..o', hh: 'XoxoXoxoXoxoXoxo' },
      B: { k: 'x..x..x...x..x..', sn: '....x..o.o..x..o', cl: '....x.......x...', hh: 'XoxoXoxoXoxoXo..', oh: '..............x.' } },
    { g: 'Gospel, soul e R&B', id: 'shout', n: 'Gospel shout (praise break)', bpm: 140, div: 4, sig: '4/4',
      A: { k: 'x...x...x...x...', sn: '..x...x...x...x.', cl: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.' },
      B: { k: 'x...x...x...x...', sn: 'o.x.o.x.o.x.o.xx', cl: '..x...x...x...x.', oh: '..x...x...x...x.', hh: 'x...x...x...x...' } },
    { g: 'Gospel, soul e R&B', id: 'gospel-68', n: 'Balada gospel 6/8', bpm: 52, div: 3, sig: '12/8', fill: G12,
      A: { k: 'x........x..', sn: '......x.....', hh: 'XooXooXooXoo' },
      B: { k: 'x..x.....x..', sn: '......x.....', cl: '......x.....', ride: 'XooXooXooXoo' } },
    { g: 'Gospel, soul e R&B', id: 'motown', n: 'Soul Motown', bpm: 104, div: 4, sig: '4/4',
      A: { k: 'x.x.....x.x.....', sn: '....x.......x...', tb: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.' },
      B: { k: 'x.x.....x.x.....', sn: 'x...x...x...x...', tb: 'x...x...x...x...', hh: 'x.x.x.x.x.x.x.x.' } },
    { g: 'Gospel, soul e R&B', id: 'rnb90', n: 'R&B anos 90', bpm: 88, div: 4, sig: '4/4', swing: 0.18,
      A: { k: 'x......x..x.....', sn: '....x..o....x..o', hh: 'xoxoxoxoxoxoxoxo' },
      B: { k: 'x..x...x..x..x..', sn: '....x..o....x..o', hh: 'xoxoxoxoxoxoxo..', oh: '..............x.' } },
    { g: 'Gospel, soul e R&B', id: 'neosoul', n: 'Neo-soul', bpm: 82, div: 4, sig: '4/4', swing: 0.26,
      A: { k: 'x.....x...x..x..', rim: '....x.......x...', sn: '.......o.o.....o', hh: 'xoxoxoxoxoxoxoxo' },
      B: { k: 'x..x..x...x.....', sn: '....x..o.o..x..o', cl: '....x.......x...', hh: 'xoxoxoxoxoxoxoxo' } },
    { g: 'Gospel, soul e R&B', id: 'funk', n: 'Funk', bpm: 100, div: 4, sig: '4/4',
      A: { k: 'x.x...x..x.x....', sn: '....x..o.o..x..o', hh: 'XoxoXoxoXoxoXoxo' },
      B: { k: 'x.x...x..x.x..x.', sn: '....x..o.o..x..o', hh: 'Xoxo..xoXoxo..xo', oh: '....x.......x...' } },

    { g: 'Jazz', id: 'swing', n: 'Jazz swing', bpm: 140, div: 3, sig: '4/4 em tercina', fill: G12,
      A: { ride: 'X..x.xX..x.x', hh: '...x.....x..', k: 'o..o..o..o..' },
      B: { ride: 'X..x.xX..x.x', hh: '...x.....x..', k: 'o..o..o..o..', sn: '..o.....o..o' } },
    { g: 'Jazz', id: 'jazz-balada', n: 'Jazz balada (vassourinha)', bpm: 62, div: 3, sig: '4/4 em tercina', fill: G12,
      A: { sh: 'XooxooXooxoo', hh: '...x.....x..', k: 'o.....o.....' },
      B: { sh: 'XooxooXooxoo', ride: 'x..x.xx..x.x', hh: '...x.....x..', k: 'o.....o.....' } },
    { g: 'Jazz', id: 'jazz-waltz', n: 'Jazz waltz (3/4)', bpm: 150, div: 3, sig: '3/4 em tercina', fill: { k: 'x........', sn: '...xxx...', tom: '......xx.', flo: '........x' },
      A: { ride: 'X..x.xx..', hh: '...x..x..', k: 'o........' },
      B: { ride: 'X..x.xx..', hh: '...x..x..', k: 'o........', sn: '.....o..o' } },

    { g: 'Brasil (MPB)', id: 'bossa', n: 'Bossa nova', bpm: 130, div: 4, sig: '2/4 (dois compassos)',
      A: { k: 'x..xx..xx..xx..x', rim: 'x..x..x...x..x..', hh: 'x.x.x.x.x.x.x.x.' },
      B: { k: 'x..xx..xx..xx..x', rim: '..x..x...x..x...', ride: 'x.x.x.x.x.x.x.x.' } },
    { g: 'Brasil (MPB)', id: 'samba', n: 'Samba', bpm: 98, div: 4, sig: '2/4 (dois compassos)',
      A: { flo: 'o...X...o...X...', k: 'x..xx..xx..xx..x', sh: 'XooxXooxXooxXoox', tam: 'x.x..x.x.x.x..x.' },
      B: { flo: 'o...X...o...X...', k: 'x..xx..xx..xx..x', sh: 'XooxXooxXooxXoox', tam: 'x.xx.x.xx.xx.x.x', sn: '..x...x...x...x.' } },
    { g: 'Brasil (MPB)', id: 'partido', n: 'Partido alto', bpm: 96, div: 4, sig: '2/4 (dois compassos)',
      A: { flo: '....X.......X...', k: 'x..x....x..x....', rim: '.x..x..x..x..x..', sh: 'xoxxxoxxxoxxxoxx' },
      B: { flo: '....X.......X...', k: 'x..x....x..x....', cl: '.x..x..x..x..x..', sh: 'xoxxxoxxxoxxxoxx', tam: 'x.x..x.x.x.x..x.' } },
    { g: 'Brasil (MPB)', id: 'samba-cancao', n: 'Samba-canção', bpm: 74, div: 4, sig: '4/4',
      A: { k: 'x.......x.......', flo: '....x.......x...', rim: 'x..x..x...x..x..', sh: 'xoooxoooxoooxooo' },
      B: { k: 'x.......x.......', flo: '....x.......x...', rim: 'x..x..x...x..x..', ride: 'x.x.x.x.x.x.x.x.' } },
    { g: 'Brasil (MPB)', id: 'baiao', n: 'Baião', bpm: 100, div: 4, sig: '2/4 (dois compassos)',
      A: { k: 'x..x....x..x....', sn: '....x.......x...', tri: 'xoxxxoxxxoxxxoxx' },
      B: { k: 'x..x..x.x..x..x.', sn: '....x.x.....x.x.', tri: 'xoxxxoxxxoxxxoxx' } },
    { g: 'Brasil (MPB)', id: 'xote', n: 'Xote', bpm: 84, div: 4, sig: '4/4',
      A: { k: 'x.....x.x.......', sn: '....x.......x...', tri: 'xoxxxoxxxoxxxoxx' },
      B: { k: 'x.....x.x.....x.', sn: '....x.......x.o.', tri: 'xoxxxoxxxoxxxoxx' } },
    { g: 'Brasil (MPB)', id: 'ijexa', n: 'Ijexá (Gil, Caetano)', bpm: 94, div: 4, sig: '4/4',
      A: { k: 'x.......x.......', flo: '...x..x....x..x.', sh: 'x.xxx.x.x.xxx.x.', rim: 'x.x.x...x.x.x...' },
      B: { k: 'x.......x.......', flo: '...x..x....x..x.', sh: 'x.xxx.x.x.xxx.x.', tam: 'x.x.x...x.x.x...', sn: '....x.......x...' } },

    { g: 'Outros', id: 'reggae', n: 'Reggae (one drop)', bpm: 76, div: 4, sig: '4/4', swing: 0.15,
      A: { k: '........x.......', rim: '........x.......', hh: 'x.x.x.x.x.x.x.x.' },
      B: { k: '........x.......', sn: '........x.......', hh: 'xoxoxoxoxoxoxoxo', oh: '..............x.' } },
    { g: 'Outros', id: 'metro', n: 'Metrônomo', bpm: 80, div: 4, sig: '4/4', nofill: true,
      A: { cH: 'x...............', cL: '....x...x...x...' },
      B: { cH: 'x...............', cL: '..x.x.x.x.x.x.x.' } }
  ];

  /* ---------- Sons ---------- */
  let ac = null, out = null, noiseBuf = null;
  const ctx = () => {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ac = new C(); out = ac.createGain(); out.gain.value = vol; const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4; out.connect(comp); comp.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const env = (t, a, peak, dec) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); g.connect(out); return g; };
  const noise = (t, dur, type, freq, q, g) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; s.connect(f); f.connect(g); s.start(t); s.stop(t + dur + 0.05); };
  const osc = (t, type, f0, f1, dur, g) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6); o.connect(g); o.start(t); o.stop(t + dur + 0.05); };
  const tone = (t, v, f0, f1, dec, type) => osc(t, type || 'sine', f0, f1, dec, env(t, 0.003, v, dec));
  const SND = {
    k: (t, v) => { tone(t, v * 1.1, 140, 44, 0.42); osc(t, 'triangle', 900, 120, 0.02, env(t, 0.001, v * 0.25, 0.02)); },
    sn: (t, v) => { noise(t, 0.2, 'highpass', 1600, 0, env(t, 0.002, v * 0.55, 0.17)); tone(t, v * 0.35, 210, 160, 0.1, 'triangle'); },
    rim: (t, v) => { tone(t, v * 0.4, 1750, 1650, 0.035, 'square'); noise(t, 0.03, 'bandpass', 3000, 2, env(t, 0.001, v * 0.35, 0.03)); },
    cl: (t, v) => { [0, 0.011, 0.022].forEach((d, i) => noise(t + d, 0.02, 'bandpass', 1150, 1.2, env(t + d, 0.001, v * (i === 2 ? 0.6 : 0.35), i === 2 ? 0.16 : 0.012))); },
    hh: (t, v) => noise(t, 0.06, 'highpass', 7200, 0, env(t, 0.001, v * 0.28, 0.045)),
    oh: (t, v) => noise(t, 0.35, 'highpass', 6800, 0, env(t, 0.002, v * 0.24, 0.32)),
    ride: (t, v) => { noise(t, 0.6, 'bandpass', 8200, 1.4, env(t, 0.001, v * 0.18, 0.55)); [520, 812].forEach(f => osc(t, 'square', f, 0, 0.5, env(t, 0.001, v * 0.02, 0.5))); },
    cr: (t, v) => noise(t, 1.6, 'highpass', 4200, 0, env(t, 0.002, v * 0.32, 1.5)),
    sh: (t, v) => noise(t, 0.07, 'bandpass', 6500, 1.5, env(t, 0.012, v * 0.2, 0.05)),
    tb: (t, v) => { noise(t, 0.12, 'bandpass', 7500, 1, env(t, 0.001, v * 0.3, 0.11)); tone(t, v * 0.05, 3200, 0, 0.08, 'square'); },
    tam: (t, v) => tone(t, v * 0.32, 880, 820, 0.07, 'triangle'),
    tri: (t, v) => { const open = v > 0.8; tone(t, v * 0.12, 4600, 0, open ? 0.5 : 0.06, 'sine'); tone(t, v * 0.06, 6950, 0, open ? 0.35 : 0.05, 'sine'); },
    tom: (t, v) => tone(t, v * 0.8, 230, 150, 0.28),
    flo: (t, v) => tone(t, v * 0.9, 120, 78, 0.45),
    cH: (t, v) => tone(t, v * 0.45, 1800, 0, 0.05, 'square'),
    cL: (t, v) => tone(t, v * 0.35, 1100, 0, 0.04, 'square')
  };
  const VEL = { X: 1, x: 0.8, o: 0.35 };

  /* ---------- Estado ---------- */
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('estudio-bateria') || '{}'); } catch (e) {}
  let style = STYLES.find(s => s.id === saved.style) || STYLES[0];
  let part = 'A', vol = typeof saved.vol === 'number' ? saved.vol : 0.75, follow = saved.follow !== false;
  let playing = false, timer = null, step = 0, nextT = 0, cur = 'A', fillNext = false, crashNext = false, uiTimers = [];
  const save = () => { try { localStorage.setItem('estudio-bateria', JSON.stringify({ style: style.id, vol, follow })); } catch (e) {} };
  const bpmEl = document.getElementById(slot.dataset.bpm || '');
  const bpm = () => Math.max(30, Math.min(240, parseFloat(bpmEl && bpmEl.value) || style.bpm));
  const steps = () => style.A[Object.keys(style.A)[0]].length;
  const pattern = () => cur === 'fill' ? (style.fill || (steps() === 12 ? G12 : G16)) : style[cur];

  const GM = { k: 36, sn: 38, rim: 37, cl: 39, hh: 42, oh: 46, ride: 51, cr: 49, sh: 70, tb: 54, tam: 65, tri: 81, triM: 80, tom: 48, flo: 41, cH: 76, cL: 77 };
  const real = () => window.Som && Som.ok;
  function hit(ins, t, v) {
    if (real()) {
      let n = GM[ins]; if (ins === 'tri' && v < 0.9) n = GM.triM;
      Som.drum(n, t - ac.currentTime, 30 + v * 95); return;
    }
    if (SND[ins]) SND[ins](t, v);
  }
  function playStep(i, t) {
    const p = pattern();
    for (const ins in p) { const c = p[ins][i]; if (c && c !== '.') hit(ins, t, VEL[c] || 0.8); }
    if (i === 0 && crashNext) { hit('cr', t, 0.9); hit('k', t, 0.9); crashNext = false; }
    const delay = Math.max(0, (t - ac.currentTime) * 1000);
    // quem acompanha a levada (página de Composição) anda no mesmo relógio, passo a passo
    if (window.Bateria && Bateria.aoPasso) Bateria.aoPasso(i, delay / 1000, 1 / style.div, steps() / style.div);
    uiTimers.push(setTimeout(() => lights(i), delay));
  }
  function tick() {
    while (nextT < ac.currentTime + 0.12) {
      const dur = 60 / bpm() / style.div;
      const sw = (style.swing && style.div === 4 && step % 2 === 1) ? style.swing * dur : 0;
      playStep(step, nextT + sw);
      nextT += dur; step++;
      if (step >= steps()) {
        step = 0;
        if (cur === 'fill') { cur = part; crashNext = true; }
        else if (fillNext && !style.nofill) { cur = 'fill'; fillNext = false; }
        else cur = part;
        paint();
      }
    }
  }
  function start() {
    if (!ctx()) return;
    playing = true; step = 0; cur = part; nextT = ac.currentTime + 0.08; crashNext = false;
    tick(); timer = setInterval(tick, 25); paint();
  }
  function stop() {
    playing = false; clearInterval(timer); timer = null; uiTimers.forEach(clearTimeout); uiTimers = []; fillNext = false; lights(-1); paint();
  }

  /* ---------- Interface ---------- */
  const css = document.createElement('style');
  css.textContent = `
.dr{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:2px 0 8px;font-family:Inter,system-ui,sans-serif}
.dr *{box-sizing:border-box}
.dr-box{display:flex;align-items:center;gap:8px;background:#080b17;border:1px solid #262f50;border-radius:12px;padding:5px 10px;min-height:36px;font-size:12px;color:#94a3b8}
.dr-lab{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#94a3b8}
.dr select{font:inherit;font-size:12.5px;font-weight:700;color:#9fd3f7;background:transparent;border:0;border-radius:6px;padding:2px 4px;width:auto;max-width:210px;cursor:pointer}
.dr select option,.dr select optgroup{background:#0f1425;color:#f1f5f9}
.dr-sig{font-family:'JetBrains Mono',monospace;font-size:11px;color:#64748b;white-space:nowrap}
.dr-btn{font:inherit;font-size:12.5px;font-weight:700;min-height:36px;padding:5px 12px;border-radius:12px;border:1px solid #3a4570;background:#080b17;color:#e2e8f0;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dr-btn:hover{background:#1a2140}
.dr-btn:focus-visible,.dr select:focus-visible,.dr input:focus-visible{outline:2px solid #7cc8ee;outline-offset:2px}
.dr-play{background:linear-gradient(100deg,#6bb4f0,#34d3b4);border-color:transparent;color:#080b17;min-width:104px;justify-content:center}
.dr-play:hover{background:linear-gradient(100deg,#8ac6f7,#5fe3c9)}
.dr-play[aria-pressed=true]{background:rgba(244,63,94,.2);border-color:rgba(244,63,94,.45);color:#fda4af}
.dr-seg{display:inline-flex;border:1px solid #3a4570;border-radius:12px;overflow:hidden}
.dr-seg button{font:inherit;font-size:12px;font-weight:700;min-height:34px;padding:4px 10px;border:0;background:#080b17;color:#cbd5e1;cursor:pointer}
.dr-seg button+button{border-left:1px solid #3a4570}
.dr-seg button[aria-pressed=true]{background:rgba(82,196,212,.22);color:#a5e6ea}
.dr-fill[aria-pressed=true]{border-color:rgba(134,131,248,.5);color:#bcbaff;background:rgba(134,131,248,.12)}
.dr-steps{display:flex;gap:3px;align-items:center}
.dr-steps i{width:7px;height:14px;border-radius:3px;background:#262f50;display:block}
.dr-steps i.beat{background:#3a4570}
.dr-steps i.on{background:#f2b92f;box-shadow:0 0 8px rgba(242,185,47,.6)}
.dr-steps.fill i.on{background:#8f8bff;box-shadow:0 0 8px rgba(143,139,255,.6)}
.dr input[type=range]{width:60px;accent-color:#4cc3cf}
.dr-chk{display:flex;align-items:center;gap:6px;font-size:12px;color:#cbd5e1;cursor:pointer}
.dr-chk input{accent-color:#4cc3cf;width:15px;height:15px}
@media(max-width:700px){.dr-sig,.dr-steps{display:none}.dr select{max-width:150px}}`;
  document.head.appendChild(css);

  const groups = [...new Set(STYLES.map(s => s.g))];
  slot.innerHTML = `<div class="dr" role="group" aria-label="Bateria">
    <div class="dr-box"><span class="dr-lab"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="9" rx="9" ry="3.5"/><path d="M3 9v6c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5V9M7 3l4 5M17 3l-4 5"/></svg>Bateria</span>
      <select class="dr-style" aria-label="Estilo da levada">${groups.map(g => `<optgroup label="${g}">${STYLES.filter(s => s.g === g).map(s => `<option value="${s.id}">${s.n}</option>`).join('')}</optgroup>`).join('')}</select>
      <span class="dr-sig"></span></div>
    <button type="button" class="dr-btn dr-play" aria-pressed="false">▶ Levada</button>
    <div class="dr-seg" role="group" aria-label="Parte"><button type="button" data-part="A" aria-pressed="true">Verso</button><button type="button" data-part="B" aria-pressed="false">Refrão</button></div>
    <button type="button" class="dr-btn dr-fill" aria-pressed="false" title="Toca uma virada no próximo compasso e volta com prato">Virada</button>
    <div class="dr-box dr-steps" aria-hidden="true"></div>
    <label class="dr-box"><span>Vol.</span><input class="dr-vol" type="range" min="0" max="100" aria-label="Volume da bateria"></label>
    <label class="dr-box dr-chk"><input class="dr-follow" type="checkbox"> BPM do estilo</label>
  </div>`;
  const $ = s => slot.querySelector(s);
  const selEl = $('.dr-style'), playEl = $('.dr-play'), fillEl = $('.dr-fill'), stepsEl = $('.dr-steps');

  function buildLights() {
    const n = steps(), per = style.div;
    stepsEl.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i % per === 0 ? 'beat' : ''}"></i>`).join('');
  }
  function lights(i) {
    stepsEl.querySelectorAll('i').forEach((el, j) => el.classList.toggle('on', j === i));
    stepsEl.classList.toggle('fill', cur === 'fill');
  }
  function paint() {
    playEl.setAttribute('aria-pressed', String(playing));
    playEl.textContent = playing ? '■ Parar' : '▶ Levada';
    slot.querySelectorAll('[data-part]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.part === part)));
    fillEl.setAttribute('aria-pressed', String(fillNext || cur === 'fill'));
    fillEl.disabled = !!style.nofill;
  }
  function setBpm(v) {
    if (!bpmEl) return;
    if (+bpmEl.max && v > +bpmEl.max) bpmEl.max = String(v);
    if (+bpmEl.min && v < +bpmEl.min) bpmEl.min = String(v);
    bpmEl.value = String(v); bpmEl.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const KIT = { swing: 'jazz', 'jazz-waltz': 'jazz', 'jazz-balada': 'brush', bossa: 'brush', 'samba-cancao': 'brush', dance: 'eletronico', 'rnb90': 'room', neosoul: 'room', funk: 'room', 'pop-rock': 'power', shout: 'power' };
  const applyKit = () => { if (real()) { Som.setKit(KIT[style.id] || 'standard'); Som.setDrumVolume(Math.round(vol * 100)); } };
  if (window.Som) Som.on(s => { if (s.status === 'ready') applyKit(); });
  function choose(id) {
    style = STYLES.find(s => s.id === id) || STYLES[0];
    applyKit();
    selEl.value = style.id; $('.dr-sig').textContent = style.sig + ' · ' + style.bpm + ' bpm';
    if (cur === 'fill') cur = part;
    if (playing) { step = 0; cur = part; nextT = Math.max(nextT, ac.currentTime + 0.05); }
    buildLights(); lights(-1); paint();
    if (follow) setBpm(style.bpm);
    save();
  }

  selEl.addEventListener('change', e => choose(e.target.value));
  playEl.addEventListener('click', () => playing ? stop() : start());
  slot.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => { part = b.dataset.part; if (!playing) cur = part; paint(); }));
  addEventListener('message', e => { const d = e.data; if (d && d.app === 'harmonia' && d.stopDrums && playing) stop(); });
  fillEl.addEventListener('click', () => { if (!playing) { start(); } fillNext = true; paint(); });
  $('.dr-vol').value = Math.round(vol * 100);
  $('.dr-vol').addEventListener('input', e => { vol = +e.target.value / 100; if (out) out.gain.value = vol; if (real()) Som.setDrumVolume(Math.round(vol * 100)); save(); });
  $('.dr-follow').checked = follow;
  $('.dr-follow').addEventListener('change', e => { follow = e.target.checked; if (follow) setBpm(style.bpm); save(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });

  choose(style.id);
  window.Bateria = {
    start() { if (!playing) start(); },
    stop() { if (playing) stop(); },
    choose(id) { if (STYLES.some(s => s.id === id)) choose(id); },
    aoPasso: null,
    get id() { return style.id; },
    get sig() { return style.sig; },
    get playing() { return playing; }
  };
})();

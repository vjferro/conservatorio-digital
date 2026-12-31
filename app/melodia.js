/* Conservatório Digital: área de Melodia (interface) */
(function () {
  const M = window.MT, D = window.MD;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TONS = M.TONS;
  const optTons = sel => TONS.map(t => `<option value="${t}"${t === sel ? ' selected' : ''}>${t}</option>`).join('');

  let st = { tom: 'C', est: '', esc: 'jonio', oit: 1, rit: 0.5, comAc: true, dedTom: 'C', arpTom: 'C', arpQ: '7M', arpP: 'fund1', ornTom: 'C', frTom: 'C', frL: 'guias', labTom: 'C', labP: 'blues', labDr: true, labAlt: false };
  try { Object.assign(st, JSON.parse(localStorage.getItem('melodia-v1') || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem('melodia-v1', JSON.stringify(st)); } catch (e) {} };

  /* ---------------- som ---------------- */
  let ac = null, master = null;
  function actx() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = dock.vol; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; }
  function synth(midi, delay, dur, vel) {
    const a = actx(); if (!a) return; const t = a.currentTime + delay; const f = 440 * Math.pow(2, (midi - 69) / 12); const v = 0.25 * vel / 127;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
    const o1 = a.createOscillator(); o1.type = 'sine'; o1.frequency.value = f; const o2 = a.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2.001; const g2 = a.createGain(); g2.gain.value = 0.18;
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(master); for (const o of [o1, o2]) { o.start(t); o.stop(t + dur + 0.3); }
  }
  function soar(midi, delay, dur, vel = 92) { if (window.Som && Som.ok) Som.play(midi, delay, dur, vel); else synth(midi, delay, dur, vel); }
  const bpm = () => +$('dk-bpm').value || 90;
  let timers = [];
  function parar() { timers.forEach(clearTimeout); timers = []; document.querySelectorAll('.nt.on').forEach(e => e.classList.remove('on')); if (window.Som && Som.ok) Som.stopAll(); }
  // evs: [{midi, at (tempos), dur (tempos), vel, el (elemento a acender), lh}]
  function tocar(evs, ctxDock) {
    parar(); labStop(); actx(); if (ctxDock) showDock(ctxDock);
    const b = 60 / bpm();
    for (const e of evs) {
      if (e.midi == null) continue;
      const d = 0.06 + e.at * b; soar(e.midi, d, Math.max(0.1, e.dur * b * (e.lh ? 1 : 0.95)), e.vel || (e.lh ? 70 : 96));
      if (!e.lh) timers.push(setTimeout(() => { hit(e.midi); if (e.el) { document.querySelectorAll('.nt.on').forEach(x => x.classList.remove('on')); e.el.classList.add('on'); } }, d * 1000));
    }
    const fim = Math.max(0, ...evs.map(e => e.at + e.dur)) * b * 1000 + 400;
    timers.push(setTimeout(() => document.querySelectorAll('.nt.on').forEach(x => x.classList.remove('on')), fim));
  }

  /* ---------------- teoria auxiliar ---------------- */
  const baseMidi = t => { const pc = M.pcOf(t); return pc <= 4 ? 60 + pc : 48 + pc; };
  const midiDe = (t, g, oct = 0) => baseMidi(t) + 12 * oct + M.grau(g).semis;
  function rotuloGrau(q, semis) {
    q = q || '';
    const dim = q.includes('°'), menor = /^m(?!aj)/.test(q) || dim;
    switch (semis) {
      case 0: return '1'; case 1: return 'b9'; case 2: return '9'; case 3: return menor ? 'b3' : '#9'; case 4: return '3';
      case 5: return /sus/.test(q) ? '4' : '11'; case 6: return (dim || /b5/.test(q)) ? 'b5' : '#11'; case 7: return '5';
      case 8: return /#5|\+/.test(q) ? '#5' : 'b13'; case 9: return dim && q.includes('7') ? 'bb7' : (/6/.test(q) ? '6' : '13');
      case 10: return 'b7'; case 11: return '7';
    }
    return '';
  }
  function acorde(t, grauRaiz, q) {
    const raiz = M.nota(t, grauRaiz); const A = M.ACORDES[q] || M.ACORDES['7M'];
    const pcs = A.g.map(g => (M.pcOf(raiz) + M.grau(g).semis) % 12);
    let r = 36 + M.pcOf(raiz); if (r < 40) r += 12;
    const lh = [r]; const tones = A.g.filter(g => g !== '1' && !(g === '5' && A.g.length >= 4));
    for (const g of tones) { let m = r + M.grau(g).semis; while (m < 52) m += 12; while (m > 66) m -= 12; lh.push(m); }
    return { raiz, q, sym: raiz + q, pcs, lh: [...new Set(lh)].sort((a, b) => a - b) };
  }
  const semisRel = (raiz, name) => (M.pcOf(name) - M.pcOf(raiz) + 12) % 12;
  const FIG = d => ({ 0.125: 'fusa', 0.25: 'semicolcheia', 0.5: 'colcheia', 0.75: 'colcheia pontuada', 1: 'semínima', 1.5: 'semínima pontuada', 2: 'mínima', 3: 'mínima pontuada', 4: 'semibreve' }[d] || (d + ' tempos'));

  /* ---------------- teclados ---------------- */
  // notes: [{midi, txt, c}]  c: rh lh ct tn av ap
  function kbd(notes, lo, hi, label) {
    if (notes.length) { lo = Math.min(lo, ...notes.map(n => n.midi)); hi = Math.max(hi, ...notes.map(n => n.midi)); }
    while (M.isBlack(lo)) lo--; while (M.isBlack(hi)) hi++;
    const W = 20, H = 92, BW = 12, BH = 57; const wh = []; for (let m = lo; m <= hi; m++) if (!M.isBlack(m)) wh.push(m);
    const xw = {}; wh.forEach((m, i) => xw[m] = i * W); const width = wh.length * W;
    let s = `<svg class="kb" viewBox="-1 -1 ${width + 2} ${H + 16}" role="img" aria-label="${esc(label || 'Teclado')}">`;
    for (const m of wh) { s += `<rect class="w" x="${xw[m]}" y="0" width="${W}" height="${H}" rx="2"/>`; if (m % 12 === 0) { const o = m / 12 - 1; s += `<text class="oct${o === 4 ? ' c4' : ''}" x="${xw[m] + W / 2}" y="${H + 11}">C${o}</text>`; } }
    const bx = m => xw[m - 1] + W - BW / 2;
    for (let m = lo; m <= hi; m++) if (M.isBlack(m) && xw[m - 1] !== undefined) s += `<rect class="b" x="${bx(m)}" y="0" width="${BW}" height="${BH}" rx="1.5"/>`;
    const seen = {};
    for (const n of notes) {
      const b = M.isBlack(n.midi); const cx = b ? bx(n.midi) + BW / 2 : xw[n.midi] + W / 2; let cy = b ? BH - 11 : H - 13;
      seen[n.midi] = (seen[n.midi] || 0) + 1; if (seen[n.midi] > 1) cy -= 19 * (seen[n.midi] - 1);
      const t = String(n.txt ?? ''); const fs = t.length >= 3 ? 6.4 : t.length === 2 ? 7.6 : 9;
      s += `<circle class="${n.c}d" cx="${cx}" cy="${cy}" r="${b ? 7.6 : 8.6}"/><text class="dl" x="${cx}" y="${cy + 0.5}" font-size="${fs}">${esc(t)}</text>`;
    }
    return s + '</svg>';
  }

  /* ---------------- teclado mestre (rodapé) ---------------- */
  let dock = { timbre: 'pianopad', bpm: 90, vol: 0.8, min: false, cur: null };
  try { const sv = localStorage.getItem('melodia-dock'); if (sv) Object.assign(dock, JSON.parse(sv)); else if (innerWidth < 700) dock.min = true; } catch (e) {}
  const dsave = () => { try { localStorage.setItem('melodia-dock', JSON.stringify({ timbre: dock.timbre, bpm: dock.bpm, vol: dock.vol, min: dock.min })); } catch (e) {} };
  const pcName = l => String(l).replace(/-?\d+$/, '');
  function bigKeyboard(ctx) {
    const notes = ctx ? ctx.notes : [];
    let lo = 36, hi = 84; for (const n of notes) { lo = Math.min(lo, n.midi); hi = Math.max(hi, n.midi); }
    while (M.isBlack(lo)) lo--; while (M.isBlack(hi)) hi++;
    const on = {}; for (const n of notes) if (!on[n.midi]) on[n.midi] = n;
    const W = 40, H = 180, BW = 24, BH = 112; const wh = []; for (let m = lo; m <= hi; m++) if (!M.isBlack(m)) wh.push(m);
    const xw = {}; wh.forEach((m, i) => xw[m] = i * W); const width = wh.length * W;
    let s = `<svg class="mkb" viewBox="0 30 ${width} ${H - 30}" role="img" aria-label="Teclado mestre${ctx ? ': ' + esc(ctx.sym) : ''}">`;
    for (const m of wh) { const n = on[m]; s += `<rect class="k w${n ? ' ' + n.c : ''}" data-m="${m}" x="${xw[m] + 1}" y="1" width="${W - 2}" height="${H - 2}" rx="5"/>`;
      if (n) s += `<text class="kn on" x="${xw[m] + W / 2}" y="${H - 34}">${esc(pcName(n.label))}</text><text class="kd on" x="${xw[m] + W / 2}" y="${H - 16}">${esc(n.deg)}</text>`;
      else if (m % 12 === 0) s += `<text class="kn" x="${xw[m] + W / 2}" y="${H - 16}">C${m / 12 - 1}</text>`; }
    const bx = m => xw[m - 1] + W - BW / 2;
    for (let m = lo; m <= hi; m++) if (M.isBlack(m) && xw[m - 1] !== undefined) { const n = on[m];
      s += `<rect class="k b${n ? ' ' + n.c : ''}" data-m="${m}" x="${bx(m)}" y="1" width="${BW}" height="${BH}" rx="4"/>`;
      if (n) s += `<text class="kn on bk" x="${bx(m) + BW / 2}" y="${BH - 30}">${esc(pcName(n.label))}</text><text class="kd on bk" x="${bx(m) + BW / 2}" y="${BH - 14}">${esc(n.deg)}</text>`; }
    return s + '</svg>';
  }
  function showDock(ctx) {
    dock.cur = ctx; $('dk-sym').textContent = ctx ? ctx.sym : 'Escolha uma escala';
    $('dk-fn').textContent = ctx ? (ctx.fn || '') : 'Toque qualquer exemplo';
    const seen = new Set();
    $('dk-deg').innerHTML = ctx ? ctx.notes.filter(n => { const k = pcName(n.label) + n.deg + n.c; if (seen.has(k)) return false; seen.add(k); return true; }).map(n => `<span class="dg ${n.c}">${esc(pcName(n.label))} (${esc(n.deg)})</span>`).join('') : '';
    $('dk-kb').innerHTML = bigKeyboard(ctx);
    const cs = new Set(ctx ? ctx.notes.map(n => n.c) : []); const leg = document.querySelector('.dk-leg');
    if (leg) leg.innerHTML = (cs.has('lh') ? '<span><i class="sq lh"></i>Mão Esq.</span><span><i class="sq rh"></i>Mão Dir.</span>' : cs.has('rh') && !cs.has('ct') ? '<span><i class="sq rh"></i>Mão Dir.</span>' : '<span><i class="sq rh"></i>Acorde</span><span><i class="sq tn"></i>Tensão</span>' + (cs.has('av') ? '<span><i class="sq av"></i>Evitar</span>' : ''));
  }
  // modo Praticar (midi.js): nota por nota, subindo e descendo
  window.MidiSeq = {
    montar(op, suave) {
      if (!suave) { parar(); labStop(); } const c = dock.cur; if (!c || !c.notes.length) return null;
      const vistas = new Set(), n = c.notes.filter(x => x.c !== 'lh' && !vistas.has(x.midi) && vistas.add(x.midi)).sort((a, b) => a.midi - b.midi); if (!n.length) return null;
      return { itens: n.concat(n.slice(0, -1).reverse()).map(x => ({ sym: pcName(x.label) + (x.deg ? ' (' + x.deg + ')' : ''), alvo: [x.midi] })), ini: 0 };
    }
  };
  function hit(m) { const k = $('dk-kb').querySelector(`[data-m="${m}"]`); if (k) { k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 220); } }
  $('dk-timbre').value = dock.timbre; $('dk-bpm').value = dock.bpm; $('dk-bpmv').textContent = dock.bpm; $('dk-vol').value = Math.round(dock.vol * 100);
  document.documentElement.classList.toggle('dock-min', dock.min); $('dk-min').setAttribute('aria-expanded', String(!dock.min));
  $('dk-timbre').addEventListener('change', e => { dock.timbre = e.target.value; dsave(); });
  $('dk-bpm').addEventListener('input', e => { dock.bpm = +e.target.value; $('dk-bpmv').textContent = dock.bpm; dsave(); });
  $('dk-vol').addEventListener('input', e => { dock.vol = +e.target.value / 100; if (master) master.gain.value = dock.vol; if (window.Som) Som.setInstVolume(+e.target.value); dsave(); });
  $('dk-min').addEventListener('click', () => { dock.min = !dock.min; document.documentElement.classList.toggle('dock-min', dock.min); $('dk-min').setAttribute('aria-expanded', String(!dock.min)); dsave(); });
  $('dk-play').addEventListener('click', () => { if (dock.cur && dock.cur.replay) dock.cur.replay(); });
  $('dk-kb').addEventListener('pointerdown', e => { const k = e.target.closest('[data-m]'); if (!k) return; soar(+k.dataset.m, 0, 1.2, 96); k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 180); });

  /* ================= ESCALAS ================= */
  const ESTILOS = [['', 'Todos'], ['Jazz', 'Jazz'], ['Blues', 'Blues'], ['Gospel', 'Gospel'], ['Soul|R&B|Funk', 'Soul, R&B e funk'], ['Neo-soul', 'Neo-soul'], ['MPB|Baião|Xote|Forró|Afro', 'MPB e Brasil'], ['Pop|Worship|Rock|Country', 'Pop, worship e rock'], ['Erudito|Flamenco|Impressionismo|Trilha|Fusion|Música judaica', 'Erudito e outros']];
  const escala = id => M.ESCALAS.find(e => e.id === id) || M.ESCALAS[0];
  function pcsDe(t, g) { return new Set(g.map(x => (M.pcOf(t) + M.grau(x).semis) % 12)); }
  function parentes(e, t) {
    const alvo = pcsDe(t, e.g); const out = [];
    for (const o of M.ESCALAS) { if (o.id === e.id || o.g.length !== e.g.length) continue;
      for (const t2 of TONS) { const p = pcsDe(t2, o.g); if (p.size === alvo.size && [...p].every(x => alvo.has(x))) { out.push(`${t2} ${o.n}`); break; } } }
    return [...new Set(out)].slice(0, 5);
  }
  function funcaoNota(e, g) { // relação com o acorde de referência da escala
    const A = M.ACORDES[e.ac] || M.ACORDES['7M']; const s = M.grau(g).semis % 12;
    const ac = A.g.map(x => M.grau(x).semis % 12);
    if (ac.includes(s)) return ['ct', 'nota do acorde'];
    if (e.ev.includes(g)) return ['av', 'evitar em nota longa'];
    return ['tn', 'tensão'];
  }
  function padrao(tipo, S) {
    const n = S.length, out = [];
    if (tipo === 'updown') return S.concat(S.slice(0, -1).reverse());
    if (tipo === 'tercas') { for (let i = 0; i + 2 < n; i++) out.push(S[i], S[i + 2]); return out; }
    if (tipo === 'g3') { for (let i = 0; i + 2 < n; i++) out.push(S[i], S[i + 1], S[i + 2]); return out; }
    if (tipo === 'g4') { for (let i = 0; i + 3 < n; i++) out.push(S[i], S[i + 1], S[i + 2], S[i + 3]); return out; }
    if (tipo === '1235') { for (let i = 0; i + 4 < n; i++) out.push(S[i], S[i + 1], S[i + 2], S[i + 4]); return out; }
    if (tipo === 'arp') { for (let i = 0; i + 6 < n; i++) out.push(S[i], S[i + 2], S[i + 4], S[i + 6]); return out; }
    return S;
  }
  const PADROES = [['updown', 'Subir e descer'], ['tercas', 'Em 3ªs'], ['g3', 'Grupos de 3'], ['g4', 'Grupos de 4'], ['1235', 'Padrão 1-2-3-5'], ['arp', 'Arpejos diatônicos']];

  function renderEscalas() {
    const v = $('view-escalas');
    const lista = M.ESCALAS.filter(e => !st.est || e.est.some(x => new RegExp('^(' + st.est + ')$').test(x)));
    if (!lista.some(e => e.id === st.esc) && lista[0]) st.esc = lista[0].id;
    const e = escala(st.esc), t = st.tom;
    const S1 = M.notasEscala(t, e.g, baseMidi(t), 1);
    const S = M.notasEscala(t, e.g, baseMidi(t), st.oit);
    const md = (e.id === 'jonio' && M.MAIOR_DED[t]) ? M.MAIOR_DED[t][0].split('').map(Number) : M.dedMD(S1.map(n => n.midi));
    const me = (e.id === 'jonio' && M.MAIOR_DED[t]) ? M.MAIOR_DED[t][1].split('').map(Number) : M.dedME(S1.map(n => n.midi - 12));
    const fams = M.FAMILIAS.filter(f => lista.some(x => x.fam === f));
    const ac = acorde(t, '1', e.ac);
    v.innerHTML = `
      <form class="panel" onsubmit="return false">
        <div class="field"><label for="e-tom">Tom</label><select id="e-tom">${optTons(t)}</select></div>
        <div class="field"><label for="e-oit">Extensão</label><select id="e-oit"><option value="1">1 oitava</option><option value="2">2 oitavas</option></select></div>
        <div class="field"><label for="e-rit">Figura</label><select id="e-rit"><option value="1">semínimas</option><option value="0.5">colcheias</option><option value="0.3333333333">tercinas</option><option value="0.25">semicolcheias</option></select></div>
        <label class="check"><input type="checkbox" id="e-ac"${st.comAc ? ' checked' : ''}> Tocar com o acorde (${esc(ac.sym)})</label>
      </form>
      <div class="chips" id="e-est">${ESTILOS.map(([k, n]) => `<button type="button" class="chip" data-est="${esc(k)}" aria-pressed="${st.est === k}">${n}</button>`).join('')}</div>
      ${fams.map(f => `<h3 class="fam">${esc(f)}</h3><div class="lindex">${lista.filter(x => x.fam === f).map(x => `<button type="button" class="lcard" data-esc="${x.id}" aria-pressed="${x.id === e.id}"><span class="lnum">${x.g.length}</span><span class="ltitle">${esc(x.n)}</span><span class="lmeta">${esc(x.est.join(' · '))}</span></button>`).join('')}</div>`).join('')}
      <div class="lhead"><h2>${esc(t)} ${esc(e.n)}</h2><div class="tagrow">${e.est.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div></div>
      <section class="summary"><div class="big">${esc(t)}</div><div class="meta"><div><b>Fórmula:</b> ${e.g.join(' ')}</div><div class="tones">${S1.slice(0, -1).map(n => `${esc(n.name)} <small style="color:var(--muted)">${esc(n.deg)}</small>`).join('&nbsp;&nbsp; ')}</div></div></section>
      <div class="lgrid">
        <div class="card"><div class="card-head"><h3>Mapa no teclado</h3><button type="button" class="btn" id="e-play">▶ Subir e descer</button></div>
          ${kbd(S1.map(n => ({ midi: n.midi, txt: n.deg, c: funcaoNota(e, n.deg)[0] })), baseMidi(t) - 2, baseMidi(t) + 14, t + ' ' + e.n)}
          <div class="legend"><span><span class="dot ct"></span>nota do acorde ${esc(ac.sym)}</span><span><span class="dot tn"></span>tensão</span>${e.ev.length ? '<span><span class="dot av"></span>evitar em nota longa</span>' : ''}</div>
          <div class="tw"><table><thead><tr><th>Nota</th><th>Grau</th><th>Função</th><th>Dedo MD</th><th>Dedo ME</th></tr></thead><tbody>
          ${S1.map((n, i) => `<tr><td class="mono">${esc(n.label)}</td><td class="mono">${esc(n.deg)}</td><td>${funcaoNota(e, n.deg)[1]}</td><td class="mono">${md[i] ?? ''}</td><td class="mono">${me[i] ?? ''}</td></tr>`).join('')}
          </tbody></table></div>
          <p class="fing">${e.id === 'jonio' ? 'Dedilhado consagrado das escalas maiores.' : 'Dedilhado sugerido pela regra: polegar fora das teclas pretas e passagem depois do 3 ou do 4.'} ME na oitava de baixo, subindo.</p>
        </div>
        <div class="lbox">
          <h4>Onde usar</h4><p>${esc(e.uso)}</p>
          <h4>Nota característica</h4><p>${esc(e.cor)}</p>
          <h4>Notas de cuidado</h4><p>${e.ev.length ? esc(e.ev.join(', ') + ': soam como choque se ficarem longas sobre o acorde ' + ac.sym + '.') : 'Nenhuma: todas as notas servem como apoio.'}</p>
          <h4>Como estudar</h4><p>${esc(e.dica)}</p>
          <h4>Mesmas notas que</h4><p>${parentes(e, t).map(esc).join('; ') || 'Escala única neste conjunto.'}</p>
        </div>
      </div>
      <div class="card"><div class="card-head"><div><h3>Padrões melódicos</h3><p class="why">Padrões treinam os dedos e viram vocabulário de improviso. Toque com o metrônomo e depois sobre a bateria.</p></div></div>
        <div class="chips" id="e-pad">${PADROES.filter(p => p[0] !== 'arp' || e.g.length === 7).map(([k, n]) => `<button type="button" class="chip" data-pad="${k}">▶ ${n}</button>`).join('')}</div>
        <div class="seq" id="e-seq"></div>
      </div>`;
    $('e-oit').value = String(st.oit); $('e-rit').value = String(st.rit);
    $('e-tom').onchange = ev => { st.tom = ev.target.value; save(); renderEscalas(); };
    $('e-oit').onchange = ev => { st.oit = +ev.target.value; save(); renderEscalas(); };
    $('e-rit').onchange = ev => { st.rit = +ev.target.value; save(); };
    $('e-ac').onchange = ev => { st.comAc = ev.target.checked; save(); };
    $('e-est').onclick = ev => { const b = ev.target.closest('[data-est]'); if (!b) return; st.est = b.dataset.est; save(); renderEscalas(); };
    v.querySelectorAll('[data-esc]').forEach(b => b.onclick = () => { st.esc = b.dataset.esc; save(); renderEscalas(); document.querySelector('#view-escalas .lhead').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    const ctxDock = notas => ({ sym: t + ' ' + e.n, fn: 'Fórmula ' + e.g.join(' '), notes: S.map(n => ({ midi: n.midi, label: n.label, deg: n.deg, c: funcaoNota(e, n.deg)[0] })).concat(ac.lh.map(m => ({ midi: m, label: '', deg: '', c: 'lh' })).filter(() => false)), replay: notas });
    const tocarSeq = (seq, el) => {
      const r = st.rit; let at = 0; const evs = [];
      $('e-seq').innerHTML = seq.map((n, i) => `<span class="nt" data-i="${i}">${esc(n.name)}<small>${esc(n.deg)}</small></span>`).join('');
      const els = [...$('e-seq').querySelectorAll('.nt')];
      seq.forEach((n, i) => { evs.push({ midi: n.midi, at, dur: r, el: els[i] }); at += r; });
      if (st.comAc) { for (let b = 0; b < at; b += 4) for (const m of ac.lh) evs.push({ midi: m, at: b, dur: Math.min(4, at - b), lh: true }); }
      tocar(evs, ctxDock(() => tocarSeq(seq)));
    };
    $('e-play').onclick = () => tocarSeq(padrao('updown', S));
    $('e-pad').onclick = ev => { const b = ev.target.closest('[data-pad]'); if (b) tocarSeq(padrao(b.dataset.pad, S)); };
    showDock(ctxDock(() => tocarSeq(padrao('updown', S))));
  }

  /* ================= DEDILHADOS ================= */
  const EXERC = [
    { t: 'Passagem do polegar', how: 'MD: toque 1-2-3 e passe o polegar por baixo para a 4ª nota, sem mexer o braço. Depois 1-2-3-4 e polegar na 5ª. Repita no tom escolhido.', seq: (S) => [S[0], S[1], S[2], S[3], S[2], S[1], S[0], S[1], S[2], S[3], S[4], S[3], S[2], S[1], S[0]], bpm: '60 bpm em colcheias' },
    { t: 'Escala em ritmo pontuado', how: 'Toque a escala longo-curto e depois curto-longo. Isso firma a passagem do polegar e iguala os dedos.', pont: true, seq: (S) => S.concat(S.slice(0, -1).reverse()), bpm: '70 bpm' },
    { t: 'Escala em 3ªs', how: 'Notas da escala de 3ª em 3ª (1-3, 2-4, 3-5...). Mantém a mão em posição e treina saltos pequenos.', seq: (S) => padrao('tercas', S), bpm: '72 bpm em colcheias' },
    { t: 'Grupos de 4 com acento', how: 'Acentue a primeira de cada grupo de 4. Treina controle de dinâmica e regularidade.', acento: 4, seq: (S) => padrao('g4', S), bpm: '80 bpm em semicolcheias (comece em 60)' },
    { t: 'Ciclo de 4ªs nos 12 tons', how: 'Comece no tom escolhido e siga por quartas (de C vai para F, Bb, Eb...), uma oitava de escala maior cada, sem parar o metrônomo. Plano: 60 bpm em colcheias; suba 4 bpm por semana até 120.', ciclo: true, bpm: '60 a 120 bpm' }
  ];
  function renderDed() {
    const v = $('view-dedilhados'), t = st.dedTom;
    const S = M.notasEscala(t, M.ESCALAS[0].g, baseMidi(t), 1); const [mdS, meS] = M.MAIOR_DED[t];
    const md = mdS.split('').map(Number), me = meS.split('').map(Number);
    const meNotes = S.map(n => ({ ...n, midi: n.midi - 12 }));
    const quarto = (arr, ded) => arr.filter((n, i) => ded[i] === 4).map(n => n.name).filter((x, i, a) => a.indexOf(x) === i).join(', ');
    const hm = M.ESCALAS.find(x => x.id === 'harmonica');
    v.innerHTML = `
      <div class="lgrid">
        <div class="lbox"><h4>Regras de ouro</h4><ul>
          <li>Polegar nunca em tecla preta (só quando não houver outro jeito).</li>
          <li>A mão trabalha em grupos de 3 e 4 dedos: 1-2-3 e 1-2-3-4.</li>
          <li>MD subindo: o polegar passa por baixo depois do 3 ou do 4. ME subindo: o 3 ou o 4 cruza por cima do polegar.</li>
          <li>O 4º dedo cai uma vez por oitava: decore em qual nota (tabela abaixo). Isso resolve qualquer escala.</li>
          <li>Pulso solto e cotovelo levando a mão: o braço desliza, os dedos não se esticam.</li>
          <li>Estude devagar com metrônomo; velocidade é consequência da regularidade.</li></ul></div>
        <div class="card"><div class="card-head"><div><h3>${esc(t)} maior: as duas mãos</h3><p class="why">Números nos círculos = dedos. ME em azul-violeta (oitava de baixo), MD em amarelo.</p></div>
          <div class="btns"><button type="button" class="btn" id="d-play">▶ Mãos juntas</button></div></div>
          <form class="panel" onsubmit="return false"><div class="field"><label for="d-tom">Tom</label><select id="d-tom">${optTons(t)}</select></div></form>
          ${kbd(S.map((n, i) => ({ midi: n.midi, txt: md[i], c: 'rh' })).concat(meNotes.map((n, i) => ({ midi: n.midi, txt: me[i], c: 'lh' }))), baseMidi(t) - 14, baseMidi(t) + 13, t + ' maior com dedilhado')}
          <div class="notes"><span class="hand rh">MD</span><span class="nl">${S.map((n, i) => `<span>${esc(n.name)}<small>${md[i]}</small></span>`).join('')}</span><span class="hand lh">ME</span><span class="nl">${meNotes.map((n, i) => `<span>${esc(n.name)}<small>${me[i]}</small></span>`).join('')}</span></div>
        </div>
      </div>
      <h3 class="fam">Escalas maiores: dedilhado consagrado</h3>
      <div class="tw"><table><thead><tr><th>Tom</th><th>Notas</th><th>MD (sobe)</th><th>ME (sobe)</th><th>4º dedo MD</th><th>4º dedo ME</th></tr></thead><tbody>
      ${TONS.map(k => { const s = M.notasEscala(k, M.ESCALAS[0].g, baseMidi(k), 1); const [a, b] = M.MAIOR_DED[k]; return `<tr><td class="mono"><b>${k}</b></td><td class="mono">${s.slice(0, -1).map(n => n.name).join(' ')}</td><td class="mono">${a.split('').join(' ')}</td><td class="mono">${b.split('').join(' ')}</td><td class="mono">${quarto(s, a.split('').map(Number))}</td><td class="mono">${quarto(s, b.split('').map(Number))}</td></tr>`; }).join('')}
      </tbody></table></div>
      <h3 class="fam">Menores harmônicas: dedilhado sugerido</h3>
      <div class="tw"><table><thead><tr><th>Tom</th><th>Notas</th><th>MD (sobe)</th><th>ME (sobe)</th></tr></thead><tbody>
      ${TONS.map(k => { const s = M.notasEscala(k, hm.g, baseMidi(k), 1); return `<tr><td class="mono"><b>${k}m</b></td><td class="mono">${s.slice(0, -1).map(n => n.name).join(' ')}</td><td class="mono">${M.dedMD(s.map(n => n.midi)).join(' ')}</td><td class="mono">${M.dedME(s.map(n => n.midi - 12)).join(' ')}</td></tr>`; }).join('')}
      </tbody></table></div>
      <div class="lbox"><h4>Pentatônicas e blues</h4><p>Nas pentatônicas a mão anda em grupos de 2 e 3 notas: MD 1-2-3 / 1-2 (ou 1-2 / 1-2-3), com o polegar sempre em tecla branca. Na escala blues use 1-2-3-4 nas notas b3-4-b5-5 e o polegar na tônica e na b7 quando forem brancas. Veja o dedilhado de cada uma na aba Escalas.</p></div>
      <h3 class="fam">Exercícios</h3>
      <div class="lindex ex">${EXERC.map((x, i) => `<div class="card"><h3>${esc(x.t)}</h3><p class="why">${esc(x.how)}</p><div class="fing">${esc(x.bpm)}</div><button type="button" class="btn ghost" data-ex="${i}">▶ Ouvir no tom de ${esc(t)}</button></div>`).join('')}</div>`;
    $('d-tom').onchange = ev => { st.dedTom = ev.target.value; save(); renderDed(); };
    const ctxD = { sym: t + ' maior', fn: 'Dedilhado: números = dedos', notes: S.map((n, i) => ({ midi: n.midi, label: n.label, deg: String(md[i]), c: 'rh' })).concat(meNotes.map((n, i) => ({ midi: n.midi, label: n.label, deg: String(me[i]), c: 'lh' }))) };
    const maos = () => { const evs = []; const up = S.concat(S.slice(0, -1).reverse()); up.forEach((n, i) => { evs.push({ midi: n.midi, at: i * 0.5, dur: 0.5 }); evs.push({ midi: n.midi - 12, at: i * 0.5, dur: 0.5, vel: 85 }); }); tocar(evs, { ...ctxD, replay: maos }); };
    $('d-play').onclick = maos;
    v.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => {
      const x = EXERC[+b.dataset.ex]; const evs = [];
      if (x.ciclo) { let at = 0; const i0 = baseMidi(t) % 12; for (let j = 0; j < 12; j++) { const k = TONS.find(x => baseMidi(x) % 12 === (i0 + 5 * j) % 12); const s = M.notasEscala(k, M.ESCALAS[0].g, baseMidi(k), 1); s.forEach(n => { evs.push({ midi: n.midi, at, dur: 0.5 }); at += 0.5; }); } }
      else { const S2 = M.notasEscala(t, M.ESCALAS[0].g, baseMidi(t), 2); const seq = x.seq(S2); let at = 0;
        seq.forEach((n, i) => { const d = x.pont ? (i % 2 === 0 ? 0.75 : 0.25) : x.acento ? 0.25 : 0.5; evs.push({ midi: n.midi, at, dur: d, vel: x.acento && i % x.acento === 0 ? 118 : 82 }); at += d; }); }
      tocar(evs, { ...ctxD, sym: x.t, replay: () => b.click() });
    });
    showDock({ ...ctxD, replay: maos });
  }

  /* ================= ARPEJOS ================= */
  const QUAL = ['', 'm', '°', '+', 'sus4', '6', 'm6', '7M', '7', 'm7', 'm7(b5)', '°7', 'm(7M)', '7M(9)', '9', 'm9', '7(b9)', '6(9)'];
  const ARP_P = [['fund1', 'Fundamental, 1 oitava'], ['fund2', 'Fundamental, 2 oitavas'], ['inv', 'Inversões'], ['da3', 'A partir da 3ª'], ['alberti', 'Quebrado (1-5-3-5)'], ['campo', 'Campo harmônico']];
  function renderArp() {
    const v = $('view-arpejos'), t = st.arpTom, q = st.arpQ, A = M.ACORDES[q];
    const raiz = t; const base = baseMidi(t);
    const tons = A.g.map(g => ({ g, name: M.nota(raiz, g), midi: base + M.grau(g).semis + (+g.replace(/\D/g, '') >= 9 ? 12 : 0) })).sort((a, b) => a.midi - b.midi);
    let seq = [], titulo = '', expl = '';
    const oit = (k) => tons.map(n => ({ ...n, midi: n.midi + 12 * k }));
    const P = st.arpP;
    if (P === 'fund1' || P === 'fund2') { const o = P === 'fund1' ? 1 : 2; for (let k = 0; k < o; k++) seq.push(...oit(k)); seq.push({ g: '1', name: raiz, midi: base + 12 * o }); seq = seq.concat(seq.slice(0, -1).reverse());
      titulo = 'Arpejo na fundamental'; expl = 'Base do vocabulário: as notas do acorde em ordem. Diga os graus em voz alta enquanto toca.'; }
    else if (P === 'inv') { const n = tons.length; for (let i = 0; i < n; i++) { const r = tons.slice(i).concat(tons.slice(0, i).map(x => ({ ...x, midi: x.midi + 12 }))); seq.push(...r, { ...r[0], midi: r[0].midi + 12 }); }
      titulo = 'Inversões em sequência'; expl = 'Cada inversão começa numa nota diferente do acorde. Treina enxergar o acorde em qualquer região do teclado.'; }
    else if (P === 'da3') { const sup = A.g.slice(1).concat(A.g.includes('9') || A.g.includes('b9') ? [] : (A.g.length >= 4 ? ['9'] : [])); const ns = sup.map(g => ({ g, name: M.nota(raiz, g), midi: base + M.grau(g).semis + (['9', 'b9', '#9', '11', '13'].includes(g) ? 12 : 0) })).sort((a, b) => a.midi - b.midi);
      seq = ns.concat(ns.slice(0, -1).reverse()); titulo = 'Arpejo a partir da 3ª'; expl = 'Começar na 3ª tira a fundamental e põe a 9ª no topo: soa moderno e é o segredo das frases de jazz e neo-soul.'; }
    else if (P === 'alberti') { const [a, b, c] = tons; const f = tons[tons.length - 1]; seq = [a, c, b, c, a, c, b, c, a, f, b, f, a, f, b, f].filter(Boolean); titulo = 'Arpejo quebrado (baixo de Alberti)'; expl = 'Padrão 1-5-3-5 de acompanhamento clássico e de baladas. Ótimo para a ME em músicas lentas.'; }
    else if (P === 'campo') { const J = M.ESCALAS[0].g; const S = M.notasEscala(t, J, base, 2); for (let i = 0; i < 7; i++) seq.push(S[i], S[i + 2], S[i + 4], S[i + 6]); seq.push(S[7]);
      titulo = 'Arpejos do campo harmônico de ' + t; expl = 'Tétrades de cada grau (I7M ii m7 iii m7 IV7M V7 vi m7 vii m7(b5)) usando só as notas da escala. Pense no nome de cada acorde enquanto toca.'; }
    seq = seq.map(n => ({ ...n, deg: n.deg || n.g }));
    const one = tons.concat([{ g: '1', name: raiz, midi: base + 12 }]);
    const ded = M.dedMD(one.map(n => n.midi)), dedL = M.dedME(one.map(n => n.midi - 12));
    v.innerHTML = `
      <form class="panel" onsubmit="return false"><div class="field"><label for="a-tom">Tom</label><select id="a-tom">${optTons(t)}</select></div>
        <div class="field"><label for="a-q">Acorde</label><select id="a-q">${QUAL.map(x => `<option value="${esc(x)}"${x === q ? ' selected' : ''}>${esc(t + x)}: ${esc(M.ACORDES[x].n)}</option>`).join('')}</select></div></form>
      <div class="chips" id="a-p">${ARP_P.map(([k, n]) => `<button type="button" class="chip" data-p="${k}" aria-pressed="${k === P}">${n}</button>`).join('')}</div>
      <div class="lgrid">
        <div class="card"><div class="card-head"><div><h3>${esc(t + q)}: ${esc(titulo)}</h3><p class="why">${esc(expl)}</p></div><button type="button" class="btn" id="a-play">▶ Tocar</button></div>
          ${kbd(one.map((n, i) => ({ midi: n.midi, txt: n.g, c: 'rh' })), base - 2, base + 26, t + q)}
          <div class="notes"><span class="hand rh">MD</span><span class="nl">${one.map((n, i) => `<span>${esc(n.name)}<small>${esc(n.g)} · dedo ${ded[i]}</small></span>`).join('')}</span><span class="hand lh">ME</span><span class="nl">${one.map((n, i) => `<span>${esc(n.name)}<small>dedo ${dedL[i]}</small></span>`).join('')}</span></div>
          <div class="seq" id="a-seq">${seq.map((n, i) => `<span class="nt">${esc(n.name)}<small>${esc(n.deg)}</small></span>`).join('')}</div>
        </div>
        <div class="lbox"><h4>Fórmula</h4><p class="mono">${A.g.join(' - ')} &nbsp;(${esc(A.n)})</p>
          <h4>Dedilhado</h4><p>Tríade: MD 1-2-3-5 e ME 5-3-2-1 (ou 5-4-2-1). Tétrade: MD 1-2-3-4 e polegar passa para a oitava; ME 5-4-2-1 e o 2 ou o 3 cruza por cima. Em arpejos longos, o braço viaja e o polegar só prepara.</p>
          <h4>No improviso</h4><p>Arpejo é a ponte entre harmonia e melodia: comece frases na 3ª ou na 7ª, desça pelo arpejo e caia na 3ª do próximo acorde. Sobre ii-V-I use os arpejos da 3ª (aba Frases).</p>
          <h4>Plano</h4><p>Semana 1: tríades maiores e menores nos 12 tons. Semana 2: tétrades 7M, 7, m7. Semana 3: m7(b5) e °7. Semana 4: arpejos da 3ª.</p></div>
      </div>`;
    $('a-tom').onchange = ev => { st.arpTom = ev.target.value; save(); renderArp(); };
    $('a-q').onchange = ev => { st.arpQ = ev.target.value; save(); renderArp(); };
    $('a-p').onclick = ev => { const b = ev.target.closest('[data-p]'); if (!b) return; st.arpP = b.dataset.p; save(); renderArp(); };
    const els = [...$('a-seq').querySelectorAll('.nt')];
    const ctxA = { sym: t + q, fn: titulo, notes: one.map(n => ({ midi: n.midi, label: M.rotulo(n.name, n.midi), deg: n.g, c: 'rh' })) };
    const go = () => tocar(seq.map((n, i) => ({ midi: n.midi, at: i * 0.5, dur: 0.5, el: els[i] })), { ...ctxA, replay: go });
    $('a-play').onclick = go; showDock({ ...ctxA, replay: go });
  }

  /* ================= frases e ornamentos (exemplos com acordes) ================= */
  function montarExemplo(t, ex) {
    let at = 0; const chords = []; for (const c of ex.ac) { const A = acorde(t, c[0], c[1]); chords.push({ ...A, at, dur: c[2] }); at += c[2]; }
    const total = at; let beat = 0; const notas = [];
    for (const [g, o, d] of ex.n) {
      if (g) { const ch = chords.find(c => beat >= c.at && beat < c.at + c.dur) || chords[chords.length - 1]; const name = M.nota(t, g); const midi = midiDe(t, g, o);
        const s = semisRel(ch.raiz, name); notas.push({ name, midi, at: beat, dur: d, rel: rotuloGrau(ch.q, s), c: ch.pcs.includes(M.pcOf(name)) ? 'ct' : 'ap', label: M.rotulo(name, midi) }); }
      else notas.push({ rest: true, at: beat, dur: d });
      beat += d;
    }
    return { chords, notas, total: Math.max(total, beat) };
  }
  function cartaoExemplo(t, ex, id, extra = '') {
    const X = montarExemplo(t, ex); const ns = X.notas.filter(n => !n.rest);
    const barras = X.chords.map(c => `<span class="bar" style="flex:${c.dur}"><b>${esc(c.sym)}</b></span>`).join('');
    return `<div class="card ex-card" data-ex="${id}"><div class="card-head"><div><h3>${esc(ex.t)}</h3>${extra}</div>
      <div class="btns"><button type="button" class="btn" data-go="all">▶ Ouvir</button><button type="button" class="btn ghost" data-go="ac">Só acordes</button><button type="button" class="btn ghost" data-go="slow">Devagar</button></div></div>
      <div class="bars">${barras}</div>
      <div class="seq">${X.notas.map((n, i) => n.rest ? `<span class="nt rest" title="pausa">pausa<small>${FIG(n.dur)}</small></span>` : `<span class="nt ${n.c}" data-i="${i}" title="${FIG(n.dur)}">${esc(n.name)}<small>${esc(n.rel)}</small></span>`).join('')}</div>
      ${kbd(ns.map(n => ({ midi: n.midi, txt: n.rel, c: n.c })), 55, 79, ex.t)}
      <div class="legend"><span><span class="dot ct"></span>nota do acorde</span><span><span class="dot ap"></span>tensão ou nota de passagem</span><span>Grau em relação ao acorde do momento.</span></div></div>`;
  }
  function ligarExemplos(root, t, lista) {
    root.querySelectorAll('.ex-card').forEach(card => {
      const ex = lista[+card.dataset.ex]; const X = montarExemplo(t, ex); const els = [...card.querySelectorAll('.seq .nt')];
      const ctx = { sym: ex.t, fn: X.chords.map(c => c.sym).join(' → '), notes: X.notas.filter(n => !n.rest).map(n => ({ midi: n.midi, label: n.label, deg: n.rel, c: n.c })) };
      const go = (modo) => { const k = modo === 'slow' ? 2 : 1; const evs = [];
        for (const c of X.chords) for (const m of c.lh) evs.push({ midi: m, at: c.at * k, dur: c.dur * k, lh: true });
        if (modo !== 'ac') X.notas.forEach((n, i) => { if (!n.rest) evs.push({ midi: n.midi, at: n.at * k, dur: n.dur * k, el: els[i] }); });
        tocar(evs, { ...ctx, replay: () => go(modo) }); };
      card.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
      card.addEventListener('click', e => { if (e.target.closest('button')) return; showDock({ ...ctx, replay: () => go('all') }); });
    });
  }

  function renderOrn() {
    const v = $('view-ornamentos'), t = st.ornTom;
    const lista = D.ORNAMENTOS.map(o => ({ t: o.n, ac: o.ac, n: o.notas, o }));
    v.innerHTML = `<form class="panel" onsubmit="return false"><div class="field"><label for="o-tom">Tom</label><select id="o-tom">${optTons(t)}</select></div>
      <p class="why">Ornamentos são notas de enfeite em volta de uma nota-alvo. Aqui o alvo é sempre nota do acorde (amarelo) e o enfeite aparece em azul-violeta. Ouça devagar e depois aplique nos seus solos.</p></form>
      <div class="olist">${lista.map((x, i) => cartaoExemplo(t, x, i, `<div class="tagrow"><span class="tag">${esc(x.o.est)}</span></div><p class="why">${esc(x.o.o)}</p><p class="fing"><b>Como praticar:</b> ${esc(x.o.p)}</p>`)).join('')}</div>`;
    $('o-tom').onchange = ev => { st.ornTom = ev.target.value; save(); renderOrn(); };
    ligarExemplos(v, t, lista);
  }

  function renderFrases() {
    const v = $('view-frases'), t = st.frTom; const L = D.FRASES.find(x => x.id === st.frL) || D.FRASES[0];
    v.innerHTML = `<form class="panel" onsubmit="return false"><div class="field"><label for="f-tom">Tom</label><select id="f-tom">${optTons(t)}</select></div>
      <p class="why">Cada lição traz o conceito, as regras e frases-modelo com os acordes. Use "Só acordes" para tocar sua própria frase por cima.</p></form>
      <div class="lindex">${D.FRASES.map((x, i) => `<button type="button" class="lcard" data-l="${x.id}" aria-pressed="${x.id === L.id}"><span class="lnum">${String(i + 1).padStart(2, '0')}</span><span class="ltitle">${esc(x.n)}</span><span class="lmeta">${esc(x.tag)} · ${x.ex.length} exemplo${x.ex.length > 1 ? 's' : ''}</span></button>`).join('')}</div>
      <div class="lhead"><h2>${esc(L.n)}</h2><div class="tagrow"><span class="tag">${esc(L.tag)}</span></div></div>
      <div class="lgrid"><div class="lbox"><h4>A ideia</h4><p>${esc(L.o)}</p></div><div class="lbox"><h4>Regras</h4><ul>${L.r.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <div class="olist">${L.ex.map((x, i) => cartaoExemplo(t, x, i)).join('')}</div>`;
    $('f-tom').onchange = ev => { st.frTom = ev.target.value; save(); renderFrases(); };
    v.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { st.frL = b.dataset.l; save(); renderFrases(); });
    ligarExemplos(v, t, L.ex);
  }

  /* ================= LABORATÓRIO DE IMPROVISO ================= */
  let lab = { on: false, timer: null, uiT: [], next: 0, t0: 0, bar: 0 };
  function labDados() {
    const P = D.PROGS.find(x => x.id === st.labP) || D.PROGS[0]; const t = st.labTom;
    const bars = P.ac.map(c => { const A = acorde(t, c[0], c[1]); const e = escala(st.labAlt && c[4] ? c[4] : c[3]); const S = M.notasEscala(A.raiz, e.g, 48 + M.pcOf(A.raiz) + (M.pcOf(A.raiz) > 7 ? -12 : 0), 2);
      return { ...A, beats: c[2], e, S, nome: A.raiz + ' ' + e.n }; });
    return { P, bars };
  }
  function labNotas(b) {
    return b.S.map(n => { const s = (n.midi - (48 + M.pcOf(b.raiz))) % 12; const sr = ((s % 12) + 12) % 12; const isCt = b.pcs.includes(((M.pcOf(b.raiz) + sr) % 12));
      const ev = b.e.ev.includes(n.deg) && !isCt; return { midi: n.midi, label: n.label, deg: isCt ? rotuloGrau(b.q, sr) : n.deg, c: isCt ? 'ct' : ev ? 'av' : 'tn' }; });
  }
  function labMostrar(i) {
    const { bars } = labDados(); const b = bars[i % bars.length], nx = bars[(i + 1) % bars.length];
    document.querySelectorAll('#l-chart .lbar').forEach((el, k) => el.classList.toggle('on', k === i % bars.length));
    const notas = labNotas(b);
    $('l-now').innerHTML = `<div class="big">${esc(b.sym)}</div><div class="meta"><div><b>${esc(b.e.n)}</b> em ${esc(b.raiz)}</div><div class="tones">${b.S.slice(0, b.e.g.length).map(n => esc(n.name)).join(' ')}</div><div class="nextc">Próximo: <b>${esc(nx.sym)}</b>, ${esc(nx.e.n)}</div></div>`;
    $('l-kb').innerHTML = kbd(notas.map(n => ({ midi: n.midi, txt: n.deg, c: n.c })), 48, 84, b.nome);
    showDock({ sym: b.sym, fn: b.e.n, notes: notas, replay: null });
  }
  function labStop() { if (!lab.on) return; lab.on = false; clearInterval(lab.timer); lab.uiT.forEach(clearTimeout); lab.uiT = []; if (window.Bateria && st.labDr) Bateria.stop(); if (window.Som && Som.ok) Som.stopAll(); const b = $('l-go'); if (b) { b.textContent = '▶ Começar'; b.setAttribute('aria-pressed', 'false'); } }
  function labStart() {
    parar(); actx(); const { P } = labDados();
    if (window.Bateria && st.labDr) { Bateria.choose(P.dr); }
    lab.on = true; lab.bar = 0; lab.t0 = performance.now() / 1000 + 0.08; lab.next = lab.t0;
    if (window.Bateria && st.labDr) Bateria.start();
    const tick = () => {
      const now = performance.now() / 1000; const { P: PP, bars } = labDados(); const beat = 60 / bpm();
      while (lab.next < now + 0.35) {
        const b = bars[lab.bar % bars.length]; const d = lab.next - now; const dur = b.beats * beat;
        for (const c of PP.comp) { const cd = d + c * beat; const cl = (PP.comp.find(x => x > c) ?? b.beats) - c; for (const m of b.lh.slice(1)) soar(m, Math.max(0, cd), cl * beat * 0.9, 64); }
        soar(b.lh[0] - 12 >= 28 ? b.lh[0] - 12 : b.lh[0], Math.max(0, d), beat * 1.8, 80);
        if (b.beats >= 4) soar((b.lh[0] - 12 >= 28 ? b.lh[0] - 12 : b.lh[0]) + 7, Math.max(0, d + 2 * beat), beat * 1.8, 70);
        const idx = lab.bar; lab.uiT.push(setTimeout(() => { if (lab.on) labMostrar(idx); }, Math.max(0, d * 1000)));
        lab.next += dur; lab.bar++;
      }
    };
    tick(); lab.timer = setInterval(tick, 40);
    const bt = $('l-go'); bt.textContent = '■ Parar'; bt.setAttribute('aria-pressed', 'true');
  }
  function renderLab() {
    const v = $('view-improviso'); const { P, bars } = labDados();
    v.innerHTML = `<form class="panel" onsubmit="return false">
        <div class="field"><label for="l-tom">Tom</label><select id="l-tom">${optTons(st.labTom)}</select></div>
        <div class="field"><label for="l-p">Progressão</label><select id="l-p">${D.PROGS.map(x => `<option value="${x.id}"${x.id === P.id ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select></div>
        <label class="check"><input type="checkbox" id="l-dr"${st.labDr ? ' checked' : ''}> Com bateria</label>
        <label class="check"><input type="checkbox" id="l-alt"${st.labAlt ? ' checked' : ''}> Escalas alternativas</label>
        <button type="button" class="btn" id="l-go" aria-pressed="false">▶ Começar</button></form>
      <div class="chart" id="l-chart">${bars.map((b, i) => `<button type="button" class="lbar" data-b="${i}"><span class="n">${i + 1}</span><b>${esc(b.sym)}</b><small>${esc(b.e.n)}</small></button>`).join('')}</div>
      <section class="summary" id="l-now"></section>
      <div class="card"><div id="l-kb"></div><div class="legend"><span><span class="dot ct"></span>nota do acorde (porto seguro)</span><span><span class="dot tn"></span>tensão da escala</span><span><span class="dot av"></span>evitar em nota longa</span></div></div>
      <div class="lgrid"><div class="lbox"><h4>Como usar</h4><ul>
        <li>Clique em Começar: a base toca acordes, baixo e bateria em loop. Improvise no seu teclado.</li>
        <li>Primeiro toque só as notas do acorde (amarelo). Depois ligue-as com as tensões (azul-violeta).</li>
        <li>Mire na 3ª ou na 7ª no tempo 1 de cada compasso. Olhe o "Próximo" para chegar no alvo.</li>
        <li>Use pausas: frase de 2 compassos, pausa de 2 compassos.</li></ul></div>
        <div class="lbox"><h4>Desafios</h4><ul>
        <li>Improvise só com 3 notas por 2 voltas.</li><li>Toque uma frase e repita-a no próximo acorde ajustando as notas (sequência).</li>
        <li>Use um cerco (aba Ornamentos) para chegar em cada 3ª.</li><li>Suba o BPM de 4 em 4 quando ficar confortável.</li></ul></div></div>`;
    $('l-tom').onchange = ev => { st.labTom = ev.target.value; save(); const on = lab.on; labStop(); renderLab(); if (on) labStart(); };
    $('l-p').onchange = ev => { st.labP = ev.target.value; save(); const on = lab.on; labStop(); renderLab(); if (on) labStart(); };
    $('l-dr').onchange = ev => { if (!ev.target.checked && window.Bateria) Bateria.stop(); st.labDr = ev.target.checked; save(); };
    $('l-alt').onchange = ev => { st.labAlt = ev.target.checked; save(); const on = lab.on; labStop(); renderLab(); if (on) labStart(); };
    $('l-go').onclick = () => lab.on ? labStop() : labStart();
    $('l-chart').onclick = ev => { const b = ev.target.closest('[data-b]'); if (b && !lab.on) labMostrar(+b.dataset.b); };
    labMostrar(0);
  }

  /* ================= rotas ================= */
  const VIEWS = { escalas: renderEscalas, dedilhados: renderDed, arpejos: renderArp, ornamentos: renderOrn, frases: renderFrases, improviso: renderLab };
  let atual = '';
  function route() {
    const h = location.hash.slice(1); const v = h in VIEWS ? h : 'escalas';
    if (v !== atual) { parar(); if (atual === 'improviso') labStop(); }
    for (const k in VIEWS) $('view-' + k).hidden = k !== v;
    document.querySelectorAll('.tabs a').forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + v)));
    atual = v; VIEWS[v]();
    try { if (window.self !== window.top) parent.postMessage({ app: 'harmonia', view: v }, '*'); } catch (e) {}
  }
  addEventListener('hashchange', route);
  addEventListener('message', e => { const d = e.data; if (d && d.app === 'harmonia' && d.go && d.go in VIEWS && location.hash !== '#' + d.go) location.hash = d.go; if (d && d.app === 'harmonia' && d.stopDrums) labStop(); });
  if (window.self !== window.top) document.documentElement.classList.add('embedded');
  route();
})();

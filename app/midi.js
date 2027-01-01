/* Conservatório Digital: teclado MIDI e modo Praticar, comum às quatro áreas.
   A casca (index.html) abre o MIDI uma vez e repassa as notas para a área visível.
   Cada página pode definir window.MidiSeq = { opcoes: [[id, nome]], montar(id) → { itens, ini } , mostrar(item, i) }.
   Tocar livre: tira as marcações do teclado e mostra num visor o acorde tocado (acordes-nomes.js); a prática espera.
   Item: { sym, alvo?: [midi] }. Sem alvo, valem as teclas acesas no teclado fixo. */
{
  const caixa = document.getElementById('dk-kb') || document.getElementById('master-piano-container');
  const gaveta = document.querySelector('[data-drum-slot]');
  if (caixa && gaveta) {
    const solto = window.self === window.top;
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let cf = { maos: 'duas', oitava: 'exata', som: true, dedos: true };
    try { Object.assign(cf, JSON.parse(localStorage.getItem('conservatorio-midi') || '{}')); } catch (e) {}
    const salvar = () => { try { localStorage.setItem('conservatorio-midi', JSON.stringify(cf)); } catch (e) {} };

    const css = document.createElement('style');
    css.textContent = `
.mi{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:2px 0 6px;font:12.5px/1.3 Inter,system-ui,sans-serif;color:#cbd5e1}
.mi *{box-sizing:border-box}
.mi button,.mi select{font:inherit;font-weight:700;min-height:36px;padding:5px 12px;border-radius:12px;border:1px solid #3a4570;background:#080b17;color:#e2e8f0;cursor:pointer;width:auto}
.mi button:hover{background:#1a2140}.mi button:disabled{opacity:.45;cursor:default}
.mi select{color:#9fd3f7;padding:5px 8px;max-width:210px}.mi select option{background:#0f1425;color:#f1f5f9}
.mi button:focus-visible,.mi select:focus-visible,.mi input:focus-visible{outline:2px solid #7cc8ee;outline-offset:2px}
.mi label{display:inline-flex;align-items:center;gap:6px}.mi input{accent-color:#4cc3cf;width:16px;height:16px;margin:0}
.mi .mi-prat{background:#34d3b4;border-color:#34d3b4;color:#04130d}.mi .mi-prat:hover{background:#86e8d3}
.mi .mi-prat[aria-pressed=true]{background:rgba(244,63,94,.2);border-color:rgba(244,63,94,.45);color:#fda4af}
.mi-con[data-e=ok]{border-color:rgba(52,211,180,.55)!important;color:#86e8d3!important}
.mi-lin{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;background:#0c1122;border:1px solid #262f50;font-size:14px;min-height:40px}
.mi-lin.certo{background:rgba(39,191,161,.18);border-color:#34d3b4}.mi-lin[hidden],.mi [hidden]{display:none!important}
.mi-lin b{font-family:'JetBrains Mono',monospace;color:#fff}.mi-lin .f{color:#fbdc85}.mi-lin .r{color:#fda4af}.mi-lin .o{color:#86e8d3}
.mi-lin button{min-height:32px;padding:3px 10px}
.mi-lin>span{min-width:0;overflow-wrap:anywhere}
.mk-falta{stroke:#080b17!important;stroke-width:3!important;animation:mkp 1.1s ease-in-out infinite}
@keyframes mkp{50%{fill:var(--mk)}}
.mk-ov{pointer-events:none}
@media (prefers-reduced-motion:reduce){.mk-falta{animation:none}}
html.dock-min .mi select,html.dock-min .mi label:not(.mi-ll){display:none}
.mi .mi-ll{min-height:36px;padding:5px 12px;border-radius:12px;border:1px solid #3a4570;background:#080b17;color:#e2e8f0;font-weight:700;cursor:pointer}
.mi .mi-ll:has(input:checked){border-color:#34d3b4;background:rgba(52,211,180,.16);color:#86e8d3}
.mi-vis{display:flex;align-items:center;gap:12px;width:400px;max-width:100%;height:46px;padding:0 14px;border-radius:12px;background:#0c1122;border:1px solid #34d3b4}
.mi-vis b{font:800 21px/1 'JetBrains Mono',monospace;font-variant-ligatures:none;color:#f8cb57;white-space:nowrap}
.mi-vis small{font:600 12px/1.25 Inter,system-ui,sans-serif;color:#aab4d4;min-width:0;max-height:30px;overflow:hidden}
.mi-vis small i{font-style:normal;color:#86e8d3}.mi-vis.solto b{opacity:.55}.mi-vis.longo b{font-size:16px}.mi-vis.dica b{font:700 13px/1.3 Inter,system-ui,sans-serif;color:#cbd5e1;white-space:normal}
html.livre .mi-maos,html.livre .mi-oit,html.livre .mi-ld,html.livre #dk-deg,html.livre #dock-degrees-strip,html.livre .mi-seq,html.livre .ab,html.livre .dk-act,html.livre .dk-leg,html.livre .dk-so-acorde{display:none!important}
.mk-base text:not(.mk-t){display:none}
@media (max-width:700px){.mi-vis{width:100%}}`;
    document.head.appendChild(css);

    const ui = document.createElement('div'); ui.className = 'mi'; ui.setAttribute('role', 'group'); ui.setAttribute('aria-label', 'Teclado MIDI e prática');
    const temSeq = () => window.MidiSeq || null;
    ui.innerHTML = `<button type="button" class="mi-con">Conectar teclado MIDI</button>
      <button type="button" class="mi-prat" aria-pressed="false">Praticar</button><select class="mi-seq" aria-label="O que praticar" hidden></select>
      <select class="mi-maos" aria-label="Mãos"><option value="duas">As duas mãos</option><option value="lh">Só mão esquerda</option><option value="rh">Só mão direita</option></select>
      <select class="mi-oit" aria-label="Oitava"><option value="exata">Oitava exata</option><option value="livre">Qualquer oitava</option></select>
      <label class="mi-ll" title="Limpa as marcações do teclado e mostra o nome do que você toca"><input type="checkbox" class="mi-livre"> Tocar livre</label>
      <div class="mi-vis dica" role="status" aria-label="Acorde tocado" hidden><b></b><small></small></div><button type="button" class="mi-limpa" hidden>Limpar</button>
      <label class="mi-ld"><input type="checkbox" class="mi-ded"> Mostrar dedos</label><label class="mi-ls"><input type="checkbox" class="mi-som"> Som do app no MIDI</label>
      <div class="mi-lin" hidden><span class="mi-txt" role="status"></span><button type="button" class="mi-ant" aria-label="Acorde anterior">◀</button><button type="button" class="mi-pro" aria-label="Pular para o próximo">Pular ▶</button></div>`;
    gaveta.before(ui);
    const q = s => ui.querySelector(s), lin = q('.mi-lin'), txt = q('.mi-txt');
    q('.mi-maos').value = cf.maos; q('.mi-oit').value = cf.oitava; q('.mi-ded').checked = cf.dedos; q('.mi-som').checked = cf.som;

    /* ---------- teclas desenhadas ---------- */
    const preta = m => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
    let teclas = new Map(), alvos = [];
    function mapear() {
      teclas = new Map();
      caixa.querySelectorAll('rect').forEach(r => { const on = /\((\d+)\)/.exec(r.getAttribute('onclick') || ''); const m = r.dataset.m !== undefined ? +r.dataset.m : on ? +on[1] : null; if (m !== null) { teclas.set(m, r); const c = r.classList, f = r.getAttribute('fill'); r.style.setProperty('--mk', f === '#8683f8' || f === '#6a66dd' || ['lh', 'tn', 'ap'].some(x => c.contains(x)) ? '#d9d8ff' : c.contains('av') ? '#fbcdd6' : '#fdeab5'); } });
    }
    const alvoDe = it => !!it && Array.isArray(it.alvo); // na Composição, alvo é só uma marca do acorde de chegada
    const centro = r => +r.getAttribute('x') + r.getAttribute('width') / 2;
    const FL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
    function nome(m) { // usa a grafia escrita na tecla, se houver
      const r = teclas.get(m); let n = FL[m % 12]; if (r) { const c = centro(r); for (const t of caixa.querySelectorAll('svg > text')) if (Math.abs(+t.getAttribute('x') - c) < 1.5 && /^[A-G](#|b)*$/.test(t.textContent.trim())) { n = t.textContent.trim(); break; } }
      return n + (Math.floor(m / 12) - 1 + (/^Cb/.test(n) ? 1 : /^B#/.test(n) ? -1 : 0));
    }
    function lerAlvos() {
      let a = [];
      if (typeof activeDockChord !== 'undefined' && activeDockChord) a = activeDockChord.lh.map(m => ({ m, h: 'lh' })).concat(activeDockChord.rh.map(m => ({ m, h: 'rh' })));
      else teclas.forEach((r, m) => { const h = ['lh', 'rh', 'ct', 'tn', 'av', 'ap'].find(c => r.classList.contains(c)); if (h) a.push({ m, h }); });
      const it = prat && prat.itens[prat.i]; if (alvoDe(it)) a = it.alvo.map(m => ({ m, h: it.h || 'rh' }));
      const temMaos = a.some(x => x.h === 'lh') && a.some(x => x.h === 'rh');
      if (temMaos && cf.maos !== 'duas') a = a.filter(x => x.h === cf.maos);
      const vistos = new Set(); alvos = a.filter(x => !vistos.has(x.m) && vistos.add(x.m)).sort((x, y) => x.m - y.m);
      dedilhar(temMaos);
    }
    function dedilhar(temMaos) {
      const D = { lh: { 1: [5], 2: [5, 1], 3: [5, 2, 1], 4: [5, 3, 2, 1] }, rh: n => { const k = n.length, s = n[k - 1] - n[0]; return k === 1 ? [1] : k === 2 ? (s > 7 ? [1, 5] : [1, 3]) : k === 3 ? (s <= 4 ? [1, 2, 3] : s <= 7 ? [1, 2, 4] : [1, 3, 5]) : k === 4 ? (s <= 5 ? [1, 2, 3, 4] : s <= 9 ? [1, 2, 3, 5] : [1, 2, 4, 5]) : k === 5 ? [1, 2, 3, 4, 5] : []; } };
      if (!temMaos) return;
      for (const h of ['lh', 'rh']) { const n = alvos.filter(x => x.h === h); if (!n.length) continue; const ab = window.Aberturas && Aberturas.dedos(h, n.map(x => x.m)), d = ab ? ab.d : h === 'lh' ? D.lh[n.length] || [] : D.rh(n.map(x => x.m)); n.forEach((x, i) => { x.dedo = d[i]; }); }
    }

    /* ---------- estado do que está pressionado ---------- */
    const dedos = new Set(), pedal = new Set(), marcadas = new Set(), velhas = new Set(); let durante = false, pausada = false, pisando = false, prat = null, travado = false;
    const tocadas = () => new Set([...dedos, ...pedal, ...marcadas]);
    const casa = (a, b) => cf.oitava === 'livre' ? (a - b) % 12 === 0 : a === b;
    let ativo = false; // só pinta quando há MIDI ou prática
    /* ---------- tocar livre: teclado sem marcações e visor do acorde ---------- */
    let livre = false, visor = null, pico = 0, espera = 0;
    const vis = q('.mi-vis'), BR = caixa.id === 'master-piano-container'; // as Aulas escrevem 7M; as outras áreas, maj7
    function lerAcorde() { // com o pedal, só usa as notas presas por ele se o conjunto ainda formar um acorde simples
      const mao = [...dedos, ...marcadas], tudo = [...new Set([...mao, ...pedal])], a = AcordeNome.ler(tudo, { br: BR });
      return mao.length > 2 && tudo.length > mao.length && a && (a.tipo !== 'acorde' || a.custo > 3.5) ? AcordeNome.ler(mao, { br: BR }) : a;
    }
    function mostrarVisor() {
      const n = tocadas().size, b = vis.querySelector('b'), sm = vis.querySelector('small'); clearTimeout(espera);
      if (n > pico) { visor = lerAcorde(); pico = n; } // ao soltar as teclas uma a uma, o nome do acorde não muda na hora
      else if (!n) pico = 0;
      else espera = setTimeout(() => { if (!livre) return; pico = 0; mostrarVisor(); }, 350);
      vis.classList.toggle('dica', !visor); vis.classList.toggle('solto', !!visor && !n); vis.classList.toggle('longo', !!visor && visor.sym.length > 11);
      b.textContent = visor ? visor.sym : 'Toque um acorde no seu teclado ou clique nas teclas.';
      sm.innerHTML = visor && visor.tipo !== 'nota' ? visor.notas.map(x => esc(x.nome) + (x.grau ? ` <i>${x.grau}</i>` : '')).join(' · ') : '';
      q('.mi-limpa').hidden = !marcadas.size;
    }
    function pintarLivre() {
      const svg = caixa.querySelector('svg'), T = tocadas(); caixa.querySelectorAll('.mk-ov').forEach(e => e.remove()); if (svg) svg.classList.add('mk-base');
      mostrarVisor(); let t = '';
      const base = Math.max(...[...teclas].filter(([m]) => !preta(m)).map(([, e]) => +e.getAttribute('y') + +e.getAttribute('height')));
      teclas.forEach((r, m) => {
        const on = T.has(m), k = preta(m), w = +r.getAttribute('width'), x = centro(r); r.classList.remove('mk-falta');
        r.style.fill = on ? (k ? '#e0a92a' : '#f8cb57') : k ? '#0f172a' : '#f8fafc';
        const nt = on && visor && visor.notas.find(z => z.midi === m), n = on ? (nt ? nt.nome : FL[m % 12]) : m % 12 === 0 ? 'C' + (m / 12 - 1) : ''; if (!n) return;
        const y = k ? +r.getAttribute('y') + +r.getAttribute('height') - w * .5 : base - w * .35;
        t += `<text class="mk-t" x="${x}" y="${y}" text-anchor="middle" style="fill:${on ? '#080b17' : '#64748b'};font:${on ? 800 : 600} ${w * (k ? .5 : .38)}px Inter,sans-serif">${n}</text>`;
      });
      if (svg) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'mk-ov'); g.innerHTML = t; svg.appendChild(g); }
      lin.hidden = true;
    }
    function mudarLivre(v, avisa) {
      if (v === livre) return; livre = v; q('.mi-livre').checked = v; document.documentElement.classList.toggle('livre', v); vis.hidden = !v;
      marcadas.clear(); velhas.clear(); travado = false; visor = null; pico = 0; clearTimeout(espera); q('.mi-limpa').hidden = true;
      if (avisa) try { parent.postMessage({ app: 'harmonia', midi: 'livre', valor: v }, '*'); } catch (e) {} // vale para as quatro áreas
      if (v) return pintar();
      caixa.querySelectorAll('.mk-base').forEach(e => e.classList.remove('mk-base')); dedos.forEach(m => velhas.add(m));
      mapear(); if (prat && !pausada) { if (prat.suja) { prat.suja = false; refazer({ i: prat.i }); } else irPara(prat.i); } else atualizar(); // a prática continua de onde parou
    }

    function pintar() {
      if (livre) { pintarLivre(); return false; }
      const T = [...tocadas()].filter(m => !velhas.has(m) || (!(prat && prat.solta) && alvos.some(x => casa(m, x.m))));
      caixa.querySelectorAll('.mk-ov').forEach(e => e.remove());
      teclas.forEach((r, m) => {
        const alvo = alvos.find(x => x.m === m), ok = alvo && T.some(t => casa(t, m)), aperta = T.includes(m), certa = aperta && alvos.some(x => casa(m, x.m));
        r.style.fill = ok || certa ? '#22c55e' : aperta ? (alvos.length ? '#f43f5e' : '#f8cb57') : prat && alvoDe(prat.itens[prat.i]) && !alvo ? (preta(m) ? '#0f172a' : '#f8fafc') : '';
        r.classList.toggle('mk-falta', !!(prat && !pausada && alvo && !ok));
        if (alvo && alvo.dedo && cf.dedos) {
          const w = +r.getAttribute('width'), H = +r.getAttribute('height'), k = preta(m) ? w * .4 : w * .27, bh = Math.max(...[...teclas].filter(([n]) => preta(n)).map(([, e]) => +e.getAttribute('height')));
          const topo = r.ownerSVGElement.viewBox.baseVal.y, y = preta(m) ? topo + k + H * (topo ? .07 : .14) : bh + k + 1, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'mk-ov');
          g.innerHTML = `<circle cx="${centro(r)}" cy="${y}" r="${k}" fill="#080b17" stroke="#fff" stroke-width="1"/><text x="${centro(r)}" y="${y}" dy=".36em" text-anchor="middle" style="fill:#fff;font:800 ${k * 1.35}px Inter,sans-serif">${alvo.dedo}</text>`;
          caixa.querySelector('svg').appendChild(g);
        }
      });
      const falta = alvos.filter(x => !T.some(t => casa(t, x.m))), erradas = T.filter(t => alvos.length && !alvos.some(x => casa(t, x.m)));
      if (prat || ativo) {
        const it = prat && prat.itens[prat.i], px = prat && prat.itens.length > 1 && prat.itens[seguinte()]; lin.hidden = false;
        const f = falta.map(x => nome(x.m) + (x.dedo && cf.dedos ? ` (${x.h === 'lh' ? 'ME' : 'MD'} ${x.dedo})` : '')).join(', ');
        txt.innerHTML = (prat ? `${prat.ciclo > 1 ? `Ciclo ${prat.ciclo} · ` : ''}<b>${prat.i + 1} de ${prat.itens.length}</b> ${it.sym ? `<b>${esc(it.sym)}</b> ` : ''}` : '') +
          (!alvos.length ? 'Escolha um acorde para ver as teclas.' : falta.length ? `<span class="f">Faltam: ${esc(f)}</span>` : erradas.length ? '' : '<span class="o">Certo!</span>') +
          (erradas.length ? ` <span class="r">Fora do acorde: ${esc(erradas.map(nome).join(', '))}</span>` : '') + (px && px.sym ? ` · Próximo: <b>${esc(px.sym)}</b>` : '');
        lin.classList.toggle('certo', !!alvos.length && !falta.length && !erradas.length);
      } else lin.hidden = true;
      if (prat && pausada) { lin.classList.remove('certo'); txt.textContent = 'Prática em pausa enquanto o app toca. Ela volta sozinha quando o som parar.'; }
      q('.mi-ant').hidden = q('.mi-pro').hidden = !prat; if (prat) q('.mi-ant').disabled = !prat.i;
      return alvos.length > 0 && !falta.length && !erradas.length;
    }
    const atualizar = () => { mapear(); lerAlvos(); return pintar(); };
    // a página redesenha o teclado a cada acorde
    const olho = new MutationObserver(ms => { if (!ms.some(m => m.target === caixa)) return; if (livre) { if (prat) prat.suja = true; return atualizar(); } if (prat && !pausada) return trocou(); atualizar(); }); olho.observe(caixa, { childList: true });

    function apertou(m) {
      if (livre) return pintar();
      if (m !== null) velhas.delete(m); if (travado) durante = true;
      const ok = pintar(); if (!prat || pausada || !ok || travado) return;
      travado = true; durante = false; const eu = prat; dedos.forEach(x => velhas.add(x)); pedal.clear();
      setTimeout(() => { if (prat !== eu || livre) return; travado = false; if (pausada) return; marcadas.clear(); avancar(); if (durante) { durante = false; apertou(null); } }, alvoDe(prat.itens[prat.i]) ? 60 : 380);
    }

    /* ---------- som do que chega pelo MIDI ---------- */
    const real = () => window.Som && Som.ok && Som.synth; const osc = new Map(); let ac = null;
    function soa(m, v) {
      if (!cf.som) return;
      if (real()) { Som.resume(); Som.synth.noteOn(0, m, v); if (Som.layer) Som.synth.noteOn(1, m, Math.round(v * .8)); return; }
      try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); cala(m); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.18 * v / 127 + .001, ac.currentTime + .006); g.gain.setTargetAtTime(.02, ac.currentTime + .02, .8); o.connect(g); g.connect(ac.destination); o.start(); osc.set(m, [o, g]); } catch (e) {}
    }
    function cala(m) { if (real()) { Som.synth.noteOff(0, m); Som.synth.noteOff(1, m); } const x = osc.get(m); if (x) { osc.delete(m); x[1].gain.cancelScheduledValues(ac.currentTime); x[1].gain.setTargetAtTime(.0001, ac.currentTime, .06); x[0].stop(ac.currentTime + .4); } }
    function soltarTudo() { [...dedos, ...pedal].forEach(cala); dedos.clear(); pedal.clear(); velhas.clear(); pisando = false; pico = 0; if (real()) { Som.synth.controllerChange(0, 64, 0); Som.synth.controllerChange(1, 64, 0); } pintar(); }
    function mensagem([s, a, b]) {
      const t = s & 0xf0;
      if (t === 0x90 && b > 0) { pedal.delete(a); dedos.add(a); soa(a, b); apertou(a); }
      else if (t === 0x80 || t === 0x90) { dedos.delete(a); if (pisando && !velhas.has(a)) pedal.add(a); if (real() || !pisando) cala(a); velhas.delete(a); pintar(); }
      else if (t === 0xb0 && a === 64) { pisando = b >= 64; if (real() && cf.som) { Som.synth.controllerChange(0, 64, b); Som.synth.controllerChange(1, 64, b); } if (!pisando) { if (!real()) pedal.forEach(cala); pedal.clear(); pintar(); } }
      else if (t === 0xb0 && (a === 120 || a === 123)) soltarTudo();
    }

    /* ---------- conversa com a casca ---------- */
    const con = q('.mi-con'); let estado = { s: 'off' };
    const AJUDA = { bloqueado: 'O Claude não libera teclado MIDI nesta janela. Use a versão do app para Chrome ou Edge. Aqui você ainda pode praticar clicando nas teclas.', negado: 'O acesso ao MIDI foi recusado. Libere em Configurações do site, no cadeado ao lado do endereço, e clique de novo.', sem: 'Este navegador não tem MIDI. Use Chrome ou Edge no computador.', vazio: 'Nenhum teclado encontrado. Ligue o teclado no USB, feche outros programas de música que usem o teclado e espere alguns segundos.' };
    function mostrarEstado(e, clicou) {
      estado = e; ativo = e.s === 'ok' && e.nomes.length > 0; con.dataset.e = ativo ? 'ok' : e.s;
      con.textContent = ativo ? 'MIDI: ' + e.nomes.join(', ').slice(0, 40) : e.s === 'pedindo' ? 'Aguardando permissão…' : e.s === 'ok' ? 'MIDI: ligue o teclado' : 'Conectar teclado MIDI';
      atualizar(); const a = e.s === 'ok' ? (ativo ? '' : AJUDA.vazio) : AJUDA[e.s]; if (a && clicou) { lin.hidden = false; lin.classList.remove('certo'); txt.textContent = a; }
    }
    let clicou = false;
    const pedir = o => { try { parent.postMessage({ app: 'harmonia', midi: o }, '*'); } catch (e) {} };
    con.addEventListener('click', () => { clicou = true; if (window.Som && Som.resume) Som.resume(); pedir('conectar'); });
    addEventListener('message', e => {
      const d = e.data; if (!d || d.app !== 'harmonia' || e.source !== parent) return;
      if ('livre' in d) mudarLivre(!!d.livre); if (d.midiEstado) mostrarEstado(d.midiEstado, clicou); else if (d.midiMsg) mensagem(d.midiMsg);
      if (d.stopDrums) soltarTudo(); // trocar de área não desliga a prática
    });
    if (solto) con.hidden = true; else pedir('estado');

    /* ---------- modo Praticar ---------- */
    const sel = q('.mi-seq'), pb = q('.mi-prat');
    const opcoes = () => { const s = temSeq(); if (s && s.opcoes) { const v = sel.value; sel.innerHTML = s.opcoes.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join(''); if (v) sel.value = v; sel.hidden = false; } };
    function irPara(i) { prat.i = i; prat.solta = false; const it = prat.itens[i], s = temSeq(); if (prat.mostrar) prat.mostrar(it); else if (s && s.mostrar) s.mostrar(it, i); olho.takeRecords(); mapear(); lerAlvos();
      if (alvos.length && alvos.every(x => [...dedos].some(t => casa(t, x.m)))) { prat.solta = true; dedos.forEach(m => velhas.add(m)); } // acorde igual ao anterior: precisa tocar de novo
      pintar(); }
    /* a prática roda em ciclos: depois do último item volta ao primeiro e só para no botão */
    const mesmo = (a, b) => alvoDe(a) && alvoDe(b) && a.alvo.join() === b.alvo.join();
    function seguinte() { const L = prat.itens; return prat.i + 1 < L.length ? prat.i + 1 : L.length > 2 && mesmo(L[0], L[L.length - 1]) ? 1 : 0; }
    function avancar() { const j = seguinte(); if (j <= prat.i) prat.ciclo++; irPara(j); }
    // o conteúdo mudou (tom, abertura, outro acorde): a prática continua com o que está na tela
    function refazer(manter) {
      if (!prat) return; if (pausada || livre) { prat.suja = true; return; }
      const s = temSeq(), r = s ? s.montar(sel.value, true) : null, L = r && r.itens.length ? r.itens : [{}], n = prat.itens.length;
      marcadas.clear(); travado = false; prat = { itens: L, i: 0, ciclo: prat.ciclo }; irPara(manter && n === L.length ? Math.min(manter.i, n - 1) : r && r.ini || 0);
    }
    function trocou() { const v = window.AberturaPag && AberturaPag.atual(), j = v ? prat.itens.indexOf(v) : -1; if (j < 0) return refazer(); marcadas.clear(); travado = false; irPara(j); }
    function comecar() {
      const s = temSeq(); const r = s ? s.montar(sel.value) : { itens: [{}], ini: 0 }; if (!r || !r.itens.length) { lin.hidden = false; txt.textContent = 'Escolha um acorde primeiro.'; return; }
      marcadas.clear(); pausada = false; travado = false; prat = { itens: r.itens, i: 0, ciclo: 1 }; pb.textContent = 'Parar prática'; pb.setAttribute('aria-pressed', 'true');
      const m = document.getElementById('dk-min'); if (document.documentElement.classList.contains('dock-min') && m) m.click(); irPara(r.ini || 0); if (innerWidth < 700) setTimeout(() => caixa.scrollIntoView({ block: 'end' }), 60);
    }
    function parar() { prat = null; travado = pausada = false; marcadas.clear(); pb.textContent = 'Praticar'; pb.setAttribute('aria-pressed', 'false'); atualizar(); }
    pb.addEventListener('click', () => { if (prat) return parar(); mudarLivre(false, true); comecar(); });
    q('.mi-livre').addEventListener('change', e => mudarLivre(e.target.checked, true));
    q('.mi-limpa').addEventListener('click', () => { marcadas.clear(); visor = null; pico = 0; pintar(); });
    sel.addEventListener('change', () => { if (prat) comecar(); });
    q('.mi-pro').addEventListener('click', () => { if (!prat) return; travado = false; marcadas.clear(); avancar(); });
    q('.mi-ant').addEventListener('click', () => { if (prat && prat.i) { marcadas.clear(); irPara(prat.i - 1); } });
    [['.mi-maos', 'maos', 'value'], ['.mi-oit', 'oitava', 'value'], ['.mi-ded', 'dedos', 'checked'], ['.mi-som', 'som', 'checked']].forEach(([s, k, p]) => q(s).addEventListener('change', e => { cf[k] = e.target[p]; salvar(); if (k === 'som' && !cf.som) [...dedos, ...pedal].forEach(cala); atualizar(); }));
    // sem teclado físico: na prática, cada clique prende ou solta a tecla da tela
    caixa.addEventListener('pointerdown', e => { const tc = livre && e.target.closest('rect'); if (tc) for (const [m, x] of teclas) if (x === tc) { if (!marcadas.delete(m)) marcadas.add(m); pico = 0; visor = null; pintar(); } if (livre || !prat || travado || pausada) return; const r = e.target.closest('rect'); for (const [m, x] of teclas) if (x === r) { if (marcadas.has(m)) marcadas.delete(m); else marcadas.add(m); if (alvoDe(prat.itens[prat.i]) && !alvos.some(a => casa(m, a.m))) setTimeout(() => { marcadas.delete(m); pintar(); }, 300); apertou(m); } });
    window.Midi = { get livre() { return livre; }, refazer: () => { if (prat) refazer({ i: prat.i }); }, este: (v, mostrar) => { if (prat && !livre) { marcadas.clear(); travado = false; prat = { itens: [v], i: 0, ciclo: prat.ciclo, mostrar }; irPara(0); } else mostrar(v); },
      pausar: () => { if (prat) { pausada = true; marcadas.clear(); travado = false; pintar(); } }, voltar: () => { if (!prat || !pausada) return; pausada = false; if (livre) return; if (prat.suja) refazer({ i: prat.i }); else irPara(prat.i); }, get praticando() { return !!prat; } };
    addEventListener('DOMContentLoaded', opcoes); opcoes(); atualizar();
  }
}

/* espaço no fim da página igual à altura do teclado fixo, que muda com a tela, o MIDI, a bateria e o Praticar */
(() => {
  const dock = document.querySelector('.dock, footer.fixed'); if (!dock) return;
  const raiz = document.documentElement; let antes = 0;
  // no celular, o teclado fixo aberto nunca passa da altura da tela
  document.head.insertAdjacentHTML('beforeend', '<style>@media (max-width:700px){.dock,footer.fixed{max-height:80vh;max-height:80dvh;overflow-y:auto;overscroll-behavior:contain}}</style>');
  const medir = () => {
    const h = dock.offsetHeight; if (!h || h === antes) return; antes = h;
    const noFim = scrollY > 0 && scrollY + innerHeight >= raiz.scrollHeight - 2;
    document.body.style.paddingBottom = h + 32 + 'px'; raiz.style.scrollPaddingBottom = h + 16 + 'px';
    if (noFim) scrollTo(scrollX, raiz.scrollHeight);
  };
  new ResizeObserver(medir).observe(dock); medir();
})();

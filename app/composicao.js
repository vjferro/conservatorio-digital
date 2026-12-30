/* Conservatório Digital: página de Composição (interface) */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const embedded = window.self !== window.top;
  if (embedded) document.documentElement.classList.add('embedded');
  const KEY = 'composicao-v1', KEYS = 'composicao-musicas';
  const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const EXS = [['C Am F G', 'C  Am  F  G\nC  Am  F  G  C'], ['Pop com refrão', '[Estrofe]\nG | D/F# | Em | C\nG | D | C | G\n[Refrão]\nC | D | Em | G\nC | D | G'], ['Balada menor', '[Parte A]\nAm | F | C | G\nAm | Dm | E7 | Am'], ['ii-V-I', 'Dm7 | G7 | Cmaj7 | Am7\nDm7 | G7 | Cmaj7']];
  let st = Object.assign({ seq: EXS[0][1], tom: 'auto', para: 'mesmo', estilo: 'mpb', nivel: 'media', beats: '4', por: '1', passagem: true, emprestimo: true, intro: false, turn: false, escolhas: {}, fixos: {}, semente: 0, ritmo: 'auto', repetir: false, comBateria: true, sel: 0, nome: '' }, ler(KEY, {}));
  const aba = {}; let hist = [];
  const zerar = () => { hist = []; for (const k in aba) delete aba[k]; return { escolhas: {}, fixos: {}, semente: 0, sel: 0 }; };
  let musicas = ler(KEYS, []); if (!Array.isArray(musicas)) musicas = [];
  const salvarSt = () => gravar(KEY, st);
  const dica = (t, c = '') => { const m = $('msg'); m.hidden = !t; m.className = 'msg ' + c; m.textContent = t || ''; };

  /* ================= teclados ================= */
  const preta = m => [1, 3, 6, 8, 10].includes(mod(m, 12));
  const nomePc = l => String(l).replace(/-?\d+$/, '');
  function teclado(ch, grande, faixa) {
    const notas = ch ? ch.lh.map(n => ({ ...n, h: 'lh' })).concat(ch.rh.map(n => ({ ...n, h: 'rh' }))) : [];
    let [lo, hi] = faixa || [36, 84]; for (const n of notas) { lo = Math.min(lo, n.midi); hi = Math.max(hi, n.midi); } while (preta(lo)) lo--; while (preta(hi)) hi++;
    const [W, H, BW, BH] = grande ? [40, 180, 24, 112] : [20, 92, 12, 57]; const br = []; for (let m = lo; m <= hi; m++) if (!preta(m)) br.push(m);
    const xw = {}; br.forEach((m, i) => xw[m] = i * W); const bx = m => xw[m - 1] + W - BW / 2, on = {}; notas.forEach(n => on[n.midi] = n);
    const rot = 'role="img" aria-label="Teclado' + (ch ? ' de ' + esc(ch.sym) + ': ' + esc(notas.map(n => n.label).join(' ')) : '') + '"';
    let s = grande ? `<svg class="mkb" viewBox="0 30 ${br.length * W} ${H - 30}" ${rot}>` : `<svg class="kb" viewBox="-1 -1 ${br.length * W + 2} ${H + 16}" ${rot}>`;
    const pretas = []; for (let m = lo; m <= hi; m++) if (preta(m) && xw[m - 1] !== undefined) pretas.push(m);
    if (grande) {
      for (const m of br) { const n = on[m]; s += `<rect class="k w${n ? ' ' + n.h : ''}" data-m="${m}" x="${xw[m] + 1}" y="1" width="${W - 2}" height="${H - 2}" rx="5"/>`;
        if (n) s += `<text class="kn on" x="${xw[m] + W / 2}" y="${H - 34}">${nomePc(n.label)}</text><text class="kd on" x="${xw[m] + W / 2}" y="${H - 16}">${n.deg}</text>`; else if (m % 12 === 0) s += `<text class="kn" x="${xw[m] + W / 2}" y="${H - 16}">C${m / 12 - 1}</text>`; }
      for (const m of pretas) { const n = on[m]; s += `<rect class="k b${n ? ' ' + n.h : ''}" data-m="${m}" x="${bx(m)}" y="1" width="${BW}" height="${BH}" rx="4"/>`;
        if (n) s += `<text class="kn on bk" x="${bx(m) + BW / 2}" y="${BH - 30}">${nomePc(n.label)}</text><text class="kd on bk" x="${bx(m) + BW / 2}" y="${BH - 14}">${n.deg}</text>`; }
    } else {
      for (const m of br) { s += `<rect class="w" x="${xw[m]}" y="0" width="${W}" height="${H}" rx="2"/>`; if (m % 12 === 0) s += `<text class="oct${m === 60 ? ' c4' : ''}" x="${xw[m] + W / 2}" y="${H + 11}">C${m / 12 - 1}</text>`; }
      for (const m of pretas) s += `<rect class="b" x="${bx(m)}" y="0" width="${BW}" height="${BH}" rx="1.5"/>`;
      for (const n of notas) { const b = preta(n.midi), cx = b ? bx(n.midi) + BW / 2 : xw[n.midi] + W / 2, cy = b ? BH - 11 : H - 13; s += `<circle class="${n.h}d" cx="${cx}" cy="${cy}" r="${b ? 7.6 : 8.6}"/><text class="dl" x="${cx}" y="${cy + .5}" font-size="${n.deg.length > 2 ? 6.6 : n.deg.length === 2 ? 7.6 : 9}">${n.deg}</text>`; }
    }
    return s + '</svg>';
  }
  const dedoLH = n => Aberturas.texto('lh', n), dedoRH = n => Aberturas.texto('rh', n);
  function conducao(a, b) {
    const p = b.rh.map(n => { const o = a.rh.reduce((x, y) => Math.abs(n.midi - y.midi) < Math.abs(n.midi - x.midi) ? y : x), d = n.midi - o.midi; return d === 0 ? `${n.label} fica` : Math.abs(d) <= 2 ? `${o.label} vai a ${n.label} (${Math.abs(d) === 1 ? 'meio tom' : '1 tom'})` : `${n.label} (salto)`; });
    return `<b>Vindo de ${esc(a.sym)}:</b> ${p.join(' · ')}. <b>Baixo:</b> ${a.lh[0].label} para ${b.lh[0].label}.`;
  }
  const PAPEL = { orig: 'Acorde da música', pas: 'Acorde de passagem', emp: 'Empréstimo modal' };
  function cartao(v, ant, alvo, faixa) {
    const nl = a => a.map(n => `<span>${n.label}<small>${n.deg}</small></span>`).join('');
    return `<div class="chord ${v.papel}${alvo ? ' alvo' : ''}" data-ev="${v.id}"><div class="chord-top"><div><div class="sym">${esc(v.sym)}</div><div class="fn">${esc(v.fn || '')}</div><div class="papel t-${v.papel}">${alvo ? 'Acorde alvo (próximo compasso)' : PAPEL[v.papel]}</div></div><button type="button" class="btn ghost" data-ouvir="${v.id}" aria-label="Ouvir ${esc(v.sym)}">▶</button></div>
      ${teclado(v, false, faixa)}<div class="notes"><span class="hand lh">ME</span><span class="nl">${nl(v.lh)}</span><span class="hand rh">MD</span><span class="nl">${nl(v.rh)}</span></div>
      <div class="fing">${Aberturas.rotulo(v)}Dedos: ME ${dedoLH(v.lh)}, MD ${dedoRH(v.rh)}</div>${ant ? `<div class="vl">${conducao(ant, v)}</div>` : ''}</div>`;
  }

  /* ================= cálculo ================= */
  let R = null;
  function abrir(chords, estilo) { // dá voz a uma lista de acordes, com condução
    let prev = null; return chords.map((c, i) => { const v = voiceChord(c, c.style || estilo, prev); prev = { bass: v.bass, rh: v.rh.map(n => n.midi) }; return { ...v, dur: c.dur, papel: c.papel || 'orig', alvo: c.alvo, fn: c.fn, bar: c.bar, tomT: c.tomT, bruto: c, id: i }; });
  }
  function calcular() {
    const beats = +st.beats, L = Comp.lerSequencia(st.seq, beats, +st.por);
    if (!L.secs.length) return { vazio: true, ruins: L.ruins };
    const flat = L.secs.flatMap(s => s.bars.flat());
    const tomOrig = st.tom === 'auto' ? Comp.detectarTom(flat) : Comp.lerTom(st.tom);
    let key = tomOrig;
    if (st.para !== 'mesmo') { const alvo = { tonic: parseName(st.para), mode: tomOrig.mode }; for (const c of flat) { c.root = Comp.transpor(c.root, tomOrig.tonic, alvo.tonic); if (c.bass) c.bass = Comp.transpor(c.bass, tomOrig.tonic, alvo.tonic); } key = alvo; }
    const F = Comp.rearmonizar(L.secs, key, { style: st.estilo, nivel: st.nivel, passagem: st.passagem, emprestimo: st.emprestimo, escolhas: st.escolhas, semente: st.semente });
    const secs = [], evs = []; let nb = 0;
    const bloco = q => { const b = Comp.moldura(key, beats, q, st.estilo); return { nome: q === 'intro' ? 'Introdução criada' : 'Final criado', extra: true, bars: b.map(x => { x.forEach(c => evs.push({ ...c, bar: nb })); return { n: nb++, fs: [] }; }) }; };
    if (st.intro) secs.push(bloco('intro'));
    L.secs.forEach((s, si) => secs.push({ nome: s.nome, bars: s.bars.map((b, bi) => { const fs = F.filter(f => f.si === si && f.bi === bi); fs.forEach(f => { f.bar = nb; f.out.forEach(c => evs.push({ ...c, bar: nb })); }); return { n: nb++, fs }; }) }));
    if (st.turn) secs.push(bloco('final'));
    const voz = abrir(evs, st.estilo);
    const orig = abrir(F.map(f => ({ root: bestRoot(f.orig.root, 'tri'), kind: f.orig.kind, bass: f.orig.bass, dur: f.dur, fn: Comp.grau(key, f.orig), bar: f.bar })), 'basic');
    return { secs, F, voz, orig, key, tomOrig, ruins: L.ruins, nb };
  }

  /* ================= saída ================= */
  const COMP = {
    mpb: ['Bossa: baixo nos tempos 1 e 3 (fundamental e 5ª). MD em 1, no contratempo do 2 e no 4. Toque leve, sem acento no 2 e 4.', 'Estrofe com ME e 3 notas na MD. No refrão, dobre a nota de cima em oitava.'],
    jazz: ['Charleston: MD no tempo 1 e no contratempo do 2. Deixe espaço e mude a posição do ataque a cada 4 compassos.', 'Estrofe em shells (fundamental e 7ª). No refrão, voicing completo e antecipação de colcheia.'],
    gospel: ['ME em oitavas no 1 e no 3, com nota de aproximação antes da troca. MD segura e repete no contratempo do 3.', 'Estrofe com acordes longos e pad. No refrão, oitavas na ME e as passagens bem marcadas.'],
    neo: ['MD um pouco atrás do tempo: ataque no 1 e no contratempo do 2, curto. ME com fundamental e 7ª.', 'Estrofe com Rhodes e poucas notas. No refrão, some pad e fills em 4ªs entre os acordes.'],
    basic: ['Um acorde por tempo forte e baixo no tempo 1. Comece em semibreves e só depois ponha ritmo.', 'Estrofe com acordes longos. No refrão, repita o acorde em semínimas.']
  };
  const optTons = (sel, com) => com + Comp.T_MAJ.map(t => `<option value="${t}">${t}</option>`).join('');
  function render() {
    const tocando = !!toc && toc.longo && !toc.treino; if (!tocando) parar(); VARS = {}; R = calcular(); const S = $('saida');
    if (R.vazio) { S.innerHTML = `<div class="card"><p class="why">${st.seq.trim() ? 'Ainda não reconheci acordes nesse texto. Use cifras como C, Am7, F#m7(b5) ou D/F#.' : 'Escreva a sequência acima, traga um PDF ou cole uma cifra.'}</p></div>`; $('tom').options[0].text = 'Detectar sozinho'; return; }
    $('tom').options[0].text = 'Detectado: ' + Comp.tomTxt(R.tomOrig); $('para').options[0].text = 'Mesmo tom (' + Comp.tomTxt(R.tomOrig) + ')';
    $('dk-tom').textContent = Comp.tomTxt(R.key);
    if (st.sel >= R.nb) st.sel = 0;
    const nP = R.F.filter(f => f.pas).length, nE = R.F.filter(f => f.emp).length;
    S.innerHTML = `
      <section class="summary"><div class="big">${esc(Comp.tomTxt(R.key))}</div><div class="meta"><div><b>${nP}</b> ${nP === 1 ? 'passagem' : 'passagens'} e <b>${nE}</b> ${nE === 1 ? 'empréstimo' : 'empréstimos'} em ${R.F.length} acordes</div><div class="leg2"><span><i class="c-orig"></i>acorde da música</span><span><i class="c-pas"></i>passagem</span><span><i class="c-emp"></i>empréstimo modal</span></div></div></section>
      ${R.ruins.length ? `<p class="msg av">Não reconheci e deixei de fora: ${esc(R.ruins.slice(0, 12).join(', '))}. Corrija no campo de acordes se fizer falta.</p>` : ''}
      <div class="linha acoes"><button type="button" class="btn" id="o-novo">▶ Ouvir rearmonizada</button><button type="button" class="btn ghost" id="o-orig">▶ Ouvir original</button><button type="button" class="btn ghost" id="o-para">■ Parar</button><button type="button" class="btn ghost" id="copiar">Copiar cifra</button></div>
      <div class="linha sorteio"><button type="button" class="btn novo" data-sorteia>↻ Nova combinação</button><button type="button" class="btn ghost" id="anterior"${hist.length ? '' : ' disabled'}>Voltar à anterior</button>${st.semente || Object.keys(st.escolhas).length ? '<button type="button" class="btn ghost" id="refazer">Sugestão inicial</button>' : ''}<span class="why">${Object.keys(st.fixos).length ? 'O que você escolheu à mão fica preso no sorteio.' : 'Sorteia outras passagens e outros empréstimos para a música toda.'}</span></div>
      ${R.secs.map(s => `<section class="secao">${s.nome || R.secs.length > 1 ? `<h2>${esc(s.nome || 'Música')}</h2>` : ''}<div class="chart">${s.bars.map(b => compasso(b)).join('')}</div>${s.bars.some(b => b.n === st.sel) ? `<div class="det" id="det">${detalhe(s.bars.find(b => b.n === st.sel))}</div>` : ''}</section>`).join('')}
      ${estudo()}`;
    if (tocando) recarregar(); if (window.Midi) Midi.refazer();
    salvarSt();
  }
  const compasso = b => `<button type="button" class="cp" data-bar="${b.n}" aria-pressed="${b.n === st.sel}"><span class="de" data-n="${b.n + 1}">${b.fs.map(f => `<span>${esc(Comp.simbolo({ ...f.orig, root: bestRoot(f.orig.root, 'tri') }))}</span>`).join('')}</span><span class="pa">${R.voz.filter(v => v.bar === b.n).map(v => `<span class="t-${v.papel}" data-ev="${v.id}">${esc(v.sym)}</span>`).join('')}</span></button>`;
  /* treino de um trecho nos 12 tons */
  const treino = { n: 1, tom: null, ordem: 'quartas' };
  const tonsTreino = () => {
    const base = R.key.mode === 'min' ? Comp.T_MIN : Comp.T_MAJ, i0 = pcOf(R.key.tonic), p = { quartas: 5, quintas: 7, sobe: 1, desce: 11 }[treino.ordem];
    return Array.from({ length: 12 }, (_, k) => k ? base[(i0 + k * p) % 12] : disp(R.key.tonic));
  };
  function trecho(tom) { // o trecho mais o acorde de chegada, transposto; a chegada ocupa um compasso
    const ate = Math.min(R.nb, st.sel + treino.n), vs = R.voz.filter(v => v.bar >= st.sel && v.bar < ate), prox = R.voz[vs[vs.length - 1].id + 1], T = parseName(tom), K = R.key.tonic;
    const mv = (v, extra) => { const c = v.bruto; return { ...c, root: bestRoot(Comp.transpor(c.root, K, T), c.kind), bass: c.bass ? Comp.transpor(c.bass, K, T) : null, style: c.style || st.estilo, bar: undefined, tomT: tom, ...extra }; };
    return vs.map(v => mv(v)).concat(prox ? mv(prox, { dur: +st.beats, alvo: true }) : []);
  }
  const suf = () => R.key.mode === 'min' ? 'm' : '';
  function caixaTreino() {
    const tons = tonsTreino(); const tom = tons.includes(treino.tom) ? treino.tom : (treino.tom = tons[0]);
    const vs = VARS.treino = abrir(trecho(tom), st.estilo), ms = vs.flatMap(x => x.lh.concat(x.rh)).map(n => n.midi), faixa = [Math.min(...ms) - 1, Math.max(...ms) + 1];
    const op = (l, a) => l.map(([v, t]) => `<option value="${v}"${String(v) === String(a) ? ' selected' : ''}>${t}</option>`).join('');
    return `<div class="troca treino" id="treino"><h4>Treinar este trecho em todos os tons</h4>
      <div class="linha"><label class="dk-box">Trecho: <select id="tr-n">${op([[1, 'só este compasso'], [2, '2 compassos'], [4, '4 compassos'], [8, '8 compassos'], [999, 'até o fim da música']], treino.n)}</select></label><label class="dk-box">Ordem: <select id="tr-ordem">${op([['quartas', 'ciclo das quartas (C, F, Bb)'], ['quintas', 'ciclo das quintas (C, G, D)'], ['sobe', 'subindo meio tom'], ['desce', 'descendo meio tom']], treino.ordem)}</select></label></div>
      <div class="chips" role="group" aria-label="Tom do treino">${tons.map(t => `<button type="button" class="chip tomt" data-tomt="${t}" aria-pressed="${t === tom}">${t}${suf()}</button>`).join('')}</div>
      <div class="linha"><button type="button" class="btn" data-trein="um">▶ Ouvir em ${tom}${suf()}</button><button type="button" class="btn ghost" data-trein="todos">▶ Rodar os 12 tons</button><button type="button" class="btn ghost" data-trein="prox">Próximo tom</button><button type="button" class="btn ghost" data-trein="musica">Passar a música toda para ${tom}${suf()}</button></div>
      <div class="vkb">${vs.slice(0, 12).map(x => `<figure data-toca="treino:${x.id}"><figcaption class="t-${x.papel}">${esc(x.sym)}${x.alvo ? ' <small>alvo</small>' : ''}</figcaption>${teclado(x, false, faixa)}<div class="vn"><span class="t-pas">ME ${x.lh.map(n => n.label).join(' ')}</span> <span class="vmd">MD ${x.rh.map(n => n.label).join(' ')}</span></div></figure>`).join('')}</div>
      ${vs.length > 12 ? '<p>Aqui aparecem os 12 primeiros acordes. O teclado grande mostra todos enquanto toca.</p>' : ''}</div>`;
  }
  const refazTreino = () => { const e = $('treino'); if (e) e.outerHTML = caixaTreino(); };
  function tocarTreino(todos) {
    const tons = tonsTreino(), i = tons.indexOf(treino.tom), L = todos ? tons.slice(i).concat(tons.slice(0, i)) : [treino.tom];
    tocar(abrir(L.flatMap(trecho), st.estilo), false, { longo: true, treino: true });
  }

  /* caixa de variações por estilo de um bloco */
  let VARS = {};
  function caixa(f, tipo, titulo, nada, semNada) {
    const k = tipo + f.i, est = aba[k] || f.style, L = Comp.variacoes(f, tipo, R.key, est), emUso = tipo === 'e' ? f.emp : f.pas;
    const cards = L.map(v => {
      const vs = abrir(v.chords, est), id = k + ':' + v.id, uso = emUso && emUso.id === v.id && f.style === est; VARS[id] = vs;
      const ms = vs.flatMap(x => x.lh.concat(x.rh)).map(n => n.midi), faixa = [Math.min(...ms) - 1, Math.max(...ms) + 1];
      return `<article class="vari${uso ? ' uso' : ''}"><div class="chord-top"><div><div class="sym">${vs.map(x => `<span class="t-${x.papel}">${esc(x.sym)}</span>`).join(' → ')}</div><div class="fn">${esc(v.titulo)}</div></div></div>
        <div class="vkb">${vs.map(x => `<figure data-toca="${esc(id)}:${x.id}"><figcaption>${esc(x.sym)}${x.alvo ? ' <small>alvo</small>' : ''}</figcaption>${teclado(x, false, faixa)}<div class="vn"><span class="t-pas">ME ${x.lh.map(n => n.label).join(' ')}</span> <span class="vmd">MD ${x.rh.map(n => n.label).join(' ')}</span></div></figure>`).join('')}</div>
        <p>${esc(v.why)}</p>${v.aviso ? `<p class="aviso">${esc(v.aviso)}</p>` : ''}
        <div class="linha"><button type="button" class="btn ghost" data-vouve="${esc(id)}">▶ Ouvir</button><button type="button" class="btn${uso ? ' ghost' : ''}" data-usa="${esc(id)}" data-est="${est}"${uso ? ' disabled' : ''}>${uso ? 'Em uso' : 'Usar na composição'}</button></div></article>`;
    }).join('');
    return `<div class="troca ${tipo}"><div class="card-head"><h4>${titulo}</h4><button type="button" class="chip" data-nada="${k}" aria-pressed="${semNada}">${nada}</button></div>
      <div class="chips" role="group" aria-label="Variações por estilo"><span class="rot">Variações por estilo</span>${Comp.ESTILOS.map(e => `<button type="button" class="chip" data-aba="${k}" data-est="${e}" aria-pressed="${e === est}">${STYLE_NAME[e]}${e === f.style && emUso ? ' •' : ''}</button>`).join('')}</div>
      <div class="varis">${cards || '<p>Não há variação nesse estilo para este acorde.</p>'}</div></div>`;
  }
  function detalhe(b) {
    const vs = R.voz.filter(v => v.bar === b.n), prox = R.voz[vs[vs.length - 1].id + 1];
    // mesma faixa de teclas em todos os cartões do compasso, para comparar as posições
    const ms = vs.concat(prox || []).flatMap(v => v.lh.concat(v.rh)).map(n => n.midi), faixa = [Math.min(...ms) - 1, Math.max(...ms) + 1];
    const trocas = b.fs.map(f => {
      let h = '';
      if (f.emps.length) h += caixa(f, 'e', `Substituição modal de ${esc(Comp.simbolo(f.base))}`, 'Manter o acorde', !f.emp) ;
      if (f.pass.length) h += caixa(f, 'p', `Encadeamento até o alvo ${esc(Comp.simbolo(f.alvo))}`, 'Sem passagem', !f.pas);
      else if (f.emp && f.emp.split) h += '<p class="why">O empréstimo já usa dois acordes e conduz ao alvo, por isso não há passagem extra aqui.</p>';
      return h;
    }).join('');
    const extra = b.fs.length ? '' : `<p class="why">${st.intro && b.n < 4 ? 'Introdução com o empréstimo ivm7 e bVII7 (ou IV7 dórico, no tom menor) antes de abrir a música.' : 'Final com acordes emprestados do modo menor e do frígio. O último, meio tom acima da tônica, desce para o repouso.'}</p>`;
    return `<div class="card-head"><h3>Compasso ${b.n + 1}</h3><div class="linha"><button type="button" class="btn ghost" data-daqui="${b.n}">▶ Composição daqui</button><button type="button" class="btn ghost" data-barra="${b.n}">▶ Ouvir com a chegada</button><button type="button" class="btn ghost" data-ir="-1" aria-label="Compasso anterior"${b.n ? '' : ' disabled'}>◀</button><button type="button" class="btn ghost" data-ir="1" aria-label="Próximo compasso"${b.n < R.nb - 1 ? '' : ' disabled'}>▶</button></div></div>
      <div class="chords">${vs.map(v => cartao(v, R.voz[v.id - 1], false, faixa)).join('')}${prox ? cartao(prox, vs[vs.length - 1], true, faixa) : ''}</div>${caixaTreino()}${trocas}${extra}`;
  }
  function estudo() {
    const pas = {}, emp = {}; R.F.forEach(f => { if (f.pas) pas[f.pas.titulo] = (pas[f.pas.titulo] || 0) + 1; if (f.emp) emp[`${f.emp.grau}, do ${f.emp.modo}`] = (emp[`${f.emp.grau}, do ${f.emp.modo}`] || 0) + 1; });
    const li = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li>${esc(k)}${n > 1 ? ` (${n} vezes)` : ''}</li>`).join('');
    const top = Object.entries(pas).sort((a, b) => b[1] - a[1])[0], c = COMP[st.estilo];
    return `<div class="estudo"><div class="lbox"><h3>O que foi usado</h3><ul>${li(pas)}${li(emp)}${Object.keys(pas).length + Object.keys(emp).length ? '' : '<li>Só enriquecimento, sem trocar acordes. Ligue os dois princípios acima.</li>'}</ul></div>
      <div class="lbox"><h3>Como tocar</h3><ul><li>${c[0]}</li><li>${c[1]}</li><li>Fill: no último tempo antes do alvo, arpeje a MD do acorde de passagem de baixo para cima.</li></ul></div>
      <div class="lbox"><h3>Como memorizar</h3><ul><li>Toque só os baixos da versão nova, cantando os originais por cima.</li><li>Depois junte a MD em blocos, a 60 bpm, dizendo quais notas ficam e quais andam meio tom.</li><li>${top ? `Técnica da semana: ${esc(top[0])}. Leve para os 12 tons pelo ciclo das quintas.` : 'Leve a sequência para os 12 tons pelo ciclo das quintas.'}</li></ul></div></div>`;
  }

  /* ================= som ================= */
  let dock = Object.assign({ timbre: 'pianopad', bpm: 76, vol: .8, min: innerWidth < 700, cur: null }, ler('composicao-dock-2', {}));
  let ac = null, timers = [];
  function sintetizar(midi, atraso, dur, vel) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + atraso, g = ac.createGain(), o = ac.createOscillator(), v = .16 * vel / 127 * dock.vol; o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v + .0002, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .2); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .25); sinos.push(o);
  }
  let sinos = [];
  const nota = (m, a, d, v) => { if (window.Som && Som.ok) Som.play(m, a, d, v); else sintetizar(m, a, d, v); };
  const apaga = () => document.querySelectorAll('.on[data-ev],.playing,.tocando').forEach(e => e.classList.remove('on', 'playing', 'tocando'));
  const soar = (v, a, d) => { v.lh.forEach((n, i) => nota(n.midi, a + i * .012, d, 72)); v.rh.forEach((n, i) => nota(n.midi, a + .02 + i * .012, d, 84)); };

  /* Ritmos: posições em tempos dentro do compasso. l = baixo, q = segunda nota da ME, d = MD; c = quanto a nota dura (1 = ligada) */
  const RIT = {
    bloco: { n: 'Acordes longos', l: [], d: [], c: 1 },
    balada: { n: 'Balada em semínimas', l: [0, 2], d: [0, 1, 2, 3], c: .95 },
    arpejo: { n: 'Arpejo em colcheias', l: [0], arp: true, c: 1 },
    bossa: { n: 'Bossa nova', l: [0], q: [1.5, 2, 3.5], d: [0, 1.5, 3], c: .7 },
    samba: { n: 'Samba', l: [0, 2], q: [1, 3], d: [0, .75, 1.5, 2.25, 3.25], c: .5 },
    baiao: { n: 'Baião', l: [0, 1.5], q: [2], d: [.5, 1.5, 2.5, 3.5], c: .6 },
    charleston: { n: 'Jazz (Charleston)', l: [0], d: [0, 1.667], c: .6 },
    gospel: { n: 'Gospel', l: [0, 2, 3.5], d: [0, 1.5, 2.5, 3], c: .9 },
    neo: { n: 'Neo-soul', l: [0, 1.75, 2.5], d: [0, 1.75, 2.75], c: .65, atras: .06 },
    soul: { n: 'Soul em semínimas curtas', l: [0, 1.5, 2], d: [0, 1, 2, 3], c: .45 },
    valsa: { n: 'Valsa', l: [0], d: [1, 2], c: .7 }
  };
  const RIT_EST = { mpb: 'bossa', jazz: 'charleston', gospel: 'gospel', neo: 'neo', basic: 'balada' };
  const LEV_EST = { mpb: 'bossa', jazz: 'swing', gospel: 'gospel-moderno', neo: 'neosoul', basic: 'pop-balada' };
  const ritmoAtual = () => st.ritmo !== 'auto' && RIT[st.ritmo] ? st.ritmo : st.beats === '3' ? 'valsa' : RIT_EST[st.estilo];
  /* acordes + ritmo → notas em tempos. Toda troca de acorde soa, mesmo fora do desenho, para nenhuma passagem sumir */
  function partitura(vs, rit) {
    const P = RIT[rit], bar = +st.beats, ev = [], marcas = []; let t = 0;
    for (const v of vs) {
      const ini = t, fim = t + v.dur, eps = 1e-6; marcas.push({ t: ini, v }); t = fim;
      const pega = pos => { const o = []; for (let b = Math.floor(ini / bar) * bar; b < fim; b += bar) for (const p of pos || []) if (p < bar && b + p > ini + .3 && b + p < fim - .2) o.push(b + p); return o; };
      const poe = (notas, ts, vel, c, a = 0) => ts.forEach((x, i) => { const ate = i + 1 < ts.length ? ts[i + 1] : fim; notas.forEach((n, k) => ev.push({ t: x + a + k * .012, midi: n.midi, d: Math.max(.2, (ate - x) * c), vel: vel - (i ? 8 : 0) })); });
      if (P.arp) { const seq = v.rh.concat(v.rh.slice(1, -1).reverse()); poe(v.lh, [ini], 74, 1); let i = 0; for (let x = ini; x < fim - eps; x += .5) ev.push({ t: x, midi: seq[i++ % seq.length].midi, d: Math.min(1, fim - x), vel: 82 }); continue; }
      if (P.q && v.lh.length > 1) { const L = pega(P.l).map(x => [x, 0]).concat(pega(P.q).map(x => [x, 1])).sort((a, b) => a[0] - b[0]); L.unshift([ini, 0]); L.forEach(([x, w], i) => ev.push({ t: x, midi: v.lh[w].midi, d: ((i + 1 < L.length ? L[i + 1][0] : fim) - x) * .92, vel: w ? 64 : 76 })); if (v.dur <= 1) ev.push({ t: ini, midi: v.lh[1].midi, d: v.dur * .9, vel: 64 }); }
      else poe(v.lh, [ini, ...pega((P.l || []).concat(P.q || []).sort((a, b) => a - b))], 74, P.c === 1 ? 1 : .92);
      // valsa: a MD espera o tempo 2 só quando o acorde dura o bastante
      const dm = pega(P.d); poe(v.rh, P === RIT.valsa && dm.length && ini % bar === 0 ? dm : [ini, ...dm], 84, P.c, P.atras || 0);
    }
    return { ev: ev.sort((a, b) => a.t - b.t), marcas, total: t };
  }

  /* Tocador: anda em passos. Com bateria, segue o relógio da levada; sem ela, usa o próprio */
  let toc = null;
  const botoes = () => { const on = !!toc && toc.longo; $('dk-comp').textContent = on ? '■ Parar' : '▶ Composição'; $('dk-comp').setAttribute('aria-pressed', String(on)); };
  function parar() {
    const t = toc; toc = null; timers.forEach(clearTimeout); timers = []; if (t) { clearInterval(t.rel); if (t.bat && window.Bateria) Bateria.stop(); }
    sinos.forEach(o => { try { o.stop(); } catch (e) {} }); sinos = []; if (window.Som && Som.ok) Som.stopAll(); apaga(); botoes(); if (window.Midi) Midi.voltar();
  }
  function acende(v) {
    apaga(); mostrar(v); if (v.tomT) { $('dk-fn').textContent = `Tom de ${v.tomT}${suf()} · ${v.fn || ''}`; if (treino.tom !== v.tomT) { treino.tom = v.tomT; refazTreino(); } } if (!toc || !toc.marca) return;
    document.querySelectorAll(`[data-ev="${v.id}"]:not(.alvo)`).forEach(e => e.classList.add(e.classList.contains('chord') ? 'playing' : 'on'));
    const cp = document.querySelector(`[data-bar="${v.bar}"]`); if (!cp) return; cp.classList.add('tocando');
    // acompanha a música só se a pessoa estava vendo o compasso anterior
    const visivel = e => { const r = e.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight - $('dock').offsetHeight; };
    if (toc.longo && toc.ult && toc.ult !== v.bar) { const a = document.querySelector(`[data-bar="${toc.ult - 1}"]`); if (a && toc.via && !visivel(cp)) cp.scrollIntoView({ block: 'center' }); }
    toc.ult = v.bar + 1; toc.via = visivel(cp);
  }
  // soa tudo que cai em [pos, pos + passo)
  function avancar(atraso, passo) {
    const T = toc, b = 60 / dock.bpm, de = T.pos, ate = de + passo - 1e-6;
    const lim = f => { for (const x of T.p.marcas) if (x.t >= de - 1e-6 && x.t < ate) f(x); };
    lim(x => timers.push(setTimeout(() => { if (toc === T) acende(x.v); }, (atraso + (x.t - de) * b) * 1000)));
    for (; T.i < T.p.ev.length && T.p.ev[T.i].t < ate; T.i++) { const e = T.p.ev[T.i]; if (e.t >= de - .05) nota(e.midi, Math.max(0, atraso + (e.t - de) * b), e.d * b, e.vel); }
    T.pos += passo; if (timers.length > 400) timers = timers.slice(-100);
    if (T.pos >= T.p.total - 1e-6) {
      if (T.longo && st.repetir) { ir(T, 0); return; }
      T.fim = true; timers.push(setTimeout(() => { if (toc === T) parar(); }, (atraso + passo * b) * 1000 + (T.longo ? 900 : 300)));
      if (T.bat && window.Bateria) timers.push(setTimeout(() => { if (toc === T) Bateria.stop(); }, Math.max(0, (atraso + passo * b) * 1000 - 130)));
    }
  }
  function ir(T, pos) { T.pos = pos; T.i = T.p.ev.findIndex(e => e.t >= pos - 1e-6); if (T.i < 0) T.i = T.p.ev.length; }
  function relogio() { // relógio próprio, em semicolcheias
    const T = toc; if (!T || T.fim) return; if (window.Bateria && Bateria.playing && T.longo) { T.quando = 0; return; }
    if (!T.quando) T.quando = performance.now() + 70;
    while (toc === T && !T.fim && T.quando < performance.now() + 130) { avancar(Math.max(0, (T.quando - performance.now()) / 1000), .25); T.quando += 15000 / dock.bpm; }
  }
  function passoBateria(i, atraso, passo, ciclo) {
    const T = toc; if (!T || !T.longo || T.fim) return; const bar = +st.beats;
    // começo do desenho da levada = começo de compasso
    if (i === 0 && ciclo % bar === 0) { const alvo = Math.round(T.pos / bar) * bar; if (Math.abs(alvo - T.pos) > .01) ir(T, alvo >= T.p.total ? 0 : alvo); }
    avancar(atraso, passo);
  }
  function tocar(vs, marca, op = {}) {
    parar(); if (!vs.length) return; if (window.Midi) Midi.pausar();
    const T = toc = { p: partitura(vs, op.longo ? ritmoAtual() : 'bloco'), pos: 0, i: 0, marca, longo: !!op.longo, treino: !!op.treino, orig: !!op.orig };
    if (op.bar) { const m = T.p.marcas.find(x => x.v.bar === op.bar); if (m) ir(T, m.t); }
    if (window.Som) Som.resume();
    if (T.longo && st.comBateria && window.Bateria) { T.bat = true; Bateria.aoPasso = passoBateria; Bateria.stop(); Bateria.start(); } else if (T.longo && window.Bateria) Bateria.aoPasso = passoBateria;
    T.rel = setInterval(relogio, 25); relogio(); botoes();
  }
  // troca feita durante a execução: continua do mesmo ponto com as notas novas
  function recarregar() { if (!toc || !R.voz) { parar(); return; } toc.p = partitura(toc.orig ? R.orig : R.voz, ritmoAtual()); if (toc.pos >= toc.p.total) toc.pos = 0; ir(toc, toc.pos); }
  const comporTocar = bar => { if (R && R.voz) { const orig = $('dk-versao').value === 'orig'; tocar(orig ? R.orig : R.voz, !orig, { longo: true, orig, bar }); } };
  function mostrar(v) {
    dock.cur = v; $('dk-sym').textContent = v ? v.sym : 'Toque um acorde'; $('dk-fn').textContent = v ? v.fn || '' : 'Clique em um compasso ou em Ouvir';
    $('dk-deg').innerHTML = v ? ['lh', 'rh'].map(h => v[h].map(n => `<span class="dg ${h}">${nomePc(n.label)} (${n.deg})</span>`).join('')).join('') : '';
    $('dk-kb').innerHTML = teclado(v, true);
  }
  const dsave = () => gravar('composicao-dock-2', { timbre: dock.timbre, bpm: dock.bpm, vol: dock.vol, min: dock.min });
  const minimo = () => { document.documentElement.classList.toggle('dock-min', dock.min); $('dk-min').setAttribute('aria-expanded', String(!dock.min)); };
  $('dk-timbre').value = dock.timbre; $('dk-bpm').value = dock.bpm; $('dk-bpmv').textContent = dock.bpm; $('dk-vol').value = Math.round(dock.vol * 100); minimo();
  $('dk-timbre').addEventListener('change', e => { dock.timbre = e.target.value; dsave(); });
  $('dk-bpm').addEventListener('input', e => { dock.bpm = +e.target.value; $('dk-bpmv').textContent = dock.bpm; dsave(); });
  $('dk-vol').addEventListener('input', e => { dock.vol = +e.target.value / 100; if (window.Som) Som.setInstVolume(+e.target.value); dsave(); });
  $('dk-min').addEventListener('click', () => { dock.min = !dock.min; minimo(); dsave(); });
  $('dk-comp').addEventListener('click', () => { if (toc && toc.longo) parar(); else comporTocar(); });
  $('dk-versao').addEventListener('change', () => { if (toc && toc.longo) comporTocar(); });
  $('dk-ritmo').innerHTML = '<option value="auto">Do estilo</option>' + Object.entries(RIT).map(([k, x]) => `<option value="${k}">${x.n}</option>`).join('');
  $('dk-ritmo').value = RIT[st.ritmo] ? st.ritmo : 'auto'; $('dk-loop').checked = st.repetir; $('dk-bat').checked = st.comBateria;
  $('dk-ritmo').addEventListener('change', e => { st.ritmo = e.target.value; salvarSt(); if (toc && toc.longo) { if (toc.treino) parar(); else recarregar(); } });
  const TONS_TODOS = ['mesmo', 'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
  const mudarTom = d => { if (!R || !R.voz) return; const base = R.key.mode === 'min' ? Comp.T_MIN : Comp.T_MAJ; st.para = base[mod(pcOf(R.key.tonic) + d, 12)]; preencher(); render(); if (!toc) mostrar(R.voz.find(v => v.bar === st.sel) || R.voz[0]); };
  $('dk-desce').addEventListener('click', () => mudarTom(-1)); $('dk-sobe').addEventListener('click', () => mudarTom(1));
  $('dk-loop').addEventListener('change', e => { st.repetir = e.target.checked; salvarSt(); });
  $('dk-bat').addEventListener('change', e => { st.comBateria = e.target.checked; salvarSt(); if (toc && toc.longo && window.Bateria) { if (st.comBateria) { toc.bat = true; Bateria.start(); } else Bateria.stop(); } });
  $('dk-sorteia').addEventListener('click', () => sortear());
  // o conteúdo nunca fica escondido atrás do teclado
  const altura = new ResizeObserver(() => { const h = $('dock').offsetHeight; document.body.style.paddingBottom = h + 32 + 'px'; document.documentElement.style.scrollPaddingBottom = h + 16 + 'px'; }); altura.observe($('dock'));
  $('dk-play').addEventListener('click', () => { if (dock.cur) { const v = dock.cur; parar(); soar(v, .03, 2); } });
  $('dk-kb').addEventListener('pointerdown', e => { const k = e.target.closest('[data-m]'); if (!k) return; nota(+k.dataset.m, 0, 1.2, 96); k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 180); });

  /* ================= eventos da saída ================= */
  function textoCifra() {
    return `Tom: ${Comp.tomTxt(R.key)}\n\n` + R.secs.map(s => (s.nome ? `[${s.nome}]\n` : '') + s.bars.map((b, i) => R.voz.filter(v => v.bar === b.n).map(v => v.sym).join(' ') + (i % 4 === 3 || i === s.bars.length - 1 ? ' |\n' : ' | ')).join('').replace(/(^|\n)(?=[A-G])/g, '$1| ')).join('\n');
  }
  function selecionar(n) { st.sel = n; const y = document.querySelector(`[data-bar="${n}"]`)?.getBoundingClientRect().top; render(); const novo = document.querySelector(`[data-bar="${n}"]`); if (y !== undefined && novo) scrollBy(0, novo.getBoundingClientRect().top - y); if (novo) novo.focus({ preventScroll: true }); mostrar(R.voz.find(v => v.bar === n)); }
  const guardar = () => { hist.push(JSON.stringify([st.semente, st.escolhas, st.fixos])); if (hist.length > 30) hist.shift(); };
  function sortear() {
    if (!R || !R.voz) return; const antes = R.voz.map(v => v.sym).join(' '); guardar();
    const presas = {}; for (const k in st.fixos) if (st.escolhas[k] !== undefined) presas[k] = st.escolhas[k]; st.escolhas = presas;
    const seq = calcSimbolos; let n = 0; do { st.semente = 1 + Math.floor(Math.random() * 1e6); } while (seq() === antes && ++n < 20);
    const y = scrollY; render(); scrollTo(0, y); if (!(toc && toc.longo)) mostrar(R.voz.find(v => v.bar === st.sel) || R.voz[0]);
    dica(R.voz.map(v => v.sym).join(' ') === antes ? 'Com essas opções não há outra combinação. Aumente a ousadia ou solte alguma escolha em "Sugestão inicial".' : '');
  }
  const calcSimbolos = () => calcular().voz.map(v => v.sym).join(' ');
  $('saida').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) { const g = e.target.closest('[data-toca]'); if (g) { const x = g.dataset.toca, k = x.lastIndexOf(':'), v = VARS[x.slice(0, k)][+x.slice(k + 1)]; parar(); mostrar(v); soar(v, .03, 2); return; } const c = e.target.closest('.chord'); if (c) c.querySelector('[data-ouvir]').click(); return; }
    const d = b.dataset;
    if (d.bar) return selecionar(+d.bar);
    if (d.ir) return selecionar(st.sel + +d.ir);
    if (d.ouvir) { const v = R.voz[+d.ouvir]; parar(); mostrar(v); return soar(v, .03, 2); }
    if (d.barra) { const vs = R.voz.filter(v => v.bar === +d.barra), p = R.voz[vs[vs.length - 1].id + 1]; return tocar(p ? vs.concat({ ...p, dur: 2 }) : vs, true); }
    if (d.tomt) { treino.tom = d.tomt; refazTreino(); return tocarTreino(false); }
    if (d.trein) {
      if (d.trein === 'musica') { const t = treino.tom; parar(); st.para = t; preencher(); render(); return; }
      if (d.trein === 'prox') { const L = tonsTreino(); treino.tom = L[(L.indexOf(treino.tom) + 1) % 12]; refazTreino(); return tocarTreino(false); }
      return tocarTreino(d.trein === 'todos');
    }
    if (d.daqui) return comporTocar(+d.daqui);
    if ('sorteia' in d) return sortear();
    if (d.vouve) return tocar(VARS[d.vouve], false);
    if (d.aba) { aba[d.aba] = d.est; const y = scrollY; render(); scrollTo(0, y); const f = document.querySelector(`[data-aba="${d.aba}"][data-est="${d.est}"]`); if (f) f.focus({ preventScroll: true }); return; }
    if (d.usa || d.nada) {
      const [k, id] = d.usa ? d.usa.split(':') : [d.nada, ''], i = k.slice(1);
      guardar();
      // fixa o resto como está, para que uma troca não mude as outras
      R.F.forEach(f => { st.escolhas['e' + f.i] = f.emp ? f.emp.id : ''; if (f.pass.length) st.escolhas['p' + f.i] = f.pas ? f.pas.id : ''; });
      st.escolhas[k] = id; st.fixos[k] = 1; if (d.usa) { st.escolhas['s' + i] = d.est; st.fixos['s' + i] = 1; st.fixos['e' + i] = 1; if (k[0] === 'p') { const j = +i + 1; st.fixos['e' + j] = 1; if (st.escolhas['s' + j] === undefined) st.escolhas['s' + j] = R.F[j].style; st.fixos['s' + j] = 1; } aba['e' + i] = aba['p' + i] = d.est; }
      const y = scrollY; render(); scrollTo(0, y); if (toc && toc.longo) return;
      const vs = R.voz.filter(v => v.bar === st.sel), p = R.voz[vs[vs.length - 1].id + 1]; return tocar(p ? vs.concat({ ...p, dur: 2 }) : vs, true);
    }
    if (b.id === 'o-novo') { $('dk-versao').value = 'nova'; comporTocar(); } else if (b.id === 'o-orig') { $('dk-versao').value = 'orig'; comporTocar(); } else if (b.id === 'o-para') parar();
    else if (b.id === 'refazer') { const sel = st.sel; Object.assign(st, zerar(), { sel }); render(); }
    else if (b.id === 'anterior') { [st.semente, st.escolhas, st.fixos] = JSON.parse(hist.pop()); render(); }
    else if (b.id === 'copiar') { try { await navigator.clipboard.writeText(textoCifra()); b.textContent = 'Copiada'; } catch (err) { b.textContent = 'O navegador não deixou copiar'; } setTimeout(() => { b.textContent = 'Copiar cifra'; }, 1800); }
  });

  $('saida').addEventListener('change', e => { if (e.target.id === 'tr-n') treino.n = +e.target.value; else if (e.target.id === 'tr-ordem') treino.ordem = e.target.value; else return; const id = e.target.id; if (toc && toc.treino) parar(); refazTreino(); $(id).focus({ preventScroll: true }); });

  /* escolha de aberturas (aberturas-ui.js) */
  window.AberturaPag = {
    atual: () => dock.cur, mostrar, tocar(v) { parar(); soar(v, .03, 2); },
    atualizar() { if (!R || !R.voz) return; const y = scrollY; render(); scrollTo(0, y); if (toc && toc.longo) { if (toc.treino) parar(); else recarregar(); } }
  };
  /* modo Praticar (midi.js) */
  window.MidiSeq = {
    opcoes: [['musica', 'Música toda'], ['trecho', 'Trecho do compasso'], ['tons', 'Trecho nos 12 tons']],
    montar(op, suave) {
      if (!R || !R.voz) return null; if (!suave) parar();
      if (op === 'musica') return { itens: R.voz, ini: Math.max(0, R.voz.findIndex(v => v.bar === st.sel)) };
      const tons = tonsTreino(), i = Math.max(0, tons.indexOf(treino.tom)), L = op === 'tons' ? tons.slice(i).concat(tons.slice(0, i)) : [tons[i]];
      return { itens: abrir(L.flatMap(trecho), st.estilo), ini: 0 };
    },
    mostrar(v) { acende(v); const cp = v.tomT ? null : document.querySelector(`[data-bar="${v.bar}"]`); if (cp) { cp.classList.add('tocando'); document.querySelectorAll(`.cp [data-ev="${v.id}"]`).forEach(e => e.classList.add('on')); cp.scrollIntoView({ block: 'nearest' }); } }
  };

  /* ================= entrada ================= */
  let espera = 0;
  const novaSeq = (t, extra = {}) => { parar(); Object.assign(st, { seq: t }, zerar(), extra); $('seq').value = t; preencher(); render(); mostrar(R.voz ? R.voz[0] : null); };
  $('seq').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => { if (Comp.precisaLimpar($('seq').value)) return importar($('seq').value, 'texto colado'); parar(); st.seq = $('seq').value; Object.assign(st, zerar()); render(); }, 350); });
  function importar(texto, origem) {
    const r = Comp.limparCifra(texto);
    if (!r.n) { dica(`Não encontrei linhas de acordes no ${origem}. Confira se a cifra aparece como texto (C, Am7, F#m).`, 'er'); return false; }
    const tomOk = r.info.tom && (Comp.T_MAJ.concat(Comp.T_MIN.map(x => x + 'm'))).includes(r.info.tom);
    novaSeq(r.texto, { tom: tomOk ? r.info.tom : 'auto' });
    dica(`Li ${r.n} acordes do ${origem}${tomOk ? ', no tom de ' + r.info.tom : ''}.${r.info.capo ? ` A cifra usa capotraste na ${r.info.capo}ª casa: os acordes estão na forma do violão. Para soar como a gravação, suba ${r.info.capo} ${r.info.capo > 1 ? 'semitons' : 'semitom'} em "Tocar em".` : ''} Confira a sequência e marque os compassos com | se precisar.`, 'ok');
    return true;
  }
  $('modos').addEventListener('click', e => { const b = e.target.closest('[data-modo]'); if (!b) return; document.querySelectorAll('[data-modo]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('m-pdf').hidden = b.dataset.modo !== 'pdf'; $('m-link').hidden = b.dataset.modo !== 'link'; if (b.dataset.modo === 'link') $('url').focus(); else if (b.dataset.modo === 'txt') $('seq').focus(); });
  $('exs').innerHTML = EXS.map(([n], i) => `<button type="button" class="chip" data-ex="${i}">${esc(n)}</button>`).join('');
  $('exs').addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) { dica(''); novaSeq(EXS[+b.dataset.ex][1], { tom: 'auto', nome: '' }); } });

  /* PDF: lê o texto com posição e remonta as linhas */
  let pdfPronto = null;
  const carregarPdf = () => pdfPronto || (pdfPronto = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'pdf.min.js'; s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js'; ok(pdfjsLib); }; s.onerror = () => { pdfPronto = null; no(new Error('pdf')); }; document.head.appendChild(s); }));
  function linhasDaPagina(items, larg) {
    const it = items.filter(i => i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: i.height || Math.abs(i.transform[3]) || 10 }));
    // duas colunas: existe um corredor vertical perto do meio que quase ninguém cruza
    let corte = null; for (let f = .42; f <= .58 && corte === null; f += .02) { const c = larg * f, cruza = it.filter(i => i.x < c && i.x + i.w > c).length, e = it.filter(i => i.x + i.w <= c).length, d = it.filter(i => i.x >= c).length; if (cruza <= it.length * .03 && e > it.length * .25 && d > it.length * .25 && it.length > 30) corte = c; }
    const montar = a => { const L = []; for (const i of a.sort((p, q) => q.y - p.y)) { const l = L.find(z => Math.abs(z.y - i.y) < Math.max(3, Math.min(z.h, i.h) * .55)); if (l) l.a.push(i); else L.push({ y: i.y, h: i.h, a: [i] }); }
      return L.map(l => { let t = '', fim = null; for (const i of l.a.sort((p, q) => p.x - q.x)) { t += (fim !== null && i.x - fim > i.h * .12 ? ' '.repeat(Math.min(8, Math.max(1, Math.round((i.x - fim) / (i.h * .5))))) : '') + i.s; fim = i.x + i.w; } return t; }).join('\n'); };
    return corte ? montar(it.filter(i => i.x < corte)) + '\n' + montar(it.filter(i => i.x >= corte)) : montar(it);
  }
  async function lerArquivo(f) {
    if (!f) return;
    try {
      if (/^image\//.test(f.type)) return lerImagens([f]);
      if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) return importar(await f.text(), 'arquivo');
      dica('Lendo o PDF…'); const lib = await carregarPdf();
      const doc = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
      let t = ''; const n = Math.min(doc.numPages, 12);
      for (let p = 1; p <= n; p++) { const pg = await doc.getPage(p); t += linhasDaPagina((await pg.getTextContent()).items, pg.getViewport({ scale: 1 }).width) + '\n'; }
      if (t.trim().length > 20) { importar(t, 'PDF'); return; }
      const im = []; for (let p = 1; p <= Math.min(n, 4); p++) { const pg = await doc.getPage(p), base = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 1400 / Math.max(base.width, base.height) }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; im.push(await new Promise(r => c.toBlob(r, 'image/jpeg', .85))); }
      return lerImagens(im);
    } catch (e) { console.warn(e); dica(e && e.name === 'PasswordException' ? 'Esse PDF tem senha. Remova a senha ou cole o texto da cifra.' : 'Não consegui abrir esse arquivo. Tente outro PDF ou cole o texto da cifra.', 'er'); }
  }
  $('b-arq').addEventListener('click', () => $('arq').click());
  $('arq').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; lerArquivo(f); });
  const zona = $('m-pdf'); ['dragover', 'dragleave', 'drop'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.toggle('solta', ev === 'dragover'); if (ev === 'drop') lerArquivo(e.dataTransfer.files[0]); }));
  // soltar fora da zona não pode trocar a página pelo arquivo
  ['dragover', 'drop'].forEach(ev => addEventListener(ev, e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); }));

  /* Claude, pela casca do app */
  const pend = {}; let ped = 0, atual = null;
  function pedir(texto, imagens) {
    if (!embedded) return Promise.resolve({ erro: 'indisponivel' });
    const id = 'c' + (++ped) + Date.now(); atual = id;
    return new Promise(ok => { const t = setTimeout(() => { delete pend[id]; parent.postMessage({ app: 'harmonia', cancelar: id }, '*'); ok({ erro: 'tempo' }); }, 150000); pend[id] = r => { clearTimeout(t); delete pend[id]; ok(r); }; parent.postMessage({ app: 'harmonia', pedido: id, texto, imagens }, '*'); });
  }
  addEventListener('message', e => {
    const d = e.data; if (!d || d.app !== 'harmonia' || e.source !== parent) return;
    if (d.resposta && pend[d.resposta]) pend[d.resposta](d);
    if (d.stopDrums) parar();
  });
  const FORMATO = 'Responda só com JSON: {"encontrada": true ou false, "titulo": "", "artista": "", "tom": "G ou Em", "capotraste": 0, "secoes": [{"nome": "Refrão", "acordes": "G | D/F# | Em7 | C"}], "fontes": ["https://..."]}. Em "acordes" use só cifras, na ordem da música, com | entre compassos. Nunca inclua a letra.';
  const ERROS = { indisponivel: 'O Claude não está disponível nesta janela.', tempo: 'A resposta demorou demais.', rate_limited: 'O limite de uso do Claude foi atingido por agora.', not_granted: 'O app ficou sem permissão para usar o Claude.' };
  const plano = ' Copie a página da cifra e cole no campo de acordes.';
  function receber(r, origem) {
    if (r.erro) { dica((ERROS[r.erro] || 'A busca falhou.') + plano, 'er'); return; }
    const v = r.valor || {}; const secs = Array.isArray(v.secoes) ? v.secoes : [];
    const texto = secs.map(s => `[${String(s && s.nome || 'Parte').replace(/[\[\]\n]/g, '').slice(0, 40)}]\n${String(s && s.acordes || '')}`).join('\n');
    const lido = Comp.lerSequencia(texto, +st.beats, 1);
    if (v.encontrada === false || !lido.secs.length) { dica('Não achei os acordes dessa cifra.' + plano, 'er'); return; }
    const tom = Comp.T_MAJ.concat(Comp.T_MIN.map(x => x + 'm')).includes(v.tom) ? v.tom : 'auto', capo = +v.capotraste || 0, nome = [v.titulo, v.artista].filter(Boolean).map(String).join(', ').slice(0, 80);
    novaSeq(texto, { tom, nome });
    const m = $('msg'); dica(`${nome || 'Cifra'}: ${lido.secs.reduce((a, s) => a + s.bars.length, 0)} compassos ${origem}. Compare com a cifra original antes de estudar, pois pode haver erro.${capo ? ` Capotraste na ${capo}ª casa.` : ''}`, 'av');
    const fs = (Array.isArray(v.fontes) ? v.fontes : []).filter(u => /^https:\/\//.test(u)).slice(0, 3);
    fs.forEach((u, i) => { let h; try { h = new URL(u).hostname; } catch (e) { return; } const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = h; a.style.color = '#bcbaff'; m.append(i ? ', ' : ' Fonte: ', a); });
  }
  async function lerImagens(im) { dica('O Claude está lendo a imagem. Pode levar um minuto.'); receber(await pedir('As imagens são páginas de uma cifra. Transcreva os acordes exatamente como estão, sem corrigir nem completar o que não der para ler. ' + FORMATO, im), 'lidos da imagem'); }
  const urlOk = s => { try { const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); return /\./.test(u.hostname) && /^https?:$/.test(u.protocol) ? u : null; } catch (e) { return null; } };
  $('url').addEventListener('input', () => { const u = urlOk($('url').value.trim()); $('abrir').href = u ? u.href : 'https://www.cifraclub.com.br/'; });
  $('url').addEventListener('keydown', e => { if (e.key === 'Enter') $('b-url').click(); });
  $('b-url').addEventListener('click', async () => {
    const u = urlOk($('url').value.trim()); if (!u) { dica('Cole o endereço completo da cifra, como https://www.cifraclub.com.br/artista/musica/', 'er'); return; }
    $('b-url').disabled = true; dica('Procurando essa cifra na web. Pode levar um minuto.');
    try { receber(await pedir(`Preciso da sequência de acordes da música desta página de cifras: ${u.origin + u.pathname}\nDescubra música e artista pelo endereço e procure a cifra na web, de preferência nesse mesmo site. Use só acordes que você viu em alguma fonte. Se não encontrar, responda com "encontrada": false em vez de adivinhar. ` + FORMATO), 'achados pela busca'); } finally { $('b-url').disabled = false; }
  });

  /* músicas salvas neste navegador */
  const listar = () => { $('lista').innerHTML = `<option value="">${musicas.length ? 'Abrir música salva' : 'Nenhuma música salva'}</option>` + musicas.map((m, i) => `<option value="${i}">${esc(m.nome)}</option>`).join(''); };
  $('nome').addEventListener('input', e => { st.nome = e.target.value; salvarSt(); });
  $('b-salvar').addEventListener('click', () => { const nome = st.nome.trim(); if (!nome) { $('nome').focus(); dica('Dê um nome à música para salvar.', 'av'); return; } const { sel, ...m } = JSON.parse(JSON.stringify(st)); m.nome = nome; const i = musicas.findIndex(x => x.nome === nome); if (i >= 0) musicas[i] = m; else musicas.push(m); const ok = gravar(KEYS, musicas); listar(); $('lista').value = String(i >= 0 ? i : musicas.length - 1); dica(ok ? `"${nome}" foi salva neste navegador.` : 'O navegador não deixou salvar.', ok ? 'ok' : 'er'); });
  $('lista').addEventListener('change', e => { const m = musicas[+e.target.value]; if (e.target.value === '' || !m) return; parar(); Object.assign(st, zerar(), JSON.parse(JSON.stringify(m)), { sel: 0 }); $('seq').value = st.seq; preencher(); dica(''); render(); });
  $('b-apagar').addEventListener('click', () => { const v = $('lista').value; if (v === '') { dica('Escolha na lista a música que quer apagar.', 'av'); return; } const [m] = musicas.splice(+v, 1); gravar(KEYS, musicas); listar(); dica(`"${m.nome}" foi apagada. Os acordes continuam no campo até você trocar.`, 'ok'); });

  /* opções */
  $('tom').innerHTML = '<option value="auto">Detectar sozinho</option><optgroup label="Maior">' + optTons('', '') + '</optgroup><optgroup label="Menor">' + Comp.T_MIN.map(t => `<option value="${t}m">${t}m</option>`).join('') + '</optgroup>';
  $('para').innerHTML = TONS_TODOS.map(t => `<option value="${t}">${t === 'mesmo' ? 'Mesmo tom' : t}</option>`).join('');
  const CAMPOS = ['tom', 'para', 'estilo', 'nivel', 'beats', 'por'], CAIXAS = ['passagem', 'emprestimo', 'intro', 'turn'];
  function preencher() { CAMPOS.forEach(k => { $(k).value = st[k]; }); CAIXAS.forEach(k => { $(k).checked = st[k]; }); $('nome').value = st.nome || ''; }
  $('cfg').addEventListener('change', e => { const k = e.target.id; st[k] = CAIXAS.includes(k) ? e.target.checked : e.target.value; if (!['para', 'intro', 'turn'].includes(k)) { const { sel, semente } = st; Object.assign(st, zerar(), { sel, semente }); }
    if (window.Bateria && (k === 'estilo' || k === 'beats')) { if (st.beats === '3') Bateria.choose('valsa'); else if (k === 'estilo' || Bateria.sig === '3/4') Bateria.choose(LEV_EST[st.estilo]); }
    if (['beats', 'por', 'intro', 'turn'].includes(k)) parar(); render(); });

  $('seq').value = st.seq; preencher(); listar(); render(); mostrar(R.voz ? R.voz[0] : null);
}

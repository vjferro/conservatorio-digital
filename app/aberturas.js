/* Conservatório Digital: aberturas (voicings) confortáveis e com variações de sonoridade.
   1) dedos(): escolhe o dedilhado por uma tabela de alcance entre cada par de dedos.
   2) conferir(): diz se as duas mãos cabem sem se esbarrar.
   3) gerar(): remonta o acorde com as MESMAS notas da cifra em outra sonoridade.
   Funciona no navegador (window.Aberturas) e no Node (module.exports). */
(function (raiz) {
  const mod = (a, n) => ((a % n) + n) % n;
  const preta = m => [1, 3, 6, 8, 10].includes(mod(m, 12));
  /* semitons entre dois dedos: [mínimo, mínimo solto, máximo solto, máximo confortável, limite] */
  const VAO = { 12: [1, 1, 5, 7, 9], 13: [2, 3, 7, 9, 10], 14: [3, 5, 9, 10, 11], 15: [4, 7, 10, 12, 12], 23: [1, 1, 2, 3, 5], 24: [2, 3, 4, 5, 7], 25: [3, 5, 7, 8, 9], 34: [1, 1, 2, 3, 4], 35: [2, 3, 4, 6, 7], 45: [1, 1, 3, 4, 5] };
  const LIVRE = 3;          // semitons mínimos entre o polegar esquerdo e o polegar direito
  const memo = new Map();
  /* mao: 'lh' | 'rh'; m: notas em ordem crescente → { d: [dedos na ordem das notas], custo } ou null se não cabe na mão */
  function dedos(mao, m) {
    const n = m.length; if (!n) return { d: [], custo: 0 }; if (n > 5) return null; if (n === 1) return { d: [mao === 'lh' ? 5 : 1], custo: 0 };
    const k = mao + mod(m[0], 12) + ':' + m.map(x => x - m[0]).join(); if (memo.has(k)) return memo.get(k);
    const x = mao === 'lh' ? m.slice().reverse() : m; let bom = null; // x[0] fica com o dedo mais perto do polegar
    for (let s = 0; s < 32; s++) {
      const f = [1, 2, 3, 4, 5].filter(i => s & (1 << (i - 1))); if (f.length !== n) continue;
      let c = 0;
      for (let i = 0; i < n && c < 1e6; i++) for (let j = i + 1; j < n; j++) {
        const v = VAO['' + f[i] + f[j]], d = Math.abs(x[j] - x[i]);
        if (d < v[0] || d > v[4]) { c = 1e9; break; }
        c += Math.max(0, v[1] - d) + Math.max(0, d - v[2]) + 3 * Math.max(0, d - v[3]);
      }
      if (c > 1e6) continue;
      if (f[0] === 1 && preta(x[0]) && x.some(y => !preta(y))) c += 1.5;
      if (f[n - 1] === 5 && preta(x[n - 1]) && !preta(x[n - 2])) c += .5;
      if (f.includes(4)) c += .6;
      if (f[0] !== 1) c += 1;
      if (f[n - 1] !== 5 && Math.abs(x[n - 1] - x[0]) >= 7) c += .3;
      if (!bom || c < bom.custo) bom = { d: mao === 'lh' ? f.slice().reverse() : f, custo: c };
    }
    memo.set(k, bom); return bom;
  }
  const aperto = m => m.some((x, i) => i > 1 && x - m[i - 2] === 2); // três notas coladas em semitons
  const grave = m => m.some((x, i) => i && m[i - 1] < 48 && x - m[i - 1] < (m[i - 1] < 41 ? 7 : 5)); // intervalo pequeno demais no grave
  function conferir(lh, rh) {
    const p = [], a = dedos('lh', lh), b = dedos('rh', rh);
    if (lh.length && rh.length) { const v = rh[0] - lh[lh.length - 1]; if (v <= 0) p.push('mãos cruzadas'); else if (v < LIVRE) p.push('polegares colados'); }
    if (!a) p.push('mão esquerda fora do alcance'); if (!b) p.push('mão direita fora do alcance');
    if (aperto(lh) || aperto(rh)) p.push('três notas coladas');
    return { ok: !p.length, problemas: p, custo: (a ? a.custo : 50) + (b ? b.custo : 50) };
  }

  const LISTA = [
    ['estilo', 'Natural do estilo', 'A abertura sugerida para o estilo, já ajustada para as mãos não se esbarrarem.'],
    ['facil', 'Mais fácil', 'Poucas notas e mãos relaxadas. Boa para começar ou para tocar rápido.'],
    ['fechada', 'Fechada', 'Baixo na esquerda e notas juntas na direita. Som compacto, de pop e worship.'],
    ['shell', 'Enxuta (shell)', 'Fundamental e nota guia na esquerda, poucas notas na direita. Som de jazz clássico.'],
    ['aberta', 'Aberta', 'Notas bem espalhadas entre as mãos. Som amplo, de balada e MPB.'],
    ['quartal', 'Quartal', 'Notas empilhadas em quartas. Som moderno e flutuante.'],
    ['cluster', 'Cluster', 'Segundas dentro da mão direita. Som íntimo de neo-soul.'],
    ['cheia', 'Cheia', 'Oitava na esquerda e quatro notas na direita. Som grande de gospel.'],
    ['semfund', 'Sem fundamental', 'A esquerda toca as notas guia e o baixo fica com a banda.']
  ].map(([id, nome, desc]) => ({ id, nome, desc }));

  const distancia = (a, b) => { let s = 0; for (const x of b) { let d = 99; for (const y of a) d = Math.min(d, Math.abs(x - y)); s += d; } for (const y of a) { let d = 99; for (const x of b) d = Math.min(d, Math.abs(x - y)); s += d; } return s / 2; };
  const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const comOitava = (nome, midi) => { const ac = [...nome.slice(1)].reduce((s, c) => s + (c === '#' ? 1 : c === 'b' ? -1 : 0), 0); return nome + (Math.round((midi - LET[nome[0]] - ac) / 12) - 1); };
  const vaos = a => a.slice(1).map((x, i) => x - a[i]);
  const cache = new Map();

  /* v: { lh: [{midi, deg, label}], rh: [...] }; ant: { bass, rh: [midi] } ou null. Devolve { lh, rh } novos ou null se a sonoridade não cabe no acorde. */
  function gerar(v, modo, ant, op = {}) {
    const L0 = v.lh.map(n => n.midi), R0 = v.rh.map(n => n.midi), nada = { lh: v.lh, rh: v.rh };
    if (!L0.length || !R0.length) return modo === 'estilo' ? nada : null;
    if (modo === 'estilo' && conferir(L0, R0).ok && (op.fixo || conferir(L0, R0).custo <= 12)) return nada;
    if (modo === 'estilo' && op.fixo && op.decima && L0[1] - L0[0] > 12) return nada; // décima proposital: arpejar
    if (modo === 'estilo' && op.fixo) { // lições: mesma forma, só muda a oitava de uma das mãos
      for (const [a, b] of [[0, 12], [-12, 0], [-12, 12]]) { const l = L0.map(x => x + a), r = R0.map(x => x + b); if (l[0] >= 33 && r[r.length - 1] <= 86 && conferir(l, r).ok && !grave(l)) return montar(v, l, r); }
      const l = L0.map((x, i) => i ? x : x + 12).sort((a, b) => a - b); // fundamental uma oitava acima, para a esquerda alcançar
      if (l.length > 1 && l[0] !== l[1]) for (const b of [0, 12]) { const r = R0.map(x => x + b); if (r[r.length - 1] <= 86 && conferir(l, r).ok) return montar(v, l, r); }
    }
    const chave = [modo, op.n || 0, L0, R0, v.lh.concat(v.rh).map(n => n.deg), ant ? [ant.bass, ant.rh] : ''].join('|'); if (cache.has(chave)) { const c = cache.get(chave); return c && montar(v, c[0], c[1]); }
    const r = buscar(v, modo, ant, L0, R0, op.n || 0); if (cache.size > 4000) cache.clear(); cache.set(chave, r); return r && montar(v, r[0], r[1]);
  }
  function montar(v, l, r) {
    const de = {}; v.rh.concat(v.lh).forEach(n => { de[mod(n.midi, 12)] = n; }); const baixo = v.lh[0];
    const nota = (m, i, esq) => { const o = esq && !i && mod(baixo.midi, 12) === mod(m, 12) ? baixo : de[mod(m, 12)], n = { ...o, midi: m }; if (o.label) n.label = comOitava(o.label.replace(/-?\d+$/, ''), m); return n; };
    return { lh: l.map((m, i) => nota(m, i, true)), rh: r.map((m, i) => nota(m, i, false)) };
  }
  function buscar(v, modo, ant, L0, R0, n) {
    const todas = v.lh.concat(v.rh), pc = m => mod(m, 12), pcs = [...new Set(todas.map(x => pc(x.midi)))], grau = {}; todas.forEach(x => { const g = String(x.deg || '').replace(/^Baixo \((.*)\)$/, '$1'); grau[pc(x.midi)] = g === '7M' ? '7' : g; });
    const baixo = pc(L0[0]), fund = pcs.find(p => /^R|^T[ôo]n/.test(grau[p])), slash = fund !== undefined && fund !== baixo;
    const ter = pcs.filter(p => /^(b3|3|4|3ª|4ª)/.test(grau[p])), set = pcs.filter(p => /^(b7|7|bb7|6)/.test(grau[p]));
    // a 5ª justa, a fundamental repetida e o baixo podem sair; o resto da cifra fica
    const precisa = pcs.filter(p => p !== baixo && !(/^5/.test(grau[p]) && pcs.length > 3) && !(p === fund && pcs.length > 3));
    if (modo === 'semfund' && (slash || !ter.length || !set.length)) return null;
    /* mão esquerda */
    const E = []; const poe = l => { const f = dedos('lh', l); if (f && !grave(l) && l[l.length - 1] <= 64) E.push({ l, c: f.custo * .8 + Math.abs((modo === 'semfund' ? 52 : 44) - l[0]) * .35 + (ant && modo !== 'semfund' ? Math.abs(l[0] - ant.bass) * .25 : 0) }); };
    if (modo === 'semfund') { for (let m = 48; m <= 60; m++) for (const [a, b] of [[ter[0], set[0]], [set[0], ter[0]]]) if (pc(m) === a) { let y = m + 1; while (pc(y) !== b) y++; poe([m, y]); } }
    else for (let m = 36; m <= 52; m++) {
      if (pc(m) !== baixo) continue;
      if (modo === 'cheia') { poe([m, m + 12]); const q = pcs.find(p => pc(p - m) === 7); if (q !== undefined) poe([m, m + 7, m + 12]); continue; }
      if (modo !== 'aberta' && modo !== 'shell') poe([m]);
      if (modo === 'fechada') continue;
      for (const p of pcs) { let y = m + 1; while (pc(y) !== p) y++; if (y - m > 12 || y - m < 5) continue; if (modo === 'shell' && !set.includes(p) && set.length) continue; if (modo === 'facil' && y - m > 10) continue; poe([m, y]); }
    }
    if (!E.length) return null;
    /* mão direita: todo desenho que cabe em uma oitava */
    const D = [], max = modo === 'facil' || modo === 'shell' ? 3 : modo === 'estilo' ? Math.max(4, R0.length) : 4, min = modo === 'cheia' ? 4 : modo === 'shell' || modo === 'facil' || modo === 'semfund' ? 2 : 3;
    for (let s = 53; s <= 76; s++) {
      if (!pcs.includes(pc(s))) continue; const viz = []; for (let y = s + 1; y <= s + 12; y++) if (pcs.includes(pc(y))) viz.push(y);
      for (let b = 0; b < 1 << viz.length; b++) {
        const r = [s]; for (let i = 0; i < viz.length; i++) if (b >> i & 1) r.push(viz[i]);
        if (r.length < min || r.length > max || r[r.length - 1] > 84 || aperto(r)) continue;
        const f = dedos('rh', r); if (!f) continue; const g = vaos(r), topo = r[r.length - 1], media = r.reduce((x, y) => x + y, 0) / r.length;
        let c = f.custo * .8 + Math.abs(media - 67) * .35 + Math.max(0, topo - 79) * 2 + (g[g.length - 1] === 1 ? 4 : 0);
        if (r.some(x => pc(x) === baixo) && pcs.length > 3 && modo !== 'cheia') c += 4;
        if (modo === 'fechada') { if (g.some(x => x > 5)) continue; c += g.reduce((x, y) => x + Math.max(0, y - 4) * 2, 0) - r.length * 2; }
        if (modo === 'aberta') { if (g.some(x => x < 3) || topo - s < 7) continue; c -= (topo - s) * .8; }
        if (modo === 'quartal') { const q = g.filter(x => x === 5 || x === 6).length; if (q < 2 && !(q === g.length - 1 && g.length === 3)) continue; c -= q * 6; }
        if (modo === 'cluster') { const q = g.filter(x => x <= 2).length; if (!q || topo - s > 9) continue; c -= Math.min(q, 2) * 5; }
        if (modo === 'facil') c += r.length * 1.5 + f.custo;
        if (modo === 'shell') c += r.length * 2;
        if (modo === 'estilo') c += distancia(R0, r) * 2 + Math.abs(r.length - R0.length) * 3;
        if (ant && ant.rh && ant.rh.length) c += distancia(ant.rh, r) * (modo === 'estilo' ? .3 : .9);
        D.push({ r, c });
      }
    }
    if (!D.length) return null;
    E.sort((a, b) => a.c - b.c); D.sort((a, b) => a.c - b.c);
    const achados = [];
    for (const e of E) for (const d of D) {
      const teto = achados.length > n * 6 + 5 ? achados[achados.length - 1].c : Infinity; if (e.c + d.c - 1 > teto) break;
      const alto = e.l[e.l.length - 1], vao = d.r[0] - alto; if (vao < LIVRE) continue;
      const tem = new Set([...e.l, ...d.r].map(pc)); if (!precisa.every(p => tem.has(p))) continue;
      let c = e.c + d.c + Math.max(0, 5 - vao) * 1.5 + Math.max(0, vao - 12) * .8;
      for (const x of e.l) for (const y of d.r) { if (pc(x) === pc(y) && pc(x) !== baixo && pcs.length > 3) c += 3; if (y - x === 13 && grau[pc(y)] !== 'b9') c += 5; }
      if (modo === 'estilo') c += distancia(L0, e.l) * 1.2 + Math.abs(e.l.length - L0.length) * 3;
      if (modo === 'quartal' && (vao === 5 || vao === 6)) c -= 2;
      if (modo === 'facil') c += e.l.length;
      achados.push({ l: e.l, r: d.r, c }); achados.sort((a, b) => a.c - b.c); if (achados.length > n * 6 + 12) achados.pop();
    }
    const vistos = new Set(), un = achados.filter(a => { const k = a.r.map(pc).join(); return !vistos.has(k) && vistos.add(k); });
    const a = un[n % Math.max(1, un.length)]; return a ? [a.l, a.r] : null;
  }

  /* ---------- escolha do usuário: uma sonoridade geral e, se quiser, outra por tipo de acorde ---------- */
  const GUARDA = 'conservatorio-aberturas'; let esc = { geral: 'estilo', tipos: {} };
  const carregar = () => { try { const x = JSON.parse(raiz.localStorage.getItem(GUARDA) || '{}'); esc = { geral: LISTA.some(l => l.id === x.geral) ? x.geral : 'estilo', tipos: x.tipos && typeof x.tipos === 'object' ? x.tipos : {} }; } catch (e) {} };
  carregar();
  const salvar = () => { try { raiz.localStorage.setItem(GUARDA, JSON.stringify(esc)); } catch (e) {} };
  const tipo = sym => { const s = String(sym).replace(/\s*\(?(Drop 2|Mov\.?|Passagem|Alvo|Shell|Modo|Planing|Quartal|So What)[^)]*\)?/g, '').replace(/^[A-G](##|bb|#|b)?/, ''), b = /\/[A-G](##|bb|#|b)?$/.test(s); return s.replace(/\/[A-G](##|bb|#|b)?$/, '') + (b ? '/baixo' : ''); };
  const daVez = sym => esc.tipos[tipo(sym)] || { modo: esc.geral, n: 0 };
  /* aplica a escolha; se ela não couber neste acorde, usa a natural do estilo */
  function aplicar(v, ant, op = {}) {
    const q = op.fixo ? { modo: 'estilo', n: 0 } : daVez(v.sym || v.symbol); let r = q.modo === 'estilo' ? null : gerar(v, q.modo, ant, { n: q.n }), modo = r ? q.modo : 'estilo';
    if (!r) r = gerar(v, 'estilo', ant, op) || { lh: v.lh, rh: v.rh };
    return { lh: r.lh, rh: r.rh, abertura: modo, pedida: q.modo, base: { lh: v.lh, rh: v.rh }, ant: ant || null };
  }
  raiz.Aberturas = { LISTA, dedos, conferir, gerar, aplicar, tipo, daVez, carregar,
    nome: id => (LISTA.find(l => l.id === id) || LISTA[0]).nome,
    get geral() { return esc.geral; }, get tipos() { return esc.tipos; },
    escolherGeral(id) { esc.geral = id; esc.tipos = {}; salvar(); },
    escolherTipo(sym, modo, n) { esc.tipos[tipo(sym)] = { modo, n: n || 0 }; salvar(); },
    texto: (mao, notas) => { const f = dedos(mao, notas.map(x => typeof x === 'number' ? x : x.midi)); return f ? f.d.join('-') : 'arpeje'; },
    rotulo: v => !v.abertura || v.pedida === 'estilo' ? '' : v.abertura === v.pedida ? 'Abertura: ' + raiz.Aberturas.nome(v.abertura) + '. ' : raiz.Aberturas.nome(v.pedida) + ' não cabe neste acorde; ficou a natural do estilo. ' };
  if (typeof module !== 'undefined') module.exports = raiz.Aberturas;
})(typeof window !== 'undefined' ? window : globalThis);

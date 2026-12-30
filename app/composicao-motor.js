/* Conservatório Digital: motor da página de Composição.
   Usa motor-harmonia.js (soletração, graus, voicings) e acrescenta: leitura de cifras, detecção de tom,
   empréstimo modal e acordes de passagem. Sem DOM, para poder ser testado no Node. */
const Comp = (() => {
  /* tipos de acorde que faltavam no motor original */
  Object.assign(KIND, {
    aug:    { q: 'maj', base: ['R', '3', '#5'], sym: '(#5)' },
    mmaj7:  { q: 'min', base: ['R', 'b3', '5', '7'], sym: 'm(maj7)' },
    sus:    { q: 'maj', base: ['R', '4', '5'], sym: 'sus4' },
    sus2:   { q: 'maj', base: ['R', '9', '5'], sym: 'sus2' },
    add9:   { q: 'maj', base: ['R', '3', '5', '9'], sym: '(add9)' },
    m7x:    { q: 'min', base: ['R', 'b3', '5', 'b7'], sym: 'm7' }
  });
  Object.assign(STY.basic, {
    aug: S(['R'], ['R', '3', '#5']), mmaj7: S(['R', '5'], ['b3', '5', '7']), sus: S(['R', '5'], ['R', '4', '5']),
    sus2: S(['R', '5'], ['R', '9', '5']), add9: S(['R', '5'], ['9', '3', '5']), m7x: S(['R'], ['R', 'b3', '5', 'b7'])
  });
  STY.basic.majlyd = S(['R', '5'], ['3', '#11', '7']); STY.basic['dom-lyd'] = S(['R', 'b7'], ['3', '#11', 'R']); STY.basic['dom-alt'] = S(['R', 'b7'], ['3', 'b13', 'b9']);
  /* m7 sem a 9ª: para iii e v, onde a 9ª maior sai do tom */
  STY.jazz.m7x = S(['R', 'b7'], ['b3', '5', '11']); STY.gospel.m7x = S(['R', 'R8'], ['b7', 'b3', '5', '11']);
  STY.neo.m7x = S(['R', 'b7'], ['b3', '11', '5']); STY.mpb.m7x = S(['R', 'b7'], ['b3', '5', '11']);

  const semCbFb = n => n.acc === -1 && (n.L === 0 || n.L === 3) ? parseName(n.L === 0 ? 'B' : 'E') : n;
  const pc = n => pcOf(n);
  const rel = (n, t) => mod(pc(n) - pc(t), 12);
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];

  /* ================= leitura de cifras ================= */
  const SUF = /^(?:maj|min|dim|aug|sus|add|alt|M|m|°|ø|Δ|o(?=7)|\+|-|#|b|\d{1,2}|[(),/])*$/;
  function parseChord(tok) {
    let s = String(tok).trim().replace(/♯/g, '#').replace(/♭/g, 'b').replace(/[º˚]/g, '°').replace(/\*+$/, '').replace(/[,;.]+$/, '');
    if (s.startsWith('(') ) s = s.slice(1);
    if ((s.match(/\)/g) || []).length > (s.match(/\(/g) || []).length) s = s.replace(/\)$/, '');
    const m = /^([A-G])([#b]?)(.*?)(?:\/([A-G])([#b]?))?$/.exec(s);
    if (!m || !SUF.test(m[3])) return null;
    const root = parseName(m[1] + m[2]); let x = m[3];
    const bass = m[4] ? parseName(m[4] + (m[5] || '')) : null;
    const minor = /^(m(?!aj)|min|-(?!\d))/.test(x) || /^-[79]/.test(x);
    if (minor) x = x.replace(/^(min|m|-)/, '');
    const has = r => r.test(x);
    const b5 = has(/b5|5-|-5|5b/), s5 = has(/#5|5\+|\+5|5#|aug/) || x === '+' || x === '+7';
    const b9 = has(/b9|9-|-9/), s9 = has(/#9|9\+/), s11 = has(/#11|11\+|#4|4\+/), b13 = has(/b13|13-|-13|b6/);
    const M7 = has(/7M|M7|maj|7\+(?!\d)|Δ|^M/);
    const dim = has(/°|dim|^o7/), hd = has(/ø/);
    const sus4 = !minor && (has(/sus(?!2)/) || has(/(^|[^#\d])4(?![+\d])/) || (has(/(^|[^#])11(?!\+)/) && !has(/add/)));
    const sus2 = !minor && (has(/sus2/) || x === '2');
    const sete = has(/7/) || has(/(^|\D)13/) || (minor && has(/9|11/)) || has(/alt/) || (sus4 && has(/9|11/));
    const seis = has(/(^|[^b])6/);
    let kind;
    if (dim) kind = 'dim7';
    else if (hd || (minor && b5)) kind = 'm7b5';
    else if (minor) kind = M7 ? 'mmaj7' : seis ? 'm69' : sete ? 'm7' : 'mtri';
    else if (sus4) kind = sete ? 'dom-sus' : 'sus';
    else if (sus2) kind = 'sus2';
    else if (M7) kind = s11 || b5 ? 'majlyd' : 'maj7';
    else if (sete) kind = (b9 || s9 || b13 || s5 || has(/alt/)) ? 'dom-alt' : (s11 || b5) ? 'dom-lyd' : 'dom-nat';
    else if (s5) kind = 'aug';
    else if (seis) kind = 'six9';
    else if (has(/9|2/)) kind = 'add9';
    else kind = 'tri';
    return { root, kind, bass: bass && pc(bass) !== pc(root) ? bass : null, txt: s };
  }

  const NOISE = /^(\(?\d+\s*x\)?|\(?x\s*\d+\)?|[-–—|:.,/()%~]+|N\.?C\.?)$/i;
  const HEAD = /^\s*\[?\s*((?:pr[ée][- ]?)?(?:intro(?:dução)?|verso|estrofe|parte|refr[ãa]o|ponte|solo|final|coda|interl[úu]dio|bridge|chorus|verse|outro|instrumental|primeira parte|segunda parte|terceira parte|passagem|tag)[^\]:|]*)\]?\s*:?\s*/i;
  const TABL = /^\s*[eEBGDA]?\s*[|:]?[-\d|hpbx/\\~() ]*-{3,}/;

  function tokensDe(linha) {
    const out = [];
    for (const t of linha.split(/[\s,;]+/)) {
      if (!t) continue;
      if (parseChord(t) || NOISE.test(t)) { out.push(t); continue; }
      const p = t.split(/[-–—]/).filter(Boolean);
      if (p.length > 1 && p.every(y => parseChord(y))) out.push(...p); else out.push(t);
    }
    return out;
  }
  /* linha → {acordes, ruins}; só conta como linha de acordes quando a maioria é acorde */
  function linhaAcordes(linha) {
    const tk = tokensDe(linha.replace(/\|/g, ' ')).filter(t => !NOISE.test(t));
    const ok = tk.filter(t => parseChord(t)), bad = tk.filter(t => !parseChord(t));
    return { ok, bad, ehAcorde: ok.length > 0 && ok.length > bad.length * 2 };
  }

  /* texto solto (cifra com letra, página copiada, PDF) → sequência limpa e editável */
  function limparCifra(texto) {
    const L = String(texto).replace(/\r/g, '').split('\n'); const secs = []; let cur = null; const info = {};
    const nova = nome => { cur = { nome, linhas: [] }; secs.push(cur); };
    for (let l of L) {
      const tom = /\btom\s*:?\s*([A-G][#b]?m?)\b/i.exec(l); const forma = /(?:forma|formato)[^.\n]*?\btom de\s*([A-G][#b]?m?)/i.exec(l);
      if (forma) { info.tom = forma[1]; info.forma = true; } else if (tom && !info.tom) info.tom = tom[1];
      const capo = /capo(?:traste)?\D{0,20}?(\d{1,2})\s*[ªa°º]?/i.exec(l); if (capo) info.capo = +capo[1];
      if (tom || forma || capo) continue;
      if (TABL.test(l)) continue;
      const h = HEAD.exec(l) || /^\s*\[([^\]]{1,40})\]\s*/.exec(l);
      if (h && !parseChord(h[1])) { const resto = l.slice(h[0].length); const r = linhaAcordes(resto); if (!resto.trim() || r.ehAcorde) { nova(h[1].trim().replace(/^\w/, c => c.toUpperCase())); l = resto; } }
      const r = linhaAcordes(l); if (!r.ehAcorde) continue;
      if (!cur) nova('');
      cur.linhas.push(l.includes('|') ? l.replace(/^\s*\|+|\|+\s*$/g, '').split('|').map(b => linhaAcordes(b).ok.join(' ') || (/%/.test(b) ? '%' : '')).filter(Boolean).join(' | ') : r.ok.join(' '));
    }
    const cheias = secs.filter(s => s.linhas.length);
    return { info, n: cheias.reduce((a, s) => a + s.linhas.join(' ').split(/[\s|]+/).filter(Boolean).length, 0), texto: cheias.map(s => (s.nome ? '[' + s.nome + ']\n' : '') + s.linhas.join('\n')).join('\n\n') };
  }
  /* há letra ou outros textos no meio? então vale limpar */
  function precisaLimpar(texto) { return String(texto).split('\n').filter(l => l.trim() && !HEAD.test(l) && !/^\s*\[/.test(l)).some(l => !linhaAcordes(l).ehAcorde && linhaAcordes(l).bad.length > 1); }

  function divide(n, beats) {
    if (n === 1) return [beats];
    if (beats === 4) { if (n === 2) return [2, 2]; if (n === 3) return [2, 1, 1]; }
    if (beats === 3 && n === 2) return [2, 1];
    return Array(n).fill(beats / n);
  }
  /* sequência editável → seções com compassos. porCompasso: quantos acordes por compasso quando não há barras */
  function lerSequencia(texto, beats = 4, porCompasso = 1) {
    const secs = [], ruins = []; let cur = null;
    const nova = nome => { cur = { nome, bars: [] }; secs.push(cur); };
    for (let l of String(texto).split('\n')) {
      if (!l.trim()) continue;
      const h = /^\s*\[([^\]]{1,40})\]\s*/.exec(l) || HEAD.exec(l);
      if (h && !parseChord(h[1])) { nova(h[1].trim()); l = l.slice(h[0].length); if (!l.trim()) continue; }
      if (!cur) nova('');
      const add = tk => { const ch = []; for (const t of tk) { const c = parseChord(t); if (c) ch.push(c); else if (!NOISE.test(t)) ruins.push(t); } if (ch.length) { const d = divide(ch.length, beats); cur.bars.push(ch.map((c, i) => ({ ...c, dur: d[i] }))); } };
      if (l.includes('|')) { for (const b of l.split('|')) { if (/^\s*%\s*$/.test(b)) { const p = cur.bars[cur.bars.length - 1]; if (p) cur.bars.push(p.map(c => ({ ...c }))); } else if (b.trim()) add(tokensDe(b)); } }
      else { const tk = tokensDe(l).filter(t => { if (NOISE.test(t)) return false; if (parseChord(t)) return true; ruins.push(t); return false; }); for (let i = 0; i < tk.length; i += porCompasso) add(tk.slice(i, i + porCompasso)); }
    }
    return { secs: secs.filter(s => s.bars.length), ruins: [...new Set(ruins)] };
  }

  /* ================= tom ================= */
  const T_MAJ = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], T_MIN = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
  const qDe = k => KIND[k].q;
  const DQ = { maj: { 0: 'maj', 2: 'min', 4: 'min', 5: 'maj', 7: 'dom', 9: 'min', 11: 'hd' }, min: { 0: 'min', 2: 'hd', 3: 'maj', 5: 'min', 7: 'dom', 8: 'maj', 10: 'maj' } };
  function detectarTom(chords) {
    let best = null; if (!chords.length) return { tonic: parseName('C'), mode: 'maj' };
    for (const mode of ['maj', 'min']) for (let t = 0; t < 12; t++) {
      let s = 0;
      chords.forEach((c, i) => {
        const d = mod(pc(c.root) - t, 12), q = qDe(c.kind), e = DQ[mode][d], w = Math.min(2, c.dur || 1) / 2;
        const tri = ['tri', 'add9', 'sus', 'sus2', 'aug'].includes(c.kind);
        let x = e === undefined ? -0.7 : e === q ? 1 : (e === 'dom' && q === 'maj' && tri) ? 1 : (e === 'maj' && q === 'dom' && d === 10) ? 0.9 : (mode === 'min' && d === 7 && q === 'min') ? 0.8 : (e === 'hd' && q === 'dim') ? 0.6 : -0.1;
        if (d === 7 && q === 'dom') x += 0.5;
        s += x * w;
        if (d === 0 && q === mode) s += 0.25 * w;
        const n = chords[i + 1]; if (n && d === 7 && (q === 'dom' || q === 'maj') && mod(pc(n.root) - t, 12) === 0 && qDe(n.kind) === mode) s += 0.6;
      });
      const f = chords[0], l = chords[chords.length - 1];
      if (mod(pc(f.root) - t, 12) === 0 && qDe(f.kind) === mode) s += 1; if (mod(pc(l.root) - t, 12) === 0 && qDe(l.kind) === mode) s += 1.2;
      if (!best || s > best.s + 1e-9) best = { s, t, mode };
    }
    const usado = chords.find(c => pc(c.root) === best.t);
    const tonic = usado && Math.abs(usado.root.acc) < 2 ? usado.root : parseName((best.mode === 'maj' ? T_MAJ : T_MIN)[best.t]);
    return { tonic, mode: best.mode };
  }
  const tomTxt = k => disp(k.tonic) + (k.mode === 'min' ? 'm' : '');
  const lerTom = s => ({ tonic: parseName(s.replace(/m$/, '')), mode: /m$/.test(s) ? 'min' : 'maj' });
  function transpor(n, de, para) { const r = tr(n, mod(pc(para) - pc(de), 12), mod(para.L - de.L, 7)); return Math.abs(r.acc) < 2 ? r : simple(r); }

  /* ================= enriquecimento (sem trocar a função) ================= */
  function enriquecer(c, key, next, style) {
    const d = rel(c.root, key.tonic), resolve = next && rel(c.root, next.root) === 7, alvoMenor = resolve && ['min', 'hd'].includes(qDe(next.kind));
    const maior = style === 'mpb' ? 'six9' : 'maj7';
    let k = c.kind;
    if (k === 'tri' || k === 'add9') {
      const diat = DQ[key.mode][d];
      if (d === 7) k = key.mode === 'min' ? 'dom-alt' : 'dom-nat';
      else if (resolve && diat !== 'maj') k = alvoMenor ? 'dom-alt' : 'dom-nat';
      else if (key.mode === 'min' && d === 10) k = 'dom-nat';
      else k = c.bass ? 'maj7' : maior;
    } else if (k === 'mtri' || k === 'm7') {
      const fora = (key.mode === 'maj' && d === 4) || (key.mode === 'min' && d === 7);
      k = fora ? 'm7x' : (style === 'mpb' && k === 'mtri' && key.mode === 'min' && d === 0) ? 'm69' : 'm7';
    } else if (k === 'dom-nat' && alvoMenor) k = 'dom-alt';
    else if (k === 'sus' && d === 7) k = 'dom-sus';
    else if (k === 'sus2') k = 'add9';
    if (c.bass && rel(c.bass, c.root) === 10 && ['maj7', 'six9'].includes(k)) k = 'tri';      // F/G e afins: o baixo já é a cor
    if (c.bass && rel(c.bass, c.root) === 2 && ['maj7', 'six9'].includes(k)) k = 'tri';
    return { root: c.root, kind: k, bass: c.bass || null };
  }

  /* ================= princípio 2: empréstimo modal ================= */
  // [semitons, letras, tipo, modo de origem, nome do grau]
  const o = (id, se, st, kind, modo, grau, extra) => ({ id, se, st, kind, modo, grau, ...extra });
  const BACK = { id: 'backdoor', modo: 'eólio', grau: 'ivm7 bVII7', split: [[5, 3, 'm7'], [10, 6, 'dom-nat']] };
  const EMP = {
    maj: {
      0: { maj: [o('bVI', 8, 5, 'majlyd', 'eólio', 'bVImaj7'), o('bIII', 3, 2, 'maj7', 'eólio', 'bIIImaj7'), o('i', 0, 0, 'm7', 'dórico', 'im7'), o('I7', 0, 0, 'dom-nat', 'mixolídio', 'I7')] },
      2: { min: [o('iio', 2, 1, 'm7b5', 'eólio', 'iim7(b5)'), o('iv6', 5, 3, 'm69', 'eólio', 'ivm6'), o('bVI', 8, 5, 'majlyd', 'eólio', 'bVImaj7')] },
      4: { min: [o('bIII', 3, 2, 'maj7', 'eólio', 'bIIImaj7'), o('i', 0, 0, 'm7', 'dórico', 'im7')] },
      5: { maj: [o('iv6', 5, 3, 'm69', 'eólio', 'ivm6'), BACK, o('bVII', 10, 6, 'majlyd', 'mixolídio', 'bVIImaj7'), o('IV7', 5, 3, 'dom-nat', 'dórico', 'IV7')] },
      7: { dom: [o('bVII7', 10, 6, 'dom-nat', 'eólio', 'bVII7'), o('bII', 1, 1, 'majlyd', 'frígio', 'bIImaj7'), o('iv6', 5, 3, 'm69', 'eólio', 'ivm6'), o('v', 7, 4, 'm7', 'mixolídio', 'vm7')] },
      9: { min: [o('bVI', 8, 5, 'majlyd', 'eólio', 'bVImaj7'), o('vio', 9, 5, 'm7b5', 'dórico', 'vim7(b5)')] },
      11: { hd: [o('bVII7', 10, 6, 'dom-nat', 'eólio', 'bVII7'), o('iio', 2, 1, 'm7b5', 'eólio', 'iim7(b5)')] }
    },
    min: {
      0: { min: [o('i6', 0, 0, 'm69', 'dórico', 'im6'), o('I', 0, 0, 'maj7', 'jônio', 'Imaj7')] },
      2: { hd: [o('ii', 2, 1, 'm7x', 'dórico', 'iim7'), o('bII', 1, 1, 'majlyd', 'frígio', 'bIImaj7')] },
      3: { maj: [o('bIIIl', 3, 2, 'majlyd', 'dórico', 'bIIImaj7(#11)')] },
      5: { min: [o('IV7', 5, 3, 'dom-nat', 'dórico', 'IV7'), o('bII', 1, 1, 'majlyd', 'frígio', 'bIImaj7')] },
      7: { dom: [o('bII', 1, 1, 'majlyd', 'frígio', 'bIImaj7'), o('bVII7', 10, 6, 'dom-nat', 'eólio', 'bVII7'), o('v', 7, 4, 'm7x', 'eólio', 'vm7')], min: [o('bII', 1, 1, 'majlyd', 'frígio', 'bIImaj7')] },
      8: { maj: [o('vio', 9, 5, 'm7b5', 'dórico', 'vim7(b5)'), o('bII', 1, 1, 'majlyd', 'frígio', 'bIImaj7')] },
      10: { maj: [o('bvii', 10, 6, 'm7', 'frígio', 'bviim7')], dom: [o('bvii', 10, 6, 'm7', 'frígio', 'bviim7')] }
    }
  };
  const pcsDe = c => KIND[c.kind].base.map(d => degNote(c.root, d));
  const triade = c => pcsDe(c).slice(0, 3);
  /* notas da tríade original que continuam, e as que ficam a meio tom de uma nota nova (risco com a melodia) */
  function comparar(orig, novo) {
    const nv = novo.flatMap(c => pcsDe(c).concat(c.kind === 'majlyd' ? [degNote(c.root, '#11')] : [])), ficam = [], cuidado = [];
    for (const n of triade(orig)) {
      if (nv.some(x => pc(x) === pc(n))) ficam.push(disp(n));
      else { const v = nv.find(x => [1, 11].includes(mod(pc(x) - pc(n), 12))); if (v) cuidado.push([disp(n), disp(v)]); }
    }
    return { ficam: [...new Set(ficam)], cuidado };
  }
  function opcoesEmprestimo(orig, key) {
    const d = rel(orig.root, key.tonic); const t = EMP[key.mode][d]; const L = (t && t[qDe(orig.kind)]) || [];
    return L.filter(x => x.split || !(x.se === d && x.kind === orig.kind)).map(x => {
      const mk = ([se, st, kind]) => { const root = bestRoot(tr(key.tonic, se, st), kind); return { root: semCbFb(root), kind, bass: null, papel: 'emp', fn: romanFull(key, root, kind === 'm7x' ? 'm7' : kind) }; };
      const chords = (x.split || [[x.se, x.st, x.kind]]).map(mk);
      const cmp = comparar(orig, chords.slice(0, 1));
      const nomes = chords.map(simbolo).join(' ');
      const homo = `${disp(key.tonic)} ${x.modo}`;
      let why = `${nomes} vem de ${homo} (${x.grau}) e entra no lugar de ${simbolo(orig)}.`;
      why += cmp.ficam.length ? ` Notas em comum com o original: ${lista(cmp.ficam)}.` : ' Não guarda notas da tríade original, então a troca é bem audível.';
      if (x.split) why += ` O segundo acorde é o bVII7, que chega na tônica um tom abaixo dela, sem usar a sensível.`;
      const aviso = cmp.cuidado.length ? `Se a melodia repousa em ${lista(cmp.cuidado.map(([a]) => a))}, confira no ouvido: o acorde novo traz ${lista(cmp.cuidado.map(([, b]) => b))}, a meio tom.` : '';
      return { id: x.id, modo: x.modo, grau: x.grau, chords, why, aviso, comuns: cmp.ficam.length, titulo: nomes, split: !!x.split };
    });
  }

  /* símbolo curto, sem as tensões do voicing */
  function simbolo(c) { return disp(c.root) + KIND[c.kind].sym + (c.kind === 'majlyd' || c.kind === 'dom-lyd' ? '(#11)' : '') + (c.bass ? '/' + disp(c.bass) : ''); }

  /* ================= princípio 1: acordes de passagem para o alvo ================= */
  const P = (root, kind, fn, bassDeg) => ({ root, kind, fn, bassDeg: bassDeg || null, bass: null, papel: 'pas' });
  const PASS = [
    { id: 'v7', t: 'V7 do alvo', est: 'jazz gospel basic mpb', b(c) { const V = c.r(7, 4); return [[P(V, c.men ? 'dom-alt' : 'dom-nat', 'V7/' + c.g)], `${disp(V)}7 é o dominante de ${c.n}: a 3ª (${disp(degNote(V, '3'))}) sobe meio tom para ${disp(c.T)} e a 7ª (${disp(degNote(V, 'b7'))}) desce para a 3ª do alvo.`]; } },
    { id: 'iiv', t: 'ii-V do alvo', est: 'jazz mpb', b(c) { const a = c.r(2, 1), V = c.r(7, 4); return [[P(a, c.men ? 'm7b5' : 'm7', 'ii/' + c.g), P(V, c.men ? 'dom-alt' : 'dom-nat', 'V7/' + c.g)], `O ii-V trata ${c.n} como tônica por um instante. O baixo caminha em quintas: ${disp(a)}, ${disp(V)}, ${disp(c.T)}.`]; } },
    { id: 'subv', t: 'SubV7', est: 'jazz mpb neo', raiz: 1, b(c) { const s = c.r(1, 1), V = c.r(7, 4); return [[P(s, 'dom-lyd', 'subV7/' + c.g)], `${disp(semCbFb(simple(s)))}7 substitui ${disp(V)}7 porque os dois têm o mesmo trítono. O baixo desce meio tom até ${disp(c.T)}.`]; } },
    { id: 'iisub', t: 'ii-SubV7', est: 'jazz mpb', raiz: 1, b(c) { const a = c.r(2, 1), s = c.r(1, 1); return [[P(a, c.men ? 'm7b5' : 'm7', 'ii/' + c.g), P(s, 'dom-lyd', 'subV7/' + c.g)], `Baixo cromático descendo até o alvo: ${disp(a)}, ${disp(semCbFb(simple(s)))}, ${disp(c.T)}. Som de bossa e de jazz.`]; } },
    { id: 'dimup', t: 'Diminuto subindo', est: 'gospel jazz mpb basic', raiz: 1, b(c) { const d = c.r(-1, -1), V = c.r(7, 4); return [[P(d, 'dim7', 'vii°7/' + c.g)], `${disp(simple(d))}°7 funciona como ${disp(V)}7(b9) sem a fundamental. O baixo sobe meio tom até ${disp(c.T)}.`]; } },
    { id: 'dimdn', t: 'Diminuto descendo', est: 'mpb', raiz: 1, b(c) { const d = c.r(1, 1); return [[P(d, 'dim7', '°7 de passagem')], `Diminuto meio tom acima do alvo. O baixo desce para ${disp(c.T)} e as outras vozes andam pouco. Recurso de choro e samba-canção.`]; } },
    { id: 'v3', t: 'V7 com 3ª no baixo', est: 'gospel basic neo', raiz: 1, b(c) { const V = c.r(7, 4); return [[P(V, c.men ? 'dom-alt' : 'dom-nat', 'V7/' + c.g + ', 3ª no baixo', '3')], `O baixo toca ${disp(degNote(V, '3'))}, a sensível de ${c.n}, e sobe meio tom. É a subida típica do gospel e do pop.`]; } },
    { id: 'sus', t: 'V9sus4 (IV/V)', est: 'gospel neo', b(c) { const V = c.r(7, 4), iv = c.r(5, 3); return [[P(V, 'dom-sus', 'V7sus4/' + c.g)], `É a tríade de ${disp(iv)} sobre o baixo ${disp(V)}. Sem a sensível, a chegada em ${c.n} fica macia.`]; } },
    { id: 'susalt', t: 'IV/V e V7 alterado', est: 'gospel', b(c) { const V = c.r(7, 4); return [[P(V, 'dom-sus', 'V7sus4/' + c.g), P(V, 'dom-alt', 'V7alt/' + c.g)], `O baixo fica em ${disp(V)}. A 4ª (${disp(degNote(V, '4'))}) cai meio tom para a 3ª (${disp(degNote(V, '3'))}) e as tensões apertam antes de ${c.n}.`]; } },
    { id: 'porta', t: 'ivm7 e bVII7 (backdoor)', est: 'neo jazz mpb', so: c => c.q === 'maj', b(c) { const a = c.r(5, 3), b = c.r(10, 6); return [[P(a, 'm7', 'ivm7/' + c.g), P(b, 'dom-nat', 'bVII7/' + c.g)], `Os dois acordes vêm do menor de ${disp(c.T)}. O baixo chega ao alvo subindo um tom, mais suave que o V7. Une passagem e empréstimo.`]; } },
    { id: 'nap', t: 'bIImaj7(#11)', est: 'mpb neo', raiz: 1, b(c) { const n = c.r(1, 1); return [[P(n, 'majlyd', 'bIImaj7/' + c.g)], `Maior com 7ª meio tom acima de ${c.n}, vindo do frígio. A 7ª dele (${disp(simple(degNote(n, '7')))}) já é a fundamental do alvo. Cor de Jobim.`]; } },
    { id: 'iidim', t: 'ii e diminuto descendo', est: 'mpb', raiz: 1, b(c) { const a = c.r(2, 1), d = c.r(1, 1); return [[P(a, c.men ? 'm7b5' : 'm7', 'ii/' + c.g), P(d, 'dim7', '°7 de passagem')], `Baixo descendo em semitons: ${disp(a)}, ${disp(simple(d))}, ${disp(c.T)}. Fórmula de samba-canção.`]; } },
    { id: 'eol', t: 'bVI e bVII', est: 'neo gospel', so: c => c.men, b(c) { const a = c.r(8, 5), b = c.r(10, 6); return [[P(a, 'maj7', 'bVI/' + c.g), P(b, 'dom-sus', 'bVII/' + c.g)], `Cadência eólia: o baixo sobe por tons (${disp(a)}, ${disp(b)}, ${disp(c.T)}) e não há sensível.`]; } },
    { id: 'plano', t: 'Mesma forma meio tom acima', est: 'neo', raiz: 1, b(c) { const u = vizinho(c.T, 1); return [[P(u, c.k, 'cromático')], `A mão faz o desenho de ${c.n} meio tom acima e escorrega para o alvo.`]; } },
    { id: 'cerco', t: 'Cerco cromático', est: 'gospel', raiz: 1, b(c) { const u = vizinho(c.T, 1), d = vizinho(c.T, -1); return [[P(u, c.k, 'meio tom acima'), P(d, c.k, 'meio tom abaixo')], `O desenho do alvo aparece meio tom acima e meio tom abaixo antes de pousar em ${c.n}.`]; } }
  ];
  const vizinho = (T, d) => { const a = tr(T, d, d), b = tr(T, d, 0); return Math.abs(a.acc) < 2 ? semCbFb(a) : b; };
  function opcoesPassagem(prev, alvo, key, dur) {
    const qa = qDe(alvo.kind); if (dur < 2 || qa === 'dim') return [];
    const men = qa === 'min' || qa === 'hd'; const q = men ? 'min' : qa === 'dom' ? 'dom' : 'maj';
    const eTonica = rel(alvo.root, key.tonic) === 0;
    const c = { T: alvo.root, q, men, k: alvo.kind, n: simbolo({ ...alvo, bass: null }), g: eTonica ? (key.mode === 'min' ? 'i' : 'I') : roman(key, alvo.root, qa === 'dom' ? 'maj' : qa), r: (se, st) => tr(alvo.root, se, st) };
    const out = [];
    for (const p of PASS) {
      if (p.so && !p.so(c)) continue; if (p.raiz && alvo.bass) continue;
      const [ch, why] = p.b(c);
      if (ch.length === 2 && dur < 3) continue;
      if (pc(ch[0].root) === pc(prev.root)) continue;
      if (ch.some(x => pc(x.root) === pc(alvo.root) && x.kind === alvo.kind)) continue;
      const chords = ch.map(x => ({ ...x, root: semCbFb(bestRoot(x.root, x.kind)) }));
      out.push({ id: p.id, titulo: p.t, est: p.est, chords, why, n: ch.length });
    }
    return out;
  }

  /* ================= escolha automática ================= */
  const NIVEL = { leve: { dEmp: 5, dPas: 2, max: 1 }, media: { dEmp: 3, dPas: 1, max: 2 }, ousada: { dEmp: 2, dPas: 1, max: 2 } };
  const PREF = { mpb: { iv6: 1, bII: .8, iio: .5 }, jazz: { backdoor: 1, bVII7: .8, bII: .5 }, gospel: { iv6: .8, bVI: .8, bVII7: .7 }, neo: { bVI: .8, bIII: .8, backdoor: .6 }, basic: { iv6: 1, bVII7: .4 } };

  /* sorteio repetível: a mesma semente dá sempre a mesma combinação; semente 0 = sugestão principal */
  function sorte(semente, chave) { if (!semente) return 0; let h = 2166136261 ^ (semente * 2654435761); for (const ch of chave) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return ((h >>> 0) / 4294967296 - 0.5) * 3; }
  const ESTILOS = ['basic', 'jazz', 'gospel', 'neo', 'mpb'];
  /* variações de um bloco em um estilo: tipo 'p' (passagem até o alvo) ou 'e' (empréstimo e chegada) */
  function variacoes(f, tipo, key, estilo) {
    const base = { ...enriquecer(f.orig, key, f.prox, estilo), papel: 'orig' }; base.root = bestRoot(base.root, base.kind); base.fn = grau(key, base);
    const alvo = f.alvo ? [{ ...f.alvo, dur: 2, alvo: true }] : [];
    if (tipo === 'e') {
      const pref = PREF[estilo] || {}; const cmpS = (a, b) => (pref[b.id] || 0) - (pref[a.id] || 0);
      return opcoesEmprestimo(base, key).filter(e => !e.split || f.dur >= 2).sort(cmpS).map(e => ({ id: e.id, titulo: `${e.grau}, ${e.modo}`, why: e.why, aviso: e.aviso, chords: e.chords.map(c => ({ ...c, dur: f.dur / e.chords.length })).concat(alvo) }));
    }
    if (!f.alvo || (f.emp && f.emp.split)) return [];
    const main = f.emp ? f.emp.chords[0] : base; const L = opcoesPassagem(main, f.alvo, key, f.dur);
    const do_ = L.filter(p => p.est.split(' ').includes(estilo));
    return (do_.length ? do_ : L).map(p => { const ds = duracoes(f.dur, p.chords.length, 'media'); return { id: p.id, titulo: p.titulo, why: p.why, chords: [main, ...p.chords].map((c, k) => ({ ...c, dur: ds[k] })).concat(alvo) }; });
  }
  const duracoes = (d, n, nivel) => n === 1 ? (d >= 4 ? (nivel === 'leve' ? [d - 1, 1] : [d - 2, 2]) : [d - d / (d === 3 ? 3 : 2), d / (d === 3 ? 3 : 2)]) : d >= 4 ? [d - 2, 1, 1] : [d / 3, d / 3, d / 3];

  function rearmonizar(secs, key, cfg) {
    const { style, nivel, passagem, emprestimo, escolhas = {}, semente = 0 } = cfg, N_ = NIVEL[nivel] || NIVEL.media;
    const F = []; secs.forEach((s, si) => s.bars.forEach((b, bi) => b.forEach((c, ci) => F.push({ orig: c, dur: c.dur, si, bi, ci, ini: bi === 0 && ci === 0, fim: bi === s.bars.length - 1 && ci === b.length - 1 }))));
    F.forEach((f, i) => { f.i = i; f.prox = F[i + 1] && F[i + 1].orig; f.style = ESTILOS.includes(escolhas['s' + i]) ? escolhas['s' + i] : style; f.base = { ...enriquecer(f.orig, key, f.prox, f.style), papel: 'orig' }; f.base.root = bestRoot(f.base.root, f.base.kind); f.base.fn = grau(key, f.base); f.emps = opcoesEmprestimo(f.base, key).filter(e => !e.split || f.dur >= 2); });

    /* 1º passo: empréstimos */
    const uso = {}; const cand = [];
    if (emprestimo) F.forEach((f, i) => {
      if (f.ini || f.fim) return; const nx = F[i + 1].base, pv = F[i - 1].base;
      if (rel(f.base.root, key.tonic) === 0 && nivel !== 'ousada') return;
      if (f.orig.bass) return;
      for (const e of f.emps) {
        const L = e.chords[e.chords.length - 1], F0 = e.chords[0]; const mv = mod(pc(L.root) - pc(nx.root), 12), t = rel(nx.root, key.tonic);
        let s = e.comuns * 0.8 + (mv === 1 || mv === 11 ? 1.2 : mv === 7 ? 0.9 : mv === 2 || mv === 10 ? 0.6 : 0) + ((PREF[style] || {})[e.id] || 0);
        if (mv === 0) s -= 2; if (pc(F0.root) === pc(pv.root)) s -= 1.5;
        if (e.id === 'v' && t !== 5 && t !== 0) s -= 2; if (e.id === 'v' && t === 0) s -= 1.2;
        if ((e.id === 'backdoor' || e.id === 'bVII7') && t !== 0) s -= 2;
        if (e.id === 'bII' && t !== 0) s -= 1; if (e.id === 'I7' && t !== 5) s -= 3; if (e.id === 'I') s -= 3;
        s += sorte(semente, 'e' + i + e.id);
        cand.push({ i, e, s });
      }
    });
    const aceito = {};
    while (cand.length) {
      cand.sort((a, b) => (b.s - (uso[b.e.id] || 0) * 0.7) - (a.s - (uso[a.e.id] || 0) * 0.7) || a.i - b.i);
      const c = cand.shift(); if (c.s - (uso[c.e.id] || 0) * 0.7 < 0.6) break;
      if (aceito[c.i] || Object.keys(aceito).some(j => Math.abs(j - c.i) < N_.dEmp)) continue;
      aceito[c.i] = c.e.id; uso[c.e.id] = (uso[c.e.id] || 0) + 1;
    }
    F.forEach((f, i) => { const m = escolhas['e' + i]; const id = m !== undefined ? m : aceito[i]; f.emp = f.emps.find(e => e.id === id) || null; f.main = f.emp ? f.emp.chords.map(x => ({ ...x })) : [f.base]; });

    /* 2º passo: passagem para cada alvo já definitivo */
    const usoP = {}; let ult = null, ultI = -9;
    F.forEach((f, i) => {
      const nx = F[i + 1]; f.pass = []; f.pas = null; if (!nx) return;
      const pv = f.main[f.main.length - 1], alvo = nx.main[0]; f.alvo = alvo;
      f.pass = f.main.length > 1 ? [] : opcoesPassagem(pv, alvo, key, f.dur);
      const m = escolhas['p' + i]; if (m !== undefined) { f.pas = f.pass.find(p => p.id === m) || null; if (f.pas) { ult = m; ultI = i; } return; }
      if (!passagem || !f.pass.length || i - ultI < N_.dPas) return;
      const mv = mod(pc(alvo.root) - pc(pv.root), 12), q = qDe(pv.kind);
      if (mv === 11 || (mv === 0 && (nivel !== 'ousada' || f.dur < 4))) return;
      const jaV = mv === 5 && q === 'dom';
      let best = null, bs = -9;
      for (const p of f.pass) {
        if (p.n > N_.max) continue;
        if (jaV && !['subv', 'nap'].includes(p.id)) continue;
        let s = (p.est.split(' ').includes(f.style) ? 1.6 : 0) + sorte(semente, 'p' + i + p.id);
        if (p.n === 2) s += nivel === 'ousada' ? 0.8 : f.dur >= 4 ? 0.2 : -1;
        if (mv === 2) s += { dimup: 1.6, v3: 1 }[p.id] || 0;
        if (mv === 10) s += { dimdn: 1.2, subv: 1.4, nap: .8 }[p.id] || 0;
        if (mv === 5) s += { iiv: .5, v3: .7, sus: .3, iisub: .5 }[p.id] || 0;
        if (mv === 7 || mv === 9 || mv === 3) s += { iiv: .6, v7: .5, susalt: .4, iidim: .4 }[p.id] || 0;
        if (pc(p.chords[p.chords.length - 1].root) === pc(pv.root)) s -= 1.5;
        s -= (usoP[p.id] || 0) * 0.45 + (ult === p.id ? 1.2 : 0);
        if (s > bs) { bs = s; best = p; }
      }
      if (best && bs > (semente ? 0.4 : 0)) { f.pas = best; usoP[best.id] = (usoP[best.id] || 0) + 1; ult = best.id; ultI = i; }
    });

    /* 3º passo: durações */
    F.forEach(f => {
      const seq = f.main.concat(f.pas ? f.pas.chords : []);
      const ds = f.pas ? duracoes(f.dur, f.pas.chords.length, nivel) : f.main.length === 2 ? [f.dur / 2, f.dur / 2] : [f.dur];
      f.out = seq.map((c, k) => ({ ...c, dur: ds[k], style: f.style }));
    });
    return F;
  }
  function grau(key, c) { return romanFull(key, c.root, ({ m7x: 'm7', aug: 'tri', mmaj7: 'mtri', sus: 'tri', sus2: 'tri', add9: 'tri' })[c.kind] || c.kind) + (c.bass ? ' com baixo em ' + disp(c.bass) : ''); }

  /* introdução e turnaround já prontos, com empréstimo e passagem */
  function moldura(key, beats, qual, style) {
    const M = key.mode === 'maj', mk = ([se, st, k, papel]) => { const root = bestRoot(tr(key.tonic, se, st), k), c = { root, kind: k, bass: null, papel: papel || 'orig' }; c.fn = grau(key, c); c.root = semCbFb(root); return c; };
    const I = M ? [0, 0, style === 'mpb' ? 'six9' : 'maj7'] : [0, 0, style === 'mpb' ? 'm69' : 'm7'];
    let bars;
    if (qual === 'intro') bars = M ? [[[5, 3, 'maj7']], [[5, 3, 'm7', 'emp'], [10, 6, 'dom-nat', 'emp']], [[4, 2, 'm7x'], [9, 5, 'dom-alt', 'pas']], [[2, 1, 'm7'], [7, 4, 'dom-sus']]]
      : [[[5, 3, 'm7']], [[5, 3, 'dom-nat', 'emp'], [10, 6, 'dom-nat']], [[8, 5, 'maj7'], [1, 1, 'majlyd', 'emp']], [[2, 1, 'm7b5'], [7, 4, 'dom-alt']]];
    else bars = [[I, [3, 2, 'maj7', M ? 'emp' : 'orig']], [[8, 5, 'majlyd', M ? 'emp' : 'orig'], [1, 1, 'majlyd', 'emp']], [I]];
    return bars.map(b => { const d = divide(b.length, beats); return b.map((x, i) => ({ ...mk(x), dur: d[i] })); });
  }

  return { parseChord, limparCifra, precisaLimpar, lerSequencia, detectarTom, tomTxt, lerTom, transpor, enriquecer, opcoesEmprestimo, opcoesPassagem, variacoes, ESTILOS, rearmonizar, moldura, simbolo, grau, comparar, PASS, EMP, T_MAJ, T_MIN };
})();
if (typeof module !== 'undefined') module.exports = Comp;

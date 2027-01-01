/* Conservatório Digital: dá nome ao acorde a partir das teclas tocadas (modo Tocar livre).
   AcordeNome.ler([midi], { br }) → { sym, notas: [{ midi, nome, grau }] }. br: true usa 7M, false usa maj7.
   Cada nota tocada é testada como fundamental. Ganha a leitura mais simples, com preferência para a que tem a fundamental no baixo. */
(function (g) {
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], PC = [0, 2, 4, 5, 7, 9, 11];
  const FUND = { maj: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], min: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'], dim: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] };
  const SIMPLES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const PASSO = { R: 0, b9: 1, 9: 1, '#9': 1, b3: 2, 3: 2, 4: 3, 11: 3, '#11': 3, b5: 4, 5: 4, '#5': 4, b13: 5, 6: 5, 13: 5, bb7: 5, b7: 6, '7M': 6 };
  const INTERV = ['oitava', '2ª menor', '2ª maior', '3ª menor', '3ª maior', '4ª justa', 'trítono', '5ª justa', '6ª menor', '6ª maior', '7ª menor', '7ª maior'];
  const mod = (a, b) => ((a % b) + b) % b;
  function grafia(raiz, grau, pc) { // letra certa para o grau; dobrado sustenido ou bemol vira o nome simples
    const l = mod(LET.indexOf(raiz[0]) + PASSO[grau], 7); let d = mod(pc - PC[l] + 6, 12) - 6;
    return Math.abs(d) > 1 || (grau === 'bb7') ? SIMPLES[pc] : LET[l] + (d === 1 ? '#' : d === -1 ? 'b' : '');
  }
  // lê os intervalos a partir de uma fundamental: custo, sufixo da cifra e grau de cada intervalo
  function leitura(I, M7, mM7) {
    const t = k => I.has(k), G = { 0: 'R' }; let c = 0, suf = '', fam = 'maj'; const ten = [];
    const poe = (k, grau, custo, mostra = true) => { G[k] = grau; c += custo; if (mostra) ten.push(grau); };
    const par = () => { const o = ['b5', '#5', 'b9', '9', '#9', '4', '11', '#11', 'b13', '13']; return ten.length ? '(' + ten.sort((a, b) => o.indexOf(a) - o.indexOf(b)).join(',') + ')' : ''; };
    const menor = t(3) && !t(4);
    if (menor) {
      G[3] = 'b3'; fam = 'min';
      if (t(6) && !t(7)) { // diminutos
        G[6] = 'b5';
        if (t(10)) { suf = 'm7(b5)'; G[10] = 'b7'; c += 1; if (t(2)) poe(2, '9', 1); if (t(5)) poe(5, '11', 1); if (t(8)) poe(8, 'b13', 1.5); if (t(1)) poe(1, 'b9', 4); if (t(9)) poe(9, '13', 4); if (t(11)) return null; if (ten.length) suf = 'm7' + (ten.unshift('b5'), par()); return { c, suf, G, fam }; }
        if (t(9)) { suf = '°7'; fam = 'dim'; G[9] = 'bb7'; c += 1; if (t(11)) poe(11, '7M', 1.5); if (t(2)) poe(2, '9', 1.5); if (t(5)) poe(5, '11', 1.5); if (t(8)) poe(8, 'b13', 1.5); if (t(1)) return null; return { c, suf: suf + par(), G, fam }; }
        suf = '°'; fam = 'dim'; c += 1.5; if (t(11)) poe(11, '7M', 1.5); if (t(2)) poe(2, '9', 3); if (t(5)) poe(5, '11', 3); if (t(8)) poe(8, 'b13', 3); if (t(1)) return null; return { c, suf: suf + par(), G, fam };
      }
      if (t(7)) G[7] = '5'; else c += 1;
      if (t(10) && t(11)) return null;
      if (t(10)) { G[10] = 'b7'; suf = 'm7'; if (t(9)) poe(9, '13', 1); }
      else if (t(11)) { G[11] = '7M'; suf = mM7; c += .5; if (t(9)) poe(9, '13', 1.5); }
      else if (t(9)) { G[9] = '6'; suf = 'm6'; c += 1; } else suf = 'm';
      const tri = suf === 'm';
      if (t(2)) { if (tri) { G[2] = '9'; suf = 'm(add9)'; c += .8; } else poe(2, '9', .6); }
      if (t(5)) poe(5, '11', tri ? 2 : .8);
      if (t(6)) poe(6, '#11', 3.5); if (t(8)) poe(8, 'b13', 5); if (t(1)) poe(1, 'b9', 5);
      if (suf === 'm(add9)' && ten.length) { suf = 'm'; ten.push('9'); }
      return { c, suf: suf + par(), G, fam };
    }
    if (t(4)) {
      G[4] = '3'; if (t(10) && t(11)) return null;
      if (t(10)) {
        suf = '7'; G[10] = 'b7'; c += .5; if (t(7)) G[7] = '5'; else c += .5;
        if (t(2)) poe(2, '9', .5); if (t(1)) poe(1, 'b9', 1); if (t(3)) poe(3, '#9', 1); if (t(6)) poe(6, t(7) || t(2) || t(9) ? '#11' : 'b5', 1); if (t(8)) poe(8, t(7) ? 'b13' : '#5', 1); if (t(9)) poe(9, '13', .6); if (t(5)) poe(5, '11', 2.5);
        return { c, suf: suf + par(), G, fam };
      }
      if (t(11)) {
        suf = M7; G[11] = '7M'; c += .4; if (t(7)) G[7] = '5'; else c += .5;
        if (t(2)) poe(2, '9', .5); if (t(6)) poe(6, '#11', .8); if (t(8)) poe(8, t(7) ? 'b13' : '#5', t(7) ? 4 : 1.2); if (t(9)) poe(9, '13', .8); if (t(5)) poe(5, '11', 3); if (t(1)) poe(1, 'b9', 5); if (t(3)) poe(3, '#9', 4);
        return { c, suf: suf + par(), G, fam };
      }
      if (t(8) && !t(7)) { G[8] = '#5'; suf = '+'; c += 1.2; if (t(2)) poe(2, '9', 1.5); if (t(9)) poe(9, '13', 3.5); if (t(6)) poe(6, '#11', 2.5); if (t(5)) poe(5, '11', 3.5); if (t(1)) poe(1, 'b9', 4); if (t(3)) poe(3, '#9', 4); return { c, suf: suf + par(), G, fam }; }
      if (t(7)) G[7] = '5'; else c += 1;
      if (t(9)) { suf = '6'; G[9] = '6'; c += t(7) || t(2) ? 1 : 2; if (t(2)) poe(2, '9', .5); } else if (t(2)) { suf = '(add9)'; G[2] = '9'; c += .8; }
      if (t(6)) poe(6, t(7) ? '#11' : 'b5', 2); if (t(5)) poe(5, '11', 3); if (t(8)) poe(8, 'b13', 4); if (t(1)) poe(1, 'b9', 4); if (t(3)) poe(3, '#9', 3.5);
      if (suf === '(add9)' && ten.length) { suf = ''; ten.push('9'); }
      return { c, suf: suf + par(), G, fam };
    }
    // sem 3ª
    if (t(6) && !t(7)) return null; if (t(7)) G[7] = '5'; else c += 1; if (t(10) && t(11)) return null;
    if (t(5)) {
      G[5] = '4'; c += 1.6;
      if (t(10)) { suf = '7sus4'; G[10] = 'b7'; if (t(2)) poe(2, '9', .5); if (t(1)) poe(1, 'b9', 1); if (t(9)) poe(9, '13', .6); }
      else { suf = 'sus4'; if (t(11)) poe(11, '7M', 1.5); if (t(2)) poe(2, '9', 1); if (t(9)) poe(9, '13', 2); if (t(1)) poe(1, 'b9', 4); }
      if (t(6)) poe(6, '#11', 4); if (t(8)) poe(8, 'b13', 2); return { c, suf: suf + par(), G, fam };
    }
    c += 2.4; if (t(6)) poe(6, '#11', 2); if (t(8)) poe(8, 'b13', 3); if (t(1)) poe(1, 'b9', 2.5);
    if (t(10)) { suf = '7'; G[10] = 'b7'; if (t(2)) poe(2, '9', .6); if (t(9)) poe(9, '13', .8); ten.push('sem 3ª'); }
    else if (t(11)) { suf = M7; G[11] = '7M'; if (t(2)) poe(2, '9', .6); if (t(9)) poe(9, '13', .8); ten.push('sem 3ª'); }
    else if (t(9)) { suf = '6'; G[9] = '6'; c += 1; if (t(2)) poe(2, '9', .5); ten.push('sem 3ª'); }
    else if (t(2)) { suf = 'sus2'; G[2] = '9'; c -= .6; if (!t(7)) c += 2; }
    else suf = '5';
    const s3 = ten.indexOf('sem 3ª'); if (s3 >= 0) { ten.splice(s3, 1); const p = par(); suf += p ? p.slice(0, -1) + ', sem 3ª)' : '(sem 3ª)'; } else suf += par();
    return { c, suf, G, fam };
  }
  function ler(ms, op = {}) {
    const ns = [...new Set(ms)].sort((a, b) => a - b); if (!ns.length) return null;
    const simples = (t, sym) => ({ sym, tipo: t, notas: ns.map(m => ({ midi: m, nome: SIMPLES[mod(m, 12)], grau: '' })) });
    const pcs = [...new Set(ns.map(m => mod(m, 12)))], baixo = mod(ns[0], 12);
    if (pcs.length === 1) return simples('nota', SIMPLES[baixo]);
    if (pcs.length === 2) { const d = mod(pcs.find(p => p !== baixo) - baixo, 12); if (d !== 7) return simples('intervalo', INTERV[d]); }
    let melhor = null;
    for (const r of pcs) {
      const L = leitura(new Set(pcs.map(p => mod(p - r, 12))), op.br ? '7M' : 'maj7', op.br ? 'm(7M)' : 'm(maj7)'); if (!L) continue;
      L.c += r === baixo ? 0 : 2.8; if (!melhor || L.c < melhor.c - 1e-6 || (Math.abs(L.c - melhor.c) < 1e-6 && r === baixo)) melhor = { ...L, r };
    }
    if (!melhor || melhor.c > 9) return simples('livre', 'sem nome comum');
    const raiz = FUND[melhor.fam][melhor.r], nome = m => { const g = melhor.G[mod(m - melhor.r, 12)]; return g ? grafia(raiz, g, mod(m, 12)) : SIMPLES[mod(m, 12)]; };
    return { sym: raiz + melhor.suf + (melhor.r === baixo ? '' : '/' + nome(ns[0])), tipo: 'acorde', custo: melhor.c, notas: ns.map(m => ({ midi: m, nome: nome(m), grau: melhor.G[mod(m - melhor.r, 12)] || '' })) };
  }
  const api = { ler }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.AcordeNome = api;
})(typeof self !== 'undefined' ? self : this);

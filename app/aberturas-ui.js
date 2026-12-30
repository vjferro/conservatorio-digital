/* Conservatório Digital: escolha e comparação de aberturas no teclado fixo.
   A página define window.AberturaPag = { atual(), mostrar(v), tocar(v), atualizar(), fixo(), nota? }.
   v = { sym, lh: [{midi, deg, label}], rh: [...], base?: {lh, rh}, ant? } */
{
  const A = window.Aberturas, P = window.AberturaPag, gaveta = document.querySelector('.mi') || document.querySelector('[data-drum-slot]');
  if (A && P && gaveta) {
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const css = document.createElement('style');
    css.textContent = `
.ab{display:inline-flex;align-items:center;gap:8px;color:#cbd5e1}
.mi .ab-cmp{color:#a5e6ea;border-color:rgba(82,196,212,.6)}
.ab-dlg{width:min(1800px,calc(100vw - 24px));max-width:none;max-height:calc(100vh - 24px);margin:auto;padding:0;border:1px solid #3a4570;border-radius:24px;background:#0f1425;color:#e2e8f0;font:14px/1.45 Inter,system-ui,sans-serif;overflow:auto}
.ab-dlg::backdrop{background:rgba(2,6,12,.78)}
.ab-dlg *{box-sizing:border-box}
.ab-top{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;padding:16px 20px;background:#0f1425;border-bottom:1px solid #262f50}
.ab-top h2{margin:0;font:800 20px/1.2 Inter,sans-serif;color:#fff}.ab-top h2 b{font-family:'JetBrains Mono',monospace;color:#f8cb57}
.ab-top p{margin:4px 0 0;color:#94a3b8;font-size:13px;max-width:70ch}
.ab-dlg button{font:700 13px Inter,sans-serif;min-height:38px;padding:6px 13px;border-radius:12px;border:1px solid #3a4570;background:#080b17;color:#e2e8f0;cursor:pointer}
.ab-dlg button:hover{background:#1a2140}.ab-dlg button:focus-visible{outline:2px solid #7cc8ee;outline-offset:2px}
.ab-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:14px;padding:18px 20px}
.ab-c{display:flex;flex-direction:column;gap:9px;padding:14px;border:1px solid #262f50;border-radius:18px;background:#0a0f1f}
.ab-c.uso{border-color:#4cc3cf}.ab-c h3{margin:0;font:800 16px Inter,sans-serif;color:#fff;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ab-c h3 span{font:700 11px Inter,sans-serif;color:#a5e6ea;border:1px solid rgba(82,196,212,.6);border-radius:8px;padding:2px 7px}
.ab-c p{margin:0;color:#94a3b8;font-size:13px}.ab-c svg{width:100%;height:auto;display:block}
.ab-n{font:12.5px/1.6 'JetBrains Mono',monospace}.ab-n i{font-style:normal;font-weight:700}.ab-n .l{color:#bcbaff}.ab-n .r{color:#fbdc85}.ab-n small{color:#94a3b8}
.ab-b{display:flex;flex-wrap:wrap;gap:7px;margin-top:auto}.ab-dlg .ab-b .usar{background:linear-gradient(100deg,#6bb4f0,#34d3b4);border-color:transparent;color:#080b17}.ab-dlg .ab-b .usar:hover{background:linear-gradient(100deg,#8ac6f7,#5fe3c9)}
.ab-nao{padding:0 20px 18px;margin:0;color:#94a3b8;font-size:13px}`;
    document.head.appendChild(css);

    const barra = document.createElement('span'); barra.className = 'ab';
    barra.innerHTML = `<select class="ab-sel" aria-label="Abertura dos acordes">${A.LISTA.map(l => `<option value="${l.id}">Abertura: ${l.nome}</option>`).join('')}</select><button type="button" class="ab-cmp">Comparar aberturas</button>`;
    gaveta.prepend(barra);
    const sel = barra.querySelector('.ab-sel');
    const sinc = () => { sel.value = A.geral; const f = P.fixo && P.fixo(); sel.disabled = !!f; sel.title = f ? 'Nesta parte, cada exercício já ensina uma abertura. Use Comparar aberturas para ouvir outras.' : 'Vale para todos os acordes. Em Comparar aberturas você escolhe por tipo de acorde.'; };
    const mudou = () => { P.atualizar(); const v = P.atual(); if (v && !(P.fixo && P.fixo())) { const b = base(v); P.mostrar({ ...v, ...A.aplicar(b, v.ant) }); } sinc(); if (window.Midi) Midi.refazer(); };
    const base = v => ({ sym: v.sym, lh: (v.base || v).lh, rh: (v.base || v).rh });
    sel.addEventListener('change', () => { A.escolherGeral(sel.value); mudou(); });
    addEventListener('hashchange', () => setTimeout(sinc, 0));
    addEventListener('storage', e => { if (e.key === 'conservatorio-aberturas') { A.carregar(); mudou(); } });

    /* ---------- desenho ---------- */
    const preta = m => [1, 3, 6, 8, 10].includes(m % 12);
    function teclado(v, lo, hi) {
      const W = 20, H = 88, BW = 12, BH = 55, x = {}, br = []; for (let m = lo; m <= hi; m++) if (!preta(m)) { x[m] = br.length * W; br.push(m); }
      const on = {}; for (const h of ['lh', 'rh']) { const f = A.dedos(h, v[h].map(n => n.midi)); v[h].forEach((n, i) => { on[n.midi] = { h, d: f ? f.d[i] : '' }; }); }
      const cor = o => o ? (o.h === 'lh' ? '#8f8bff' : '#f2b92f') : null; let s = `<svg viewBox="-1 -1 ${br.length * W + 2} ${H + 15}" role="img" aria-label="Teclado: ${esc(v.lh.concat(v.rh).map(n => n.label).join(' '))}">`;
      const bola = (cx, cy, d) => `<circle cx="${cx}" cy="${cy}" r="7" fill="#080b17"/><text x="${cx}" y="${cy}" dy=".36em" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="10" fill="#fff">${d}</text>`;
      for (const m of br) { s += `<rect x="${x[m]}" y="0" width="${W}" height="${H}" rx="2" fill="${cor(on[m]) || '#f8fafc'}" stroke="#3a4570"/>`; if (on[m]) s += bola(x[m] + W / 2, H - 12, on[m].d); if (m % 12 === 0) s += `<text x="${x[m] + W / 2}" y="${H + 11}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="#94a3b8">C${m / 12 - 1}</text>`; }
      for (let m = lo; m <= hi; m++) if (preta(m) && x[m - 1] !== undefined) { const bx = x[m - 1] + W - BW / 2; s += `<rect x="${bx}" y="0" width="${BW}" height="${BH}" rx="1.5" fill="${cor(on[m]) || '#0f172a'}" stroke="#3a4570"/>`; if (on[m]) s += bola(bx + BW / 2, BH - 10, on[m].d); }
      return s + '</svg>';
    }

    /* ---------- comparação ---------- */
    const dlg = document.createElement('dialog'); dlg.className = 'ab-dlg'; dlg.setAttribute('aria-label', 'Comparar aberturas'); document.body.appendChild(dlg);
    let cur = null, pos = {}, mapa = {};
    function pintar() {
      const b = base(cur), q = A.daVez(cur.sym), fixo = P.fixo && P.fixo(), nao = []; mapa = {}; const vistos = {};
      const chave = g => g.lh.concat(g.rh).map(n => n.midi).join() + '|' + g.lh.length;
      A.LISTA.forEach(l => { const faz = n => A.gerar(b, l.id, cur.ant || null, { n, fixo: l.id === 'estilo' && fixo }); let g = faz(pos[l.id] || 0); if (!g) return nao.push(l.nome);
        if (pos[l.id] === undefined && l.id !== 'estilo') for (let n = 1; n < 5 && vistos[chave(g)]; n++) { const h = faz(n); if (h && !vistos[chave(h)]) { g = h; pos[l.id] = n; } } // evita repetir uma já mostrada
        const k = chave(g); mapa[l.id] = { ...cur, ...g, base: { lh: b.lh, rh: b.rh }, igual: vistos[k] }; vistos[k] = vistos[k] || l.nome; });
      const ms = Object.values(mapa).flatMap(v => v.lh.concat(v.rh)).map(n => n.midi); let lo = Math.min(...ms) - 1, hi = Math.max(...ms) + 1; if (preta(lo)) lo--; if (preta(hi)) hi++;
      const nl = a => a.map(n => `${esc(n.label)}<small>(${esc(n.deg || '?')})</small>`).join(' '), t = cur.sym.replace(/^[A-G](##|bb|#|b)?/, '').replace(/\/.*$/, '') || 'maiores';
      dlg.innerHTML = `<div class="ab-top"><div><h2>Aberturas de <b>${esc(cur.sym)}</b></h2><p>São as notas da mesma cifra em posições diferentes. Os números são os dedos sugeridos.</p></div><button type="button" data-f="x">Fechar</button></div>
        <div class="ab-grid">${A.LISTA.filter(l => mapa[l.id]).map(l => { const v = mapa[l.id], uso = !fixo && q.modo === l.id && (q.n || 0) === (pos[l.id] || 0); return `<section class="ab-c${uso ? ' uso' : ''}"><h3>${l.nome}${uso ? '<span>em uso</span>' : ''}</h3><p>${l.desc}${v.igual ? ` <b>Aqui fica igual a ${esc(v.igual)}.</b>` : ''}</p>${teclado(v, lo, hi)}
          <div class="ab-n"><i class="l">ME</i> ${nl(v.lh)}<br><i class="r">MD</i> ${nl(v.rh)}</div>
          <div class="ab-b"><button type="button" data-f="ouvir" data-id="${l.id}" aria-label="Ouvir ${l.nome}">▶ Ouvir</button>${l.id === 'estilo' ? '' : `<button type="button" data-f="outra" data-id="${l.id}">Outra posição</button>`}<button type="button" data-f="ver" data-id="${l.id}">Ver no teclado</button>${fixo ? '' : `<button type="button" class="usar" data-f="usar" data-id="${l.id}">Usar nos acordes ${esc(t)}</button>`}</div></section>`; }).join('')}</div>
        ${nao.length ? `<p class="ab-nao">Não cabem neste acorde, com estas notas: ${nao.join(', ')}.</p>` : ''}`;
    }
    barra.querySelector('.ab-cmp').addEventListener('click', () => {
      cur = P.atual(); if (!cur) { const t = document.querySelector('.mi-txt'), l = document.querySelector('.mi-lin'); if (t && l) { l.hidden = false; t.textContent = 'Clique em um acorde primeiro para comparar as aberturas dele.'; } return; }
      const q = A.daVez(cur.sym); pos = { [q.modo]: q.n || 0 }; pintar(); dlg.showModal(); dlg.scrollTop = 0;
    });
    dlg.addEventListener('click', e => {
      if (e.target === dlg) return dlg.close(); const b = e.target.closest('button'); if (!b) return; const { f, id } = b.dataset;
      if (f === 'x') return dlg.close();
      if (f === 'ouvir') return P.tocar(mapa[id]);
      if (f === 'outra') { pos[id] = (pos[id] || 0) + 1; const y = dlg.scrollTop; pintar(); dlg.scrollTop = y; P.tocar(mapa[id]); const n = dlg.querySelector(`[data-f="outra"][data-id="${id}"]`); if (n) n.focus(); return; }
      if (f === 'ver') { dlg.close(); return window.Midi ? Midi.este(mapa[id], P.mostrar) : P.mostrar(mapa[id]); }
      if (f === 'usar') { A.escolherTipo(cur.sym, id, pos[id] || 0); dlg.close(); const v = mapa[id]; P.atualizar(); P.mostrar(v); sinc(); if (window.Midi) Midi.refazer(); }
    });
    sinc();
  }
}

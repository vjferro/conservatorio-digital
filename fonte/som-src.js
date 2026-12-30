// Estúdio de Harmonia: motor de som com SoundFont (spessasynth_lib, Apache-2.0)
// Banco embutido: recorte do GeneralUser GS (S. Christian Collins, licença GeneralUser GS v2.0).
import { WorkletSynthesizer } from 'spessasynth_lib';

const DB = 'estudio-harmonia', STORE = 'sf2';
const idb = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idbGet = async (k) => { const db = await idb(); return new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); };
const idbSet = async (k, v) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); };
const idbDel = async (k) => { const db = await idb(); return new Promise((res) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(k); t.oncomplete = () => res(); t.onerror = () => res(); }); };

// Timbres embutidos: [bank, program] por canal. Canal 0 = principal, canal 1 = camada.
const PATCHES = {
  piano: { label: 'Piano de cauda', main: [0, 0] },
  bright: { label: 'Piano brilhante', main: [0, 1] },
  pianopad: { label: 'Piano + Pad', main: [0, 0], layer: [0, 89] },
  rhodes: { label: 'Rhodes', main: [0, 4] },
  rhodespad: { label: 'Rhodes + Pad', main: [0, 4], layer: [0, 94] },
  fmep: { label: 'Piano elétrico FM (DX)', main: [0, 5] },
  organ: { label: 'Órgão Hammond', main: [0, 16] },
  perc: { label: 'Órgão percussivo', main: [0, 17] },
  pipe: { label: 'Órgão de tubos', main: [0, 19] },
  clav: { label: 'Clavinet', main: [0, 7] },
  strings: { label: 'Cordas', main: [0, 49] },
  pad: { label: 'Warm Pad', main: [0, 89] },
  halo: { label: 'Halo Pad', main: [0, 94] }
};
const KITS = { standard: 0, room: 8, power: 16, eletronico: 25, jazz: 32, brush: 40 };
const USER_OFFSET = 64;

const listeners = new Set();
const Som = {
  ok: false, status: 'idle', progress: 0, error: '', ctx: null, synth: null,
  patch: 'pianopad', userPresets: [], userName: '', userPreset: null,
  instVol: 100, drumVol: 100, PATCHES, KITS,
  on(fn) { listeners.add(fn); fn(Som); return () => listeners.delete(fn); },
  emit() { listeners.forEach(fn => { try { fn(Som); } catch (e) {} }); },
  async init(base) {
    if (Som.status !== 'idle') return;
    Som.status = 'loading'; Som.emit();
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C || typeof AudioWorkletNode === 'undefined') throw new Error('Navegador sem AudioWorklet');
      Som.ctx = new C({ latencyHint: 'interactive' });
      await Som.ctx.audioWorklet.addModule(base + 'spessasynth_processor.min.js');
      Som.synth = new WorkletSynthesizer(Som.ctx);
      Som.synth.connect(Som.ctx.destination);
      const res = await fetch(base + 'estudio-timbres.js');
      if (!res.ok) throw new Error('Banco de timbres não encontrado');
      const total = +res.headers.get('content-length') || 14482900;
      const reader = res.body.getReader(); const chunks = []; let got = 0;
      for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; Som.progress = Math.min(0.99, got / total); Som.emit(); }
      const raw = new Uint8Array(got); let o = 0; for (const c of chunks) { raw.set(c, o); o += c.length; }
      const text = new TextDecoder().decode(raw); const a = text.indexOf('ESTUDIO_SF2="') + 13, b = text.indexOf('"', a);
      const bin = atob(text.slice(a, b)); const buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      await Som.synth.soundBankManager.addSoundBank(buf.buffer, 'main');
      await Som.synth.isReady;
      Som.synth.eventHandler.addEvent('presetListChange', 'estudio', () => Som.readUserPresets());
      try { const u = await idbGet('user'); if (u && u.data) await Som.addUser(u.data.slice(0), u.name, false); } catch (e) {}
      try { const s = JSON.parse(localStorage.getItem('estudio-som') || '{}'); if (s.patch) Som.patch = s.patch; if (s.userPreset) Som.userPreset = s.userPreset; } catch (e) {}
      Som.applyPatch(); Som.setKit('standard');
      Som.ok = true; Som.status = 'ready';
      if (Som.ctx.state === 'running') Som.calibrar();
      Som.ctx.addEventListener('statechange', () => { if (Som.ctx.state === 'running') Som.calibrar(); });
      const acorda = () => Som.resume(); addEventListener('pointerdown', acorda, { capture: true }); addEventListener('keydown', acorda, { capture: true });
    } catch (e) {
      Som.status = 'error'; Som.error = String(e && e.message || e); console.warn('[Som]', e);
    }
    Som.emit();
  },
  resume() { if (Som.ctx && Som.ctx.state === 'suspended') Som.ctx.resume().then(() => Som.calibrar()); },
  save() { try { localStorage.setItem('estudio-som', JSON.stringify({ patch: Som.patch, userPreset: Som.userPreset })); } catch (e) {} },
  setChannel(ch, bank, program) { const s = Som.synth; s.controllerChange(ch, 0, bank); s.controllerChange(ch, 32, 0); s.programChange(ch, program); },
  applyPatch() {
    if (!Som.synth) return;
    let main, layer = null;
    if (Som.patch === 'user' && Som.userPreset) { main = [Som.userPreset.bankMSB, Som.userPreset.program]; }
    else { const p = PATCHES[Som.patch] || PATCHES.pianopad; main = p.main; layer = p.layer || null; if (Som.patch === 'user') Som.patch = 'pianopad'; }
    Som.setChannel(0, main[0], main[1]);
    Som.layer = !!layer; if (layer) Som.setChannel(1, layer[0], layer[1]);
    Som.synth.controllerChange(0, 7, Math.round(Som.instVol * 1.27));
    Som.synth.controllerChange(1, 7, Math.round(Som.instVol * 0.75));
    Som.synth.controllerChange(0, 91, 40); Som.synth.controllerChange(1, 91, 70);
  },
  setPatch(id, preset) {
    Som.patch = id; if (id === 'user' && preset) Som.userPreset = preset;
    Som.applyPatch(); Som.save(); Som.emit();
  },
  setKit(name) { if (!Som.synth) return; Som.synth.controllerChange(9, 0, 0); Som.synth.programChange(9, KITS[name] ?? 0); Som.synth.controllerChange(9, 7, Math.round(Som.drumVol * 1.27)); },
  setInstVolume(v) { Som.instVol = v; if (Som.synth) { Som.synth.controllerChange(0, 7, Math.round(v * 1.27)); Som.synth.controllerChange(1, 7, Math.round(v * 0.75)); } },
  setDrumVolume(v) { Som.drumVol = v; if (Som.synth) Som.synth.controllerChange(9, 7, Math.round(v * 1.27)); },
  // O relógio do processador do sintetizador fica atrás do AudioContext (tempo de partida do worklet).
  // lag é medido na calibração; tempo do processador = currentTime - lag.
  lag: 0.12, calibrado: false,
  t(delay) { return Som.ctx.currentTime - Som.lag + Math.max(0, delay || 0); },
  async calibrar() {
    if (Som.calibrando || Som.calibrado || !Som.synth || Som.ctx.state !== 'running') return;
    Som.calibrando = true;
    const an = Som.ctx.createAnalyser(); an.fftSize = 512; Som.synth.connect(an);
    const buf = new Float32Array(512); const quiet = () => { an.getFloatTimeDomainData(buf); for (let i = 0; i < buf.length; i++) if (Math.abs(buf[i]) > 2e-5) return false; return true; };
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const s = Som.synth; s.controllerChange(15, 0, 0); s.programChange(15, 0); s.controllerChange(15, 91, 0); s.controllerChange(15, 93, 0); s.controllerChange(15, 7, 12);
    const medir = async (opt) => {
      let w = 0; while (!quiet()) { await sleep(20); if ((w += 20) > 3000) return null; }
      const t0 = performance.now(); if (opt) s.noteOn(15, 60, 40, { time: Som.ctx.currentTime }); else s.noteOn(15, 60, 40);
      let r = null; while (performance.now() - t0 < 1500) { an.getFloatTimeDomainData(buf); if (buf.some(v => Math.abs(v) > 2e-5)) { r = (performance.now() - t0) / 1000; break; } await sleep(2); }
      s.noteOff(15, 60); s.controllerChange(15, 120, 0); return r;
    };
    try {
      const vals = [];
      for (let k = 0; k < 3; k++) { const d = await medir(false); await sleep(120); const t = await medir(true); await sleep(120); if (d != null && t != null) vals.push(t - d); }
      if (vals.length) { vals.sort((a, b) => a - b); Som.lag = Math.max(0, vals[Math.floor(vals.length / 2)]); Som.calibrado = true; }
    } catch (e) {}
    try { Som.synth.disconnect(an); } catch (e) {}
    Som.calibrando = false; Som.emit();
  },
  // nota de instrumento: delay em segundos a partir de agora
  play(midi, delay, dur, vel) {
    if (!Som.ok) return false; Som.resume();
    const v = Math.max(1, Math.min(127, Math.round(vel)));
    const on = Som.t(delay), off = on + Math.max(0.08, dur);
    Som.synth.noteOn(0, midi, v, { time: on }); Som.synth.noteOff(0, midi, { time: off });
    if (Som.layer) { Som.synth.noteOn(1, midi, Math.round(v * 0.8), { time: on }); Som.synth.noteOff(1, midi, { time: off + 0.3 }); }
    return true;
  },
  stopAll() { if (Som.synth) { Som.synth.controllerChange(0, 123, 0); Som.synth.controllerChange(1, 123, 0); } },
  drum(note, delay, vel) {
    if (!Som.ok) return false; Som.resume();
    const on = Som.t(delay);
    Som.synth.noteOn(9, note, Math.max(1, Math.min(127, Math.round(vel))), { time: on });
    Som.synth.noteOff(9, note, { time: on + 0.5 });
    return true;
  },
  readUserPresets() {
    const list = (Som.synth && Som.synth.presetList) || [];
    Som.userPresets = list.filter(p => p.bankMSB >= USER_OFFSET && p.bankMSB < 120 && !p.isAnyDrums).map(p => ({ bankMSB: p.bankMSB, program: p.program, name: p.name }));
    Som.emit();
  },
  async addUser(arrayBuffer, name, persist = true) {
    if (!Som.synth) throw new Error('Som ainda não carregou');
    const copy = persist ? arrayBuffer.slice(0) : null;
    await Som.synth.soundBankManager.addSoundBank(arrayBuffer, 'user', USER_OFFSET);
    Som.synth.soundBankManager.priorityOrder = ['user', 'main'];
    Som.userName = name || 'SF2';
    if (persist) { try { await idbSet('user', { name: Som.userName, data: copy }); } catch (e) {} }
    await new Promise(r => setTimeout(r, 150)); Som.readUserPresets();
    if (persist && Som.userPresets[0]) Som.setPatch('user', Som.userPresets[0]);
    Som.emit();
  },
  async removeUser() {
    try { await Som.synth.soundBankManager.deleteSoundBank('user'); } catch (e) {}
    await idbDel('user'); Som.userPresets = []; Som.userName = ''; Som.userPreset = null;
    if (Som.patch === 'user') Som.patch = 'pianopad';
    Som.applyPatch(); Som.save(); Som.emit();
  },
  async reloadUser() {
    if (!Som.synth) return;
    try { const u = await idbGet('user'); if (u && u.data) await Som.addUser(u.data.slice(0), u.name, false); else if (Som.userName) { try { await Som.synth.soundBankManager.deleteSoundBank('user'); } catch (e) {} Som.userPresets = []; Som.userName = ''; if (Som.patch === 'user') { Som.patch = 'pianopad'; Som.applyPatch(); } Som.emit(); } } catch (e) {}
  }
};

// Interface: troca o seletor de timbre do módulo e põe o botão de SF2 ao lado
Som.mountUI = function (select, slot) {
  const css = document.createElement('style');
  css.textContent = `.som-ui{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.som-btn{font:inherit;font-size:12px;font-weight:700;min-height:32px;padding:4px 10px;border-radius:10px;border:1px solid #334155;background:#070a10;color:#e2e8f0;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:5px}
.som-btn:hover{background:#161f30;color:#fcd34d}
.som-btn:focus-visible{outline:2px solid #fbbf24;outline-offset:2px}
.som-st{font-size:11px;font-weight:600;color:#94a3b8;white-space:nowrap;font-family:'JetBrains Mono',monospace}
.som-st.ok{color:#34d399}.som-st.err{color:#fda4af}
.som-x{border-color:rgba(244,63,94,.4);color:#fda4af}`;
  document.head.appendChild(css);
  const box = document.createElement('span'); box.className = 'som-ui';
  box.innerHTML = '<span class="som-st" aria-live="polite"></span><button type="button" class="som-btn som-load" title="Carregar um arquivo SF2 do seu computador">＋ SF2</button><button type="button" class="som-btn som-x" hidden title="Remover o SF2 carregado">Remover SF2</button><input type="file" accept=".sf2,.sf3,.dls" hidden>';
  slot.appendChild(box);
  const st = box.querySelector('.som-st'), load = box.querySelector('.som-load'), rm = box.querySelector('.som-x'), file = box.querySelector('input');
  load.addEventListener('click', () => file.click());
  file.addEventListener('change', async () => {
    const f = file.files && file.files[0]; if (!f) return; file.value = '';
    st.className = 'som-st'; st.textContent = 'lendo ' + f.name + '…';
    try { if (Som.status === 'idle') await Som.init(Som.base); await Som.addUser(await f.arrayBuffer(), f.name.replace(/\.(sf2|sf3|dls)$/i, ''));
      try { parent.postMessage({ app: 'harmonia', sf2Changed: true }, '*'); } catch (e) {}
    } catch (e) { st.className = 'som-st err'; st.textContent = 'SF2 não abriu'; console.warn(e); }
  });
  rm.addEventListener('click', async () => { await Som.removeUser(); try { parent.postMessage({ app: 'harmonia', sf2Changed: true }, '*'); } catch (e) {} });
  select.addEventListener('change', () => {
    const v = select.value;
    if (v.startsWith('user:')) { const [, b, pr] = v.split(':').map(Number); const p = Som.userPresets.find(x => x.bankMSB === b && x.program === pr); Som.setPatch('user', p); }
    else Som.setPatch(v);
  });
  const opt = (v, t) => `<option value="${v}">${t.replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]))}</option>`;
  let lastKey = '';
  Som.on(() => {
    if (Som.status === 'loading') { st.className = 'som-st'; st.textContent = 'timbres ' + Math.round(Som.progress * 100) + '%'; }
    else if (Som.status === 'ready') { st.className = 'som-st ok'; st.textContent = Som.userName ? 'SF2: ' + Som.userName : 'timbres gravados'; st.title = 'Timbres: GeneralUser GS, de S. Christian Collins. Motor: SpessaSynth (Apache-2.0).'; }
    else if (Som.status === 'error') { st.className = 'som-st err'; st.textContent = 'som sintetizado'; st.title = Som.error; }
    rm.hidden = !Som.userName;
    if (Som.status !== 'ready') return;
    const key = Som.userPresets.map(p => p.bankMSB + ':' + p.program).join(',') + '|' + Som.patch;
    if (key === lastKey) return; lastKey = key;
    select.innerHTML = '<optgroup label="Timbres gravados">' + Object.entries(PATCHES).map(([k, p]) => opt(k, p.label)).join('') + '</optgroup>' +
      (Som.userPresets.length ? '<optgroup label="Meu SF2: ' + Som.userName.replace(/[<&>"]/g, '') + '">' + Som.userPresets.map(p => opt('user:' + p.bankMSB + ':' + p.program, p.name)).join('') + '</optgroup>' : '');
    select.value = Som.patch === 'user' && Som.userPreset ? 'user:' + Som.userPreset.bankMSB + ':' + Som.userPreset.program : Som.patch;
  });
};
Som.base = '';
addEventListener('message', (e) => { const d = e.data; if (d && d.app === 'harmonia' && d.sf2Reload) Som.reloadUser(); });
window.Som = Som;
Som.init(Som.base);

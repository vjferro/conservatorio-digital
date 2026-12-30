// Prática em ciclos nas quatro áreas. Mesmos requisitos de midi.js
const {chromium}=require('playwright');const RAIZ=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const c=await b.newContext({viewport:{width:1280,height:900}});await c.route(/^https/,r=>/tailwindcss/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:"window.tailwind={};document.head.insertAdjacentHTML('beforeend','<style>.hidden{display:none!important}</style>')"}):r.abort());
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(window===top){const inp={name:'T',state:'connected'};navigator.requestMIDIAccess=async()=>({inputs:new Map([[1,inp]])});window.__m=(...a)=>inp.onmidimessage({data:new Uint8Array(a)})}});
await p.goto('file://'+encodeURI(RAIZ)+'/dist/Conservatorio%20Digital/app/index.html#composicao');await p.waitForTimeout(2500);
let f;const W=ms=>p.waitForTimeout(ms),fr=n=>p.frames().find(x=>x.url().includes(n+'.html')),lin=()=>f.evaluate(()=>document.querySelector('.mi-txt').innerText.slice(0,95)),on=()=>f.evaluate(()=>Midi.praticando),clk=s=>f.evaluate(s=>document.querySelector(s).click(),s);
const falta=()=>f.evaluate(()=>[...document.querySelectorAll('.mk-falta')].map(r=>r.dataset.m?+r.dataset.m:+r.getAttribute('onclick').match(/\d+/)[0]));
const toca=async(n,seg)=>{let min=9;for(let i=0;i<n;i++){const a=await falta();min=Math.min(min,a.length);await p.evaluate(a=>a.forEach(x=>__m(0x90,x,90)),a);if(!seg)await p.evaluate(a=>a.forEach(x=>__m(0x80,x,0)),a);await W(430);if(seg)await p.evaluate(a=>a.forEach(x=>__m(0x80,x,0)),a);}return min};
f=fr('composicao');await f.click('.mi-con');await W(100);await f.selectOption('.mi-seq','trecho');await f.click('.mi-prat');console.log('trecho',await lin());for(let i=0;i<4;i++){await toca(1);console.log('  ',await lin())}console.log('min faltas',await toca(5),await lin(),await on());
await f.selectOption('.ab-sel','facil');await W(100);console.log('abertura',await lin(),await on());await f.selectOption('.mi-seq','musica');await f.evaluate(()=>document.querySelector('#dk-sobe').click());await W(100);console.log('tom',await lin(),await on());
await clk('[data-bar="2"]');await W(150);console.log('compasso 3',await lin(),await f.evaluate(()=>document.getElementById('dk-sym').innerText));
await clk('#dk-comp');await W(900);console.log('tocando',await lin());await clk('#dk-comp');await W(150);console.log('volta',await lin(),await on());
await clk('.ab-cmp');await f.click('[data-f=ver][data-id=fechada]');console.log('ver',await lin());console.log(await toca(2),await lin());console.log('segurando',await toca(2,true),await lin());
const f0=f;
for(const [h,n,s,k] of [['caminhos','caminhos','[data-seq]',7],['sala','academia',null,2],['cliches','academia','.chord-card',11],['escalas','melodia',null,17]]){await p.evaluate(h=>location.hash=h,h);await W(1200);f=fr(n);if(s)await clk(s);await W(150);if(!await on())await clk('.mi-prat');const a=await lin();await toca(k);console.log(h,a,'=>',await lin(),await on());
 if(h==='cliches'){await f.evaluate(()=>[...document.querySelectorAll('.chord-card')].filter(x=>x.offsetParent)[8].click());await W(100);console.log(' outro',await lin(),await on())}
 if(h==='caminhos'){await f.evaluate(()=>document.querySelectorAll('[data-seq]')[2].click());await W(2200);console.log(' outro',await lin(),await on())}}
await p.evaluate(()=>location.hash='composicao');await W(500);f=f0;console.log('voltou à área',await on(),await lin());await f.click('.mi-prat');console.log('desligou',await on());
console.log(errs);await b.close()})().catch(e=>{console.log(e);process.exit(1)});

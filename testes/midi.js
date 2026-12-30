// npm i playwright && npx playwright install chromium; rode antes fonte/gerar-versao-local.py
const {chromium}=require('playwright');const RAIZ=require('path').resolve(__dirname,'..');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const c=await b.newContext({viewport:{width:1280,height:900}});await c.route(/^https/,r=>r.abort());
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push('ERR '+e.message));p.on('console',m=>{if(m.type()!=='log'&&!/Failed to load|ERR_/.test(m.text()))errs.push(m.text())});
await p.addInitScript(()=>{if(window===top){const inp={name:'Teclado Teste',state:'connected'};window.__inp=inp;const acc={inputs:new Map([[1,inp]])};navigator.requestMIDIAccess=async()=>acc;window.__m=(...a)=>inp.onmidimessage({data:new Uint8Array(a)})}});
await p.goto('file://'+encodeURI(RAIZ)+'/dist/Conservatorio%20Digital/ABRIR%20Conservatorio%20Digital.html');await p.waitForTimeout(700);await p.evaluate(()=>location.hash='composicao');await p.waitForTimeout(4000);
const fr=n=>p.frames().find(x=>x.url().includes(n+'.html'));let f=fr('composicao');const t=(s,a)=>f.evaluate(s,a);
console.log('som',await t(()=>[Som.status,Som.error,isSecureContext,(document.permissionsPolicy||document.featurePolicy).allowsFeature('midi'),typeof navigator.requestMIDIAccess]));
await f.click('.mi-con');await p.waitForTimeout(200);console.log(await t(()=>document.querySelector('.mi-con').innerText));
await f.click('.mi-prat');const lin=()=>t(()=>document.querySelector('.mi-txt').innerText);console.log(await lin());
const on=(...n)=>p.evaluate(n=>n.forEach(x=>__m(0x90,x,90)),n),off=(...n)=>p.evaluate(n=>n.forEach(x=>__m(0x80,x,0)),n);
await on(48,55,64,61);await p.waitForTimeout(150);console.log(await lin());await off(61);await on(69,74);await p.waitForTimeout(120);console.log(await lin(),await t(()=>document.querySelector('.mi-lin').className));await p.waitForTimeout(500);console.log('avançou',await lin(),await t(()=>document.getElementById('dk-sym').innerText));await off(48,55,64,69,74);
await f.selectOption('.mi-seq','tons');console.log('tons',await lin());await f.selectOption('.mi-maos','rh');console.log('MD',await lin());await f.selectOption('.mi-maos','duas');await f.click('.mi-prat');console.log('parou',await t(()=>document.querySelector('.mi-prat').innerText));
for(const [h,n] of [['caminhos','caminhos'],['escalas','melodia'],['sala','academia']]){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(2200);f=fr(n);await f.click('.mi-prat');const a=[await t(()=>document.querySelector('.mi-con').innerText),await lin()];
 const alvo=await t(()=>{const o=[];document.querySelectorAll('.mk-falta').forEach(r=>o.push(r.dataset.m?+r.dataset.m:+r.getAttribute('onclick').match(/\d+/)[0]));return o});await on(...alvo);await p.waitForTimeout(600);await off(...alvo);console.log(n,a,alvo.join(),'->',await lin());}
// clique na tela, sem MIDI
f=fr('melodia');console.log(errs.slice(0,6));await b.close()})().catch(e=>{console.log(e);process.exit(1)});

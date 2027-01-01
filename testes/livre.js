// Modo Tocar livre nas quatro áreas, com MIDI simulado e com cliques. Rode antes fonte/gerar-versao-local.py
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node22/lib/node_modules/playwright')}
const RAIZ=require('path').resolve(__dirname,'..'),FOTO=process.argv[2];
(async()=>{const b=await pw.chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1913,height:913}});await p.route(/^https/,r=>r.abort());let falhas=0;const ok=(c,...m)=>{if(!c){falhas++;console.log('FALHA',...m)}};
p.on('pageerror',e=>{if(!/tailwind/.test(e.message))ok(0,e.message)});
await p.addInitScript(()=>{if(window===top){const inp={name:'Teclado Teste',state:'connected'};const acc={inputs:new Map([[1,inp]])};navigator.requestMIDIAccess=async()=>acc;window.__m=(...a)=>inp.onmidimessage({data:new Uint8Array(a)})}});
await p.goto('file://'+encodeURI(RAIZ)+'/dist/Conservatorio%20Digital/app/index.html#licoes');await p.waitForTimeout(2000);
const fr=n=>p.frames().find(x=>x.url().includes(n+'.html')),w=t=>p.waitForTimeout(t);let f=fr('caminhos');const t=(s,a)=>f.evaluate(s,a);
const on=(...n)=>p.evaluate(n=>n.forEach(x=>__m(0x90,x,90)),n),off=(...n)=>p.evaluate(n=>n.forEach(x=>__m(0x80,x,0)),n),ped=v=>p.evaluate(v=>__m(0xb0,64,v),v);
const vis=()=>t(()=>{const v=document.querySelector('.mi-vis');return v.hidden?null:v.querySelector('b').textContent});
const acesas=()=>t(()=>[...document.querySelectorAll('#dk-kb rect,#master-piano-container rect')].filter(r=>/rgb\((248, 203, 87|224, 169, 42)\)/.test(r.style.fill)).length);
const marcas=()=>t(()=>document.querySelectorAll('.mk-falta').length);
await t(()=>document.querySelector('.mi-con').click());await w(300);
await t(()=>document.querySelector('.mi-prat').click());await w(200);const antes=await t(()=>document.querySelector('.mi-txt').textContent);ok(await marcas()>0,'praticar marca');
await t(()=>document.querySelector('.mi-livre').click());await w(150);ok(await marcas()===0&&await acesas()===0,'livre limpa o teclado');ok(/^Toque/.test(await vis()),'visor vazio');
await on(48,52,55,59);await w(80);ok(await vis()==='Cmaj7','Cmaj7',await vis());ok(await acesas()===4,'4 teclas');if(FOTO)await p.screenshot({path:FOTO+'_caminhos.png'});
await off(48);await w(60);ok(await vis()==='Cmaj7','não pisca ao soltar',await vis());await off(52,55,59);await w(450);ok(await vis()==='Cmaj7'&&await t(()=>document.querySelector('.mi-vis').classList.contains('solto')),'guarda o último');
await on(50,53,57,60);await w(60);await off(60);await w(450);ok(await vis()==='Dm','atualiza com o que ficou preso',await vis());await off(50,53,57);
await ped(127);await on(48,64,67);await off(48,64,67);await on(43,59,65);await w(60);ok(/^G7/.test(await vis()),'pedal',await vis());await off(43,59,65);await ped(0);await w(50);
ok(await t(()=>document.querySelector('.mi-prat').getAttribute('aria-pressed'))==='true','prática espera');
await t(()=>document.querySelector('.mi-livre').click());await w(150);ok(await t(()=>document.querySelector('.mi-txt').textContent)===antes,'prática volta de onde parou',antes,await t(()=>document.querySelector('.mi-txt').textContent));ok(await marcas()>0&&await vis()===null,'marcações voltam');
await t(()=>document.querySelector('.mi-livre').click());
for(const [h,n] of [['escalas','melodia'],['composicao','composicao'],['sala','academia']]){await p.evaluate(h=>location.hash=h,h);await w(2200);f=fr(n);ok(await t(()=>document.querySelector('.mi-livre').checked),n,'livre vale em todas as áreas');ok(await acesas()===0&&await marcas()===0,n,'limpo');
 await on(50,57,60,65,69);await w(80);ok(await vis()==='Dm7'&&await acesas()===5,n,await vis(),await acesas());await on(64);await w(60);ok(await vis()==='Dm7(9)',n,await vis());if(FOTO)await p.screenshot({path:`${FOTO}_${n}.png`});await off(50,57,60,65,69,64);await w(60);
 // clique: prende e solta
 await t(()=>document.querySelector('#dk-kb,#master-piano-container').scrollIntoView({block:'end'}));await w(150);
 const cx=await t(()=>{const r=m=>[...document.querySelectorAll('#dk-kb rect,#master-piano-container rect')].find(r=>+r.dataset.m===m||new RegExp('\\('+m+'\\)').test(r.getAttribute('onclick')||''));return [60,63,67].map(m=>{const q=r(m).getBoundingClientRect();return [q.x+q.width/2,q.y+q.height*(m===63?.5:.8)]})});const o=await p.evaluate(()=>{const q=[...document.querySelectorAll('iframe')].find(x=>!x.hidden).getBoundingClientRect();return [q.x,q.y]});
 if(n==='academia')/* sem internet a página fica sem estilo e o teclado fora da tela */await t(()=>[60,63,67].forEach(m=>[...document.querySelectorAll('#master-piano-container rect')].find(r=>(r.getAttribute('onclick')||'').includes('('+m+')')).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))));else for(const [x,y] of cx)await p.mouse.click(x+o[0],y+o[1]);await w(80);ok(await vis()==='Cm'&&await acesas()===3,n,'cliques',await vis(),await acesas());await t(()=>document.querySelector('.mi-limpa').click());await w(50);ok(await acesas()===0,n,'limpar')}
await on(48,52,55,59);await w(60);ok(await vis()==='C7M','Aulas usa 7M',await vis());await off(48,52,55,59);
await t(()=>document.querySelectorAll('.chord-card')[1].click());await w(300);ok(await acesas()===0&&await marcas()===0,'clicar num cartão não marca o teclado');
await t(()=>document.querySelector('.mi-prat').click());await w(200);ok(await vis()===null&&await marcas()>0,'Praticar sai do modo livre');
console.log(falhas,'falhas');await b.close();process.exit(falhas?1:0)})().catch(e=>{console.log(e);process.exit(1)});

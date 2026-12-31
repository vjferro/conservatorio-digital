// O fim de cada página precisa rolar até ficar inteiro acima do teclado fixo, com qualquer altura de teclado.
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node22/lib/node_modules/playwright')}
(async()=>{const b=await pw.chromium.launch(),D='file://'+require('path').join(__dirname,'../app/');let falhas=0;
const P=[['caminhos.html#caminhos'],['caminhos.html#licoes'],['caminhos.html#dicionario'],['melodia.html#escalas'],['melodia.html#dedilhados'],['melodia.html#frases'],['composicao.html'],['academia.html#aulas'],['academia.html#sala']];
await Promise.all([[1913,795],[1366,660],[390,740]].map(async([w,h])=>{for(const [u] of P){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>{if(!/tailwind/.test(e.message)){falhas++;console.log('ERRO',u,e.message)}});
 await p.route(/tailwindcss/,r=>r.fulfill({contentType:'text/javascript',body:"window.tailwind={};document.head.insertAdjacentHTML('beforeend','<style>.fixed{position:fixed}.bottom-0{bottom:0}.inset-x-0{left:0;right:0}.hidden{display:none}.flex{display:flex}.flex-wrap{flex-wrap:wrap}svg{max-width:100%}</style>')"}));
 await p.goto(D+u);await p.waitForTimeout(700);
 const mede=()=>p.evaluate(async()=>{scrollTo(0,document.documentElement.scrollHeight);await new Promise(r=>setTimeout(r,120));const d=document.querySelector('.dock,footer.fixed');let fim=0;for(const e of document.body.querySelectorAll('*')){if(d.contains(e)||getComputedStyle(e).position==='fixed'||!e.checkVisibility())continue;const r=e.getBoundingClientRect();if(r.width&&r.height)fim=Math.max(fim,r.bottom)}return [Math.round(d.getBoundingClientRect().top-fim),d.offsetHeight]});
 const r=[await mede()];await p.evaluate(()=>document.querySelector('.mi-prat')?.click());await p.waitForTimeout(150);r.push(await mede()); // Praticar abre mais uma linha
 const ok=r.every(x=>x[0]>=0&&x[1]<h);if(!ok)falhas++;console.log(ok?'ok   ':'FALHA',w,u,'folga e altura do teclado:',JSON.stringify(r));await p.close()}}));
await b.close();console.log(falhas,'falhas');process.exit(falhas?1:0)})();

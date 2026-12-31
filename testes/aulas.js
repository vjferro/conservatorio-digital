// Confere o catálogo de aulas: campos, numeração, notas dentro do teclado, mãos sem cruzar e cifra coerente com as notas, nos 12 tons.
// Uso: node testes/aulas.js [primeira lição a detalhar]
const fs=require('fs'),vm=require('vm'),path=require('path');const D=path.join(__dirname,'../app/'),desde=+process.argv[2]||0;
const A=require('../app/aberturas.js');const h=fs.readFileSync(D+'academia.html','utf8');
const s=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0];
const nulo=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:nulo,apply:()=>nulo,construct:()=>nulo,set:()=>true});
const x={Aberturas:A,console,document:nulo,window:nulo,localStorage:{getItem:()=>null,setItem(){}},setTimeout(){},addEventListener(){},location:{hash:''},navigator:nulo};vm.createContext(x);
try{vm.runInContext(s,x)}catch(e){console.log('aviso: script parou em',e.message)}
const {L,tr,K}=vm.runInContext('({L:LESSONS_CATALOG,tr:getTransposedLesson,K:TRANSPOSE_KEYS})',x);let falhas=0;const f=(...m)=>{falhas++;console.log('FALHA',...m)};
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},CAT=['Gospel & Neo-Soul','Técnica & Voicings','Rearmonização','Finalizações','Worship & Fundo'];
const exige=q=>{q=q.split('/')[0];const n=[];const p=(c,...v)=>c&&n.push(v);const men=/^m(?!aj)/.test(q),sus=/sus|^[45]/.test(q);
 p(!sus&&!/°/.test(q)&&!men,4);p(men||/°/.test(q),3);p(/7M/.test(q),11);p(/^m?(7(?!M)|9|11|13)/.test(q),10);p(/sus4|^4/.test(q),5);p(/#5/.test(q),8);p(/b13/.test(q),8);p(/b9/.test(q),1);p(/#9/.test(q),3);p(/#11/.test(q),6);p(/b5/.test(q),6);p(/6/.test(q),9);p(/(^|[^b])13/.test(q),9);p(/(^|[^b#])9/.test(q)&&!/#9|b9/.test(q),2);p(/(^|[^#])11/.test(q)&&!/#11/.test(q),5);return n.flat()};
let n=0;L.forEach((l,i)=>{if(l.id!==i+1||+l.number!==l.id)f('numeração',l.id,i+1);for(const k of ['title','duration','instructor','videoUrl','summary','theoryNote','tip','originalKeyLabel'])if(!l[k])f(l.id,'sem',k);if(!CAT.includes(l.category))f(l.id,'categoria',l.category);
 for(const k of K)for(const [pi,p] of tr(l,k.pc).progressions.entries())p.chords.forEach((c,ci)=>{n++;const o=l.progressions[pi].chords[ci],r=A.conferir([...c.lh].sort((a,b)=>a-b),[...c.rh].sort((a,b)=>a-b));const pr=l.exato?r.problemas.filter(q=>q!=='polegares colados'):r.problemas;if(pr.length)f(l.id,k.label,c.symbol,pr);if(Math.min(...c.lh)<36||Math.max(...c.rh)>84)f(l.id,k.label,c.symbol,'fora do teclado');
  if(l.id>=(desde||25)){const m=c.symbol.match(/^([A-G])([#b]?)(.*)$/),raiz=PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0),t=new Set([...c.lh,...c.rh].map(v=>((v-raiz)%12+12)%12));const om=o.symbol.match(/^([A-G])([#b]?)/),or=PC[om[1]]+(om[2]==='#'?1:om[2]==='b'?-1:0);if(((raiz-or-(k.pc-l.originalKeyPc))%12+12)%12)f(l.id,k.label,o.symbol,'cifra não transpôs:',c.symbol);
   const falta=exige(m[3]).filter(g=>!t.has(g));if(falta.length)f(l.id,k.label,c.symbol,'faltam semitons',falta.join(),[c.lh,c.rh]);
   if(c.degrees.length!==c.lh.length+c.rh.length)f(l.id,k.label,c.symbol,'graus');if(desde&&k.pc===l.originalKeyPc)console.log(l.id,c.symbol.padEnd(11),c.lh.join()+' | '+c.rh.join(),c.abertura==='estilo'?'':'AJUSTADO de '+o.lh+' | '+o.rh,c.degrees.map(d=>d.note+':'+d.role).join(' '))}})});
console.log(L.length,'lições,',n,'acordes nos 12 tons,',falhas,'falhas');process.exit(falhas?1:0);

const fs=require('fs'),vm=require('vm');const d=__dirname+'/../app/';
const src=fs.readFileSync(d+'motor-harmonia.js','utf8')+'\n'+fs.readFileSync(d+'composicao-motor.js','utf8')+`
;globalThis.X={Comp,KIND,STY,voiceChord,degNote,pcOf,disp,DEG,parseName,mod}`;
vm.runInThisContext(src);const {Comp:C,KIND,voiceChord,pcOf,disp,DEG,parseName,mod}=X;
let bad=0;const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FALHA',m,a,b)}};
for(const [t,k] of Object.entries({C:'tri','C7M':'maj7','C7+':'maj7','Cmaj7':'maj7','CM7':'maj7','Am':'mtri','Am7':'m7','A-7':'m7','F#m7(b5)':'m7b5','F#m7(5-)':'m7b5','Bm7/5-':'m7b5','C°':'dim7','Cº':'dim7','Cdim':'dim7','G7':'dom-nat','G7/4':'dom-sus','G4':'sus','Gsus4':'sus','G7sus4':'dom-sus','A7(13-)':'dom-alt','A7(b9)':'dom-alt','E7(#9)':'dom-alt','Bb6/9':'six9','C9':'add9','Cadd9':'add9','G7/9':'dom-nat','G13':'dom-nat','Db7(#11)':'dom-lyd','D7(9)':'dom-nat','C5+':'aug','C+':'aug','Am6':'m69','Am7M':'mmaj7','Cm(maj7)':'mmaj7','Cmaj7(9)':'maj7','Fm7(9)':'m7','Dm7(11)':'m7','D11':'dom-sus','C7M(5+)':'maj7','C5':'tri','Cmaj7(#11)':'majlyd','G7(4/9)':'dom-sus','E7(5+)':'dom-alt'})) eq(C.parseChord(t)?.kind,k,t);
eq(disp(C.parseChord('D/F#').bass),'F#','bass');
for(const t of ['Ao','Do','Das','Amor','Eu','Deus','Casa','Bem','Fim','Ela','Dedo','Ama'])eq(C.parseChord(t),null,t);
const tom=s=>C.tomTxt(C.detectarTom(C.lerSequencia(s).secs.flatMap(x=>x.bars.flat())));
for(const [s,k] of [['C - Am - F - G','C'],['Am F C G','Am'],['Am Dm E7 Am','Am'],['G D/F# Em C','G'],['Dm7 G7 Cmaj7','C'],['E B C#m A','E'],['Bbm Gb Db Ab','Bbm'],['F C Dm Bb F','F'],['Cm Ab Eb Bb Cm','Cm']])eq(tom(s),k,s);
const cif=`Minha Música\nTom: G\n[Intro] G  D/F#  Em7  C9\n\nE|---0---3--|\nB|--1--0----|\n\n[Primeira Parte]\n      G              D/F#\nLa la la eu vou la la\n   Em7       C9\nA la la la\n\nRefrão:\nAm7   D7(9)  G  (2x)\n`;
const r=C.limparCifra(cif);console.log(JSON.stringify(r));eq(r.n,11,'n');
console.log(C.limparCifra('Tom: A (forma dos acordes no tom de G)\nCapotraste na 2ª casa\nG D').info);
// varredura: todos os tons, estilos, níveis
let nCh=0,maxdesc={};const seqMaj=[[0,0,'maj'],[9,5,'min'],[5,3,'maj'],[7,4,'maj'],[0,0,'maj'],[4,2,'min'],[2,1,'min'],[7,4,'dom'],[0,0,'maj']],seqMin=[[0,0,'min'],[8,5,'maj'],[3,2,'maj'],[10,6,'maj'],[5,3,'min'],[2,1,'hd'],[7,4,'dom'],[0,0,'min']];
const suf={maj:'',min:'m',dom:'7',hd:'m7(b5)'};
const tr_=(k,se,st)=>vm.runInThisContext('tr')(k,se,st);
for(const mode of['maj','min'])for(const t of (mode=='maj'?C.T_MAJ:C.T_MIN))for(const style of['basic','jazz','gospel','neo','mpb'])for(const nivel of['leve','media','ousada'])for(const beats of[4,3,2]){
 const key={tonic:parseName(t),mode};const txt=(mode=='maj'?seqMaj:seqMin).map(([a,b,q])=>disp(tr_(key.tonic,a,b))+suf[q]).join(' ');
 const L=C.lerSequencia(txt,beats,1);if(L.ruins.length){console.log(txt,L.ruins);bad++;}
 eq(C.tomTxt(C.detectarTom(L.secs[0].bars.flat())),t+(mode=='min'?'m':''),'det '+txt);
 const F=C.rearmonizar(L.secs,key,{style,nivel,passagem:true,emprestimo:true});let prev=null;
 // todas as opções também
 const all=[...F.flatMap(f=>f.out),...F.flatMap(f=>[...f.emps,...f.pass].flatMap(o=>o.chords))];
 for(const f of F){const s=f.out.reduce((a,c)=>a+c.dur,0);if(Math.abs(s-f.dur)>1e-9){bad++;console.log('dur',f)}}
 for(const c of all){const v=voiceChord(c,style,prev);prev={bass:v.bass,rh:v.rh.map(n=>n.midi)};nCh++;
  if(Math.abs(c.root.acc)>1&&!0){maxdesc[disp(c.root)]=1}
  const have=new Set([...v.lh,...v.rh].map(n=>mod(n.midi,12)));
  for(const n of [...v.lh,...v.rh]){const nm=n.label.replace(/-?\d+$/,'');if(pcOf(parseName(nm))!==mod(n.midi,12)){bad++;console.log('nome',n)}
   if(DEG[n.deg]&&mod(pcOf(c.root)+DEG[n.deg][1],12)!==mod(n.midi,12)){bad++;console.log('grau',v.sym,n)}}
  const g=KIND[c.kind].base.filter(x=>['3','b3','4','b7','7','bb7'].includes(x));for(const d of g)if(!have.has(mod(pcOf(c.root)+DEG[d][1],12))&&!(d=='b7'&&0)){maxdesc['sem '+d+' '+style+' '+c.kind+(c.bassDeg||'')]=1}
  if(v.lh.at(-1).midi>=v.rh[0].midi){bad++;console.log('cruza',v.sym)}
 }
 for(const q of['intro','turn'])for(const b of C.moldura(key,beats,q,style))for(const c of b)voiceChord(c,style,null);
}
console.log({bad,nCh,maxdesc});
const show=(s,style,nivel)=>{const L=C.lerSequencia(s);const k=C.detectarTom(L.secs.flatMap(x=>x.bars.flat()));console.log(C.tomTxt(k),style,nivel,'|',C.rearmonizar(L.secs,k,{style,nivel,passagem:true,emprestimo:true}).map(f=>f.out.map(c=>C.simbolo(c)+(c.bassDeg?'/3':'')+(c.papel=='pas'?'*':c.papel=='emp'?'^':'')).join(' ')).join(' | '))};
for(const s of ['C Am F G C Am F G C','G D/F# Em C G D C G','Am F C G Am Dm E7 Am'])for(const st of['mpb','jazz','gospel','neo'])for(const n of['leve','media','ousada'])show(s,st,n);
const L=C.lerSequencia('C F G C');const kk=C.lerTom('C');for(const f of C.rearmonizar(L.secs,kk,{style:'mpb',nivel:'media',passagem:true,emprestimo:true})){for(const e of f.emps)console.log(e.why,e.aviso);}

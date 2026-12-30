/* ===== Motor de teoria: soletração, graus, caminhos e voicings por regra ===== */
const LET = ['C','D','E','F','G','A','B'];
const NAT = [0,2,4,5,7,9,11];
const SHARPS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const FLATS  = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const mod = (a,m)=>((a%m)+m)%m;

function parseName(s){ const L = LET.indexOf(s[0]); let acc=0; for(const ch of s.slice(1)){ if(ch==='#') acc++; else if(ch==='b') acc--; } return {L,acc}; }
function pcOf(n){ return mod(NAT[n.L]+n.acc,12); }
function tr(n, semis, steps){ const L = mod(n.L+steps,7); let acc = mod(pcOf(n)+semis-NAT[L],12); if(acc>6) acc-=12; return {L,acc}; }
function disp(n){ return LET[n.L] + (n.acc>0 ? '#'.repeat(n.acc) : 'b'.repeat(-n.acc)); }
function simple(n){ if(Math.abs(n.acc)<2) return n; return parseName((n.acc>0?SHARPS:FLATS)[pcOf(n)]); }
function same(a,b){ return a.L===b.L && a.acc===b.acc; }

/* grau -> [passos de letra, semitons] */
const DEG = { R:[0,0], R8:[0,0], b9:[1,1], '9':[1,2], '#9':[1,3], b3:[2,3], '3':[2,4], '4':[3,5], '11':[3,5], '#11':[3,6],
  b5:[4,6], '5':[4,7], b13:[5,8], '#5':[4,8], '6':[5,9], '13':[5,9], bb7:[6,9], b7:[6,10], '7':[6,11] };
const TENS = ['b9','9','#9','11','#11','b13','13'];
function degNote(root, d){ const [st,se] = DEG[d]; return tr(root, se, st); }

/* tipos de acorde */
const KIND = {
  'maj7':   {q:'maj', base:['R','3','5','7'], sym:'maj7'},
  'six9':   {q:'maj', base:['R','3','5','6','9'], sym:'6'},
  'tri':    {q:'maj', base:['R','3','5'], sym:''},
  'm7':     {q:'min', base:['R','b3','5','b7'], sym:'m7'},
  'm69':    {q:'min', base:['R','b3','5','6','9'], sym:'m6'},
  'mtri':   {q:'min', base:['R','b3','5'], sym:'m'},
  'dom-nat':{q:'dom', base:['R','3','5','b7'], sym:'7'},
  'dom-alt':{q:'dom', base:['R','3','5','b7'], sym:'7'},
  'dom-lyd':{q:'dom', base:['R','3','5','b7'], sym:'7'},
  'dom-sus':{q:'dom', base:['R','4','5','b7'], sym:'7sus4'},
  'm7b5':   {q:'hd',  base:['R','b3','b5','b7'], sym:'m7(b5)'},
  'dim7':   {q:'dim', base:['R','b3','b5','bb7'], sym:'°7'},
  'majlyd': {q:'maj', base:['R','3','5','7'], sym:'maj7'}
};

/* aberturas por estilo: lh = mão esquerda (empilhada a partir do baixo), rh = mão direita; rot = pode inverter */
const S = (lh, rh, rot=true)=>({lh, rh, rot});
const STY = {
  basic: {
    'maj7':S(['R'],['R','3','5','7']), 'six9':S(['R'],['R','3','5','6']), 'tri':S(['R'],['R','3','5']),
    'm7':S(['R'],['R','b3','5','b7']), 'm69':S(['R'],['R','b3','5','6']), 'mtri':S(['R'],['R','b3','5']),
    'dom-nat':S(['R'],['R','3','5','b7']), 'dom-alt':S(['R'],['R','3','5','b7']), 'dom-lyd':S(['R'],['R','3','5','b7']),
    'dom-sus':S(['R'],['R','4','5','b7']), 'm7b5':S(['R'],['R','b3','b5','b7']), 'dim7':S(['R'],['R','b3','b5','bb7']),
    'majlyd':S(['R'],['R','3','5','7'])
  },
  jazz: {
    'maj7':S(['R','7'],['3','5','9']), 'six9':S(['R','5'],['3','6','9'],false), 'tri':S(['R','5'],['9','3','5']),
    'm7':S(['R','b7'],['b3','5','9']), 'm69':S(['R','5'],['b3','6','9'],false), 'mtri':S(['R','5'],['9','b3','5']),
    'dom-nat':S(['R','b7'],['3','13','9'],false), 'dom-alt':S(['R','b7'],['3','b13','b9']), 'dom-lyd':S(['R','b7'],['3','#11','13','9']),
    'dom-sus':S(['R','b7'],['4','9','13']), 'm7b5':S(['R','b7'],['b3','b5','11']), 'dim7':S(['R'],['b3','b5','bb7','R']),
    'majlyd':S(['R','7'],['9','3','#11'])
  },
  gospel: {
    'maj7':S(['R','R8'],['3','5','7','9']), 'six9':S(['R','R8'],['3','5','6','9']), 'tri':S(['R','R8'],['3','5','R','9']),
    'm7':S(['R','R8'],['b7','9','b3','5']), 'm69':S(['R','R8'],['b3','5','6','9']), 'mtri':S(['R','R8'],['b3','5','R','9']),
    'dom-nat':S(['R','b7'],['3','13','9'],false), 'dom-alt':S(['R','b7'],['3','b13','R','#9'],false), 'dom-lyd':S(['R','b7'],['3','#11','13','9'],false),
    'dom-sus':S(['R','R8'],['b7','9','4']), 'm7b5':S(['R','R8'],['b3','b5','b7','11']), 'dim7':S(['R','R8'],['b3','b5','bb7','R']),
    'majlyd':S(['R','R8'],['3','5','7','#11'])
  },
  neo: {
    'maj7':S(['R','5'],['7','9','3','13']), 'six9':S(['R','5'],['3','6','9']), 'tri':S(['R','5'],['9','3','5']),
    'm7':S(['R','b7'],['b3','11','5','9']), 'm69':S(['R','b7'],['b3','11','5','9']), 'mtri':S(['R','5'],['9','b3','5']),
    'dom-nat':S(['R','b7'],['3','13','9'],false), 'dom-alt':S(['R','b7'],['3','#9','b13']), 'dom-lyd':S(['R','b7'],['3','#11','13','9'],false),
    'dom-sus':S(['R','b7'],['4','9','13']), 'm7b5':S(['R','b7'],['b3','b5','11']), 'dim7':S(['R'],['b3','b5','bb7']),
    'majlyd':S(['R','7'],['9','3','#11'])
  },
  mpb: {
    'maj7':S(['R','7'],['3','5','9']), 'six9':S(['R','5'],['3','6','9'],false), 'tri':S(['R','5'],['3','5','9']),
    'm7':S(['R','b7'],['b3','5','9']), 'm69':S(['R','5'],['b3','6','9'],false), 'mtri':S(['R','5'],['b3','5','9']),
    'dom-nat':S(['R','b7'],['3','13','9'],false), 'dom-alt':S(['R','b7'],['3','b13','b9']), 'dom-lyd':S(['R','b7'],['9','3','#11']),
    'dom-sus':S(['R','b7'],['4','9','13']), 'm7b5':S(['R','b7'],['b3','b5','11']), 'dim7':S(['R'],['b3','b5','b13','bb7']),
    'majlyd':S(['R','7'],['9','3','#11'])
  }
};
const STYLE_NAME = {basic:'Básico', jazz:'Jazz', gospel:'Gospel', neo:'Neo-soul', mpb:'MPB / bossa'};

/* escolhe a grafia da fundamental com menos dobrados sustenidos/bemóis */
function bestRoot(root, kind){
  const doubles = r => (Math.abs(r.acc)>=2?1:0) + KIND[kind].base.filter(d=>Math.abs(degNote(r,d).acc)>=2).length;
  if(doubles(root)===0) return root;
  if(Math.abs(root.acc)<2) return root;
  let best=root, bs=doubles(root)*10+Math.abs(root.acc)-0.5;
  for(const d of [-1,1]){ const L=mod(root.L+d,7); let acc=mod(pcOf(root)-NAT[L],12); if(acc>6) acc-=12; if(Math.abs(acc)>2) continue;
    const c={L,acc}; const sc=doubles(c)*10+Math.abs(acc); if(sc<bs){bs=sc;best=c;} }
  return best;
}

/* ===== tonalidade ===== */
const MAJ = [0,2,4,5,7,9,11];
const MIN = [0,2,3,5,7,8,10];
const DIA_MAJ = ['maj7','m7','m7','maj7','dom-nat','m7','m7b5'];
const DIA_MIN = ['m7','m7b5','maj7','m7','dom-nat','maj7','dom-nat'];
const ROM = ['I','II','III','IV','V','VI','VII'];
function keyScale(key){ const sc = key.mode==='min' ? [0,2,3,5,7,8,10,11] : MAJ; return sc.map(s=>mod(pcOf(key.tonic)+s,12)); }
function roman(key, root, q){
  const steps = mod(root.L-key.tonic.L,7);
  let acc = mod(pcOf(root)-pcOf(key.tonic)-MAJ[steps],12); if(acc>6) acc-=12;
  let r = ROM[steps]; if(q==='min'||q==='hd'||q==='dim') r=r.toLowerCase();
  return (acc>0?'#'.repeat(acc):'b'.repeat(-acc)) + r;
}
function romanFull(key, root, kind){
  const q = KIND[kind].q; let r = roman(key, root, q);
  const suf = {'maj7':'maj7','six9':'6','tri':'','m7':'7','m69':'6','mtri':'','dom-nat':'7','dom-alt':'7','dom-lyd':'7','dom-sus':'7sus4','m7b5':'ø7','dim7':'°7','majlyd':'maj7'}[kind];
  return r+suf;
}
function diatonicKind(key, root){
  const steps = mod(root.L-key.tonic.L,7);
  const sc = key.mode==='min'?MIN:MAJ;
  if(mod(pcOf(root)-pcOf(key.tonic),12)!==sc[steps]) return null;
  return (key.mode==='min'?DIA_MIN:DIA_MAJ)[steps];
}
function isDiatonic(key, root, kind){ const sc=keyScale(key); return KIND[kind].base.every(d=>sc.includes(pcOf(degNote(root,d)))); }

/* ===== caminhos ===== */
const domTo = q => q==='min' ? 'dom-alt' : 'dom-nat';
const iiOf  = q => q==='min' ? 'm7b5' : 'm7';
function tKind(style, q){ if(q==='dom') return 'dom-nat'; if(style==='mpb') return q==='min'?'m69':'six9'; return q==='min'?'m7':'maj7'; }
function semiNeighbor(T, dir){ const a=tr(T,dir,0), b=tr(T,dir,dir); return Math.abs(b.acc)<Math.abs(a.acc)?b:a; }

const CATS = [
  ['dom','Dominante secundária'],['iiv','ii–V secundário'],['subv','Substituto tritonal'],['dim','Diminuto de passagem'],
  ['bass','Baixo cromático'],['gospel','Gospel'],['neo','Neo-soul'],['mpb','MPB / bossa']
];

const PATHS = [
 {id:'A1', cat:'dom', title:'V7 direto', style:'jazz', build(c){
   const V=c.r(7,4), k=domTo(c.q);
   return {chords:[{root:V,kind:k,fn:'V7'+c.s}],
   why:`${N(V)}7 é o quinto grau de ${c.tn}. O trítono entre a 3ª (${N(degNote(V,'3'))}) e a 7ª (${N(degNote(V,'b7'))}) resolve por semitom: a 3ª sobe para a fundamental e a 7ª desce para a 3ª do alvo. `+
   (c.q==='min'?'Como o alvo é menor, as tensões b9 e b13 vêm da escala menor harmônica do alvo.':'Como o alvo é maior, 9ª e 13ª naturais soam dentro do tom do alvo.')};}},
 {id:'A2', cat:'dom', title:'V7sus4 → V7', style:'jazz', build(c){
   const V=c.r(7,4);
   return {chords:[{root:V,kind:'dom-sus',fn:'V7sus4'+c.s},{root:V,kind:domTo(c.q),fn:'V7'+c.s}],
   why:`A 4ª suspensa (${N(degNote(V,'4'))}) é a própria fundamental do alvo, então o ouvido já antecipa ${c.tn}. Depois ela cai meio tom para a 3ª (${N(degNote(V,'3'))}) e o dominante resolve.`};}},
 {id:'A3', cat:'dom', title:'Cadeia de dominantes', style:'jazz', build(c){
   const a=c.r(9,5), b=c.r(2,1), V=c.r(7,4);
   return {chords:[{root:a,kind:'dom-nat',fn:`V7 de ${N(b)}7`},{root:b,kind:"dom-nat",fn:`V7 de ${N(V)}7`},{root:V,kind:domTo(c.q),fn:'V7'+c.s}],
   why:`Cada dominante resolve uma 5ª abaixo no seguinte: ${N(a)}7 → ${N(b)}7 → ${N(V)}7 → ${c.tn}. É o ciclo das quintas (VI7, II7, V7 contados a partir do alvo), que o jazz e o samba usam para puxar o alvo de longe.`};}},

 {id:'B1', cat:'iiv', title:'ii–V do alvo', style:'jazz', build(c){
   const ii=c.r(2,1), V=c.r(7,4);
   return {chords:[{root:ii,kind:iiOf(c.q),fn:(c.q==='min'?'iiø':'ii')+c.s},{root:V,kind:domTo(c.q),fn:'V7'+c.s}],
   why:`O ii–V trata ${c.tn} como uma tônica momentânea. `+(c.q==='min'?`Para alvo menor o ii é meio-diminuto (${N(ii)}m7(b5)) e o V leva b9 e b13.`:`Para alvo maior o ii é menor com 7ª (${N(ii)}m7) e o V leva 9ª e 13ª.`)};}},
 {id:'B2', cat:'iiv', title:'ii–V com cor trocada', style:'jazz', build(c){
   const ii=c.r(2,1), V=c.r(7,4);
   return {chords:[{root:ii,kind:c.q==='min'?'m7':'m7b5',fn:(c.q==='min'?'ii':'iiø')+c.s},{root:V,kind:'dom-alt',fn:'V7alt'+c.s}],
   why: c.q==='min' ? `O ii menor (${N(ii)}m7, som dórico) clareia antes do V alterado, que escurece de novo antes de chegar em ${c.tn}.`
                    : `O ii meio-diminuto (${N(ii)}m7(b5)) vem do tom menor homônimo. Com o V alterado, a chegada no maior fica mais luminosa. Efeito comum em Jobim e no jazz.`};}},

 {id:'C1', cat:'subv', title:'SubV7 direto', style:'jazz', build(c){
   const sub=c.r(1,1), V=c.r(7,4);
   return {chords:[{root:sub,kind:'dom-lyd',fn:'subV7'+c.s}],
   why:`${N(sub)}7 está a um trítono de ${N(V)}7 e divide com ele as mesmas 3ª e 7ª (${N(degNote(sub,'3'))} e ${N(degNote(sub,'b7'))} ↔ ${N(degNote(V,'b7'))} e ${N(degNote(V,'3'))}). O baixo desce meio tom até ${N(c.T)}. A #11 (${N(degNote(sub,'#11'))}) é a fundamental do V original.`};}},
 {id:'C2', cat:'subv', title:'ii–subV', style:'jazz', build(c){
   const ii=c.r(2,1), sub=c.r(1,1);
   return {chords:[{root:ii,kind:iiOf(c.q),fn:(c.q==='min'?'iiø':'ii')+c.s},{root:sub,kind:'dom-lyd',fn:'subV7'+c.s}],
   why:`O ii prepara o substituto tritonal e o baixo desce em semitons: ${N(ii)} → ${N(sub)} → ${N(c.T)}.`};}},
 {id:'C3', cat:'subv', title:'ii–V do subV', style:'jazz', build(c){
   const ii2=c.r(8,5), sub=c.r(1,1);
   return {chords:[{root:ii2,kind:'m7',fn:'ii do subV'},{root:sub,kind:'dom-lyd',fn:'subV7'+c.s}],
   why:`${N(ii2)}m7 é o ii de ${N(sub)}7. É um ii–V inteiro a um trítono do ii–V original (${N(c.r(2,1))}–${N(c.r(7,4))}7), muito usado no bebop e na bossa.`};}},

 {id:'D1', cat:'dim', title:'Diminuto ascendente', style:'jazz', build(c){
   const d=c.r(-1,-1), V=c.r(7,4), p=c.r(-2,-1), pk=diatonicKind(c.key,p);
   const ch=[]; if(pk) ch.push({root:p,kind:pk,fn:romanFull(c.key,p,pk)+' do tom'});
   ch.push({root:d,kind:'dim7',fn:'vii°7'+c.s});
   return {chords:ch, why:`${N(d)}°7 é o vii°7 de ${c.tn}: equivale a ${N(V)}7(b9) sem a fundamental. O baixo sobe por semitom${pk?` (${N(p)} → ${N(d)} → ${N(c.T)})`:` até ${N(c.T)}`}.`};}},
 {id:'D2', cat:'dim', title:'Diminuto descendente', style:'jazz', build(c){
   const d=c.r(1,1);
   return {chords:[{root:d,kind:'dim7',fn:'°7 de passagem (desce)'}],
   why:`Diminuto meio tom acima do alvo, descendo para ${c.tn}. As vozes descem por semitom ou ficam paradas. Muito usado em samba, choro e standards.`};}},
 {id:'D3', cat:'dim', title:'Diminuto de nota comum', style:'jazz', only:q=>q!=='min', build(c){
   return {chords:[{root:c.T,kind:'dim7',fn:'°7 de nota comum'}],
   why:`${N(c.T)}°7 mantém a fundamental e cerca a 3ª e a 5ª do alvo por semitom. Funciona só para alvo maior ou dominante.`};}},

 {id:'E1', cat:'bass', title:'Baixo sobe pela sensível', style:'gospel', build(c){
   const p=c.r(-2,-1), pk=diatonicKind(c.key,p)||'maj7', V=c.r(7,4), lt=degNote(V,'3');
   return {chords:[{root:p,kind:pk,fn:romanFull(c.key,p,pk)+' do tom'},{root:V,kind:domTo(c.q),bassDeg:'3',fn:'V7'+c.s+' com 3ª no baixo'}],
   why:`Linha de baixo ${N(p)} → ${N(lt)} → ${N(c.T)}. ${N(V)}7 em primeira inversão põe a 3ª, que é a sensível de ${c.tn}, no baixo. Clássico do pop, do soul e do gospel.`};}},
 {id:'E2', cat:'bass', title:'Clichê descendente', style:'mpb', build(c){
   const X=c.r(3,2), dk=diatonicKind(c.key,X), xk=(dk&&KIND[dk].q==='min')?'mtri':'tri', b=tr(X,11,6), sub=c.r(1,1);
   return {chords:[{root:X,kind:xk,fn:(dk?romanFull(c.key,X,dk).replace(/7|maj7|ø7|°7/,''):'acorde de partida')},{root:X,kind:xk,bass:b,fn:'mesmo acorde, baixo desce'},{root:sub,kind:'dom-lyd',fn:'subV7'+c.s}],
   why:`O baixo desce em semitons: ${N(X)} → ${N(b)} → ${N(sub)} → ${N(c.T)}. A mão direita quase não se mexe e o substituto tritonal entra no último passo. Recurso de Jobim, dos Beatles e de muita balada.`};}},

 {id:'F1', cat:'gospel', title:'IV/V → V7(#9,b13)', style:'gospel', build(c){
   const V=c.r(7,4), iv=tr(V,10,6), up=degNote(V,'b13');
   return {chords:[{root:V,kind:'dom-sus',fn:'IV/V'+c.s, alias:`${N(iv)}/${N(V)}`},{root:V,kind:'dom-alt',fn:'V7'+c.s}],
   why:`${N(iv)}/${N(V)} é o "IV sobre V" do gospel e soa como ${N(V)}9sus4. Depois a mão esquerda segura fundamental e 7ª e a direita põe a 3ª com uma tríade de ${N(up)} maior por cima (b13, fundamental e #9).`};}},
 {id:'F2', cat:'gospel', title:'Cerco cromático', style:'gospel', build(c){
   const up=semiNeighbor(c.T,1), dn=semiNeighbor(c.T,-1);
   return {chords:[{root:up,kind:'@T',fn:'meio tom acima'},{root:dn,kind:'@T',fn:'meio tom abaixo'}],
   why:`A mesma forma do alvo aparece meio tom acima e meio tom abaixo antes de pousar em ${c.tn}. A mão inteira desliza sem mudar o desenho, por isso é ótimo para fills.`};}},
 {id:'F3', cat:'gospel', title:'Walk-up 4 → #4° → alvo/5', style:'gospel', targetBass:'5', build(c){
   const iv=c.r(5,3), sh=c.r(6,3), ik=c.q==='min'?'m7':'maj7';
   return {chords:[{root:iv,kind:ik,fn:(c.q==='min'?'iv':'IV')+c.s},{root:sh,kind:'dim7',fn:'#iv°7'+c.s}],
   why:`Baixo ${N(iv)} → ${N(c.r(6,3))} → ${N(degNote(c.T,'5'))}. O #iv°7 é o vii°7 do V do alvo e chega no alvo com a 5ª no baixo, a "subida" clássica de igreja.`};}},

 {id:'G1', cat:'neo', title:'ii11 → V13sus4', style:'neo', build(c){
   const ii=c.r(2,1), V=c.r(7,4);
   return {chords:[{root:ii,kind:iiOf(c.q),fn:(c.q==='min'?'iiø':'ii')+c.s},{root:V,kind:'dom-sus',fn:'V13sus4'+c.s}],
   why:`O ii com 11ª e o V sus4 sem 3ª deixam as vozes quase paradas. A 4ª suspensa não resolve: o alvo já chega com 9ª e 11ª. Som típico de neo-soul.`};}},
 {id:'G2', cat:'neo', title:'Cadência sem sensível', style:'neo', build(c){
   if(c.q==='min'){ const a=c.r(8,5), b=c.r(10,6);
     return {chords:[{root:a,kind:'maj7',fn:'bVI'+c.s},{root:b,kind:'dom-sus',fn:'bVII'+c.s}],
     why:`Cadência eólia: ${N(a)}maj7 → ${N(b)}sus → ${c.tn}. Sem sensível, a chegada é mais solta e moderna, marca do neo-soul e do pop atual.`}; }
   const a=c.r(5,3), b=c.r(10,6);
   return {chords:[{root:a,kind:'m7',fn:'iv'+c.s+' (menor)'},{root:b,kind:'dom-nat',fn:'bVII7'+c.s+' (backdoor)'}],
   why:`Backdoor: ${N(a)}m7 → ${N(b)}7 → ${c.tn}. O dominante fica um tom abaixo do alvo, emprestado do menor, e soa mais suave que o V7.`};}},
 {id:'G3', cat:'neo', title:'Descida paralela', style:'neo', build(c){
   const a=c.r(2,1), b=c.r(1,1);
   return {chords:[{root:a,kind:'@T',fn:'um tom acima'},{root:b,kind:'@T',fn:'meio tom acima'}],
   why:`O mesmo desenho do alvo desce de ${N(a)} para ${N(b)} e pousa em ${N(c.T)}. Planing: a mão plana sobre o teclado em movimento paralelo.`};}},

 {id:'H1', cat:'mpb', title:'ii–V bossa', style:'mpb', build(c){
   const ii=c.r(2,1), V=c.r(7,4);
   return {chords:[{root:ii,kind:iiOf(c.q),fn:(c.q==='min'?'iiø':'ii')+c.s},{root:V,kind:domTo(c.q),fn:'V7'+c.s}],
   why:`Mão esquerda espaçada (fundamental com 5ª ou 7ª), mão direita só com as notas de cor. O alvo chega como ${c.q==='min'?'m6(9)':c.q==='dom'?'7(9,13)':'6(9)'}, som de bossa nova.`};}},
 {id:'H2', cat:'mpb', title:'bIImaj7(#11)', style:'mpb', build(c){
   const ii=c.r(2,1), n=c.r(1,1);
   return {chords:[{root:ii,kind:iiOf(c.q),fn:(c.q==='min'?'iiø':'ii')+c.s},{root:n,kind:'majlyd',fn:'bIImaj7'+c.s}],
   why:`${N(n)}maj7(#11) é um maior com 7ª meio tom acima do alvo. Contém ${N(degNote(n,'7'))}, que é a fundamental do alvo, e todas as outras vozes descem meio tom ou ficam. Cor de Jobim.`};}},
 {id:'H3', cat:'mpb', title:'ii → bII°7 → alvo', style:'mpb', build(c){
   const ii=c.r(2,1), d=c.r(1,1);
   return {chords:[{root:ii,kind:iiOf(c.q),fn:(c.q==='min'?'iiø':'ii')+c.s},{root:d,kind:'dim7',fn:'bII°7'+c.s}],
   why:`Baixo cromático ${N(ii)} → ${N(d)} → ${N(c.T)}, com o diminuto ligando o ii ao alvo. Fórmula de samba-canção e seresta.`};}}
];

function N(n){ return disp(n); }

/* ===== voicing ===== */
function specFor(kind, style){ return STY[style][kind] || STY.basic[kind]; }

function voiceChord(ch, style, prev){
  const sp = specFor(ch.kind, style);
  const base = KIND[ch.kind].base;
  let lhD, rhD = sp.rh.slice(), bassName=null, rot=sp.rot, bassLbl=ch.bassDeg;
  if(ch.bassDeg || ch.bass){
    bassName = ch.bass || degNote(ch.root, ch.bassDeg);
    lhD = style==='gospel' ? ['B','B8'] : ['B'];
    const bpc = pcOf(bassName);
    rhD = rhD.map(d=>{
      if(pcOf(degNote(ch.root,d))!==bpc) return d;
      const fb = ['b7','7','R','5'].find(x=>base.includes(x) && !rhD.includes(x) && pcOf(degNote(ch.root,x))!==bpc);
      return fb || d;
    });
    rot = true;
    if(ch.bass){ const bd=['R','b3','3','4','5','6','b7','7'].find(x=>pcOf(degNote(ch.root,x))===bpc); bassLbl = bd||'baixo'; }
  } else lhD = sp.lh;
  const nameOf = d => (d==='B'||d==='B8') ? bassName : degNote(ch.root, d==='R8'?'R':d);
  const degLbl = d => (d==='B'||d==='B8') ? bassLbl : (d==='R8'?'R':d);
  // baixo
  const pcs = lhD.map(d=>pcOf(nameOf(d)));
  let bestB=null, bc=1e9;
  for(let m=36;m<=52;m++){ if(mod(m,12)!==pcs[0]) continue;
    let top=m; for(let i=1;i<pcs.length;i++){ let x=top+1; while(mod(x,12)!==pcs[i]) x++; top=x; }
    const c = (prev? Math.abs(m-prev.bass) : Math.abs(m-43)) + Math.max(0,top-58)*2;
    if(c<bc){bc=c;bestB=m;} }
  const lh=[]; { let cur=bestB; lh.push(cur); for(let i=1;i<pcs.length;i++){ let x=cur+1; while(mod(x,12)!==pcs[i]) x++; cur=x; lh.push(cur);} }
  const lhTop = lh[lh.length-1];
  // mão direita: testa inversões e oitavas, escolhe a menor movimentação
  let orders = [rhD];
  if(rot){ const srt = rhD.slice().sort((a,b)=>DEG[a][1]%12-DEG[b][1]%12); orders = srt.map((_,i)=>srt.slice(i).concat(srt.slice(0,i))); }
  let best=null, bcost=1e9;
  for(const ord of orders){
    const p = ord.map(d=>pcOf(nameOf(d)));
    for(let start=48; start<=79; start++){
      if(mod(start,12)!==p[0]) continue;
      const st=[start]; for(let i=1;i<p.length;i++){ let x=st[i-1]+1; while(mod(x,12)!==p[i]) x++; st.push(x); }
      const top=st[st.length-1], bot=st[0], span=top-bot;
      if(top>86) continue;
      let c = 0;
      if(bot<=lhTop) c+=1000;
      if(bot<53) c+=(53-bot)*4;
      if(span>12) c+=(span-12)*6;
      const mean = st.reduce((a,b)=>a+b,0)/st.length;
      if(prev && prev.rh.length){ c += moveCost(prev.rh, st) + Math.abs(mean-66)*0.4 + Math.max(0,top-79)*3; }
      else c += Math.abs(mean-66) + Math.max(0,57-bot)*1.5;
      if(c<bcost){bcost=c;best={ord,st};}
    }
  }
  const mk = (midi,d,isLH)=>{ let n=nameOf(d); const tension = TENS.includes(degLbl(d)); if(Math.abs(n.acc)>=2 && (tension || ch.kind==='dim7')) n=simple(n); return {midi, deg:degLbl(d), name:n, label:disp(n)+octOf(n,midi)}; };
  const L = lh.map((m,i)=>mk(m,lhD[i])), R = best.st.map((m,i)=>mk(m,best.ord[i]));
  const v={lh:L, rh:R, sym:symbolOf(ch, L.concat(R), bassName)};
  if(typeof Aberturas!=='undefined') Object.assign(v, Aberturas.aplicar(v, prev)); // mãos sem esbarrar e sonoridade escolhida
  return Object.assign(v,{bass:v.lh[0].midi});
}
function octOf(n,midi){ return Math.round((midi-NAT[n.L]-n.acc)/12)-1; }
function moveCost(a,b){
  if(a.length===b.length){ let s=0; for(let i=0;i<a.length;i++) s+=Math.abs(a[i]-b[i]); return s; }
  let s=0; for(const x of b) s+=Math.min(...a.map(y=>Math.abs(x-y))); for(const y of a) s+=Math.min(...b.map(x=>Math.abs(x-y))); return s/2*1.2;
}
const TORD = {'b9':1,'9':2,'#9':3,'11':4,'#11':5,'b13':6,'13':7};
function symbolOf(ch, notes, bassName){
  const k=KIND[ch.kind]; const degs=new Set(notes.map(n=>n.deg));
  let t=[...degs].filter(d=>TORD[d]).sort((a,b)=>TORD[a]-TORD[b]);
  if(ch.kind==='six9'||ch.kind==='m69') t=t.filter(x=>x!=='9');
  let s=N(ch.root);
  if(ch.kind==='tri'||ch.kind==='mtri'){ s+=k.sym+(t.includes('9')?'(add9)':''); }
  else if(ch.kind==='six9'){ s+= degs.has('9')?'6(9)':'6'; }
  else if(ch.kind==='m69'){ s+= degs.has('9')?'m6(9)':'m6'; }
  else if(k.sym.endsWith(')')){ s+= t.length? k.sym.slice(0,-1)+','+t.join(',')+')' : k.sym; }
  else s+=k.sym+(t.length?'('+t.join(',')+')':'');
  if(bassName) s+='/'+N(bassName);
  return s;
}

/* ===== montagem ===== */
function buildAll(opts){
  const key={tonic:parseName(opts.key), mode:opts.mode};
  const q=opts.q; let T=bestRoot(parseName(opts.target), q==='min'?'m7':q==='dom'?'dom-nat':'maj7');
  const TR = roman(key,T,q==='dom'?'maj':q);
  const isTonic = mod(pcOf(T)-pcOf(key.tonic),12)===0 && ((key.mode==='min')===(q==='min'));
  const s = isTonic ? '' : '/'+TR;
  const tn = N(T)+(q==='min'?'m':q==='dom'?'7':'');
  const c = {T,q,key,s,TR,tn, r:(se,st)=>tr(T,se,st)};
  const out=[];
  for(const P of PATHS){
    if(P.only && !P.only(q)) continue;
    const style = opts.style==='auto' ? P.style : opts.style;
    const b = P.build(c);
    let chords = b.chords.map(x=>Object.assign({},x,{kind: x.kind==='@T'?tKind(style,q):x.kind}));
    if(opts.start && !isTonic){
      const k0 = tKind(style, key.mode==='min'?'min':'maj');
      const first = chords[0];
      if(!(same(first.root,key.tonic))) chords.unshift({root:key.tonic, kind:k0, fn:(key.mode==='min'?'i':'I')+' do tom', start:true});
    }
    chords.push({root:T, kind:tKind(style,q), fn:(TR)+' (alvo)', target:true, bassDeg:P.targetBass});
    chords = chords.map(x=>Object.assign(x,{root:bestRoot(x.root,x.kind)}));
    let prev=null; const voiced=[];
    for(const ch of chords){ const v=voiceChord(ch,style,prev); prev={bass:v.bass, rh:v.rh.map(n=>n.midi)};
      voiced.push(Object.assign(v,{fn:ch.fn, alias:ch.alias, target:!!ch.target, start:!!ch.start,
        keyRoman: romanFull(key,ch.root,ch.kind), diatonic:isDiatonic(key,ch.root,ch.kind), kind:ch.kind})); }
    out.push({id:P.id, cat:P.cat, title:P.title, style, why:b.why, chords:voiced});
  }
  const tk=q==='min'?'m7':q==='dom'?'dom-nat':'maj7';
  return {paths:out, T, TR, tn, key, tones:KIND[tk].base.map(d=>({deg:d,name:N(degNote(T,d))}))};
}
if(typeof module!=='undefined') module.exports={buildAll,STYLE_NAME,CATS};

/* Conservatório Digital: teoria da área de Melodia (escalas, soletração, dedilhado, arpejos) */
(function (G) {
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], LPC = [0, 2, 4, 5, 7, 9, 11];
  const BASE = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };
  const TONS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

  function parse(n) { const L = LET.indexOf(n[0]); const acc = n.slice(1); const a = acc === '#' ? 1 : acc === '##' ? 2 : acc === 'b' ? -1 : acc === 'bb' ? -2 : 0; return { L, a, pc: (LPC[L] + a + 12) % 12 }; }
  function accStr(a) { return a === 0 ? '' : a > 0 ? '#'.repeat(a) : 'b'.repeat(-a); }
  // grau ('b3', '#11', '1', 'bb7') -> { num (1..7), semis }
  function grau(g) { const m = String(g).match(/^(bb|b|##|#)?(\d+)$/); const acc = m[1] ? (m[1][0] === 'b' ? -m[1].length : m[1].length) : 0; const n = +m[2]; const num = ((n - 1) % 7) + 1; return { num, semis: BASE[num] + acc, acc }; }
  // nome da nota do grau g sobre a tônica t
  function nota(t, g) { const r = parse(t), d = grau(g); const L = (r.L + d.num - 1) % 7; const pc = (r.pc + d.semis + 24) % 12; let a = ((pc - LPC[L] + 18) % 12) - 6; return LET[L] + accStr(a); }
  function pcOf(name) { return parse(name).pc; }
  // MIDI -> rótulo com oitava respeitando a letra (B#3 = C4)
  function rotulo(name, midi) { const p = parse(name); const nat = midi - p.a; return name + (Math.floor(nat / 12) - 1); }
  // monta a escala ascendente a partir de midi inicial da tônica
  function notasEscala(t, graus, startMidi, oitavas = 1) {
    const out = [];
    for (let o = 0; o < oitavas; o++) for (const g of graus) { const d = grau(g); const name = nota(t, g); out.push({ midi: startMidi + 12 * o + d.semis, name, deg: g }); }
    out.push({ midi: startMidi + 12 * oitavas, name: t, deg: '1' });
    return out.map(n => ({ ...n, label: rotulo(n.name, n.midi) }));
  }
  const isBlack = m => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);

  /* Dedilhado: programação dinâmica para a mão direita subindo.
     Para a mão esquerda subindo usamos a mesma regra na sequência invertida. */
  function dedilhar(midis) {
    const n = midis.length; if (!n) return [];
    const INF = 1e9; const cost = Array.from({ length: n }, () => [INF, INF, INF, INF, INF, INF]); const prev = Array.from({ length: n }, () => [0, 0, 0, 0, 0, 0]);
    const nc = (i, f) => { let c = 0; const b = isBlack(midis[i]); if (f === 1 && b) c += 6; if (f === 5 && b) c += 2; if (f === 5 && i !== n - 1) c += 4; if (f === 5 && !b && i === n - 1) c -= 0.6; return c; };
    for (let f = 1; f <= 5; f++) cost[0][f] = nc(0, f) + (f === 1 ? 0 : f === 2 ? 0.6 : f === 3 ? 0.8 : f === 4 ? 1.2 : 3);
    for (let i = 1; i < n; i++) {
      const dist = Math.abs(midis[i] - midis[i - 1]);
      for (let f = 1; f <= 5; f++) for (let p = 1; p <= 5; p++) {
        if (cost[i - 1][p] >= INF) continue; let c = 0;
        if (f > p) { const span = f - p; if (dist > span * 2 + 2) c += (dist - span * 2 - 2) * 1.5; if (dist < span) c += 1; }
        else if (f === 1 && p >= 2 && p <= 4) { c += 1.6 + (p === 2 ? 1.5 : p === 3 ? 0 : 0.15); if (isBlack(midis[i])) c += 6; if (isBlack(midis[i - 1])) c -= 0.8; if (dist > 4) c += 3; }
        else continue;
        const tot = cost[i - 1][p] + c + nc(i, f);
        if (tot < cost[i][f]) { cost[i][f] = tot; prev[i][f] = p; }
      }
    }
    let best = 1; for (let f = 1; f <= 5; f++) if (cost[n - 1][f] < cost[n - 1][best]) best = f;
    const res = Array(n); res[n - 1] = best; for (let i = n - 1; i > 0; i--) res[i - 1] = prev[i][res[i]];
    return res;
  }
  const dedMD = midis => dedilhar(midis);
  const dedME = midis => dedilhar(midis.slice().reverse()).reverse();

  // Dedilhados consagrados das escalas maiores (1 oitava, subindo, da tônica à tônica)
  const MAIOR_DED = {
    C: ['12312345', '54321321'], G: ['12312345', '54321321'], D: ['12312345', '54321321'], A: ['12312345', '54321321'], E: ['12312345', '54321321'],
    B: ['12312345', '43214321'], F: ['12341234', '54321321'], 'F#': ['23412312', '43213214'], Db: ['23123412', '32143213'],
    Ab: ['34123123', '32143213'], Eb: ['31234123', '32143213'], Bb: ['41231234', '32143213']
  };

  /* ---------- Escalas ---------- */
  const ESCALAS = [
    { id: 'jonio', n: 'Maior (Jônio)', fam: 'Maior e modos', g: ['1', '2', '3', '4', '5', '6', '7'], ac: '7M', est: ['Pop', 'Worship', 'MPB', 'Erudito'],
      uso: 'Acorde I7M e I6. Base de toda a harmonia tonal.', cor: '7 e 9', ev: ['4'], dica: 'Sobre o 7M a 4ª soa como choque com a 3ª: use como passagem, não como nota longa. Pense em "Dó a Dó só nas brancas".' },
    { id: 'dorico', n: 'Dórico', fam: 'Maior e modos', g: ['1', '2', 'b3', '4', '5', '6', 'b7'], ac: 'm7', est: ['Jazz', 'Neo-soul', 'Funk', 'MPB'],
      uso: 'Acorde ii m7 e acordes menores modais (So What, Oye Como Va).', cor: '6 maior', ev: [], dica: 'É a escala maior começando no 2º grau. A 6ª maior é a cor: toque b3 e 6 juntas para ouvir o trítono dórico.' },
    { id: 'frigio', n: 'Frígio', fam: 'Maior e modos', g: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'], ac: 'm7', est: ['Flamenco', 'Fusion', 'Gospel'],
      uso: 'iii m7 e acordes sus(b9) (ex.: Esus4(b9)).', cor: 'b2', ev: ['b2', 'b6'], dica: 'O b2 dá o sabor espanhol. Sobre iii m7 evite parar no b2 e no b6.' },
    { id: 'lidio', n: 'Lídio', fam: 'Maior e modos', g: ['1', '2', '3', '#4', '5', '6', '7'], ac: '7M', est: ['Jazz', 'MPB', 'Trilha', 'Neo-soul'],
      uso: 'IV7M, bVI7M, bII7M e qualquer 7M(#11). Muito usado por Tom Jobim e Milton Nascimento.', cor: '#4 (#11)', ev: [], dica: 'É a maior com a 4ª aumentada: não há nota a evitar, por isso soa "aberta" e flutuante.' },
    { id: 'mixolidio', n: 'Mixolídio', fam: 'Maior e modos', g: ['1', '2', '3', '4', '5', '6', 'b7'], ac: '7', est: ['Gospel', 'Blues', 'Rock', 'Baião', 'Funk'],
      uso: 'Dominante V7 sem alteração, 7sus4 e acordes 7 de blues.', cor: 'b7', ev: ['4'], dica: 'Maior com b7. Sobre o 7 a 4ª é passagem; no 7sus4 ela vira nota do acorde.' },
    { id: 'eolio', n: 'Menor natural (Eólio)', fam: 'Maior e modos', g: ['1', '2', 'b3', '4', '5', 'b6', 'b7'], ac: 'm7', est: ['Pop', 'Rock', 'Worship', 'MPB'],
      uso: 'vi m7 e tonalidades menores no pop.', cor: 'b6', ev: ['b6'], dica: 'Relativa menor: mesmas notas da maior a partir do 6º grau. O b6 pede resolução no 5.' },
    { id: 'locrio', n: 'Lócrio', fam: 'Maior e modos', g: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'], ac: 'm7(b5)', est: ['Jazz'],
      uso: 'vii m7(b5) e ii m7(b5) em tom menor.', cor: 'b5', ev: ['b2'], dica: 'Sobre m7(b5) o b2 é tenso: troque pelo lócrio com 9ª natural (abaixo) para um som mais moderno.' },

    { id: 'harmonica', n: 'Menor harmônica', fam: 'Menores', g: ['1', '2', 'b3', '4', '5', 'b6', '7'], ac: 'm(7M)', est: ['Erudito', 'Gospel', 'Jazz', 'Música judaica'],
      uso: 'Tônica menor i m(7M) e, a partir do 5º grau, o V7(b9) do tom menor.', cor: '7 maior com b6 (1 tom e meio)', ev: [], dica: 'O salto de 1 tom e meio entre b6 e 7 é a assinatura. Ouça a tensão da sensível subindo para a tônica.' },
    { id: 'melodica', n: 'Menor melódica (jazz)', fam: 'Menores', g: ['1', '2', 'b3', '4', '5', '6', '7'], ac: 'm6', est: ['Jazz', 'MPB', 'Neo-soul'],
      uso: 'Acordes m6 e m(7M) de tônica menor. No jazz é igual subindo e descendo.', cor: '6 e 7 maiores', ev: [], dica: 'É a maior com b3. Seus modos geram o lídio dominante (4º grau) e a alterada (7º grau).' },
    { id: 'lociso2', n: 'Lócrio com 9ª (lócrio #2)', fam: 'Menores', g: ['1', '2', 'b3', '4', 'b5', 'b6', 'b7'], ac: 'm7(b5)', est: ['Jazz', 'MPB'],
      uso: 'm7(b5) com 9ª natural, som moderno do ii m7(b5) em tom menor.', cor: '9 natural', ev: [], dica: '6º modo da menor melódica. Toque a tríade de b3 menor sobre a fundamental para ouvir o m7(b5)(9).' },
    { id: 'frigiodom', n: 'Frígio dominante', fam: 'Menores', g: ['1', 'b2', '3', '4', '5', 'b6', 'b7'], ac: '7', est: ['Gospel', 'Flamenco', 'Jazz', 'MPB'],
      uso: 'V7(b9,b13) que resolve em acorde menor (ex.: E7 indo para Am).', cor: 'b9 e b13 com 3ª maior', ev: ['4'], dica: '5º modo da menor harmônica do tom de destino. Em E7 para Am: Mi frígio dominante = Lá menor harmônica a partir do Mi.' },
    { id: 'lidiodom', n: 'Lídio dominante', fam: 'Menores', g: ['1', '2', '3', '#4', '5', '6', 'b7'], ac: '7', est: ['Jazz', 'MPB', 'Baião', 'Fusion'],
      uso: '7(#11), SubV7 (bII7), IV7 e bVII7 de empréstimo.', cor: '#11 com b7', ev: [], dica: '4º modo da menor melódica. Toque a tríade maior um tom acima da fundamental: D sobre C7 = C7(9,#11,13).' },
    { id: 'alterada', n: 'Alterada (super lócrio)', fam: 'Menores', g: ['1', 'b9', '#9', '3', '#11', 'b13', 'b7'], ac: '7alt', est: ['Jazz', 'Gospel', 'Neo-soul'],
      uso: 'V7alt resolvendo em I maior ou menor: todas as tensões alteradas.', cor: 'b9, #9, #11, b13', ev: [], dica: '7º modo da menor melódica meio tom acima: G alterada = Ab menor melódica. Resolva b9 para 5, #9 para 3 e b13 para 9 do alvo.' },
    { id: 'mixob6', n: 'Mixolídio b6 (hindu)', fam: 'Menores', g: ['1', '2', '3', '4', '5', 'b6', 'b7'], ac: '7', est: ['MPB', 'Pop', 'Jazz'],
      uso: 'V7(b13) indo para menor, e I7 com sabor melancólico.', cor: 'b13 com 9 natural', ev: ['4'], dica: '5º modo da menor melódica. Muito usado em baladas da MPB nos dominantes do vi grau.' },

    { id: 'pentamaior', n: 'Pentatônica maior', fam: 'Pentatônicas e blues', g: ['1', '2', '3', '5', '6'], ac: '6', est: ['Pop', 'Worship', 'Gospel', 'Country', 'MPB'],
      uso: 'Sobre I maior, IV e V7; frases cantáveis de pop e worship.', cor: 'sem semitons: 1 2 3 5 6', ev: [], dica: 'Cinco notas sem nenhum choque: comece por ela para improvisar sem medo. São as 5 teclas pretas a partir de Gb.' },
    { id: 'pentamenor', n: 'Pentatônica menor', fam: 'Pentatônicas e blues', g: ['1', 'b3', '4', '5', 'b7'], ac: 'm7', est: ['Blues', 'Rock', 'Neo-soul', 'Funk', 'R&B'],
      uso: 'm7, acordes 7 de blues e funk. Mesmas notas da pentatônica maior da relativa.', cor: 'b3 e b7', ev: [], dica: 'Pentatônica de A menor = pentatônica de C maior. Sobre Dm7, toque a de A menor para ouvir 5 9 b3 11 b7 (som neo-soul).' },
    { id: 'blues', n: 'Blues (menor)', fam: 'Pentatônicas e blues', g: ['1', 'b3', '4', 'b5', '5', 'b7'], ac: '7', est: ['Blues', 'Gospel', 'Jazz', 'Rock', 'Soul'],
      uso: 'Blues de 12 compassos inteiro, sobre I7, IV7 e V7.', cor: 'b5 (blue note)', ev: [], dica: 'Pentatônica menor com a b5. A b5 é nota de passagem: deslize b5 para 5 ou 4 para b5 para 5.' },
    { id: 'bluesmaior', n: 'Blues maior (escala gospel)', fam: 'Pentatônicas e blues', g: ['1', '2', 'b3', '3', '5', '6'], ac: '6', est: ['Gospel', 'Soul', 'Country', 'Blues'],
      uso: 'I maior e I7 no gospel e soul. É a pentatônica maior com a b3 de passagem.', cor: 'b3 indo para 3', ev: [], dica: 'O gesto gospel por excelência: b3 escorregando para a 3ª (Eb para E em C). Toque b3 com o 2 e caia na 3ª com o 3.' },
    { id: 'mixoblues', n: 'Mixo-blues (composta)', fam: 'Pentatônicas e blues', g: ['1', '2', 'b3', '3', '4', 'b5', '5', '6', 'b7'], ac: '7', est: ['Gospel', 'Blues', 'Soul', 'Jazz'],
      uso: 'Dominante de blues e gospel: une mixolídio e blues numa só escala.', cor: 'b3 e 3, b5 e 5', ev: [], dica: 'Use as cromáticas (b3, b5) como passagem para notas do acorde em tempo forte. É a "paleta" de Ray Charles e do gospel moderno.' },
    { id: 'hexamenor', n: 'Hexatônica menor (neo-soul)', fam: 'Pentatônicas e blues', g: ['1', '2', 'b3', '4', '5', 'b7'], ac: 'm7', est: ['Neo-soul', 'R&B', 'Jazz', 'Gospel'],
      uso: 'm7, m9 e m11 com som moderno (Glasper, D\'Angelo).', cor: '9 e 11 sem a 6ª', ev: [], dica: 'Pentatônica menor com a 9ª. Toque em grupos de 3 notas e em quartas: 1 4 b7, 2 5 1.' },

    { id: 'bebopdom', n: 'Bebop dominante', fam: 'Jazz', g: ['1', '2', '3', '4', '5', '6', 'b7', '7'], ac: '7', est: ['Jazz', 'Gospel'],
      uso: 'V7 e ii-V em colcheias: a nota extra (7 maior) mantém as notas do acorde nos tempos fortes.', cor: '7 natural de passagem', ev: [], dica: 'Descendo da tônica em colcheias, 1 3 5 b7 caem sempre no tempo. Comece numa nota do acorde no tempo 1.' },
    { id: 'bebopmaior', n: 'Bebop maior', fam: 'Jazz', g: ['1', '2', '3', '4', '5', '#5', '6', '7'], ac: '6', est: ['Jazz'],
      uso: 'I6 e I7M em linhas de colcheias.', cor: '#5 de passagem', ev: [], dica: 'Notas do I6 (1 3 5 6) nos tempos e as outras entre eles. Ótima para descer da tônica até a 3ª.' },
    { id: 'bebopdorico', n: 'Bebop dórico', fam: 'Jazz', g: ['1', '2', 'b3', '3', '4', '5', '6', 'b7'], ac: 'm7', est: ['Jazz'],
      uso: 'ii m7 em linhas de colcheias.', cor: '3 maior de passagem', ev: [], dica: 'A 3ª maior liga b3 e 4 cromaticamente. Use descendo: 4 3 b3.' },
    { id: 'dimdom', n: 'Diminuta semitom-tom (dominante)', fam: 'Jazz', g: ['1', 'b9', '#9', '3', '#11', '5', '13', 'b7'], ac: '7', est: ['Jazz', 'Gospel', 'Fusion'],
      uso: 'V7(b9) e 13(b9): reúne b9, #9, #11 e 13.', cor: 'b9 com 13', ev: [], dica: 'Simétrica: repete a cada 1 tom e meio. Só existem 3 escalas diminutas diferentes. Pense em tríades maiores de 1, b3, #11 e 6.' },
    { id: 'dimtom', n: 'Diminuta tom-semitom', fam: 'Jazz', g: ['1', '2', 'b3', '4', 'b5', 'b6', '6', '7'], ac: '°7', est: ['Jazz', 'Erudito'],
      uso: 'Acorde °7: cada nota do acorde tem uma nota um tom acima.', cor: 'notas do °7 mais as tensões a 1 tom', ev: [], dica: 'Notas do °7 (1 b3 b5 6) alternando com as notas um tom acima. Dedilhado em grupos 1-2 1-2.' },
    { id: 'tonsinteiros', n: 'Tons inteiros', fam: 'Jazz', g: ['1', '2', '3', '#4', '#5', 'b7'], ac: '7(#5)', est: ['Jazz', 'Impressionismo', 'Fusion'],
      uso: '7(#5) e 7(9,#11,b13): som de sonho, sem centro.', cor: '#5 e #11', ev: [], dica: 'Só há duas escalas de tons inteiros. Monk e Debussy adoravam: suba em grupos de duas.' },

    { id: 'nordestina', n: 'Nordestina (baião)', fam: 'Brasil', g: ['1', '2', '3', '#4', '5', '6', 'b7'], ac: '7', est: ['Baião', 'Xote', 'Forró', 'MPB'],
      uso: 'Acorde I7 do baião (Luiz Gonzaga, Hermeto, Dominguinhos).', cor: '#4 e b7 juntas', ev: [], dica: 'É o lídio dominante com nome de casa. Frases em colcheias sobre o ritmo do baião, insistindo no #4 e no b7.' },
    { id: 'dorico4', n: 'Dórico com #4 (ijexá / afro)', fam: 'Brasil', g: ['1', '2', 'b3', '#4', '5', '6', 'b7'], ac: 'm7', est: ['MPB', 'Afro', 'Fusion'],
      uso: 'Acordes menores modais em afoxé, ijexá e na MPB de Milton e Gil.', cor: '#4 sobre menor', ev: [], dica: '4º modo da menor harmônica. A #4 cria um clima misterioso sobre o acorde menor.' }
  ];
  const FAMILIAS = [...new Set(ESCALAS.map(e => e.fam))];

  /* ---------- Acordes (para fundo e arpejos) ---------- */
  const ACORDES = {
    '': { n: 'Maior', g: ['1', '3', '5'] }, 'm': { n: 'Menor', g: ['1', 'b3', '5'] }, '°': { n: 'Diminuto', g: ['1', 'b3', 'b5'] }, '+': { n: 'Aumentado', g: ['1', '3', '#5'] },
    'sus4': { n: 'Suspenso', g: ['1', '4', '5'] }, '6': { n: 'Maior com 6ª', g: ['1', '3', '5', '6'] }, 'm6': { n: 'Menor com 6ª', g: ['1', 'b3', '5', '6'] },
    '7M': { n: 'Sétima maior', g: ['1', '3', '5', '7'] }, '7': { n: 'Dominante', g: ['1', '3', '5', 'b7'] }, 'm7': { n: 'Menor com 7ª', g: ['1', 'b3', '5', 'b7'] },
    'm7(b5)': { n: 'Meio-diminuto', g: ['1', 'b3', 'b5', 'b7'] }, '°7': { n: 'Diminuto com 7ª', g: ['1', 'b3', 'b5', 'bb7'] }, 'm(7M)': { n: 'Menor com 7M', g: ['1', 'b3', '5', '7'] },
    '7M(9)': { n: '7M com 9ª', g: ['1', '3', '5', '7', '9'] }, '9': { n: 'Dominante com 9ª', g: ['1', '3', '5', 'b7', '9'] }, 'm9': { n: 'Menor com 9ª', g: ['1', 'b3', '5', 'b7', '9'] },
    '7(b9)': { n: 'Dominante com b9', g: ['1', '3', '5', 'b7', 'b9'] }, '7(#5)': { n: 'Dominante com #5', g: ['1', '3', '#5', 'b7'] },
    '7alt': { n: 'Dominante alterado', g: ['1', '3', 'b7', '#9', 'b13'] }, '7sus4': { n: 'Dominante suspenso', g: ['1', '4', '5', 'b7'] }, '6(9)': { n: 'Maior 6/9', g: ['1', '3', '5', '6', '9'] }
  };

  G.MT = { LET, TONS, parse, nota, grau, pcOf, rotulo, notasEscala, isBlack, dedMD, dedME, MAIOR_DED, ESCALAS, FAMILIAS, ACORDES };
})(typeof window !== 'undefined' ? window : globalThis);

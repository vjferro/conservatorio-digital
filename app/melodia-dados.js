/* Conservatório Digital: conteúdo da área de Melodia.
   Graus relativos à tônica do tom escolhido; oitava relativa (0 = oitava da tônica, -1 abaixo, 1 acima).
   Nota: [grau, oitava, duração em tempos]. Pausa: [null, 0, duração]. Acorde: [grau da fundamental, qualidade, tempos]. */
(function (G) {
  /* ---------- Ornamentos (alvo = 3ª do acorde I) ---------- */
  const ORNAMENTOS = [
    { id: 'apo-crom', n: 'Apojatura cromática inferior', est: 'Jazz, gospel, MPB, erudito',
      o: 'Uma nota meio tom abaixo do alvo, tocada rápido e "caindo" na nota principal. É o ornamento mais usado em qualquer estilo.',
      p: 'Aplique em todas as notas do acorde (1, 3, 5, 7). Toque a apojatura com o dedo vizinho e caia no alvo com peso.',
      notas: [['#2', 0, 0.25], ['3', 0, 1.75], ['#4', 0, 0.25], ['5', 0, 1.75]], ac: [['1', '7M', 4]] },
    { id: 'apo-diat', n: 'Apojatura diatônica superior', est: 'Erudito, pop, worship, MPB',
      o: 'A nota de cima da escala antes do alvo. Cria um "suspiro" expressivo quando a apojatura cai no tempo forte.',
      p: 'Toque a apojatura no tempo e resolva no contratempo: 4 para 3, 6 para 5, 2 para 1.',
      notas: [['4', 0, 1], ['3', 0, 1], ['6', 0, 1], ['5', 0, 1]], ac: [['1', '7M', 4]] },
    { id: 'cerco', n: 'Cerco (enclosure)', est: 'Jazz bebop, gospel, neo-soul',
      o: 'Rodeia o alvo: nota de cima da escala, nota cromática de baixo e só então o alvo. Charlie Parker usava em quase toda frase.',
      p: 'Cerque a 3ª (4, #2, 3) e depois a 5ª (6, #4, 5). Mantenha o alvo no tempo forte.',
      notas: [['4', 0, 0.5], ['#2', 0, 0.5], ['3', 0, 1], ['6', 0, 0.5], ['#4', 0, 0.5], ['5', 0, 1]], ac: [['1', '7M', 4]] },
    { id: 'aprox-dupla', n: 'Aproximação cromática dupla', est: 'Jazz, R&B, gospel',
      o: 'Duas notas subindo por semitom até o alvo, vindo de um tom abaixo. Dá impulso para a nota do acorde.',
      p: 'Ponha as duas notas de passagem no contratempo para que o alvo caia no tempo.',
      notas: [['2', 0, 0.5], ['#2', 0, 0.5], ['3', 0, 1], ['4', 0, 0.5], ['#4', 0, 0.5], ['5', 0, 1]], ac: [['1', '7M', 4]] },
    { id: 'bordadura', n: 'Bordadura (superior e inferior)', est: 'Erudito, choro, MPB, jazz',
      o: 'Sai da nota, vai à vizinha e volta. A superior costuma ser da escala; a inferior fica mais bonita cromática.',
      p: 'Alterne bordadura superior e inferior na mesma nota. No choro, faça em semicolcheias.',
      notas: [['3', 0, 0.5], ['4', 0, 0.5], ['3', 0, 1], ['3', 0, 0.5], ['#2', 0, 0.5], ['3', 0, 1]], ac: [['1', '7M', 4]] },
    { id: 'mordente', n: 'Mordente', est: 'Erudito, choro, gospel',
      o: 'Nota principal, vizinha e principal em grande velocidade, como um tremor rápido no início da nota.',
      p: 'Use os dedos 3-2-3 ou 2-1-2. Comece lento e acelere mantendo o pulso.',
      notas: [['3', 0, 0.125], ['4', 0, 0.125], ['3', 0, 1.75], ['5', 0, 0.125], ['4', 0, 0.125], ['5', 0, 1.75]], ac: [['1', '7M', 4]] },
    { id: 'trinado', n: 'Trinado', est: 'Erudito, gospel, blues',
      o: 'Alternância rápida entre a nota e a vizinha de cima. No gospel e no blues aparece em 3ªs (b3 e 3) ou em 4ªs.',
      p: 'Dedos 2-4 ou 1-3, pulso solto. Treine em tercinas e depois em semicolcheias.',
      notas: [['3', 0, 0.25], ['4', 0, 0.25], ['3', 0, 0.25], ['4', 0, 0.25], ['3', 0, 0.25], ['4', 0, 0.25], ['3', 0, 0.25], ['4', 0, 0.25], ['3', 0, 2]], ac: [['1', '7M', 4]] },
    { id: 'grupeto', n: 'Grupeto', est: 'Erudito, MPB, jazz',
      o: 'Quatro notas que giram em volta do alvo: vizinha de cima, alvo, vizinha de baixo, alvo.',
      p: 'Toque em semicolcheias antes de uma nota longa. Use a vizinha de baixo cromática para soar moderno.',
      notas: [['4', 0, 0.25], ['3', 0, 0.25], ['#2', 0, 0.25], ['3', 0, 1.25], ['6', 0, 0.25], ['5', 0, 0.25], ['#4', 0, 0.25], ['5', 0, 1.25]], ac: [['1', '7M', 4]] },
    { id: 'slide-gospel', n: 'Slide gospel (b3 para 3)', est: 'Gospel, soul, blues, R&B',
      o: 'A "blue note" b3 escorrega para a 3ª maior. No teclado, toque a tecla preta e deslize o mesmo dedo para a branca.',
      p: 'Dedo 2 na b3 e deslize para a 3ª. Faça também com a 3ª de cima da mão (4ª e 6ª em 3ªs paralelas).',
      notas: [['b3', 0, 0.25], ['3', 0, 0.75], ['1', 0, 1], ['b3', 0, 0.25], ['3', 0, 0.75], ['5', 0, 1]], ac: [['1', '7', 4]] },
    { id: 'blue-b5', n: 'Blue note b5', est: 'Blues, jazz, gospel, rock',
      o: 'Passagem cromática 4, b5, 5 (ou de volta). É o som do blues: a b5 nunca para, só passa.',
      p: 'Suba 4, b5, 5 em colcheias e desça 5, b5, 4, b3, 1. Use os dedos 2-3-4.',
      notas: [['4', 0, 0.5], ['b5', 0, 0.5], ['5', 0, 1], ['5', 0, 0.5], ['b5', 0, 0.5], ['4', 0, 0.5], ['b3', 0, 0.5]], ac: [['1', '7', 4]] },
    { id: 'quarta', n: 'Nota de passagem em 4ª (pick-up gospel)', est: 'Gospel, neo-soul, R&B',
      o: 'Uma nota curta uma 4ª abaixo do alvo, tocada antes dele. Muito usado em fills de gospel e neo-soul.',
      p: 'Toque com o polegar a nota de baixo e caia no alvo com o 3 ou o 4.',
      notas: [['7', -1, 0.25], ['3', 0, 1.75], ['2', 0, 0.25], ['5', 0, 1.75]], ac: [['1', '7M', 4]] },
    { id: 'gliss', n: 'Glissando e rake', est: 'Gospel, pop, rock, worship',
      o: 'Varredura rápida pelas teclas brancas chegando no alvo. O rake gospel faz o mesmo em poucas notas da escala.',
      p: 'Use a unha do dedo 3 (subindo) ou do polegar (descendo). No rake, toque 5-6-1-2-3 bem rápido.',
      notas: [['5', -1, 0.125], ['6', -1, 0.125], ['7', -1, 0.125], ['1', 0, 0.125], ['2', 0, 0.125], ['3', 0, 1.375], ['6', 0, 0.125], ['1', 1, 0.125], ['2', 1, 0.125], ['3', 1, 1.625]], ac: [['1', '7M', 4]] }
  ];

  /* ---------- Lições de frase e improviso ---------- */
  const IIVI = [['2', 'm7', 4], ['5', '7', 4], ['1', '7M', 8]];
  const FRASES = [
    { id: 'guias', n: 'Notas-alvo e notas-guia', tag: 'Base de tudo',
      o: 'As notas-guia são a 3ª e a 7ª de cada acorde: elas dizem qual é o acorde. Num ii-V-I, elas andam só por semitom ou ficam paradas. Quem segue as notas-guia nunca soa perdido.',
      r: ['Escolha um alvo (3ª ou 7ª) no tempo 1 de cada compasso.', 'Ligue os alvos pelo caminho mais curto.', 'Depois enfeite: chegue no alvo por escala, cromatismo ou cerco.'],
      ex: [
        { t: 'Linha guia 1: 3ª, 7ª, 3ª', ac: IIVI, n: [['4', 0, 4], ['4', 0, 4], ['3', 0, 8]] },
        { t: 'Linha guia 2: 7ª, 3ª, 7ª', ac: IIVI, n: [['1', 1, 4], ['7', 0, 4], ['7', 0, 8]] },
        { t: 'Arpejo da 3ª chegando na guia', ac: IIVI, n: [['4', 0, 1], ['6', 0, 1], ['1', 1, 1], ['3', 1, 1], ['4', 1, 1], ['2', 1, 1], ['7', 0, 1], ['5', 0, 1], ['3', 0, 4], [null, 0, 4]] }
      ] },
    { id: 'aprox', n: 'Aproximações e cercos aplicados', tag: 'Bebop e gospel',
      o: 'Notas fora da escala soam bem quando resolvem em nota do acorde no tempo forte. É assim que o jazz e o gospel usam cromatismo sem soar "errado".',
      r: ['Nota do acorde no tempo, cromatismo no contratempo.', 'Cromática de baixo, diatônica de cima.', 'Treine um alvo por vez: 3, depois 5, depois 7 e 9.'],
      ex: [
        { t: 'Cromática para 3 e cerco para 5', ac: [['1', '7M', 8]], n: [['#2', 0, 0.5], ['3', 0, 1.5], ['6', 0, 0.5], ['#4', 0, 0.5], ['5', 0, 1], ['1', 1, 0.5], ['#6', 0, 0.5], ['7', 0, 1], ['3', 1, 0.5], ['#1', 1, 0.5], ['2', 1, 1]] },
        { t: 'Cercos no ii-V-I', ac: IIVI, n: [['5', 0, 0.5], ['#3', 0, 0.5], ['4', 0, 1], ['6', 0, 1], ['1', 1, 1], ['2', 1, 0.5], ['#4', 0, 0.5], ['5', 0, 1], ['4', 0, 1], ['b6', 0, 0.5], ['7', 0, 0.5], ['4', 0, 0.5], ['#2', 0, 0.5], ['3', 0, 7]] }
      ] },
    { id: 'motivo', n: 'Motivo e desenvolvimento', tag: 'Composição de frases',
      o: 'Uma ideia curta (motivo) repetida e transformada dá lógica ao improviso. Os grandes solistas tocam poucas ideias e desenvolvem muito.',
      r: ['Repetição: toque igual, o ouvido reconhece.', 'Sequência: mesmo desenho começando em outra nota.', 'Inversão: os intervalos mudam de direção.', 'Deslocamento: o mesmo motivo em outro tempo do compasso.', 'Aumentação: durações dobradas.'],
      ex: [
        { t: 'Motivo original (3, 5, 6)', ac: [['1', '6', 4]], n: [['3', 0, 0.5], ['5', 0, 0.5], ['6', 0, 1], [null, 0, 2]] },
        { t: 'Repetição e sequência', ac: [['1', '7M', 4], ['2', 'm7', 4]], n: [['3', 0, 0.5], ['5', 0, 0.5], ['6', 0, 1], ['3', 0, 0.5], ['5', 0, 0.5], ['6', 0, 1], ['4', 0, 0.5], ['6', 0, 0.5], ['7', 0, 1], ['5', 0, 0.5], ['7', 0, 0.5], ['1', 1, 1]] },
        { t: 'Inversão e deslocamento', ac: [['1', '7M', 8]], n: [['3', 0, 0.5], ['1', 0, 0.5], ['7', -1, 1], [null, 0, 2], [null, 0, 1], ['3', 0, 0.5], ['5', 0, 0.5], ['6', 0, 1], [null, 0, 1]] },
        { t: 'Aumentação', ac: [['1', '6', 8]], n: [['3', 0, 1], ['5', 0, 1], ['6', 0, 2], ['5', 0, 2], ['3', 0, 2]] }
      ] },
    { id: 'pergunta', n: 'Pergunta e resposta', tag: 'Blues e gospel',
      o: 'Frase que "pergunta" (sobe, termina em nota instável) e frase que "responde" (desce, termina na tônica ou na 3ª). Deixe espaço entre elas: o silêncio faz parte da frase.',
      r: ['Pergunta termina em 5, b7 ou 2.', 'Resposta termina em 1 ou 3.', 'Deixe 1 compasso de pausa entre pergunta e resposta.'],
      ex: [
        { t: 'Blues: pergunta e resposta', ac: [['1', '7', 16]], n: [['1', 0, 0.5], ['b3', 0, 0.5], ['4', 0, 0.5], ['b5', 0, 0.5], ['5', 0, 2], [null, 0, 4], ['b7', 0, 0.5], ['6', 0, 0.5], ['5', 0, 1], ['b3', 0, 0.5], ['3', 0, 0.5], ['1', 0, 1], [null, 0, 4]] }
      ] },
    { id: 'super', n: 'Arpejo da 3ª e estruturas superiores', tag: 'Jazz e neo-soul',
      o: 'Começar o arpejo na 3ª do acorde soa as tensões automaticamente: sobre Dm7 o arpejo de F7M dá Dm9; sobre G7 o de Bm7(b5) dá G9; sobre C7M o de Em7 dá C7M(9).',
      r: ['ii m7: arpejo 7M da b3.', 'V7: arpejo m7(b5) da 3ª.', 'I7M: arpejo m7 da 3ª.'],
      ex: [
        { t: 'ii-V-I com arpejos da 3ª', ac: IIVI, n: [['4', 0, 1], ['6', 0, 1], ['1', 1, 1], ['3', 1, 1], ['2', 1, 1], ['7', 0, 1], ['6', 0, 1], ['4', 0, 1], ['3', 0, 1], ['5', 0, 1], ['7', 0, 1], ['2', 1, 5]] }
      ] },
    { id: 'bebop', n: 'Linha bebop', tag: 'Jazz',
      o: 'A escala bebop dominante tem 8 notas: descendo em colcheias a partir de uma nota do acorde, as notas do acorde caem sempre no tempo.',
      r: ['Comece em nota do acorde no tempo 1.', 'Desça em colcheias pela escala bebop.', 'Resolva na 3ª ou na 5ª do acorde seguinte.'],
      ex: [
        { t: 'G7 bebop resolvendo em C', ac: [['5', '7', 4], ['1', '7M', 4]], n: [['5', 0, 0.5], ['#4', 0, 0.5], ['4', 0, 0.5], ['3', 0, 0.5], ['2', 0, 0.5], ['1', 0, 0.5], ['7', -1, 0.5], ['6', -1, 0.5], ['5', -1, 1], ['3', 0, 3]] },
        { t: '"The Lick" (frase clássica do jazz)', ac: [['2', 'm7', 4], ['5', '7', 4]], n: [['2', 0, 0.5], ['3', 0, 0.5], ['4', 0, 0.5], ['5', 0, 0.5], ['3', 0, 1], ['1', 0, 0.5], ['2', 0, 2.5], [null, 0, 2]] }
      ] },
    { id: 'licks', n: 'Licks por estilo', tag: 'Repertório',
      o: 'Frases-modelo de cada estilo para tirar ideias. Toque, transponha nos 12 tons e mude o ritmo até virar seu.',
      r: ['Aprenda o lick devagar e com o acorde soando.', 'Leve para 3 tons diferentes por dia.', 'Mude uma nota ou o ritmo: o lick vira seu.'],
      ex: [
        { t: 'Blues (I7)', ac: [['1', '7', 4]], n: [['b3', 1, 0.25], ['3', 1, 0.75], ['1', 1, 0.5], ['b7', 0, 0.5], ['5', 0, 0.5], ['4', 0, 0.5], ['b3', 0, 0.5], ['1', 0, 0.5]] },
        { t: 'Gospel (corrida na escala gospel)', ac: [['1', '6', 4]], n: [['6', 0, 0.5], ['5', 0, 0.5], ['3', 0, 0.5], ['b3', 0, 0.25], ['2', 0, 0.25], ['1', 0, 0.5], ['6', -1, 0.5], ['1', 0, 1]] },
        { t: 'Neo-soul (pentatônica da 5ª sobre ii m7)', ac: [['2', 'm7', 4]], n: [['3', 1, 0.5], ['2', 1, 0.5], ['1', 1, 0.5], ['6', 0, 1], ['5', 0, 0.5], ['6', 0, 1]] },
        { t: 'Bossa nova (I7M, VI7, ii m7, V7)', ac: [['1', '7M', 4], ['6', '7', 4], ['2', 'm7', 4], ['5', '7', 4]], n: [['7', 0, 1.5], ['6', 0, 0.5], ['5', 0, 1], ['3', 0, 1], ['#1', 1, 1.5], ['b7', 0, 0.5], ['5', 0, 1], ['3', 0, 1], ['4', 0, 1.5], ['3', 0, 0.5], ['2', 0, 1], ['1', 0, 1], ['7', 0, 1.5], ['6', 0, 0.5], ['4', 0, 1], ['2', 0, 1]] },
        { t: 'Baião (escala nordestina)', ac: [['1', '7', 8]], n: [['1', 0, 0.5], ['2', 0, 0.5], ['3', 0, 0.5], ['#4', 0, 0.5], ['5', 0, 0.5], ['6', 0, 0.5], ['b7', 0, 1], ['6', 0, 0.5], ['5', 0, 0.5], ['#4', 0, 0.5], ['3', 0, 0.5], ['2', 0, 0.5], ['3', 0, 0.5], ['1', 0, 1]] },
        { t: 'Pop e worship (pentatônica maior)', ac: [['1', '', 4], ['5', '', 4], ['6', 'm', 4], ['4', '', 4]], n: [['5', 0, 1], ['3', 0, 0.5], ['2', 0, 0.5], ['1', 0, 1], ['2', 0, 1], ['7', -1, 1], ['2', 0, 1], ['5', 0, 2], ['1', 1, 1.5], ['6', 0, 0.5], ['5', 0, 1], ['3', 0, 1], ['6', 0, 1], ['5', 0, 1], ['1', 1, 2]] }
      ] }
  ];

  /* ---------- Laboratório de improviso ---------- */
  // acorde: [grau, qualidade, tempos, escala principal, escala alternativa]
  const PROGS = [
    { id: 'blues', n: 'Blues de 12 compassos', dr: 'gospel-shuffle', comp: [0, 2], ac: [
      ['1', '7', 4, 'blues', 'mixolidio'], ['4', '7', 4, 'blues', 'mixolidio'], ['1', '7', 4, 'blues', 'mixolidio'], ['1', '7', 4, 'blues', 'mixolidio'],
      ['4', '7', 4, 'blues', 'mixolidio'], ['4', '7', 4, 'blues', 'mixolidio'], ['1', '7', 4, 'blues', 'mixolidio'], ['6', '7', 4, 'frigiodom', 'mixob6'],
      ['2', 'm7', 4, 'dorico', 'pentamenor'], ['5', '7', 4, 'mixolidio', 'bebopdom'], ['1', '7', 4, 'blues', 'mixoblues'], ['5', '7', 4, 'mixolidio', 'alterada']] },
    { id: 'iivi', n: 'ii-V-I maior', dr: 'swing', comp: [0, 1.5], ac: [['2', 'm7', 4, 'dorico', 'bebopdorico'], ['5', '7', 4, 'mixolidio', 'alterada'], ['1', '7M', 4, 'jonio', 'lidio'], ['1', '7M', 4, 'jonio', 'bebopmaior']] },
    { id: 'iivim', n: 'ii-V-i menor', dr: 'swing', comp: [0, 1.5], ac: [['2', 'm7(b5)', 4, 'lociso2', 'locrio'], ['5', '7alt', 4, 'alterada', 'frigiodom'], ['1', 'm6', 4, 'melodica', 'dorico'], ['1', 'm6', 4, 'melodica', 'dorico']] },
    { id: 'turn', n: 'Turnaround I-VI-ii-V', dr: 'swing', comp: [0, 1.5], ac: [['1', '7M', 4, 'jonio', 'pentamaior'], ['6', '7', 4, 'frigiodom', 'dimdom'], ['2', 'm7', 4, 'dorico', 'pentamenor'], ['5', '7', 4, 'mixolidio', 'alterada']] },
    { id: 'gospel', n: 'Gospel I-IV-I-V', dr: 'gospel-moderno', comp: [0, 2.5], ac: [['1', '', 4, 'bluesmaior', 'pentamaior'], ['4', '', 4, 'pentamaior', 'lidio'], ['1', '', 4, 'bluesmaior', 'mixoblues'], ['5', '7', 4, 'mixolidio', 'mixoblues']] },
    { id: 'modal', n: 'Modal dórico (neo-soul)', dr: 'neosoul', comp: [0, 2.5], ac: [['2', 'm7', 4, 'dorico', 'hexamenor'], ['2', 'm7', 4, 'hexamenor', 'pentamenor'], ['2', 'm7', 4, 'dorico', 'hexamenor'], ['2', 'm7', 4, 'hexamenor', 'pentamenor'], ['b3', 'm7', 4, 'dorico', 'hexamenor'], ['b3', 'm7', 4, 'hexamenor', 'pentamenor'], ['2', 'm7', 4, 'dorico', 'hexamenor'], ['2', 'm7', 4, 'hexamenor', 'pentamenor']] },
    { id: 'bossa', n: 'Bossa nova (estilo Jobim)', dr: 'bossa', comp: [0, 1.5, 2.5], ac: [['1', '7M', 4, 'jonio', 'lidio'], ['2', '7', 4, 'lidiodom', 'mixolidio'], ['2', 'm7', 4, 'dorico', 'hexamenor'], ['5', '7', 4, 'mixolidio', 'alterada']] },
    { id: 'baiao', n: 'Baião', dr: 'baiao', comp: [0, 1.5, 2], ac: [['1', '7', 4, 'nordestina', 'mixolidio'], ['1', '7', 4, 'nordestina', 'mixolidio'], ['4', '7', 4, 'nordestina', 'mixolidio'], ['1', '7', 4, 'nordestina', 'mixolidio']] },
    { id: 'pop', n: 'Pop e worship I-V-vi-IV', dr: 'pop-balada', comp: [0, 2], ac: [['1', '', 4, 'pentamaior', 'jonio'], ['5', '', 4, 'mixolidio', 'pentamaior'], ['6', 'm', 4, 'eolio', 'pentamenor'], ['4', '', 4, 'lidio', 'pentamaior']] }
  ];

  G.MD = { ORNAMENTOS, FRASES, PROGS };
})(typeof window !== 'undefined' ? window : globalThis);

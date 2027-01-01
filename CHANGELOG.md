# Versões

Cada melhoria do app entra aqui com a versão e a descrição. As versões 1 a 12 são anteriores a este repositório e estão registradas só como histórico.

## 1.0.22 (2027-01-01)
- Teclado fixo (nas quatro áreas)
  - Nova caixa "Tocar livre": tira do teclado as marcações dos acordes e deixa só as teclas, para estudar livremente.
  - Visor de acordes: mostra a cifra do que está sendo tocado, com as notas e os graus. Reconhece tríades, tétrades, tensões, sus, diminutos, aumentados e inversões; com duas notas, mostra o intervalo.
  - Funciona com o teclado MIDI, com o pedal e com cliques nas teclas da tela (o botão Limpar solta as teclas clicadas).
  - A escolha vale para todas as áreas. Se a função Praticar estiver ligada, ela espera e continua do mesmo acorde ao sair do modo livre.
- Testes
  - Nomes dos acordes nos 12 tons (testes/acordes-nomes.js) e modo livre nas quatro áreas (testes/livre.js).

## 1.0.21 (2026-12-31)
- Versão para Windows
  - Ícone com o logo do Conservatório Digital.
  - Novo arquivo `CRIAR ATALHO com o logo.bat`: cria o atalho do app com o logo na área de trabalho e na pasta.
  - O LEIA-ME mostra o número da versão.
- Repositório
  - As versões passam a ter três números e a lista de mudanças separada por área.

## v20 (2026-12-31)
- Aula 25 refeita a partir da transcrição do vídeo: tom de C# (Db) Maior, tríades abertas com apogiatura nos graus I, IV e V, ii grau em m7 aberto e acordes add9 com a 3ª no baixo no lugar de iii, vi e vii.
- As aberturas dessa aula são tocadas exatamente como no vídeo, sem o ajuste automático das mãos.
- Correção: em cifras como C#(add9), o "#" e o parêntese apareciam grudados.

## v19 (2026-12-31)
- Correção: a página agora rola até o último acorde aparecer inteiro acima do teclado fixo, em todas as áreas. O espaço no fim acompanha a altura do teclado, que muda com o tamanho da tela, o MIDI, a bateria e o Praticar.
- No celular, o teclado fixo aberto não passa mais da altura da tela.
- Novo teste: `testes/rolagem.js`.

## v18 (2026-12-31)
- Lições de técnica: escolher um tom no ciclo dentro de cada exercício agora muda a sequência de acordes, os teclados, o teclado fixo e o Praticar. Antes, o clique só marcava o tom como feito.
- Ordem dos tons por ciclo das quartas ou ciclo das quintas, também no botão Próximo tom. Marcar o tom como feito virou um botão próprio.
- Dedilhados: o exercício de ciclo de 4ªs começa no tom escolhido e passa pelos 12 tons.
- Aulas 26 a 34 com o link do vídeo e a duração de cada uma. A aula 30 passa a se chamar "Shell & Rootless Voicings: Destravando o Campo Harmônico".
- Novo teste: `testes/tons-licoes.js`.

## v17 (2026-12-31)
- Dez aulas novas, da 25 à 34, inspiradas em Lucas Mota (Tocando Jazz): campo harmônico gospel, sliding voicings, clusters, cadência backdoor, cadeia de dominantes, rootless voicings, menor melódica, introduções em Eb, apogiaturas e worship minimalista. O catálogo passa a ter 34 lições.
- Bloco de créditos no fim do catálogo, com links para os professores e canais de referência.
- Nas aulas novas, as duas mãos mudam de tom juntas, para manter o desenho do acorde nos 12 tons.
- Os contadores de lições seguem o tamanho do catálogo.
- Correção: ao mudar o tom, algumas palavras dos textos das aulas eram trocadas como se fossem notas (Dó, Empréstimo, Dórico), e nomes por extenso não acompanhavam o tom.
- Novo teste do catálogo: `testes/aulas.js` confere campos, notas e cifras nos 12 tons.

## v16 (2026-12-30)
- Novo logo, com o símbolo no cabeçalho e no ícone da aba, e título redesenhado com a assinatura de Vinícius Ferro ao lado.
- Cores do app tiradas do logo: azul e verde nos botões e itens selecionados, azul-violeta na mão esquerda, amarelo na mão direita e nos destaques.
- Cabeçalho reorganizado: as subseções ficam abaixo das seções, e o logo e o título estão maiores.
- O conteúdo e o teclado fixo ocupam toda a largura da página, com teclados de acordes maiores em telas grandes.
- Correção: no Praticar, as teclas que faltam agora piscam clareando, sem esconder a nota.
- Correção: a Sala de aula abria vazia ao entrar direto pela aba.

## v15 (2026-12-30)
- Praticar em ciclos: ao chegar no fim, a prática volta ao começo sozinha e só termina no botão Parar prática. A linha de aviso mostra o número do ciclo.
- A prática continua ligada ao trocar de acorde, tom, abertura ou área. Quando o app toca a música, ela faz uma pausa e volta quando o som para.
- Acordes repetidos precisam ser tocados de novo para contar.
- Correção: na Composição, a prática do trecho travava no último acorde.

## v14 (2026-12-30)
- Revisão das aberturas de acordes do app inteiro. Nas aulas e clichês, contando os 12 tons, 580 de 2.388 acordes tinham mãos cruzadas, polegares colados ou notas fora do alcance. Agora nenhum tem.
- Dedilhado calculado pela distância entre as notas, com pelo menos três semitons entre os dois polegares.
- Escolha de abertura no teclado fixo: Natural do estilo, Mais fácil, Fechada, Enxuta (shell), Aberta, Quartal, Cluster, Cheia e Sem fundamental.
- Comparar aberturas: mostra as opções do acorde lado a lado para ouvir, ver outra posição e escolher por tipo de acorde.
- O teclado fixo da área Aulas agora vai de C2 a C6, como nas outras áreas.

## v13 (2026-12-29)
- Integração com teclado MIDI nas quatro áreas.
- O teclado fixo mostra as teclas que faltam, as certas e as que estão fora do acorde, com o número do dedo.
- Modo Praticar: só avança quando o acorde sai certo.
- Versão que abre no Chrome ou no Edge, sem instalar.

## v12 (2026-12-28)
- Composição: teclado grande fixo com tempo, ritmos e timbres, variações por estilo em cada bloco, botão Nova combinação e treino nos 12 tons.

## v11 (2026-12-28)
- Nova área Composição: rearmoniza uma sequência com acordes de passagem e empréstimo modal, a partir de acordes digitados, cifra colada ou PDF.

## v10 (2026-12-11)
- O app passa a se chamar Conservatório Digital. Nova área Melodia, com escalas, dedilhados, arpejos, ornamentos, frases e improviso.

## v8 e v9 (2026-12-11)
- Timbres gravados (SoundFont), opção de carregar um arquivo SF2 e correção do atraso do som.

## v6 e v7 (2026-12-11)
- Teclado mestre fixo e bateria com 25 levadas.

## v4 e v5 (2026-12-11)
- Harmonia e Aulas reunidas em um só app, com o mesmo visual escuro.

## v3 (2026-11-19)
- Dicionário de acordes.

## v2 (2026-11-17)
- Lições de técnica em 12 tons.

## v1 (2026-11-17)
- Caminhos até um acorde alvo, com teclados para as duas mãos.

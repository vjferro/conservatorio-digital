# Conservatório Digital

![Tela do Conservatório Digital](imagens/app.png)

App aberto e gratuito para tecladistas estudarem harmonia, aberturas de acordes, rearmonização e melodia, com o teclado sempre visível na tela. Criado por Vinícius Ferro. Todo o app está em português do Brasil.

## Baixar e usar no Windows

1. Baixe [Conservatorio-Digital-Windows.zip](baixar/Conservatorio-Digital-Windows.zip) (na página do arquivo, clique no botão de download).
2. Clique nele com o botão direito e escolha **Extrair Tudo**.
3. Abra `ABRIR Conservatorio Digital.html` no Chrome ou no Edge.
4. Se quiser um ícone com o logo, dê dois cliques em `CRIAR ATALHO com o logo.bat`. O atalho aparece na área de trabalho e na pasta.

Não precisa instalar nada. Para usar um teclado MIDI, ligue o cabo USB antes de abrir o app, clique em **Conectar teclado MIDI** e permita o acesso.

## O que o app faz

| Área | Para que serve |
| --- | --- |
| Harmonia | Caminhos até um acorde alvo, lições de técnica nos 12 tons e dicionário de acordes |
| Aulas | 34 lições de gospel, worship, jazz e neo-soul, clichês e walk-ups, com transposição |
| Melodia | Escalas, dedilhados, arpejos, ornamentos, frases e improviso com bateria |
| Composição | Recebe uma sequência de acordes e devolve uma versão rearmonizada, com acordes de passagem e empréstimo modal |

Em todas as áreas há teclado fixo com graus e dedos, timbres, bateria, teclado MIDI e o modo **Praticar**, que espera o acorde certo e repete a sequência em ciclos até você desligar. A caixa **Tocar livre** limpa as marcações do teclado e mostra num visor o nome do acorde que você toca.

### Aberturas

Cada acorde pode ser tocado em até nove sonoridades, da mais fácil à quartal. O botão **Comparar aberturas** mostra as opções lado a lado, com as notas, os graus e os dedos das duas mãos.

![Comparação de aberturas de um acorde](imagens/aberturas.png)

## Limites desta versão

- A busca de cifra por link e a leitura de PDF escaneado dependem do Claude e não funcionam fora dele. Digitar, colar e PDF com texto funcionam.
- A área Aulas precisa de internet para carregar o visual.
- As músicas e preferências ficam salvas só no navegador de quem usa.

## Para quem quer mexer no código

O app é feito de páginas HTML e JavaScript, sem etapa de compilação.

- `app/`: o app. `index.html` é a casca e abre cada área.
- `baixar/`: o zip pronto da versão mais recente.
- `fonte/`: script que gera o zip e fontes do módulo de som.
- `testes/`: verificações automáticas.

```
python3 fonte/gerar-versao-local.py
node testes/composicao.js
node testes/aberturas.js
```

O primeiro comando monta a pasta e o zip em `dist/`. A cada versão, copie o zip novo para `baixar/`.

## Como contribuir

Sugestões e correções são bem-vindas pelas [issues](../../issues) ou por pull request. Em cada mudança, descreva o que melhorou e acrescente uma linha no [histórico de versões](CHANGELOG.md).

## Licença

Código próprio sob [licença MIT](LICENSE). Timbres, bibliotecas e referências das aulas estão em [CREDITOS.md](CREDITOS.md).

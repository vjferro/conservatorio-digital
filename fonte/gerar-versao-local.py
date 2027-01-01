"""Monta a versão que abre direto do computador e o zip em dist/. Uso: python3 fonte/gerar-versao-local.py"""
import json,shutil,os,re,sys
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
A=RAIZ+'app/';B=RAIZ+'dist/Conservatorio Digital/app/'
os.makedirs(B,exist_ok=True)
for f in os.listdir(A):
    if f.endswith('.html') or f.endswith('.js'): shutil.copy(A+f,B+f)
p=open(A+'spessasynth_processor.min.js').read(); os.remove(B+'spessasynth_processor.min.js')
open(B+'processador-local.js','w').write('self.PROCESSADOR_SOM='+json.dumps(p)+';')
open(B+'local.js','w').write("""/* Versão aberta direto do computador (file://): o navegador não deixa buscar arquivos vizinhos, então eles entram como scripts. */
{
  const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Faltou ' + src)); document.head.appendChild(s); });
  const busca = window.fetch.bind(window);
  window.fetch = async (u, o) => { if (!/estudio-timbres\\.js$/.test(String(u))) return busca(u, o); await script('estudio-timbres.js'); const t = 'ESTUDIO_SF2="' + self.ESTUDIO_SF2 + '"'; self.ESTUDIO_SF2 = ''; return new Response(t, { headers: { 'content-length': String(t.length) } }); };
  if (window.AudioWorklet) { const add = AudioWorklet.prototype.addModule; AudioWorklet.prototype.addModule = async function (u, o) { if (!/spessasynth_processor/.test(String(u))) return add.call(this, u, o); await script('processador-local.js'); return add.call(this, 'data:text/javascript;charset=utf-8,' + encodeURIComponent(self.PROCESSADOR_SOM), o); }; }
}
""")
for f in ['caminhos.html','academia.html','melodia.html','composicao.html']:
    s=open(B+f).read(); a='<script src="som.js"></script>'; assert s.count(a)==1
    open(B+f,'w').write(s.replace(a,'<script src="local.js"></script>\n'+a))
R=RAIZ+'dist/Conservatorio Digital/'
VERSAO=re.search(r'^## (\S+)',open(RAIZ+'CHANGELOG.md',encoding='utf-8').read(),re.M)[1]
shutil.copy(RAIZ+'imagens/icone.ico',B+'icone.ico')
# atalho com o logo: o Windows não deixa um .html ter ícone próprio, mas um atalho pode. Só ASCII, porque o .bat não lê UTF-8.
open(R+'CRIAR ATALHO com o logo.bat','w',encoding='ascii',newline='\r\n').write(r'''@echo off
setlocal
title Conservatorio Digital
set "PASTA=%~dp0"
if not exist "%PASTA%app\icone.ico" goto falta
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $p=$env:PASTA; $n='Conservat'+[char]243+'rio Digital.lnk'; $w=New-Object -ComObject WScript.Shell; foreach ($d in @([Environment]::GetFolderPath('Desktop'),$p)) { $s=$w.CreateShortcut((Join-Path $d $n)); $s.TargetPath=(Join-Path $p 'ABRIR Conservatorio Digital.html'); $s.WorkingDirectory=$p; $s.IconLocation=(Join-Path $p 'app\icone.ico')+',0'; $s.Save() }"
if errorlevel 1 goto erro
echo.
echo Pronto! O atalho com o logo esta na area de trabalho e nesta pasta.
echo Se mudar a pasta de lugar, rode este arquivo de novo.
echo.
pause
exit /b 0
:falta
echo Primeiro extraia o zip inteiro (botao direito, Extrair Tudo) e rode este arquivo na pasta extraida.
pause
exit /b 1
:erro
echo Nao foi possivel criar o atalho. O app continua abrindo pelo arquivo ABRIR Conservatorio Digital.html.
pause
exit /b 1
''')
open(R+'ABRIR Conservatorio Digital.html','w').write('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>Conservatório Digital</title><link rel="icon" href="app/icone.ico"><meta http-equiv="refresh" content="0;url=app/index.html"><body style="background:#080b17;color:#f1f5f9;font:16px system-ui;padding:40px">Abrindo o app. <a style="color:#6bb4f0" href="app/index.html">Clique aqui se não abrir</a>.</body></html>')
open(R+'LEIA-ME.txt','w',encoding='utf-8-sig',newline='\r\n').write(f"""CONSERVATÓRIO DIGITAL {VERSAO}: VERSÃO PARA WINDOWS (CHROME OU EDGE)

1. Clique com o botão direito no arquivo .zip e escolha "Extrair Tudo". Não abra o app de dentro do zip.
2. Ligue o teclado no USB antes de abrir o app.
3. Abra "ABRIR Conservatorio Digital.html" com o Chrome ou o Edge.
4. No rodapé, clique em "Conectar teclado MIDI" e permita o acesso.
5. Clique em "Praticar", ou marque "Tocar livre" para tocar sem marcações e ver o nome dos acordes.

PARA TER O ÍCONE COM O LOGO: dê dois cliques em "CRIAR ATALHO com o logo.bat". O atalho aparece na área de trabalho e nesta pasta, e abre o app. Se o Windows mostrar um aviso de segurança, clique em "Mais informações" e "Executar assim mesmo". O arquivo só cria os atalhos. Se mudar a pasta de lugar, rode de novo.

Se o teclado não aparecer: feche outros programas de música que usem o teclado (no Windows, alguns ocupam a porta MIDI) e clique em conectar de novo.
Se o seu teclado já tem som próprio, desmarque "Som do app no MIDI".

Nesta versão, a busca de cifra por link e a leitura de PDF escaneado não funcionam, porque dependem do Claude. Digitar, colar e PDF com texto funcionam.
As músicas salvas aqui ficam separadas das que você salvou no app dentro do Claude.
A área Aulas precisa de internet para carregar o visual.
""")

shutil.make_archive(RAIZ+'dist/Conservatorio-Digital-Windows','zip',RAIZ+'dist','Conservatorio Digital')

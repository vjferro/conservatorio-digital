"""Monta a versão que abre direto do computador e o zip em dist/. Uso: python3 fonte/gerar-versao-local.py"""
import json,shutil,os,sys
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
open(R+'ABRIR Conservatorio Digital.html','w').write('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>Conservatório Digital</title><meta http-equiv="refresh" content="0;url=app/index.html"><body style="background:#070a10;color:#f1f5f9;font:16px system-ui;padding:40px">Abrindo o app. <a style="color:#fbbf24" href="app/index.html">Clique aqui se não abrir</a>.</body></html>')
open(R+'LEIA-ME.txt','w',encoding='utf-8-sig',newline='\r\n').write("""CONSERVATÓRIO DIGITAL: VERSÃO PARA WINDOWS (CHROME OU EDGE)

1. Clique com o botão direito no arquivo .zip e escolha "Extrair Tudo". Não abra o app de dentro do zip.
2. Ligue o teclado no USB antes de abrir o app.
3. Abra "ABRIR Conservatorio Digital.html" com o Chrome ou o Edge.
4. No rodapé, clique em "Conectar teclado MIDI" e permita o acesso.
5. Clique em "Praticar".

Se o teclado não aparecer: feche outros programas de música que usem o teclado (no Windows, alguns ocupam a porta MIDI) e clique em conectar de novo.
Se o seu teclado já tem som próprio, desmarque "Som do app no MIDI".

Nesta versão, a busca de cifra por link e a leitura de PDF escaneado não funcionam, porque dependem do Claude. Digitar, colar e PDF com texto funcionam.
As músicas salvas aqui ficam separadas das que você salvou no app dentro do Claude.
A área Aulas precisa de internet para carregar o visual.
""")

shutil.make_archive(RAIZ+'dist/Conservatorio-Digital-Windows','zip',RAIZ+'dist','Conservatorio Digital')

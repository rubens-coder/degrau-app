"""Gera site/conteudo/index.html: calendário do Instagram com artes, legendas e datas.
Feito para ser lido por pessoas e por assistentes de navegador (Claude no Chrome)."""
import html, json, os

def r(a, b): return [f"{a}-{i}" for i in range(1, b + 1)]

POSTS = [
 # (data, hora, tipo, arquivos, título, legenda)
 ("2026-11-29","20:00","Feed · carrossel · PUBLICAR HOJE (3º)", r("01-manifesto",5), "Manifesto",
  "Treino que sobe com você. 📈\nA DEGRAU nasceu para quem já começou e parou várias vezes. Aqui o treino respeita o seu nível, o seu tempo e o lugar onde você treina, e a cada 4 semanas sobe um degrau.\nAbertura: sábado, 12/12, às 9h.\n👉 Comenta LISTA para entrar na lista de fundadores.\n#UmPorVez #treinoonline #treinoemcasa"),
 ("2026-11-29","19:30","Feed · carrossel · PUBLICAR HOJE (2º)", r("02-como-funciona",6), "Como funciona",
  "Como funciona a DEGRAU, em 5 passos:\n1️⃣ Teste de nível\n2️⃣ Treino do seu degrau\n3️⃣ Vídeo de cada exercício\n4️⃣ Check-in semanal de 1 minuto\n5️⃣ Planilha nova a cada 4 semanas\nEm casa, na academia ou no hotel, de 20 a 45 minutos.\nComenta LISTA para ser avisado no lançamento 👇\n#UmPorVez #personalonline #treinoonline"),
 ("2026-12-03","18:30","Feed · carrossel", r("03-ciclo",5), "Ciclo de 4 semanas",
  "Fazer sempre o mesmo treino faz o corpo parar de responder.\nAqui cada ciclo tem 4 semanas: aprender, somar, desafiar e recuperar. Depois, degrau novo. É assim que você evolui sem estacionar e sem se machucar.\nSalva para lembrar 📌\n#UmPorVez #treinointeligente #periodizacao"),
 ("2026-12-04","18:30","Feed · carrossel", r("04-degraus",6), "Os 5 degraus",
  "Base, Ritmo, Força, Performance e Topo.\nVocê começa onde está e só sobe quando estiver pronto. Nada de começar forte demais e parar na segunda semana.\nEm qual degrau você acha que começa? Conta aqui 👇\n#UmPorVez #treinoemcasa #iniciantenotreino"),
 ("2026-12-05","18:30","Feed · imagem", ["05-frase"], "Frase",
  "Constância ganha de intensidade. Sempre.\nTrês treinos curtos por semana, todo mês, mudam mais que uma semana heroica e depois nada.\nDeixa um 🔁 se você concorda.\n#UmPorVez #constancia #treino"),
 ("2026-11-29","19:00","Feed · imagem · PUBLICAR HOJE (1º)", ["06-responsavel-tecnico"], "Quem está por trás",
  "Por trás de cada treino da DEGRAU tem um profissional de verdade: Eduardo Geremias Lopes, Profissional de Educação Física, CREF3/SC 009244, nosso responsável técnico.\nTodos os planos, exercícios e regras de evolução passam por ele.\nSábado, 12/12, às 9h, ele faz a live de abertura 🎥\n#UmPorVez #educacaofisica #personaltrainer"),
 ("2026-12-08","18:30","Feed · imagem", ["07-fundadores"], "50 vagas de fundador",
  "As primeiras 50 pessoas que entrarem na DEGRAU vão ter preço de fundador enquanto mantiverem a assinatura.\nAbertura: sábado, 12/12, às 9h. Comenta LISTA que eu te aviso antes de todo mundo. 🔔\n#UmPorVez #treinoonline #lancamento"),
 ("2026-12-09","18:30","Feed · imagem", ["08-desafio-sobe-21"], "Desafio Sobe 21",
  "21 dias de treino guiado, de graça, para começar 2027 subindo o primeiro degrau.\nComeça em 04/01. Comenta LISTA para participar 🙋\nMarca quem vai subir com você 👇\n#UmPorVez #desafio21dias #treinoemcasa #anonovo"),
 ("2026-12-10","18:30","Feed · imagem", ["09-em-breve"], "Em breve",
  "DEGRAU. Um por vez.\nTreino online que sobe com você, em casa, na academia ou no hotel.\nAbertura: sábado, 12/12, às 9h. Ative as notificações do perfil para não perder.\n#UmPorVez #embreve #treinoonline"),
 ("2026-12-11","12:30","Feed · imagem", ["L01-amanha"], "Amanhã a gente abre",
  "Amanhã a gente abre. 🚀\nSábado, às 9h, o Eduardo faz uma live de 20 minutos de treino junto e abre as 50 vagas da turma de fundadores da DEGRAU.\nFundador paga R$ 39,90/mês enquanto mantiver a assinatura. Depois da turma, o preço sobe.\nAtive as notificações do perfil para não perder. 🔔\n#UmPorVez #treinoonline #lancamento"),
 ("2026-12-11","18:00","Story (pelo celular)", ["S01-amanha-9h"], "Story: amanhã às 9h", "Adesivo: Contagem regressiva 'Abertura DEGRAU' para 12/12 às 9h."),
 ("2026-12-12","08:30","Story (pelo celular)", ["S02-live-agora"], "Story: live em 30 min", "Adesivo: Link para a live."),
 ("2026-12-12","09:30","Feed · carrossel", r("L02-abriu",4), "Abriu! (fixar no topo)",
  "Abriu! 💚 A turma de fundadores da DEGRAU está aberta.\nSão 50 vagas. Quem entra agora paga R$ 39,90/mês enquanto mantiver a assinatura.\nVocê recebe o treino do seu degrau, em casa, na academia ou no hotel, com vídeo de cada exercício, check-in semanal e planilha nova a cada 4 semanas, com responsável técnico CREF.\n👉 Link na bio: degrau.fit\nSem fidelidade. 7 dias de arrependimento.\n#UmPorVez #treinoonline #personalonline"),
 ("2026-12-12","09:30","Story (pelo celular)", ["S03-abriu"], "Story: abriu", "Adesivo: Link https://degrau.fit/app?utm_source=instagram&utm_campaign=lancamento&utm_content=abriu"),
 ("2026-12-13","10:00","Feed · carrossel", r("L03-duvidas",6), "5 dúvidas",
  "As 5 dúvidas que mais chegaram no direct, respondidas sem enrolação. 👇\nFicou outra? Pergunta aqui nos comentários.\nTurma de fundadores aberta: link na bio.\n#UmPorVez #treinoemcasa #duvidas"),
 ("2026-12-18","18:30","Feed · imagem", ["L04-ultimas-vagas"], "Últimas vagas",
  "Últimas vagas da turma de fundadores. ⏳\nQuando fechar, o preço de fundador não volta. Link na bio.\n#UmPorVez #ultimasvagas"),
 ("2026-12-21","09:00","Feed · imagem", ["L05-encerrado"], "Turma encerrada",
  "Turma de fundadores encerrada. Obrigado a quem subiu o primeiro degrau com a gente. 💚\nPróxima chance de começar: Desafio Sobe 21, grátis, a partir de 04/01. Link na bio para entrar na lista.\n#UmPorVez"),
 ("2026-12-22","18:30","Feed · carrossel", r("C1-festas",7), "Festas sem perder o ritmo",
  "Dá para passar as festas sem perder o ritmo, e sem culpa. 5 jeitos que funcionam 👇\nSalva para lembrar nos dias 24 e 31. 📌\nDesafio Sobe 21 começa em 04/01, grátis. Link na bio.\n#UmPorVez #festas #treinoemcasa"),
 ("2026-12-29","18:30","Feed · carrossel", r("C2-metas",6), "Meta de ano novo que dura",
  "A maioria das metas de ano novo morre em fevereiro. Não por falta de vontade, mas por meta errada.\n4 regras para a sua durar 👇\nQual é a sua meta de 2027? Conta aqui.\n#UmPorVez #metas2027 #constancia"),
 ("2027-01-02","10:00","Feed · carrossel", r("C3-desafio",6), "Desafio Sobe 21",
  "O Desafio Sobe 21 começa na segunda, 04/01. 21 dias de treino guiado, grátis, no app da DEGRAU.\nPara quem nunca treinou ou parou. Em casa, na academia ou no hotel.\nInscrição: link na bio. 🙋\n#UmPorVez #desafio21dias"),
 ("2027-01-03","10:00","Feed · carrossel", r("C4-checklist",6), "Checklist para amanhã",
  "Amanhã começa. Confere se está tudo pronto ✅\nMarca quem vai fazer com você 👇\n#UmPorVez #desafio21dias"),
]
STORIES_EXTRA = ["S04-restam-40","S04-restam-30","S04-restam-20","S04-restam-10","S04-restam-5","S05-ultimas-24h","S06-duvidas","S07-encerrado"]
DESTAQUES = ["D1-comece-aqui","D2-como-funciona","D3-quem-somos","D4-desafio","D5-duvidas","D6-resultados"]

def fmt(d):
    a, m, dd = d.split("-"); dias = ["seg","ter","qua","qui","sex","sáb","dom"]
    import datetime; w = datetime.date(int(a), int(m), int(dd)).weekday()
    return f"{dias[w]} {dd}/{m}"

def img(f): return f'<a href="/conteudo/img/{f}.jpg" download><img src="/conteudo/img/{f}.jpg" alt="{f}" loading="lazy"></a>'

POSTS.sort(key=lambda p: (p[0], p[1]))
cards = []
for i, (d, h, t, fs, tit, leg) in enumerate(POSTS, 1):
    cards.append(f'''<article class="post" id="post-{i}" data-data="{d}" data-hora="{h}" data-tipo="{html.escape(t)}">
  <header><span class="n">{i:02d}</span><b>{fmt(d)} · {h}</b><span class="tag">{html.escape(t)}</span><span class="tit">{html.escape(tit)}</span></header>
  <div class="imgs">{''.join(img(f) for f in fs)}</div>
  <p class="arq">Arquivos, nesta ordem: {', '.join(f + '.jpg' for f in fs)}</p>
  <div class="leg"><pre id="leg-{i}">{html.escape(leg)}</pre><button data-copy="leg-{i}">Copiar legenda</button></div>
</article>''')

page = f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>DEGRAU · calendário do Instagram</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
:root{{--lime:#C8F135;--graf:#15171C;--graf2:#1E2128;--line:#2A2E36;--off:#F5F5F0;--gray:#9AA0A8}}
*{{box-sizing:border-box;margin:0;padding:0}} body{{background:var(--graf);color:var(--off);font:15px/1.5 Inter,system-ui,sans-serif}}
.wrap{{max-width:1100px;margin:0 auto;padding:24px 16px 64px}} h1{{font-size:28px;margin-bottom:6px}} h2{{font-size:20px;margin:36px 0 12px}}
.muted{{color:var(--gray)}} .post{{min-width:0;overflow:hidden;background:var(--graf2);border:1px solid var(--line);border-radius:16px;padding:16px;margin:14px 0}}
.post header{{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}} .n{{color:var(--lime);font-weight:800}}
.tag{{background:#262A31;border-radius:6px;padding:2px 8px;font-size:12px}} .tit{{color:var(--gray)}}
.imgs{{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px}} .imgs img{{height:220px;border-radius:8px;display:block}}
.arq{{overflow-wrap:anywhere;font-size:12px;color:var(--gray);margin:8px 0}} .leg{{display:grid;gap:8px}}
pre{{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 Inter,system-ui,sans-serif;background:var(--graf);border:1px solid var(--line);border-radius:10px;padding:12px}}
button{{justify-self:start;background:var(--lime);color:var(--graf);border:0;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer}}
ol{{margin:8px 0 0 20px;overflow-wrap:anywhere}} .grid{{max-width:100%}} .grid{{display:flex;flex-wrap:wrap;gap:8px}} .grid img{{height:200px;border-radius:8px}} .dl{{display:inline-block;background:var(--lime);color:var(--graf);font-weight:700;text-decoration:none;border-radius:999px;padding:10px 16px;margin:4px 8px 4px 0}} .box{{background:var(--graf2);border:1px solid var(--lime);border-radius:14px;padding:16px}} .box p{{margin:6px 0}} .box ul{{margin:6px 0 6px 20px}}
</style></head><body><div class="wrap">
<h1>DEGRAU · calendário do Instagram (@degrau.fit)</h1>
<p class="muted">Página interna (não aparece no Google). Cada bloco tem data, horário, tipo, as imagens na ordem certa e a legenda pronta. Clique numa imagem para baixar.</p>
<h2 id="assistente">Instruções para o assistente (Claude no Chrome)</h2>
<div class="box">
<p><b>Contexto:</b> DEGRAU (@degrau.fit) é uma marca de treino online por assinatura. Lema: "DEGRAU · um por vez." Site: https://degrau.fit. Responsável técnico: Eduardo Geremias Lopes, CREF3/SC 009244. Abertura das vendas: sábado, 12/12, às 9h. Desafio grátis "Sobe 21": 04/01.</p>
<p><b>Fonte única:</b> esta página. Use exatamente as imagens (na ordem indicada) e as legendas de cada bloco. Não invente nem reescreva textos.</p>
<p><b>Como publicar agora:</b> instagram.com → Criar → Postagem → imagens na ordem → formato 4:5 → colar a legenda → Compartilhar.</p>
<p><b>Como agendar:</b> business.facebook.com → Planner (conta degrau.fit) → Create post → só Instagram @degrau.fit → imagens → legenda → Schedule na data e hora do bloco. Pule os blocos "Story (pelo celular)".</p>
<p><b>Regras:</b></p>
<ul>
<li>Antes de clicar em "Compartilhar" ou "Agendar", mostre a prévia e espere o OK do Rubens.</li>
<li>Para escolher arquivos no computador, avise: o Rubens seleciona.</li>
<li>Não crie anúncios, não impulsione posts e não gaste dinheiro.</li>
<li>Não responda direct nem comentário sem mostrar antes.</li>
<li>Nunca prometa quilos ou prazos e nunca dê orientação de saúde ou dieta.</li>
<li>Não altere textos técnicos (exercícios, saúde, CREF) nem configurações, senha ou pagamento da conta.</li>
<li>Se algo der erro ou for diferente do esperado, pare e avise.</li>
<li>Ao terminar cada bloco, diga "Publicado: bloco X" ou "Agendado: bloco X".</li>
</ul>
<p><b>Se perder o contexto:</b> volte a esta página e continue do próximo bloco que ainda não foi publicado ou agendado.</p>
</div>
<h2>Hoje (29/11)</h2>
<p><a class="dl" href="/conteudo/degrau-posts-hoje.zip" download>⬇ Baixar as imagens de hoje (.zip)</a> <a class="dl" href="/conteudo/degrau-todas-as-artes.zip" download>⬇ Baixar todas as artes (.zip)</a></p>
<p>Publicar agora, nesta ordem, pelo instagram.com ou pelo app: <b>1º Quem está por trás</b>, <b>2º Como funciona</b>, <b>3º Manifesto</b>. O último publicado fica no topo da grade.</p>
<h2>Instruções para agendar (Meta Business Suite)</h2>
<ol>
<li>Abra business.facebook.com → Planner, conta @degrau.fit.</li>
<li>Para cada bloco "Feed": Create post → Post to: só Instagram @degrau.fit → Add photo com os arquivos na ordem indicada → cole a legenda → Schedule na data e hora do bloco.</li>
<li>Blocos "Story (pelo celular)" não são agendados aqui: publique pelo app do Instagram na hora indicada, com o adesivo descrito.</li>
<li>Não altere textos técnicos sem o responsável técnico (Eduardo Geremias Lopes, CREF3/SC 009244).</li>
</ol>
<h2>Posts e Stories</h2>
{''.join(cards)}
<h2>Stories de contagem (usar conforme as vagas)</h2>
<div class="grid">{''.join(img(f) for f in STORIES_EXTRA)}</div>
<h2>Capas dos destaques (só pelo celular)</h2>
<div class="grid">{''.join(img(f) for f in DESTAQUES)}</div>
<script type="application/json" id="dados">{json.dumps([dict(data=d, hora=h, tipo=t, arquivos=[f + ".jpg" for f in fs], titulo=tit, legenda=leg) for d, h, t, fs, tit, leg in POSTS], ensure_ascii=False)}</script>
</div>
<script>document.addEventListener('click',function(e){{var id=e.target.getAttribute('data-copy');if(!id)return;navigator.clipboard.writeText(document.getElementById(id).textContent);e.target.textContent='Copiado ✔';setTimeout(function(){{e.target.textContent='Copiar legenda'}},1500)}});</script>
</body></html>'''
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "conteudo", "index.html")
open(out, "w").write(page)
print("ok", len(POSTS), "blocos")

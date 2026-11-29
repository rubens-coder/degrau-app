"""Gera supabase/migrations/007_seed_degrau1.sql: exercícios e planilhas do Degrau 1 · Ciclo 1.
Rascunho elaborado pela equipe; NADA aparece para o aluno até o Eduardo aprovar no painel."""
import json

EX = [
 ("agachamento_cadeira","Agachamento até a cadeira","Coxas e glúteos",
  ["Fique de pé na frente da cadeira, pés na largura dos ombros, pontas levemente para fora.","Leve o quadril para trás como se fosse sentar, peito aberto.","Encoste de leve o bumbum na cadeira, sem sentar.","Suba empurrando o chão com o pé inteiro."],
  "Joelhos caindo para dentro; calcanhar saindo do chão.","Sentar de verdade e levantar.","Agachamento livre com 2 s de pausa embaixo.","O bumbum só beija o assento."),
 ("dobradica_quadril","Dobradiça de quadril","Parte de trás da coxa, glúteos e lombar",
  ["Em pé, mãos na cintura, joelhos levemente dobrados.","Leve o quadril para trás e incline o tronco com as costas retas.","Volte empurrando o quadril para a frente e apertando o glúteo."],
  "Arredondar as costas.","Encostando o bumbum numa parede atrás.","Em uma perna, com apoio leve.","Pense em fechar uma gaveta com o bumbum."),
 ("ponte_gluteo","Ponte de glúteo","Glúteos e parte de trás da coxa",
  ["Deite de barriga para cima, joelhos dobrados, pés no chão.","Aperte o glúteo e suba o quadril até alinhar ombros e joelhos.","Segure 1 s e desça devagar."],
  "Arquear a lombar.","Subir menos.","Em uma perna só.","Aperte o glúteo antes de subir."),
 ("passada_tras","Passada para trás com apoio","Coxas, glúteos e equilíbrio",
  ["Em pé ao lado da cadeira ou parede, com uma mão apoiada.","Dê um passo grande para trás e desça até perto de 90° nos joelhos.","Volte empurrando com a perna da frente. Termine um lado e troque."],
  "Joelho da frente caindo para dentro.","Descer só até a metade.","Alternada, sem apoio.","O peso fica no calcanhar da perna da frente."),
 ("panturrilha","Elevação de panturrilha","Panturrilhas e tornozelos",
  ["Em pé, mãos apoiadas na parede.","Suba na ponta dos pés o mais alto que conseguir.","Segure 1 s e desça devagar."],
  "Subir com impulso.","Subir menos.","Em uma perna, na beira de um degrau.","Sobe rápido, desce contando até três."),
 ("flexao_inclinada","Flexão inclinada","Peito, ombros, tríceps e abdômen",
  ["Mãos na parede, pia ou mesa firme, um pouco mais abertas que os ombros.","Corpo reto como uma prancha.","Dobre os cotovelos levando o peito perto do apoio e empurre de volta."],
  "Quadril caindo; cotovelos muito abertos.","Na parede.","Joelhos no chão, depois completa.","O corpo é uma tábua da cabeça ao pé."),
 ("superman_y","Superman em Y","Costas, ombros e postura",
  ["Deite de barriga para baixo, braços à frente em Y, polegares para cima.","Tire braços e peito um pouco do chão, olhando para o chão.","Segure 2 s e desça devagar."],
  "Jogar a cabeça para trás.","Subir só os braços.","Alternando Y e T.","Olhe para o chão; quem sobe é o peito."),
 ("abducao_quadril","Abdução de quadril deitado","Lateral do glúteo (protege joelho e quadril)",
  ["Deite de lado, perna de baixo dobrada, a de cima esticada.","Suba a perna de cima um pouco acima do quadril, ponta do pé para a frente.","Desça devagar."],
  "Girar o pé para cima.","Amplitude menor.","Sem encostar a perna entre as repetições.","A ponta do pé olha para a frente."),
 ("prancha_joelhos","Prancha com joelhos","Abdômen e tronco",
  ["Antebraços no chão, cotovelos sob os ombros.","Joelhos apoiados; linha reta da cabeça aos joelhos.","Contraia abdômen e glúteo e respire."],
  "Quadril alto ou caído; prender a respiração.","Menos tempo.","Prancha completa, apoiada nos pés.","Aperte o abdômen e respire."),
 ("dead_bug","Dead bug","Abdômen profundo e controle da lombar",
  ["Barriga para cima, braços para o teto, quadril e joelhos a 90°.","Encoste a lombar no chão.","Estique um braço e a perna oposta devagar, volte e troque."],
  "A lombar sai do chão.","Mexer só as pernas.","3 s para estender.","A lombar fica colada no chão."),
 ("perdigueiro","Perdigueiro","Lombar, glúteos e equilíbrio",
  ["Quatro apoios: mãos sob os ombros, joelhos sob o quadril.","Estique um braço e a perna oposta na linha do tronco.","Segure 2 s, volte e troque."],
  "Girar o quadril.","Só a perna ou só o braço.","5 s em cima.","Imagine um copo d'água nas costas."),
 ("marcha","Marcha estacionária rápida","Coração e fôlego (sem impacto)",
  ["Marche no lugar subindo bem os joelhos.","Mexa os braços no ritmo."],
  None,"Mais devagar.","Polichinelo sem salto.","Sem impacto também acelera o coração."),
 ("polichinelo_sem_salto","Polichinelo sem salto","Coração e fôlego (sem impacto)",
  ["Abra uma perna para o lado enquanto sobe os braços.","Volte e troque de lado."],
  None,"Só braços.","Polichinelo com salto, se não houver dor no joelho.","Ritmo constante, respiração solta."),
 ("leg_press","Leg press","Coxas e glúteos",
  ["Costas inteiras no encosto, pés na largura do quadril no meio da plataforma.","Desça até os joelhos perto de 90°.","Empurre com o pé inteiro, sem travar o joelho no final."],
  "Tirar o quadril do banco; travar o joelho.","Menos carga e amplitude.","Pausa de 1 s embaixo.","Quem empurra é o calcanhar."),
 ("supino_halteres","Supino com halteres","Peito, ombros e tríceps",
  ["Deitado no banco, halteres na linha do peito.","Empurre para cima sem bater os halteres.","Desça em 2 s até os cotovelos um pouco abaixo do banco."],
  "Cotovelos muito abertos (90°).","Halteres mais leves.","Descida em 3 s.","Cotovelos a 45° do corpo."),
 ("remada_baixa","Remada baixa na máquina","Costas e bíceps",
  ["Sentado, peito aberto, braços esticados.","Puxe levando os cotovelos para trás, junto do corpo.","Aperte as escápulas 1 s e volte devagar."],
  "Balançar o tronco para puxar.","Menos carga.","Pausa de 2 s com as escápulas fechadas.","Puxe com os cotovelos, não com as mãos."),
 ("cadeira_flexora","Cadeira flexora","Parte de trás da coxa",
  ["Ajuste o rolo acima do calcanhar.","Dobre os joelhos trazendo o rolo para baixo.","Volte devagar."],
  "Tirar o quadril do banco.","Menos carga.","Volta em 3 s.","Volta controlada vale mais que carga."),
 ("agachamento_goblet","Agachamento goblet","Coxas, glúteos e tronco",
  ["Segure um halter junto ao peito.","Agache levando o quadril para trás e para baixo.","Suba empurrando o chão."],
  "Joelhos para dentro; costas arredondando.","Até um banco.","Pausa de 2 s embaixo.","Cotovelos entre os joelhos."),
 ("puxada_frontal","Puxada frontal","Costas e bíceps",
  ["Mãos um pouco mais abertas que os ombros.","Puxe a barra até a parte de cima do peito.","Volte devagar até esticar os braços."],
  "Puxar atrás da nuca; jogar o corpo para trás.","Menos carga.","Volta em 3 s.","Peito vai ao encontro da barra."),
 ("desenvolvimento_halteres","Desenvolvimento com halteres sentado","Ombros e tríceps",
  ["Sentado com encosto, halteres na altura das orelhas.","Empurre para cima sem bater os halteres.","Desça até a altura das orelhas."],
  "Arquear a lombar.","Halteres mais leves.","Descida em 3 s.","Costelas para baixo, abdômen firme."),
 ("elevacao_pelvica","Elevação pélvica","Glúteos",
  ["Costas apoiadas no banco, pés no chão, peso no quadril (anilha ou halter).","Suba o quadril até alinhar com os joelhos.","Segure 1 s e desça."],
  "Hiperestender a lombar.","Sem peso.","Pausa de 3 s em cima.","Queixo levemente para baixo."),
 ("prancha","Prancha","Abdômen e tronco",
  ["Antebraços no chão, cotovelos sob os ombros, apoio nos pés.","Linha reta da cabeça aos calcanhares.","Contraia abdômen e glúteo e respire."],
  "Quadril alto ou caído.","Com joelhos no chão.","Mais tempo.","Respire; não prenda o ar."),
]

def it(ex, series, reps, desc): return {"ex": ex, "series": series, "reps": reps, "descanso": desc}

def casa(semana):
    s = {1:(2,0),2:(3,0),3:(3,1),4:(2,0)}[semana]
    n, up = s
    A = [it("agachamento_cadeira",n,"12" if up else "10",60), it("flexao_inclinada",n,"10" if up else "8",60),
         it("ponte_gluteo",n,"15" if up else "12",45), it("superman_y",n,"10" if up else "8",45),
         it("prancha_joelhos",n,"30s" if up else "20s",30)]
    B = [it("passada_tras",n,("8" if up else "6")+" cada lado",60), it("dobradica_quadril",n,"12" if up else "10",45),
         it("abducao_quadril",n,("12" if up else "10")+" cada lado",30), it("panturrilha",n,"15" if up else "12",30),
         it("dead_bug",n,("8" if up else "6")+" cada lado",30), it("perdigueiro",n,("8" if up else "6")+" cada lado",30)]
    rod = {1:3,2:4,3:5,4:3}[semana]
    return (A, {"ex":"marcha","rodadas":rod,"trabalho":"30s","pausa":"30s"}), (B, {"ex":"polichinelo_sem_salto","rodadas":rod,"trabalho":"30s","pausa":"30s"})

def academia(semana):
    n = {1:2,2:3,3:3,4:2}[semana]; reps = {1:"10-12",2:"10-12",3:"10-12",4:"10"}[semana]
    A = [it("leg_press",n,reps,90), it("supino_halteres",n,reps,90), it("remada_baixa",n,reps,90),
         it("cadeira_flexora",n,"12-15",60), it("prancha",n,"30s",45)]
    B = [it("agachamento_goblet",n,reps,90), it("puxada_frontal",n,reps,90), it("desenvolvimento_halteres",n,reps,90),
         it("elevacao_pelvica",n,"12",60), it("dead_bug",n,"10 cada lado",45)]
    return (A, None), (B, None)

def q(v): return "null" if v is None else "'" + str(v).replace("'", "''") + "'"
def arr(a): return "array[" + ",".join(q(x) for x in a) + "]::text[]"

out = ["-- DEGRAU · 007 · Exercícios e planilhas do Degrau 1 · Ciclo 1 (RASCUNHO: aguardam aprovação do Eduardo)",
       "insert into public.exercicios (codigo,nome,trabalha,passos,erro_comum,mais_facil,mais_dificil,dica,ordem) values"]
rows = []
for i,(c,n,t,p,e,f,d,dica) in enumerate(EX, 1):
    rows.append(f"({q(c)},{q(n)},{q(t)},{arr(p)},{q(e)},{q(f)},{q(d)},{q(dica)},{i})")
out.append(",\n".join(rows))
out.append("on conflict (codigo) do update set nome=excluded.nome, trabalha=excluded.trabalha, passos=excluded.passos, erro_comum=excluded.erro_comum, mais_facil=excluded.mais_facil, mais_dificil=excluded.mais_dificil, dica=excluded.dica, ordem=excluded.ordem;")
out.append("insert into public.modelos_treino (degrau,ciclo,local,treino,semana,itens,finalizador) values")
rows = []
for local, fn in (("casa",casa),("hotel",casa),("academia",academia)):
    for sem in (1,2,3,4):
        (A,fa),(B,fb) = fn(sem)
        for t,(itens,fin) in (("A",(A,fa)),("B",(B,fb))):
            rows.append(f"(1,1,{q(local)},{q(t)},{sem},{q(json.dumps(itens,ensure_ascii=False))}::jsonb,{q(json.dumps(fin,ensure_ascii=False)) + '::jsonb' if fin else 'null'})")
out.append(",\n".join(rows))
out.append("on conflict (degrau,ciclo,local,treino,semana,versao) do nothing;")
open("supabase/migrations/007_seed_degrau1.sql","w").write("\n".join(out) + "\n")
print(len(rows), "modelos")

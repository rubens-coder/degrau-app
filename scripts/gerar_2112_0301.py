"""Carrosséis do período 21/12/2026 a 03/01/2027.
Uso: DEGRAU_OUT=pasta python3 scripts/gerar_2112_0301.py"""
import os
import degrau_arte as A
from degrau_arte import slide

os.makedirs(A.OUT, exist_ok=True)

def carrossel(prefixo, capa, telas, cta, capa_clara=False):
    total = len(telas) + 2
    slide(f"{prefixo}-1.png", capa[0], capa[1], dark=not capa_clara, tsize=124, page=f"1/{total}")
    for i, (t, b) in enumerate(telas, start=2):
        slide(f"{prefixo}-{i}.png", t, b, page=f"{i}/{total}", kicker=f"{i-1}", tsize=112)
    slide(f"{prefixo}-{total}.png", cta[0], cta[1], dark=False, tsize=118, page=f"{total}/{total}")

carrossel("C1-festas",
  ("Festas sem perder o *ritmo*", "5 jeitos de chegar em janeiro sem recomeçar do zero. Arrasta →"),
  [("Treino curto *vale*", "15 a 20 minutos mantêm o hábito vivo. Feito vale mais que perfeito."),
   ("Marque *antes*", "Coloque o treino na agenda antes da festa, não depois. De manhã costuma funcionar melhor."),
   ("Viajou? *Hotel*", "Um quarto basta: agachamento, flexão na cama, ponte e prancha. No app, botão \"Estou viajando\"."),
   ("Caminhe *depois*", "Depois das refeições grandes, 10 a 15 minutos de caminhada leve com a família."),
   ("Não *compense*", "Exagerou? Não precisa de treino dobrado nem de castigo. No dia seguinte, siga o plano normal.")],
  ("Janeiro começa no *degrau 1*", "Desafio Sobe 21, grátis, a partir de 04/01. Link na bio."))

carrossel("C2-metas",
  ("Meta de ano novo que *dura*", "4 regras para não desistir em fevereiro. Arrasta →", ),
  [("Meta de *processo*", "Troque \"emagrecer 10 kg\" por \"treinar 3 vezes por semana\". Você controla o que faz, não a balança."),
   ("Comece *menor*", "Comece com menos do que acha que deveria. Sobrou energia? Ótimo, é sinal de que vai durar."),
   ("Regra dos *2 dias*", "Pode perder um treino. Nunca dois seguidos."),
   ("Meça *mais*", "Cintura, carga, fôlego, disposição, roupa. A balança é só um dos números.")],
  ("2027, *um por vez.*", "Comece pelo Desafio Sobe 21, grátis, em 04/01. Link na bio."), capa_clara=True)

carrossel("C3-desafio",
  ("Desafio *Sobe 21*", "21 dias, grátis, para começar 2027 no primeiro degrau. Arrasta →"),
  [("O *que* é", "21 dias de treino guiado no app da DEGRAU, com vídeo de cada exercício."),
   ("Para *quem*", "Para quem nunca treinou ou parou. Em casa, na academia ou no hotel."),
   ("Como *funciona*", "3 treinos por semana, de 20 a 30 minutos, e um check-in de 1 minuto no fim da semana."),
   ("Junto é *melhor*", "Ranking de constância, lives de treino junto com o Eduardo e a comunidade #UmPorVez.")],
  ("Começa *04/01*", "Inscrição grátis: degrau.fit (link na bio). Responsável técnico: CREF3/SC 009244."))

carrossel("C4-checklist",
  ("Checklist para *amanhã*", "O Desafio Sobe 21 começa amanhã. Confere aí →"),
  [("Conta *criada*", "Crie a conta no app e faça o teste de nível hoje. Leva 3 minutos."),
   ("Espaço *livre*", "Um espaço de 2 x 2 metros e uma cadeira firme, encostada na parede."),
   ("Horário *marcado*", "Coloque os 3 treinos da semana na agenda, como uma reunião."),
   ("Tudo *separado*", "Roupa confortável, tênis ou colchonete, e a garrafa de água por perto.")],
  ("Amanhã a gente *sobe*", "Marca quem vai fazer o desafio com você. Link na bio."))

print(sorted(f for f in os.listdir(A.OUT) if f.startswith("C")))

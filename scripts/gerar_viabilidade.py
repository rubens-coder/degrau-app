# Gera degrau-viabilidade.xlsx com fórmulas (openpyxl)
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter as L

OUT = sys.argv[1]
wb = Workbook()

BRL = '"R$" #,##0.00;[Red]-"R$" #,##0.00'
BRL0 = '"R$" #,##0;[Red]-"R$" #,##0'
PCT = '0.0%;[Red]-0.0%'
PCT2 = '0.00%'
NUM = '#,##0.0'
INT = '#,##0'
F_IN = Font(color="1F4E9A", bold=True)
FILL_IN = PatternFill("solid", fgColor="FFF6D5")
FILL_H = PatternFill("solid", fgColor="1E2A38")
F_H = Font(color="FFFFFF", bold=True)
FILL_S = PatternFill("solid", fgColor="E8EEF5")
F_B = Font(bold=True)
F_T = Font(bold=True, size=14)
F_NOTE = Font(italic=True, color="666666", size=9)
RED_FILL = PatternFill("solid", fgColor="F8D7DA")
RED_FONT = Font(color="9C0006", bold=True)
GREEN_FILL = PatternFill("solid", fgColor="D4EDDA")
thin = Side(style="thin", color="CCCCCC")
BOX = Border(top=thin, bottom=thin, left=thin, right=thin)


def name(n, ref):
    wb.defined_names[n] = DefinedName(n, attr_text=ref)


def header(ws, row, cols, start=1):
    for i, c in enumerate(cols):
        cell = ws.cell(row=row, column=start + i, value=c)
        cell.fill = FILL_H
        cell.font = F_H
        cell.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")


def red_neg(ws, rng):
    ws.conditional_formatting.add(rng, CellIsRule(operator="lessThan", formula=["0"], fill=RED_FILL, font=RED_FONT))


# =====================================================================
# PREMISSAS
# =====================================================================
P = wb.active
P.title = "Premissas"
P.column_dimensions["A"].width = 3
P.column_dimensions["B"].width = 58
P.column_dimensions["C"].width = 16
P.column_dimensions["D"].width = 90
P["B1"] = "DEGRAU FIT · Premissas (células amarelas são editáveis)"
P["B1"].font = F_T
P["B2"] = ("Operação na G3 Serviços (CNPJ 25.064.723/0001-85, futura ZZYON DO BRASIL LTDA.), já no Lucro Presumido. "
           "Simples Nacional VEDADO (sócia é pessoa jurídica, LC 123 art. 3º §4º I) — aparece só como referência. "
           "Valores marcados 'estimativa' ou 'não confirmado' precisam de conferência.")
P["B2"].alignment = Alignment(wrap_text=True)
P.merge_cells("B2:D2")
P.row_dimensions[2].height = 45

row = 4
R = {}  # nome -> endereço absoluto


def sec(title):
    global row
    row += 1
    c = P.cell(row=row, column=2, value=title)
    c.font = F_B
    c.fill = FILL_S
    P.cell(row=row, column=3).fill = FILL_S
    P.cell(row=row, column=4).fill = FILL_S
    row += 1


def par(n, label, val, fmt, note="", inp=True):
    global row
    P.cell(row=row, column=2, value=label)
    c = P.cell(row=row, column=3, value=val)
    c.number_format = fmt
    if inp:
        c.font = F_IN
        c.fill = FILL_IN
    c.border = BOX
    d = P.cell(row=row, column=4, value=note)
    d.font = F_NOTE
    d.alignment = Alignment(wrap_text=True)
    ref = f"Premissas!$C${row}"
    R[n] = ref
    name(n, ref)
    row += 1


sec("1. Equipe")
par("p_h_edu", "Hora do Eduardo (CREF, responsável técnico)", 150, BRL, "Hoje R$ 150; será negociada.")
par("p_enc_edu", "Encargos sobre o pagamento ao Eduardo", 0, PCT, "0% se ele emitir nota pela empresa dele. Se for RPA (autônomo PF), usar 20% (INSS patronal). Contador confirma.")
par("p_h_form", "Hora do formando de educação física (cenário base)", 40, BRL, "Cenários pedidos: R$ 25, 40 e 60. Ver aba 'Por aluno' (bloco Formando) para o máximo que dá para pagar.")
par("p_enc_form", "Encargos sobre o formando", 0, PCT, "0% para bolsa de estágio (Lei 11.788; exige seguro, termo com a faculdade e supervisão do Eduardo). Se for CLT, usar ~70%. Advogado/contador confirmam.")
par("p_h_atd", "Hora da pessoa que responde as dúvidas (WhatsApp, 24h)", 30, BRL, "Estimativa. Pode ser um formando. Decisão do Rubens: resposta em até 24h por uma pessoa, pela plataforma via WhatsApp Business Platform.")
par("p_enc_atd", "Encargos sobre a pessoa do atendimento", 0, PCT, "0% se estágio/PJ; ~70% se CLT.")
par("p_atd_min_h", "Horas mínimas por mês do atendimento (para cumprir 24h todo dia)", 20, NUM, "Piso de horas pago mesmo com poucos alunos (ex.: 1h por dia útil). Estimativa.")
par("p_edu_fixo", "Fixo mensal do Eduardo", 0, BRL, "SCP minutada (DGR-SCP-2026-001): sem fixo; ele recebe 10% do resultado. Deixe 0 se mantiver assim.")
par("p_scp_pct", "Participação do Eduardo no resultado (SCP)", 0.10, PCT, "10% do resultado positivo do mês, minuta da SCP. A conta aqui aplica sobre o resultado após tributos (contador confirma a base).")
par("p_scp_teto", "Teto mensal da participação do Eduardo", 10000, BRL, "Minuta da SCP: até R$ 10 mil por mês.")
par("p_edu_cap_h", "Capacidade do Eduardo (horas/mês para a DEGRAU)", 60, NUM, "Estimativa para checar capacidade na aba 'Mensal'.")

sec("2. Meios de pagamento (Asaas, tabela padrão)")
par("p_card_share", "Parte das cobranças no cartão de crédito", 0.70, PCT, "O resto em Pix. Estimativa.")
par("p_card_pct", "Asaas cartão à vista: percentual", 0.0299, PCT2, "asaas.com/precos-e-taxas (consultado 30/11/2026): 2,99% + R$ 0,49 à vista; 3,49% em 7 a 12 parcelas. Taxa do contrato pode ser diferente.")
par("p_card_fix", "Asaas cartão à vista: valor fixo por cobrança", 0.49, BRL, "Idem.")
par("p_pix_fix", "Asaas Pix/boleto: por cobrança recebida", 1.99, BRL, "R$ 0,99 nos 3 primeiros meses (promoção). Usado o valor cheio.")
par("p_antecip", "Antecipa os recebíveis do cartão? (1 = sim, 0 = não)", 0, INT, "Cartão cai em 32 dias. Antecipar custa ~1,25% ao mês (análise de crédito).")
par("p_antecip_pct", "Custo da antecipação (por mês antecipado)", 0.0125, PCT2, "asaas.com/precos-e-taxas.")

sec("3. Lojas de aplicativo (quando houver app na loja, ~mar/2027)")
par("p_ios_share", "Parte dos alunos da loja que vêm do iPhone", 0.45, PCT, "Estimativa (Android é maioria no Brasil).")
par("p_apple_fee", "Apple: comissão total na assinatura (Brasil)", 0.15, PCT, "Termos do Brasil desde 18/06/2026 (acordo CADE): 10% de comissão (pequena empresa/assinatura) + 5% de processamento = 15%. Padrão: 21% + 5% = 26%. Fontes: apple.com/newsroom/2026/06; 9to5mac 18/06/2026.")
par("p_google_fee", "Google Play: comissão em assinatura", 0.15, PCT, "15% em assinaturas é a regra conhecida; novas taxas para o Brasil NÃO confirmadas (mobiletime 04/03/2026 diz que Brasil/LatAm ainda não divulgados).")
par("p_loja_acresc", "Acréscimo de preço quando a venda é pela loja", 0, PCT, "0% = mesmo preço do site. Para empatar a comissão de 15%, usar ~17,6%.")
par("p_loja_share", "Parte dos alunos que assina pela loja (aba Mensal)", 0, PCT, "0% até o app ir para as lojas. Testar 20% a 30% em 2027.")

sec("4. WhatsApp Business Platform (API oficial da Meta, número próprio)")
par("p_wa_serv", "Mensagem de serviço (resposta ao aluno)", 0.035, '"R$" #,##0.0000', "R$ 0,035 por mensagem, 1.000 grátis por mês por número (tabela em R$ desde 01/10/2026, segundo provedores: autoatende.app.br, startmessaging.com, l5.com.br). NÃO confirmado na página oficial da Meta. Conta conservadora: cobra todas.")
par("p_wa_util", "Mensagem de utilidade (lembrete de check-in, aviso)", 0.035, '"R$" #,##0.0000', "Idem (US$ 0,0068 na tabela em dólar).")
par("p_wa_mkt", "Mensagem de marketing", 0.3217, '"R$" #,##0.0000', "Idem (US$ 0,0625). Usar pouco: custa ~10x a de serviço.")
par("p_wa_bsp", "Plataforma/BSP do WhatsApp (R$/mês)", 0, BRL, "0 se a DEGRAU usar a Cloud API direto na plataforma. Com BSP, R$ 100 a 400/mês (estimativa).")

sec("5. Tributos · parâmetros")
par("p_fat_ref", "Faturamento mensal de referência (para alíquota efetiva)", 30000, BRL, "Usado para calcular a alíquota efetiva do Simples e o adicional do IRPJ no Presumido.")
par("p_simples_anexo", "Simples (referência): anexo 3 ou 5", 5, INT, "CNAE 9313-1/00 = Anexo III se Fator R ≥ 28%, senão Anexo V. Sem folha (Eduardo por SCP, formandos estagiários), o Fator R fica abaixo de 28% → Anexo V.")
par("p_iss", "ISS de Joinville (item 6.04 da LC 116)", 0.05, PCT2, "NÃO confirmado para o item 6.04. Usado o teto de 5% (conservador). Se for 2% ou 3%, a sobra sobe 2 a 3 pontos da receita. Conferir na LC 155/2003 de Joinville.")
par("p_presun", "Presunção do lucro (serviços)", 0.32, PCT, "Lei 9.249/95. LC 224/2025: +10% na presunção só sobre a receita anual acima de R$ 5 mi (considera a receita TOTAL da G3).")
par("p_irpj", "IRPJ", 0.15, PCT, "")
par("p_ir_adic", "Adicional do IRPJ (sobre lucro acima de R$ 20 mil/mês)", 0.10, PCT, "")
par("p_csll", "CSLL", 0.09, PCT, "")
par("p_pis_cum", "PIS cumulativo (Presumido)", 0.0065, PCT2, "")
par("p_cof_cum", "COFINS cumulativa (Presumido)", 0.03, PCT2, "")
par("p_pis_nc", "PIS não cumulativo (Real)", 0.0165, PCT2, "")
par("p_cof_nc", "COFINS não cumulativa (Real)", 0.076, PCT2, "")
par("p_base_cred", "Compras que geram crédito (% da receita)", 0.15, PCT, "Estimativa: ferramentas, local, uniformes, parte do marketing. Crédito de PIS/COFINS em serviço é restrito; com CBS (2027) o crédito fica amplo. Contador confirma.")
par("p_cbs", "CBS 2027 (estimativa)", 0.088, PCT2, "Alíquota de referência ainda não fixada pelo Senado; ~8,8% é a estimativa usada no mercado. Substitui PIS/COFINS em 2027, em todos os regimes (exceto Simples).")
par("p_ibs", "IBS 2027 (teste)", 0.001, PCT2, "0,1% em 2027 e 2028 (EC 132/LC 214). O ISS só cai a partir de 2029.")
par("p_red_ef", "Redução de IBS/CBS para educação física (LC 214, art. 127)", 0, PCT, "LC 214 art. 127 lista profissionais de educação física (redução de 30%), mas para pessoa jurídica há condições (sociedade de profissionais, fiscalização do conselho). G3 é LTDA de sócia PJ: provavelmente NÃO se aplica. Use 30% só se o contador confirmar.")
par("p_margem_reg", "Margem operacional antes de TODOS os tributos, usada na aba Regimes (% da receita)", 0.30, PCT, "Lucro real esperado (antes dos tributos sobre o lucro). A aba 'Mensal' mostra a margem dos cenários.")
par("p_contador_real", "Custo extra de contador no Lucro Real (R$/mês)", 600, BRL, "Estimativa. Real exige escrituração completa e apuração do LALUR.")
par("p_regime", "Regime usado nas abas Mensal e Ganha-ganha (1 a 5)", 2, INT, "1 Simples (ref.) · 2 Presumido 2026 · 3 Real 2026 · 4 Presumido 2027 (CBS) · 5 Real 2027 (CBS)")

sec("6. Aquisição, cancelamento e meta")
par("p_cac", "CAC: custo para conquistar 1 aluno pagante (Meta Ads)", 150, BRL, "ESTIMATIVA. CPL de academia no Meta: R$ 50 a 200 (Rework citando WordStream 2024); CPM Brasil ~US$ 3,46 (SuperAds, 2025-26). Medir no próprio funil após o lançamento.")
par("p_meta_margem", "Meta de margem (aba Preço mínimo)", 0.30, PCT, "")
par("p_n_ref", "Nº de alunos para ratear custos fixos (aba Preço mínimo)", 300, INT, "Meta de mai/2027 do plano.")
par("p_cambio", "Câmbio US$ → R$ (com IOF de cartão internacional)", 5.60, BRL, "Estimativa: ~R$ 5,40 + IOF 3,5%.")

sec("7. Custos fixos mensais")
fix_start = row
par("c_supabase", "Supabase Pro (US$ 25)", "=25*p_cambio", BRL, "supabase.com/pricing (2026): US$ 25/mês; uso extra cobra à parte.", inp=False)
par("c_vercel", "Vercel Pro (US$ 20 por usuário)", "=20*p_cambio", BRL, "vercel.com/pricing (2026).", inp=False)
par("c_video", "Vídeos (Bunny Stream) — estimativa", "=15*p_cambio", BRL, "Estimativa de armazenamento + entrega no início.", inp=False)
par("c_email", "E-mail transacional (Resend) e e-mail corporativo", 140, BRL, "Estimativa: Resend Pro ~US$ 20 + caixa de e-mail.")
par("c_dominio", "Domínios (.fit e .com.br, rateados)", 25, BRL, "Estimativa.")
par("c_apple", "Apple Developer (US$ 99/ano, rateado)", "=99*p_cambio/12", BRL, "Valor conhecido; não reconfirmado nesta pesquisa.", inp=False)
par("c_google", "Google Play (US$ 25 uma vez, rateado em 24 meses)", "=25*p_cambio/24", BRL, "Valor conhecido; não reconfirmado nesta pesquisa.", inp=False)
par("c_canva", "Canva Pro e ManyChat", 120, BRL, "Estimativa (plano 6.4: ManyChat ~R$ 80).")
par("c_wa_bsp", "WhatsApp: plataforma/BSP", "=p_wa_bsp", BRL, "Ver seção 4.", inp=False)
par("c_contador", "Contador (parte da DEGRAU na G3)", 600, BRL, "Estimativa. Plano: R$ 300 a 600.")
par("c_local", "Local para gravar vídeos", 800, BRL, "Estimativa (ex.: 2 diárias de estúdio por mês).")
par("c_unif", "Uniformes DEGRAU (R$ 3.600 amortizados em 12 meses)", "=3600/12", BRL, "Estimativa.", inp=False)
par("c_mkt", "Marketing fixo (conteúdo, edição, impulsionamento de marca)", 1500, BRL, "Fora o CAC. Plano: anúncios R$ 900 a 1.500.")
par("c_seguro", "Seguro de responsabilidade civil profissional", 100, BRL, "Estimativa.")
par("c_juridico", "Jurídico/LGPD (rateado)", 200, BRL, "Estimativa.")
par("c_edu_fixo", "Fixo do Eduardo", "=p_edu_fixo", BRL, "Ver seção 1.", inp=False)
fix_end = row - 1
par("c_fixos", "TOTAL de custos fixos (sem aquisição e sem piso do atendimento)", f"=SUM(C{fix_start}:C{fix_end})", BRL, "", inp=False)
P.cell(row=row - 1, column=2).font = F_B

# Simples tables
sec("8. Tabelas do Simples Nacional (LC 123/2006, redação LC 155/2016; vigentes em 2026)")
P.cell(row=row, column=2, value="Receita bruta 12 meses: de (R$)")
P.cell(row=row, column=3, value="Anexo III aliq.")
P.cell(row=row, column=4, value="Anexo III dedução · Anexo V aliq. · Anexo V dedução (colunas E, F, G)")
for c in range(2, 8):
    P.cell(row=row, column=c).font = F_B
P.cell(row=row, column=5, value="Anexo III dedução")
P.cell(row=row, column=6, value="Anexo V aliq.")
P.cell(row=row, column=7, value="Anexo V dedução")
P.cell(row=row, column=4, value="(ver colunas E a G)")
row += 1
faixas = [(0, .06, 0, .155, 0), (180000.01, .112, 9360, .18, 4500), (360000.01, .135, 17640, .195, 9900),
          (720000.01, .16, 35640, .205, 17100), (1800000.01, .21, 125640, .23, 62100), (3600000.01, .33, 648000, .305, 540000)]
s_start = row
for f in faixas:
    P.cell(row=row, column=2, value=f[0]).number_format = BRL
    P.cell(row=row, column=3, value=f[1]).number_format = PCT
    P.cell(row=row, column=5, value=f[2]).number_format = BRL
    P.cell(row=row, column=6, value=f[3]).number_format = PCT
    P.cell(row=row, column=7, value=f[4]).number_format = BRL
    row += 1
s_end = row - 1
name("tab_lim", f"Premissas!$B${s_start}:$B${s_end}")
name("tab_a3", f"Premissas!$C${s_start}:$C${s_end}")
name("tab_d3", f"Premissas!$E${s_start}:$E${s_end}")
name("tab_a5", f"Premissas!$F${s_start}:$F${s_end}")
name("tab_d5", f"Premissas!$G${s_start}:$G${s_end}")
P.column_dimensions["E"].width = 16
P.column_dimensions["F"].width = 14
P.column_dimensions["G"].width = 16

sec("9. Alíquotas calculadas sobre a receita (não editar)")


def eff_simples(fat):
    rb = f"({fat})*12"
    return (f"=IF(p_simples_anexo=3,({rb}*INDEX(tab_a3,MATCH({rb},tab_lim,1))-INDEX(tab_d3,MATCH({rb},tab_lim,1)))/({rb}),"
            f"({rb}*INDEX(tab_a5,MATCH({rb},tab_lim,1))-INDEX(tab_d5,MATCH({rb},tab_lim,1)))/({rb}))")


par("t_simples", "1 · Simples (referência; vedado à G3) — alíquota efetiva", eff_simples("p_fat_ref"), PCT2, "DAS já inclui ISS, PIS, COFINS, IRPJ, CSLL e CPP.", inp=False)
par("t_pres26", "2 · Lucro Presumido 2026 — PIS+COFINS+ISS+IRPJ+CSLL presumidos",
    "=p_pis_cum+p_cof_cum+p_iss+p_presun*(p_irpj+p_csll)+IF(p_presun*p_fat_ref>20000,(p_presun*p_fat_ref-20000)*p_ir_adic/p_fat_ref,0)",
    PCT2, "Cobrados mesmo com prejuízo. Adicional de IRPJ só se o lucro presumido passar de R$ 20 mil/mês (receita > R$ 62,5 mil/mês na G3 toda!).", inp=False)
par("t_real26", "3 · Lucro Real 2026 — só tributos sobre a receita (PIS/COFINS não cumulativos − créditos + ISS)",
    "=(p_pis_nc+p_cof_nc)*(1-p_base_cred)+p_iss", PCT2, "IRPJ/CSLL (24% a 34%) só sobre o lucro real, calculados na aba Mensal.", inp=False)
par("t_pres27", "4 · Lucro Presumido 2027 — CBS+IBS (com créditos) + ISS + IRPJ/CSLL presumidos",
    "=(p_cbs+p_ibs)*(1-p_red_ef)*(1-p_base_cred)+p_iss+p_presun*(p_irpj+p_csll)+IF(p_presun*p_fat_ref>20000,(p_presun*p_fat_ref-20000)*p_ir_adic/p_fat_ref,0)",
    PCT2, "Em 2027 o PIS/COFINS cumulativo (3,65%) acaba e o Presumido passa a pagar CBS não cumulativa (~8,8%).", inp=False)
par("t_real27", "5 · Lucro Real 2027 — CBS+IBS (com créditos) + ISS",
    "=(p_cbs+p_ibs)*(1-p_red_ef)*(1-p_base_cred)+p_iss", PCT2, "IRPJ/CSLL sobre o lucro na aba Mensal.", inp=False)
par("t_esc", "Alíquota do regime escolhido (seção 5)", "=CHOOSE(p_regime,t_simples,t_pres26,t_real26,t_pres27,t_real27)", PCT2, "", inp=False)
par("f_ir_lucro", "Regime escolhido cobra IRPJ/CSLL sobre o lucro? (1 = sim)", "=IF(OR(p_regime=3,p_regime=5),1,0)", INT, "", inp=False)
par("t_esc_nome", "Nome do regime escolhido",
    '=CHOOSE(p_regime,"Simples (referência)","Lucro Presumido 2026","Lucro Real 2026","Lucro Presumido 2027 (CBS)","Lucro Real 2027 (CBS)")', "@", "", inp=False)

# Plans table
sec("10. Planos (preço, tempo da equipe, mensagens, mistura e cancelamento)")
cols = ["Plano", "Preço mensal (R$)", "Cobranças por mês", "Min. Eduardo/mês", "Min. formando/mês",
        "Min. atendimento/mês", "Msgs serviço/mês", "Msgs utilidade/mês", "Msgs marketing/mês",
        "Mistura de alunos (%)", "Cancelamento mensal (%)", "Observação"]
header(P, row, cols, start=2)
P.row_dimensions[row].height = 45
row += 1
plans = [
    ("Essencial", 49.90, 1, 2, 0, 0, 0, 0, 0, 0.40, 0.10, "Plano de acesso. 2 min/aluno de Eduardo (aprovar modelos, alertas)."),
    ("Fundador", 39.90, 1, 2, 0, 0, 0, 0, 0, 0.08, 0.06, "50 vagas, preço travado."),
    ("Anual (R$ 399/12)", "=399/12", "=1/12", 2, 0, 0, 0, 0, 0, 0.15, 0.025, "1 cobrança por ano. Ainda não vendido."),
    ("Acompanhado atual (R$ 119)", 119, 1, 10, 30, 20, 20, 4, 0, 0, 0.08, "Preço de hoje. Mistura 0% (substituído pelo de R$ 149)."),
    ("Acompanhado proposta (R$ 149)", 149, 1, 10, 30, 20, 20, 4, 0, 0.27, 0.08, "2 ajustes quinzenais de 15 min (formando) + 10 min de supervisão + dúvidas 24h."),
    ("Premium atual (R$ 249)", 249, 1, 45, 45, 30, 30, 6, 0, 0, 0.06, "Preço de hoje. Mistura 0%."),
    ("Premium proposta (R$ 349)", 349, 1, 45, 45, 30, 30, 6, 0, 0.10, 0.06, "30 min de chamada + 15 min de revisão (Eduardo); 2 ajustes + 2 correções de vídeo (formando); dúvidas 24h. 10 vagas/turma."),
]
PL0 = row
for p in plans:
    for j, v in enumerate(p):
        c = P.cell(row=row, column=2 + j, value=v)
        if 1 <= j <= 10:
            c.font = F_IN
            c.fill = FILL_IN
            c.border = BOX
        if j == 1:
            c.number_format = BRL
        elif j == 2:
            c.number_format = '0.000'
        elif j in (3, 4, 5, 6, 7, 8):
            c.number_format = INT
        elif j in (9, 10):
            c.number_format = PCT
        elif j == 11:
            c.font = F_NOTE
            c.alignment = Alignment(wrap_text=True)
    row += 1
PL1 = row - 1
NPL = len(plans)
P.cell(row=row, column=2, value="Soma da mistura (tem de dar 100%)").font = F_B
c = P.cell(row=row, column=11, value=f"=SUM(K{PL0}:K{PL1})")
c.number_format = PCT
P.conditional_formatting.add(f"K{row}", FormulaRule(formula=[f"ROUND(K{row},4)<>1"], fill=RED_FILL, font=RED_FONT))
row += 1
for c in "HIJKLM":
    P.column_dimensions[c].width = 13
P.column_dimensions["M"].width = 60


def pc(i, col):
    """célula da tabela de planos: i índice do plano, col letra"""
    return f"Premissas!${col}${PL0 + i}"


PRICE, COBR, ME, MF, MA, WS, WU, WM, MIX, CH = "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"

sec("11. Comparação rápida de meios de pagamento (cartão à vista, por R$ 100)")
cmp_rows = [
    ("Asaas (escolhido)", "2,99% + R$ 0,49 · Pix R$ 1,99", "=100*0.0299+0.49", "asaas.com/precos-e-taxas (tabela padrão, 30/11/2026). Assinatura recorrente, Pix automático, nota fiscal integrada."),
    ("Stripe Brasil", "3,99% + R$ 0,39 · Pix 1,19% (por convite)", "=100*0.0399+0.39", "quasa.io (comparação out/2026) citando a tabela da Stripe. NÃO confirmado na página oficial."),
    ("Mercado Pago", "Pix ~0,99%; cartão varia com o prazo de recebimento", "", "NÃO confirmado para assinaturas (quasa.io). Taxa depende de receber na hora ou em 14/30 dias."),
]
for a, b, cval, d in cmp_rows:
    P.cell(row=row, column=2, value=f"{a}: {b}")
    if cval:
        P.cell(row=row, column=3, value=cval).number_format = BRL
    P.cell(row=row, column=4, value=d).font = F_NOTE
    row += 1

# =====================================================================
# POR ALUNO
# =====================================================================
A = wb.create_sheet("Por aluno")
A.column_dimensions["A"].width = 32
for i in range(2, 22):
    A.column_dimensions[L(i)].width = 13
A["A1"] = "Quanto sobra por aluno, por mês, em cada plano"
A["A1"].font = F_T
A["A2"] = ("Margem de contribuição = preço − impostos − taxa de pagamento − comissão de loja − equipe − WhatsApp. "
           "Ainda NÃO desconta custos fixos (ver 'Mensal'). Vermelho = negativo. No Lucro Real, IRPJ/CSLL saem do lucro (aba Mensal).")
A["A2"].alignment = Alignment(wrap_text=True)
A.merge_cells("A2:Q2")
A.row_dimensions[2].height = 32

r = 4
A.cell(row=r, column=1, value="A) Custos unitários que não dependem do regime (R$ por aluno por mês)").font = F_B
r += 1
ucols = ["Plano", "Preço", "Taxa pagamento (site/Asaas)", "Comissão loja (sobre preço da loja)", "Eduardo",
         "Formando", "Atendimento (dúvidas 24h)", "WhatsApp (Meta)", "Equipe + WhatsApp", "Aquisição (CAC × cancelamento)", "Preço na loja"]
header(A, r, ucols)
A.row_dimensions[r].height = 45
r += 1
U0 = r
for i in range(NPL):
    A.cell(row=r, column=1, value=f"={pc(i,'B')}")
    A.cell(row=r, column=2, value=f"={pc(i,PRICE)}")
    A.cell(row=r, column=3, value=f"=B{r}*p_card_share*(p_card_pct+p_antecip*p_antecip_pct)+(p_card_share*p_card_fix+(1-p_card_share)*p_pix_fix)*{pc(i,COBR)}")
    A.cell(row=r, column=11, value=f"=B{r}*(1+p_loja_acresc)")
    A.cell(row=r, column=4, value=f"=K{r}*(p_ios_share*p_apple_fee+(1-p_ios_share)*p_google_fee)")
    A.cell(row=r, column=5, value=f"={pc(i,ME)}/60*p_h_edu*(1+p_enc_edu)")
    A.cell(row=r, column=6, value=f"={pc(i,MF)}/60*p_h_form*(1+p_enc_form)")
    A.cell(row=r, column=7, value=f"={pc(i,MA)}/60*p_h_atd*(1+p_enc_atd)")
    A.cell(row=r, column=8, value=f"={pc(i,WS)}*p_wa_serv+{pc(i,WU)}*p_wa_util+{pc(i,WM)}*p_wa_mkt")
    A.cell(row=r, column=9, value=f"=SUM(E{r}:H{r})")
    A.cell(row=r, column=10, value=f"=p_cac*{pc(i,CH)}")
    for c in range(2, 12):
        A.cell(row=r, column=c).number_format = BRL
    r += 1
U1 = r - 1

regs = [(1, "1 · Simples Nacional (só referência: vedado à G3)", "t_simples", False),
        (2, "2 · Lucro Presumido 2026 (regime atual da G3)", "t_pres26", False),
        (3, "3 · Lucro Real 2026 (IRPJ/CSLL só sobre o lucro, fora desta conta)", "t_real26", True),
        (4, "4 · Lucro Presumido 2027 (com CBS no lugar de PIS/COFINS)", "t_pres27", False),
        (5, "5 · Lucro Real 2027 (com CBS; IRPJ/CSLL só sobre o lucro)", "t_real27", True)]
rcols = ["Plano", "Preço", "Impostos", "Taxa pagamento", "Equipe + WhatsApp", "SOBRA (margem) SITE", "% do preço",
         "Sobra após aquisição SITE", "Preço loja", "Impostos loja", "Comissão loja", "SOBRA (margem) LOJA", "% do preço",
         "Sobra após aquisição LOJA"]
REG_ROWS = {}
for idx, title, tname, isreal in regs:
    r += 1
    A.cell(row=r, column=1, value=f"B{idx}) {title}").font = F_B
    A.cell(row=r, column=6, value="Alíquota sobre a receita:")
    c = A.cell(row=r, column=8, value=f"={tname}")
    c.number_format = PCT2
    r += 1
    header(A, r, rcols)
    A.row_dimensions[r].height = 40
    r += 1
    REG_ROWS[idx] = r
    for i in range(NPL):
        u = U0 + i
        A.cell(row=r, column=1, value=f"=A{u}")
        A.cell(row=r, column=2, value=f"=B{u}")
        A.cell(row=r, column=3, value=f"=B{r}*{tname}")
        A.cell(row=r, column=4, value=f"=C{u}")
        A.cell(row=r, column=5, value=f"=I{u}")
        A.cell(row=r, column=6, value=f"=B{r}-C{r}-D{r}-E{r}")
        A.cell(row=r, column=7, value=f"=IF(B{r}=0,0,F{r}/B{r})")
        A.cell(row=r, column=8, value=f"=F{r}-J{u}")
        A.cell(row=r, column=9, value=f"=K{u}")
        A.cell(row=r, column=10, value=f"=I{r}*{tname}")
        A.cell(row=r, column=11, value=f"=D{u}")
        A.cell(row=r, column=12, value=f"=I{r}-J{r}-K{r}-E{r}")
        A.cell(row=r, column=13, value=f"=IF(I{r}=0,0,L{r}/I{r})")
        A.cell(row=r, column=14, value=f"=L{r}-J{u}")
        for c in range(2, 15):
            A.cell(row=r, column=c).number_format = PCT if c in (7, 13) else BRL
        for c in (6, 12):
            A.cell(row=r, column=c).font = F_B
        r += 1
    red_neg(A, f"B{REG_ROWS[idx]}:N{r-1}")

# Formando block
r += 1
A.cell(row=r, column=1, value="C) Hora do formando: quanto sobra e quanto dá para pagar (regime escolhido, venda pelo site)").font = F_B
r += 1
A.cell(row=r, column=1, value="Regime:")
A.cell(row=r, column=2, value="=t_esc_nome")
r += 1
fcols = ["Plano", "Sobra com hora R$ 25", "Sobra com hora R$ 40", "Sobra com hora R$ 60",
         "Hora máxima do formando p/ sobra ≥ 0", "Hora máxima p/ sobra ≥ meta de margem", "Hora máxima p/ sobra ≥ 0 após aquisição"]
header(A, r, fcols)
A.row_dimensions[r].height = 45
r += 1
FB0 = r
for i in range(NPL):
    u = U0 + i
    mf = pc(i, MF)
    base = f"(B{u}-B{u}*t_esc-C{u}-E{u}-G{u}-H{u})"
    A.cell(row=r, column=1, value=f"=A{u}")
    for j, h in enumerate([25, 40, 60]):
        A.cell(row=r, column=2 + j, value=f"={base}-{mf}/60*{h}*(1+p_enc_form)")
    A.cell(row=r, column=5, value=f'=IF({mf}=0,"sem formando",{base}/({mf}/60)/(1+p_enc_form))')
    A.cell(row=r, column=6, value=f'=IF({mf}=0,"sem formando",({base}-p_meta_margem*B{u})/({mf}/60)/(1+p_enc_form))')
    A.cell(row=r, column=7, value=f'=IF({mf}=0,"sem formando",({base}-J{u})/({mf}/60)/(1+p_enc_form))')
    for c in range(2, 8):
        A.cell(row=r, column=c).number_format = BRL
    r += 1
red_neg(A, f"B{FB0}:G{r-1}")
A.cell(row=r, column=1, value="Nota: no Lucro Real a sobra ainda paga IRPJ/CSLL sobre o lucro final.").font = F_NOTE
A.freeze_panes = "B4"

# =====================================================================
# REGIMES
# =====================================================================
G = wb.create_sheet("Regimes")
G.column_dimensions["A"].width = 62
for c in "BCDE":
    G.column_dimensions[c].width = 16
G.column_dimensions["F"].width = 70
G["A1"] = "Comparação de regimes em 4 níveis de faturamento mensal"
G["A1"].font = F_T
G["A2"] = ("Lucro antes de IR/CSLL (Real) = receita × margem operacional antes de tributos (Premissas, seção 5) − tributos sobre a receita. "
           "Simples é só referência (vedado à G3). Valores mensais.")
G["A2"].alignment = Alignment(wrap_text=True)
G.merge_cells("A2:F2")
G.row_dimensions[2].height = 30
header(G, 4, ["Item", "R$ 10 mil", "R$ 30 mil", "R$ 60 mil", "R$ 100 mil", "Como ler"])
g = 5
lines = []


def gl(label, f, fmt=BRL, bold=False, note=""):
    global g
    G.cell(row=g, column=1, value=label)
    if bold:
        G.cell(row=g, column=1).font = F_B
    for k, col in enumerate("BCDE"):
        c = G.cell(row=g, column=2 + k, value=f(col))
        c.number_format = fmt
        if bold:
            c.font = F_B
    G.cell(row=g, column=6, value=note).font = F_NOTE
    g += 1
    return g - 1


rf = gl("Faturamento mensal", lambda c: {"B": 10000, "C": 30000, "D": 60000, "E": 100000}[c], BRL, True)
for c in "BCDE":
    G[f"{c}{rf}"].font = F_IN
    G[f"{c}{rf}"].fill = FILL_IN
G.cell(row=g, column=1, value="Simples Nacional (referência)").font = F_B
G.cell(row=g, column=1).fill = FILL_S
g += 1


def simp(anexo, col):
    rb = f"({col}{rf}*12)"
    a, d = ("tab_a3", "tab_d3") if anexo == 3 else ("tab_a5", "tab_d5")
    return f"=({rb}*INDEX({a},MATCH({rb},tab_lim,1))-INDEX({d},MATCH({rb},tab_lim,1)))/{rb}"


r3 = gl("Anexo III (Fator R ≥ 28%): alíquota efetiva", lambda c: simp(3, c), PCT2)
r3v = gl("Anexo III: imposto (R$)", lambda c: f"={c}{rf}*{c}{r3}")
r5 = gl("Anexo V (Fator R < 28%): alíquota efetiva", lambda c: simp(5, c), PCT2)
r5v = gl("Anexo V: imposto (R$)", lambda c: f"={c}{rf}*{c}{r5}", note="Sem folha de salários a DEGRAU cairia no V.")
G.cell(row=g, column=1, value="Lucro Presumido 2026").font = F_B
G.cell(row=g, column=1).fill = FILL_S
g += 1
pp = gl("PIS + COFINS cumulativos (3,65%)", lambda c: f"={c}{rf}*(p_pis_cum+p_cof_cum)")
pi = gl("ISS", lambda c: f"={c}{rf}*p_iss")
pir = gl("IRPJ (15% sobre 32%) + adicional", lambda c: f"={c}{rf}*p_presun*p_irpj+MAX(0,{c}{rf}*p_presun-20000)*p_ir_adic",
         note="Adicional se o lucro presumido da G3 TODA passar de R$ 20 mil/mês.")
pcs = gl("CSLL (9% sobre 32%)", lambda c: f"={c}{rf}*p_presun*p_csll")
ptot = gl("Total Presumido 2026", lambda c: f"=SUM({c}{pp}:{c}{pcs})", BRL, True)
gl("% da receita", lambda c: f"={c}{ptot}/{c}{rf}", PCT2)
G.cell(row=g, column=1, value="Lucro Real 2026").font = F_B
G.cell(row=g, column=1).fill = FILL_S
g += 1
rp = gl("PIS + COFINS não cumulativos (9,25%) − créditos", lambda c: f"={c}{rf}*(p_pis_nc+p_cof_nc)*(1-p_base_cred)")
ri = gl("ISS", lambda c: f"={c}{rf}*p_iss")
rl = gl("Lucro antes de IR/CSLL", lambda c: f"={c}{rf}*p_margem_reg-{c}{rp}-{c}{ri}",
        note="Receita × margem operacional (antes de todos os tributos) − tributos sobre a receita.")
rir = gl("IRPJ 15% + adicional 10% + CSLL 9% sobre o lucro", lambda c: f"=MAX(0,{c}{rl})*(p_irpj+p_csll)+MAX(0,{c}{rl}-20000)*p_ir_adic")
rcx = gl("Custo extra de contador no Real", lambda c: "=p_contador_real")
rtot = gl("Total Real 2026 (com contador extra)", lambda c: f"={c}{rp}+{c}{ri}+{c}{rir}+{c}{rcx}", BRL, True)
gl("% da receita", lambda c: f"={c}{rtot}/{c}{rf}", PCT2)
G.cell(row=g, column=1, value="2027 com a reforma (CBS no lugar de PIS/COFINS)").font = F_B
G.cell(row=g, column=1).fill = FILL_S
g += 1
q_cbs = gl("CBS + IBS − créditos (igual nos dois regimes)", lambda c: f"={c}{rf}*(p_cbs+p_ibs)*(1-p_red_ef)*(1-p_base_cred)")
q_pres = gl("Total Presumido 2027 (CBS + ISS + IRPJ/CSLL presumidos)",
            lambda c: f"={c}{q_cbs}+{c}{rf}*p_iss+{c}{rf}*p_presun*(p_irpj+p_csll)+MAX(0,{c}{rf}*p_presun-20000)*p_ir_adic", BRL, True)
gl("% da receita", lambda c: f"={c}{q_pres}/{c}{rf}", PCT2)
q_l = gl("Lucro antes de IR/CSLL (Real 2027)", lambda c: f"={c}{rf}*p_margem_reg-{c}{q_cbs}-{c}{rf}*p_iss")
q_real = gl("Total Real 2027 (CBS + ISS + IR/CSLL sobre lucro + contador extra)",
            lambda c: f"={c}{q_cbs}+{c}{rf}*p_iss+MAX(0,{c}{q_l})*(p_irpj+p_csll)+MAX(0,{c}{q_l}-20000)*p_ir_adic+p_contador_real", BRL, True)
gl("% da receita", lambda c: f"={c}{q_real}/{c}{rf}", PCT2)
g += 1
G.cell(row=g, column=1, value="Decisão").font = F_B
G.cell(row=g, column=1).fill = FILL_S
g += 1
gl("Melhor em 2026 (entre os permitidos à G3)", lambda c: f'=IF({c}{ptot}<={c}{rtot},"Presumido","Real")', "@", True)
gl("Economia do melhor em 2026 (R$/mês)", lambda c: f"=ABS({c}{ptot}-{c}{rtot})")
gl("Melhor em 2027", lambda c: f'=IF({c}{q_pres}<={c}{q_real},"Presumido","Real")', "@", True)
gl("Economia do melhor em 2027 (R$/mês)", lambda c: f"=ABS({c}{q_pres}-{c}{q_real})")
g += 1
G.cell(row=g, column=1, value="Margem de virada: acima dela o Presumido ganha (sem adicional e sem custo extra de contador)").font = F_B
g += 1
G.cell(row=g, column=1, value="2026: margem operacional (antes de tributos) acima da qual o Presumido é melhor")
c = G.cell(row=g, column=2, value="=(p_pis_cum+p_cof_cum+p_iss+p_presun*(p_irpj+p_csll)-(1-p_irpj-p_csll)*((p_pis_nc+p_cof_nc)*(1-p_base_cred)+p_iss))/(p_irpj+p_csll)")
c.number_format = PCT
G.cell(row=g, column=6, value="Real cobra 24% do lucro; Presumido cobra 7,68% da receita, mas tem PIS/COFINS menor em 2026.").font = F_NOTE
g += 1
G.cell(row=g, column=1, value="2027: margem acima da qual o Presumido é melhor")
c = G.cell(row=g, column=2, value="=p_presun+(p_cbs+p_ibs)*(1-p_red_ef)*(1-p_base_cred)+p_iss")
c.number_format = PCT
G.cell(row=g, column=6, value="Com CBS igual nos dois, o Presumido só compensa se o lucro (depois de CBS e ISS) passar de 32% da receita.").font = F_NOTE
g += 1
G.cell(row=g, column=1, value="Margem usada nesta aba (Premissas)")
c = G.cell(row=g, column=2, value="=p_margem_reg")
c.number_format = PCT

# =====================================================================
# MENSAL
# =====================================================================
M = wb.create_sheet("Mensal")
M.column_dimensions["A"].width = 58
for c in "BCDE":
    M.column_dimensions[c].width = 16
M.column_dimensions["F"].width = 60
M["A1"] = "DRE mensal simples por número de alunos (regime escolhido em Premissas)"
M["A1"].font = F_T
M["A2"] = "=\"Regime: \"&t_esc_nome&\" · alunos pela loja: \"&TEXT(p_loja_share,\"0%\")"
header(M, 4, ["", "Cenário 1", "Cenário 2", "Cenário 3", "Cenário 4", "Observação"])
m = 5
SC = "BCDE"


def ml(label, f, fmt=BRL, bold=False, note="", inp=False):
    global m
    M.cell(row=m, column=1, value=label)
    if bold:
        M.cell(row=m, column=1).font = F_B
    for k, col in enumerate(SC):
        c = M.cell(row=m, column=2 + k, value=f(col))
        c.number_format = fmt
        if bold:
            c.font = F_B
        if inp:
            c.font = F_IN
            c.fill = FILL_IN
    M.cell(row=m, column=6, value=note).font = F_NOTE
    m += 1
    return m - 1


def msec(t):
    global m
    M.cell(row=m, column=1, value=t).font = F_B
    for c in range(1, 7):
        M.cell(row=m, column=c).fill = FILL_S
    m += 1


mN = ml("Alunos pagantes", lambda c: {"B": 50, "C": 150, "D": 300, "E": 600}[c], INT, True, "Editável.", inp=True)
msec("Alunos por plano (mistura em Premissas)")
nrows = []
for i in range(NPL):
    nrows.append(ml(f"={pc(i,'B')}", lambda c, i=i: f"={c}{mN}*{pc(i,MIX)}", NUM))
u_rows = list(range(U0, U1 + 1))


def sump(col, ucol, extra=""):
    return "=" + "+".join(f"{col}{nrows[i]}*'Por aluno'!${ucol}${u_rows[i]}{extra}" for i in range(NPL))


msec("Receita e custos variáveis")
mRec = ml("Receita bruta", lambda c: "=(" + "+".join(f"{c}{nrows[i]}*{pc(i,PRICE)}" for i in range(NPL)) + ")*(1+p_loja_share*p_loja_acresc)", BRL, True)
mTax = ml("(−) Tributos sobre a receita", lambda c: f"=-{c}{mRec}*t_esc", note="Presumido: inclui IRPJ/CSLL presumidos. Real: só PIS/COFINS (ou CBS) e ISS.")
mPay = ml("(−) Taxas de pagamento (Asaas)", lambda c: "=-(" + sump(c, "C")[1:] + f")*(1-p_loja_share)")
mLoja = ml("(−) Comissão das lojas (Apple/Google)", lambda c: "=-(" + sump(c, "D")[1:] + ")*p_loja_share")
mEdu = ml("(−) Eduardo (horas de atendimento)", lambda c: "=-(" + sump(c, "E")[1:] + ")")
mFor = ml("(−) Formandos", lambda c: "=-(" + sump(c, "F")[1:] + ")")
mAtdH = ml("Horas de atendimento de dúvidas no mês", lambda c: "=" + "+".join(f"{c}{nrows[i]}*{pc(i,MA)}/60" for i in range(NPL)), NUM, note="Cenário de horas/mês da pessoa que responde.")
mAtd = ml("(−) Pessoa do atendimento (com piso de horas)", lambda c: f"=-MAX(p_atd_min_h,{c}{mAtdH})*p_h_atd*(1+p_enc_atd)")
mWa = ml("(−) WhatsApp Business Platform (Meta)", lambda c: "=-(" + sump(c, "H")[1:] + ")")
mMC = ml("→ Margem de contribuição", lambda c: f"=SUM({c}{mRec}:{c}{mWa})-{c}{mAtdH}", BRL, True)
msec("Custos fixos e marketing")
fx = [("Ferramentas (Supabase, Vercel, vídeo, e-mail, domínio, lojas, Canva, WhatsApp BSP)",
       "=-(c_supabase+c_vercel+c_video+c_email+c_dominio+c_apple+c_google+c_canva+c_wa_bsp)"),
      ("Contador (+ extra se Lucro Real)", "=-(c_contador+f_ir_lucro*p_contador_real)"),
      ("Local de gravação", "=-c_local"),
      ("Uniformes (amortizados)", "=-c_unif"),
      ("Marketing fixo", "=-c_mkt"),
      ("Seguro RC e jurídico", "=-(c_seguro+c_juridico)"),
      ("Fixo do Eduardo", "=-c_edu_fixo")]
fxr = [ml("(−) " + a, lambda c, f=f: f) for a, f in fx]
mAq = ml("(−) Aquisição: CAC × alunos que repõem os cancelamentos", lambda c: "=-(" + sump(c, "J")[1:] + ")",
         note="Regime estável: só repõe quem cancela. Crescer custa CAC × novos alunos a mais.")
mRes = ml("→ Resultado antes de IRPJ/CSLL sobre o lucro", lambda c: f"={c}{mMC}+SUM({c}{fxr[0]}:{c}{mAq})", BRL, True)
mIR = ml("(−) IRPJ/CSLL sobre o lucro (só Lucro Real)", lambda c: f"=-f_ir_lucro*(MAX(0,{c}{mRes})*(p_irpj+p_csll)+MAX(0,{c}{mRes}-20000)*p_ir_adic)",
         note="Aproximação mensal. No Real, prejuízo de um mês compensa lucro de outro (limite de 30% entre anos).")
mAT = ml("→ Resultado após tributos", lambda c: f"={c}{mRes}+{c}{mIR}", BRL, True)
mSCP = ml("(−) Participação do Eduardo (SCP, 10%, teto R$ 10 mil)", lambda c: f"=-MIN(p_scp_teto,MAX(0,{c}{mAT})*p_scp_pct)")
mLiq = ml("→ RESULTADO LÍQUIDO DA EMPRESA", lambda c: f"={c}{mAT}+{c}{mSCP}", BRL, True)
ml("Margem líquida (% da receita)", lambda c: f"=IF({c}{mRec}=0,0,{c}{mLiq}/{c}{mRec})", PCT, True)
red_neg(M, f"B{mRes}:E{mLiq+1}")
msec("Resultado líquido da empresa em cada regime (mesmos alunos e custos)")
mPre = ml("Resultado antes de qualquer tributo (referência)", lambda c: f"={c}{mRes}-{c}{mTax}+f_ir_lucro*p_contador_real")
for k, (kid, ktitle, ktn, kreal) in enumerate(regs):
    rk = f"({c_}{mPre}-{c_}{mRec}*{ktn}-{1 if kreal else 0}*p_contador_real)" if False else None
    def fk(c, ktn=ktn, kreal=kreal):
        R = f"({c}{mPre}-{c}{mRec}*{ktn}-{1 if kreal else 0}*p_contador_real)"
        IR = f"{1 if kreal else 0}*(MAX(0,{R})*(p_irpj+p_csll)+MAX(0,{R}-20000)*p_ir_adic)"
        AT = f"({R}-{IR})"
        return f"={AT}-MIN(p_scp_teto,MAX(0,{AT})*p_scp_pct)"
    ml(ktitle.split(" (")[0], fk, BRL, kid in (2, 5))
red_neg(M, f"B{mPre}:E{m-1}")
msec("Ponto de equilíbrio")
mMCu = ml("Sobra média por aluno (margem − aquisição, sem piso do atendimento)",
          lambda c: f"=({c}{mMC}+{c}{mAq}-{c}{mAtd}-({c}{mAtdH}*p_h_atd*(1+p_enc_atd)))/{c}{mN}")
mFixT = ml("Custos fixos do mês (sem aquisição)", lambda c: f"=-SUM({c}{fxr[0]}:{c}{fxr[-1]})")
mBE = ml("PONTO DE EQUILÍBRIO (alunos)", lambda c: f'=IF({c}{mMCu}<=0,"não fecha",ROUNDUP({c}{mFixT}/{c}{mMCu},0))', INT, True,
         "Ignora o piso de horas do atendimento (que só pesa abaixo de ~60 alunos acompanhados).")
ml("Receita no ponto de equilíbrio", lambda c: f'=IF(ISNUMBER({c}{mBE}),{c}{mBE}*{c}{mRec}/{c}{mN},"-")')
msec("Capacidade da equipe")
mHE = ml("Horas do Eduardo no mês", lambda c: "=" + "+".join(f"{c}{nrows[i]}*{pc(i,ME)}/60" for i in range(NPL)), NUM)
ml("Cabe na agenda do Eduardo?", lambda c: f'=IF({c}{mHE}<=p_edu_cap_h,"sim","NÃO: subir preço, limitar vagas ou dividir")', "@")
ml("Horas de formandos no mês", lambda c: "=" + "+".join(f"{c}{nrows[i]}*{pc(i,MF)}/60" for i in range(NPL)), NUM, note="~80 h/mês por formando em meio período.")
ml("Turmas de Premium necessárias (10 vagas cada)", lambda c: f"=ROUNDUP(({c}{nrows[5]}+{c}{nrows[6]})/10,0)", INT)
ml("Eduardo recebe no total (horas + SCP + fixo)", lambda c: f"=-{c}{mEdu}-{c}{mSCP}+c_edu_fixo", BRL, True)
M.cell(row=m, column=1, value="Aviso: a mistura tem Fundador = 8% dos alunos; acima de 625 alunos isso passa das 50 vagas.").font = F_NOTE
M.freeze_panes = "B5"

# =====================================================================
# PREÇO MÍNIMO
# =====================================================================
Q = wb.create_sheet("Preço mínimo")
Q.column_dimensions["A"].width = 32
for i in range(2, 13):
    Q.column_dimensions[L(i)].width = 14
Q["A1"] = "Menor preço de cada plano para atingir a meta de margem"
Q["A1"].font = F_T
Q["A2"] = ("=\"Meta de margem: \"&TEXT(p_meta_margem,\"0%\")&\". 'Só variáveis' = margem de contribuição ≥ meta. "
           "'Com fixos' = inclui aquisição (CAC × cancelamento) e o rateio dos custos fixos por \"&p_n_ref&\" alunos. "
           "No Lucro Real, a meta vale depois de IRPJ/CSLL (24%).\"")
Q["A2"].alignment = Alignment(wrap_text=True)
Q.merge_cells("A2:L2")
Q.row_dimensions[2].height = 45
q = 4
Q.cell(row=q, column=1, value="Rateio de custos fixos por aluno")
c = Q.cell(row=q, column=2, value="=c_fixos/p_n_ref")
c.number_format = BRL
q += 2
heads = ["Plano", "Preço atual/proposto"]
for _, t, _, _ in regs:
    pass
reg_short = ["Simples (ref.)", "Presumido 26", "Real 26", "Presumido 27", "Real 27"]
for block, label in [("full0", "PISO (sobra zero, nunca negativo) com fixos e aquisição"), ("var", "Meta de margem · só variáveis"), ("full", "Meta de margem · com fixos e aquisição")]:
    for chan in ["SITE", "LOJA"]:
        Q.cell(row=q, column=1, value=f"{label} · venda pelo {chan.lower() if chan=='SITE' else 'app da loja'}").font = F_B
        q += 1
        header(Q, q, ["Plano", "Preço atual/proposto"] + [f"Mín. {s}" for s in reg_short])
        Q.row_dimensions[q].height = 30
        q += 1
        q0 = q
        for i in range(NPL):
            u = U0 + i
            Q.cell(row=q, column=1, value=f"='Por aluno'!A{u}")
            Q.cell(row=q, column=2, value=f"='Por aluno'!B{u}").number_format = BRL
            for k, (_, _, tname, isreal) in enumerate(regs):
                meta = "0" if block == "full0" else ("p_meta_margem/(1-p_irpj-p_csll)" if isreal else "p_meta_margem")
                fixed = f"'Por aluno'!I{u}"
                if block in ("full", "full0"):
                    fixed += f"+'Por aluno'!J{u}+$B$4"
                if chan == "SITE":
                    num = f"({fixed}+(p_card_share*p_card_fix+(1-p_card_share)*p_pix_fix)*{pc(i,COBR)})"
                    den = f"(1-{tname}-p_card_share*(p_card_pct+p_antecip*p_antecip_pct)-{meta})"
                    f = f'=IF({den}<=0,"impossível",{num}/{den})'
                else:
                    num = f"({fixed})"
                    den = f"((1+p_loja_acresc)*(1-{tname}-(p_ios_share*p_apple_fee+(1-p_ios_share)*p_google_fee))-{meta})"
                    f = f'=IF({den}<=0,"impossível",{num}/{den})'
                cc = Q.cell(row=q, column=3 + k, value=f)
                cc.number_format = BRL
            q += 1
        # highlight min > current price
        Q.conditional_formatting.add(f"C{q0}:G{q-1}", FormulaRule(formula=[f"C{q0}>$B{q0}"], fill=RED_FILL, font=RED_FONT))
        Q.conditional_formatting.add(f"C{q0}:G{q-1}", FormulaRule(formula=[f"C{q0}<=$B{q0}"], fill=GREEN_FILL))
        q += 1
Q.cell(row=q, column=1, value="Vermelho = o preço atual/proposto está ABAIXO do mínimo para a meta. Verde = atende.").font = F_NOTE

# =====================================================================
# GANHA-GANHA
# =====================================================================
W = wb.create_sheet("Ganha-ganha")
W.column_dimensions["A"].width = 32
for i in range(2, 16):
    W.column_dimensions[L(i)].width = 14
W["A1"] = "Ganha-ganha: para onde vai cada real que o aluno paga (venda pelo site, regime escolhido)"
W["A1"].font = F_T
W["A2"] = "=\"Regime: \"&t_esc_nome&\". A empresa ainda paga os custos fixos com a sua parte; a SCP do Eduardo (10%) sai do resultado final (ver total abaixo).\""
w = 4
header(W, w, ["Plano", "Aluno paga", "Minutos de gente/mês", "Aluno paga por hora de atenção", "Eduardo (horas)",
              "Formando", "Atendimento", "Governo (impostos)", "Meio de pagamento", "Meta (WhatsApp)",
              "Aquisição (Meta Ads)", "Empresa (antes dos fixos)", "% da empresa", "Todos positivos?"])
W.row_dimensions[w].height = 45
w += 1
w0 = w
for i in range(NPL):
    u = U0 + i
    W.cell(row=w, column=1, value=f"='Por aluno'!A{u}")
    W.cell(row=w, column=2, value=f"='Por aluno'!B{u}")
    W.cell(row=w, column=3, value=f"={pc(i,ME)}+{pc(i,MF)}+{pc(i,MA)}")
    W.cell(row=w, column=4, value=f'=IF(C{w}<=10,"só app",B{w}/C{w}*60)')
    W.cell(row=w, column=5, value=f"='Por aluno'!E{u}")
    W.cell(row=w, column=6, value=f"='Por aluno'!F{u}")
    W.cell(row=w, column=7, value=f"='Por aluno'!G{u}")
    W.cell(row=w, column=8, value=f"=B{w}*t_esc")
    W.cell(row=w, column=9, value=f"='Por aluno'!C{u}")
    W.cell(row=w, column=10, value=f"='Por aluno'!H{u}")
    W.cell(row=w, column=11, value=f"='Por aluno'!J{u}")
    W.cell(row=w, column=12, value=f"=B{w}-SUM(E{w}:K{w})")
    W.cell(row=w, column=13, value=f"=IF(B{w}=0,0,L{w}/B{w})")
    W.cell(row=w, column=14, value=f'=IF(L{w}>0,"sim","NÃO")')
    for c in range(2, 13):
        W.cell(row=w, column=c).number_format = INT if c == 3 else BRL
    W.cell(row=w, column=13).number_format = PCT
    w += 1
red_neg(W, f"L{w0}:L{w-1}")
W.conditional_formatting.add(f"N{w0}:N{w-1}", CellIsRule(operator="equal", formula=['"NÃO"'], fill=RED_FILL, font=RED_FONT))
W.cell(row=w, column=1, value="'Aluno paga por hora de atenção': referência de mercado de personal = R$ 80 a 175 por sessão (Freela sem Crise).").font = F_NOTE
w += 2
W.cell(row=w, column=1, value="Total do mês, por cenário de alunos (aba Mensal)").font = F_B
w += 1
header(W, w, ["Quem", "Cenário 1", "Cenário 2", "Cenário 3", "Cenário 4"])
w += 1
tot = [("Alunos", f"Mensal!{{c}}{mN}", INT),
       ("Eduardo: horas + SCP + fixo", f"-Mensal!{{c}}{mEdu}-Mensal!{{c}}{mSCP}+c_edu_fixo", BRL),
       ("Eduardo: R$ por hora efetiva", f"IF(Mensal!{{c}}{mHE}=0,0,(-Mensal!{{c}}{mEdu}-Mensal!{{c}}{mSCP}+c_edu_fixo)/Mensal!{{c}}{mHE})", BRL),
       ("Formandos (total)", f"-Mensal!{{c}}{mFor}", BRL),
       ("Atendimento (total)", f"-Mensal!{{c}}{mAtd}", BRL),
       ("Governo (tributos)", f"-Mensal!{{c}}{mTax}-Mensal!{{c}}{mIR}", BRL),
       ("Empresa: resultado líquido", f"Mensal!{{c}}{mLiq}", BRL)]
tw0 = w
for lab, f, fmt in tot:
    W.cell(row=w, column=1, value=lab)
    for k, c in enumerate("BCDE"):
        cc = W.cell(row=w, column=2 + k, value="=" + f.format(c=c))
        cc.number_format = fmt
    w += 1
red_neg(W, f"B{tw0}:E{w-1}")

# order sheets
wb._sheets = [P, A, G, M, Q, W]
for ws in wb.worksheets:
    ws.sheet_view.showGridLines = False
wb.save(OUT)
print("ok", OUT)

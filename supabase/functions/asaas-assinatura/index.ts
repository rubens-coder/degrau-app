// DEGRAU · asaas-assinatura
// Chamada pelo app (aluno logado). Ações:
//   assinar  → cria/reaproveita o cliente no Asaas (externalReference = user_id), cria a assinatura
//              e devolve o link da 1ª fatura (página segura do Asaas: cartão ou Pix).
//              No Essencial, quem nunca testou ganha 7 dias grátis: a 1ª cobrança vence no 8º dia,
//              o acesso libera na hora e nada é cobrado agora (devolve { teste: true, teste_ate }).
//   fatura   → devolve o link da cobrança em aberto da assinatura ativa (para pagar antes ou depois do teste).
//   cancelar → cancela a assinatura ativa do próprio aluno (cancelamento em um clique).
//   cupom_renovacao → aplica o cupom de um parceiro na próxima renovação do Semestral ou do Anual
//              (nos 30 dias antes do vencimento): 10% de desconto nessa cobrança e a janela de comissão passa ao novo parceiro.
//
// Cupom de parceiro (migrações 028 e 029): no "assinar", o campo cupom dá 10% de desconto na 1ª cobrança, ou seja,
// no período contratado (1, 6 ou 12 meses). Logo depois o preço cheio volta para as próximas cobranças
// (se o Asaas ainda não tiver criado a 1ª cobrança, a asaas-sync faz isso na rodada seguinte).
// Não vale no Fundador nem no Anual em promoção. O desconto é calculado aqui, no servidor, nunca no navegador.
// Segredos: ASAAS_API_KEY, ASAAS_BASE_URL (opcional; padrão sandbox).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const BASE = (Deno.env.get("ASAAS_BASE_URL") || "https://api-sandbox.asaas.com/v3").replace(/\/$/, "");
const KEY = Deno.env.get("ASAAS_API_KEY") || "";
// Vendas abrem no lançamento; equipe pode testar antes.
const ABERTURA = new Date("2026-12-12T09:00:00-03:00").getTime();

// Teste grátis: só nestes planos, uma vez por conta e por CPF.
const TESTE_DIAS = 7;
const TESTE_PLANOS = ["essencial"];

const PLANOS: Record<string, { valor: number; nome: string; ciclo?: "MONTHLY" | "SEMIANNUALLY" | "YEARLY" }> = {
  fundador:    { valor: 39.90,  nome: "DEGRAU Essencial · Fundador" },
  essencial:   { valor: 49.90,  nome: "DEGRAU Essencial" },
  semestral:   { valor: 249.90, nome: "DEGRAU Essencial · Semestral", ciclo: "SEMIANNUALLY" },
  anual:       { valor: 449.00, nome: "DEGRAU Essencial · Anual", ciclo: "YEARLY" },
  acompanhado: { valor: 149.00, nome: "DEGRAU Acompanhado" },
  premium:     { valor: 349.00, nome: "DEGRAU Premium" },
};

// Promoção do anual por tempo limitado (decisão do Rubens, 01/12/2026: normal R$ 449, promoção R$ 399 no início de janeiro).
// O preço vale para a 1ª anuidade e para as renovações dessa assinatura. O app repete estas datas em PROMO_ANUAL.
const PROMO_ANUAL = { valor: 399.00, de: new Date("2027-01-04T00:00:00-03:00").getTime(), ate: new Date("2027-01-24T23:59:59-03:00").getTime() };
const promoAnualAtiva = () => Date.now() >= PROMO_ANUAL.de && Date.now() <= PROMO_ANUAL.ate;
function valorDo(plano: string) {
  const p = PLANOS[plano];
  if (plano === "anual" && promoAnualAtiva()) return PROMO_ANUAL.valor;
  return p.valor;
}

// ---- Cupom de parceiro ----
const PLANOS_COM_CUPOM = ["essencial", "semestral", "anual", "acompanhado", "premium"];
const comDesconto = (cheio: number, pct: number) => Math.round(cheio * (100 - pct)) / 100; // em centavos, sem arredondar duas vezes

type CupomOk = { codigo: string; parceiro_id: string; desconto_pct: number; meses: number };
async function conferirCupom(codigoBruto: unknown, plano: string, user: { id: string; email?: string }, cpfs: string[], cpfHashes: string[]):
  Promise<{ ok: CupomOk } | { erro: string }> {
  const codigo = String(codigoBruto || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(codigo)) return { erro: "Cupom inválido." };
  if (!PLANOS_COM_CUPOM.includes(plano)) return { erro: "O cupom não vale para o plano Fundador." };
  if (plano === "anual" && promoAnualAtiva()) return { erro: "O cupom não vale junto com a promoção do Anual." };
  const { data: c } = await db.from("cupons").select("codigo,parceiro_id,ativo,limite_usos,parceiros(id,email,user_id,ativo)")
    .eq("codigo", codigo).maybeSingle();
  const pa = (c as any)?.parceiros;
  if (!c || !c.ativo || !pa?.ativo) return { erro: "Cupom não encontrado ou encerrado." };
  const { data: rc } = await db.from("parceiros_recebimento").select("documento,cpf_responsavel").eq("parceiro_id", c.parceiro_id).maybeSingle();
  if (pa.user_id === user.id || String(pa.email).toLowerCase() === String(user.email || "").toLowerCase() || cpfs.some((x) => x && (x === rc?.documento || x === rc?.cpf_responsavel))) {
    return { erro: "O cupom não vale para a conta do próprio parceiro." };
  }
  if (c.limite_usos) {
    const { count } = await db.from("atribuicoes").select("*", { count: "exact", head: true }).eq("cupom", codigo);
    if ((count || 0) >= c.limite_usos) return { erro: "Este cupom já atingiu o limite de usos." };
  }
  const { data: ja } = await db.from("atribuicoes").select("assinatura_id").eq("parceiro_id", c.parceiro_id)
    .or(`user_id.eq.${user.id},cpf_hash.in.(${cpfHashes.join(",")})`).limit(1);
  if ((ja || []).length) return { erro: "Você já usou um cupom deste parceiro." };
  const { data: cfg } = await db.from("comissao_config").select("desconto_pct,meses_comissao").eq("chave", "padrao").single();
  return { ok: { codigo, parceiro_id: c.parceiro_id, desconto_pct: Number(cfg?.desconto_pct ?? 10), meses: Number(cfg?.meses_comissao ?? 12) } };
}
// Último dia da janela de comissão: início + N meses - 1 dia (datas no formato AAAA-MM-DD).
function fimJanela(inicio: string, meses: number) {
  const d = new Date(inicio + "T12:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + meses);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
// Depois que a 1ª cobrança (com desconto) existe, as próximas voltam ao preço cheio.
async function restaurarPreco(subId: string, inicio: string, cheio: number, desconto: number, pagamentos?: any[]) {
  const lista = pagamentos || (await asaas("GET", `/subscriptions/${subId}/payments?limit=100`))?.data || [];
  const p = lista.find((x: any) => Math.abs(Number(x.value) - desconto) < 0.005);
  if (!p) return false;
  await asaas("PUT", `/subscriptions/${subId}`, { value: cheio, updatePendingPayments: false });
  await db.from("atribuicoes").update({ valor_restaurado: true, desconto_pagamento_id: p.id })
    .eq("assinatura_id", subId).eq("inicio", inicio);
  return true;
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const resp = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function asaas(method: string, path: string, body?: unknown) {
  const r = await fetch(`${BASE}${path}`, {
    method, headers: { access_token: KEY, "Content-Type": "application/json", "User-Agent": "degrau-app" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j?.errors?.[0]?.description) || `Asaas ${r.status}`);
  return j;
}

async function sha256(texto: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// Data de hoje no horário de Brasília, somando dias.
function diaBR(mais = 0) {
  return new Date(Date.now() - 3 * 3600e3 + mais * 86400e3).toISOString().slice(0, 10);
}

function cpfValido(c: string) {
  if (!/^\d{11}$/.test(c) || /^(\d)\1{10}$/.test(c)) return false;
  for (const k of [9, 10]) {
    let s = 0; for (let i = 0; i < k; i++) s += +c[i] * (k + 1 - i);
    const d = (s * 10) % 11 % 10; if (d !== +c[k]) return false;
  }
  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return resp({ erro: "método não permitido" }, 405);
  if (!KEY) return resp({ erro: "Pagamento ainda não configurado." }, 500);

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  const { data: u } = await db.auth.getUser(token);
  const user = u?.user;
  if (!user) return resp({ erro: "Faça login de novo." }, 401);

  let body: Record<string, any> = {};
  try { body = await req.json(); } catch { /* vazio */ }
  const { data: aluno } = await db.from("alunos").select("nome,email,whatsapp,quer_desafio").eq("user_id", user.id).maybeSingle();
  const { data: gest } = await db.from("gestores").select("papel").eq("user_id", user.id).maybeSingle();

  try {
    if (body.acao === "cancelar") {
      const { data: c1 } = await db.from("asaas_clientes").select("asaas_id").eq("user_id", user.id);
      const { data: c2 } = await db.from("asaas_clientes").select("asaas_id").eq("email", (user.email || "").toLowerCase());
      const ids = [...new Set([...(c1 || []), ...(c2 || [])].map((c) => c.asaas_id))];
      if (!ids.length) return resp({ erro: "Nenhuma assinatura encontrada." }, 404);
      const { data: subs } = await db.from("asaas_assinaturas").select("asaas_id").in("cliente_id", ids).eq("status", "ACTIVE");
      for (const s of subs || []) {
        await asaas("DELETE", `/subscriptions/${s.asaas_id}`);
        await db.from("asaas_assinaturas").update({ status: "INACTIVE", cancelado_em: new Date().toISOString(), atualizado_em: new Date().toISOString() }).eq("asaas_id", s.asaas_id);
        // Cancelou antes de pagar (ex.: no teste grátis): o cupom não conta como usado.
        const { count: pagos } = await db.from("asaas_pagamentos").select("*", { count: "exact", head: true })
          .eq("assinatura_id", s.asaas_id).not("pago_em", "is", null);
        if (!pagos) await db.from("atribuicoes").delete().eq("assinatura_id", s.asaas_id);
      }
      return resp({ ok: true, canceladas: (subs || []).length });
    }

    // ---- cupom na renovação do Semestral ou do Anual ----
    if (body.acao === "cupom_renovacao") {
      const { data: cli } = await db.from("asaas_clientes").select("asaas_id").eq("user_id", user.id);
      const ids = (cli || []).map((c) => c.asaas_id);
      const { data: sub } = ids.length
        ? await db.from("asaas_assinaturas").select("asaas_id,cliente_id,plano,valor_cheio").in("cliente_id", ids).eq("status", "ACTIVE").limit(1).maybeSingle()
        : { data: null };
      if (!sub || !["semestral", "anual"].includes(String(sub.plano))) return resp({ erro: "O cupom na renovação vale para os planos Semestral e Anual." }, 400);
      const cheio = Number(sub.valor_cheio);
      if (sub.plano === "anual" && cheio !== PLANOS.anual.valor) return resp({ erro: "Sua assinatura já tem o preço da promoção do Anual." }, 400);
      const limite = diaBR(30);
      const pays = await asaas("GET", `/subscriptions/${sub.asaas_id}/payments?limit=100`);
      const prox = (pays?.data || [])
        .filter((p: any) => p.status === "PENDING" && String(p.dueDate) <= limite && Math.abs(Number(p.value) - cheio) < 0.005)
        .sort((x: any, y: any) => String(x.dueDate).localeCompare(String(y.dueDate)))[0];
      if (!prox) return resp({ erro: "O cupom pode ser usado nos 30 dias antes da renovação, quando a cobrança já está criada." }, 400);
      const { data: jaTem } = await db.from("atribuicoes").select("cupom").eq("desconto_pagamento_id", prox.id).limit(1);
      if ((jaTem || []).length) return resp({ erro: "Esta renovação já tem um cupom." }, 409);
      const cliente = await asaas("GET", `/customers/${sub.cliente_id}`);
      const cpfR = String(cliente?.cpfCnpj || "").replace(/\D/g, "");
      const hashR = await sha256("degrau:" + cpfR);
      const conf = await conferirCupom(body.cupom, String(sub.plano), user, [cpfR], [hashR]);
      if ("erro" in conf) return resp({ erro: conf.erro }, 400);
      const c = conf.ok, hoje = diaBR(), novo = comDesconto(cheio, c.desconto_pct);
      // 1) Reserva a renovação: só um pedido grava (chave assinatura+dia e cobrança única).
      const { data: nova, error: ea } = await db.from("atribuicoes").upsert({
        assinatura_id: sub.asaas_id, inicio: hoje, cupom: c.codigo, parceiro_id: c.parceiro_id, user_id: user.id,
        cpf_hash: hashR, plano: sub.plano, valor_cheio: cheio, valor_desconto: novo, desconto_pagamento_id: prox.id,
        valor_restaurado: true, comissao_ate: fimJanela(hoje, c.meses),
      }, { onConflict: "assinatura_id,inicio", ignoreDuplicates: true }).select("inicio");
      if (ea || !(nova || []).length) return resp({ erro: "Esta renovação já tem um cupom." }, 409);
      // 2) Fecha a janela do parceiro anterior.
      const { data: anteriores } = await db.from("atribuicoes").update({ encerrada_em: hoje })
        .eq("assinatura_id", sub.asaas_id).is("encerrada_em", null).neq("inicio", hoje).select("inicio");
      // 3) Muda a cobrança. Se o Asaas recusar, desfaz tudo.
      try {
        await asaas("PUT", `/payments/${prox.id}`, { billingType: prox.billingType, dueDate: prox.dueDate, value: novo });
      } catch (e) {
        await db.from("atribuicoes").delete().eq("assinatura_id", sub.asaas_id).eq("inicio", hoje);
        for (const a of anteriores || []) await db.from("atribuicoes").update({ encerrada_em: null }).eq("assinatura_id", sub.asaas_id).eq("inicio", a.inicio);
        throw e;
      }
      return resp({ ok: true, valor: novo, vencimento: prox.dueDate });
    }

    // ---- fatura: link da cobrança em aberto ----
    if (body.acao === "fatura") {
      const { data: cli } = await db.from("asaas_clientes").select("asaas_id").eq("user_id", user.id);
      const ids = (cli || []).map((c) => c.asaas_id);
      if (!ids.length) return resp({ erro: "Nenhuma assinatura encontrada." }, 404);
      const { data: sub } = await db.from("asaas_assinaturas").select("asaas_id").in("cliente_id", ids).eq("status", "ACTIVE").limit(1).maybeSingle();
      if (!sub) return resp({ erro: "Nenhuma assinatura ativa." }, 404);
      const pays = await asaas("GET", `/subscriptions/${sub.asaas_id}/payments?limit=100`);
      const aberta = (pays?.data || [])
        .filter((p: any) => ["PENDING", "OVERDUE"].includes(p.status))
        .sort((x: any, y: any) => String(x.dueDate).localeCompare(String(y.dueDate)))[0];
      if (!aberta?.invoiceUrl) return resp({ erro: "Não há cobrança em aberto." }, 404);
      return resp({ ok: true, url: aberta.invoiceUrl });
    }

    // ---- assinar ----
    if (Date.now() < ABERTURA && !gest) return resp({ erro: "As vendas abrem no sábado, 12/12, às 9h." }, 400);
    const plano = PLANOS[String(body.plano || "")];
    if (!plano) return resp({ erro: "Plano inválido." }, 400);
    const forma = body.forma === "PIX" ? "PIX" : "CREDIT_CARD";
    const cpf = String(body.cpf || "").replace(/\D/g, "");
    if (!cpfValido(cpf)) return resp({ erro: "CPF inválido." }, 400);

    if (body.plano === "fundador") {
      const { count } = await db.from("asaas_assinaturas").select("*", { count: "exact", head: true }).eq("status", "ACTIVE").eq("plano", "fundador");
      if ((count || 0) >= 50) return resp({ erro: "As 50 vagas de fundador acabaram. Escolha o Essencial." }, 409);
    }

    let cpfHash = await sha256("degrau:" + cpf);

    // já tem assinatura ativa? não duplica
    const { data: cliLocal } = await db.from("asaas_clientes").select("asaas_id").eq("user_id", user.id).maybeSingle();
    let clienteId = cliLocal?.asaas_id as string | undefined;
    if (clienteId) {
      const { data: ativa } = await db.from("asaas_assinaturas").select("asaas_id").eq("cliente_id", clienteId).eq("status", "ACTIVE").maybeSingle();
      if (ativa) return resp({ erro: "Você já tem uma assinatura ativa." }, 409);
    }
    if (!clienteId) {
      const busca = await asaas("GET", `/customers?externalReference=${user.id}`);
      clienteId = busca?.data?.[0]?.id;
    }
    const nome = aluno?.nome || user.user_metadata?.nome || "Aluno DEGRAU";
    const email = (aluno?.email || user.email || "").toLowerCase();
    if (!clienteId) {
      const c = await asaas("POST", "/customers", {
        name: nome, email, cpfCnpj: cpf, mobilePhone: aluno?.whatsapp || undefined, externalReference: user.id,
      });
      clienteId = c.id;
    }
    // Cupom: confere com o CPF digitado e com o CPF que o cliente já tem no Asaas,
    // para que trocar o CPF digitado não permita usar o cupom de novo.
    let cupom: CupomOk | null = null;
    if (String(body.cupom || "").trim()) {
      const cpfs = [cpf], hashes = [cpfHash];
      if (clienteId) {
        const cli = await asaas("GET", `/customers/${clienteId}`).catch(() => null);
        const cpfConta = String(cli?.cpfCnpj || "").replace(/\D/g, "");
        if (cpfConta && cpfConta !== cpf) { cpfs.push(cpfConta); hashes.push(await sha256("degrau:" + cpfConta)); cpfHash = hashes[1]; }
      }
      const conf = await conferirCupom(body.cupom, String(body.plano), user, cpfs, hashes);
      if ("erro" in conf) return resp({ erro: conf.erro }, 400);
      cupom = conf.ok;
    }
    await db.from("asaas_clientes").upsert({ asaas_id: clienteId, nome, email, telefone: aluno?.whatsapp || null, user_id: user.id, atualizado_em: new Date().toISOString() }, { onConflict: "asaas_id" });

    // Teste grátis: Essencial, nunca testou (conta e CPF) e não está no Desafio Sobe 21.
    const hoje = diaBR();
    let teste = false;
    if (TESTE_PLANOS.includes(String(body.plano)) && !aluno?.quer_desafio) {
      const { data: ja } = await db.from("teste_gratis").select("user_id").or(`user_id.eq.${user.id},cpf_hash.eq.${cpfHash}`).limit(1);
      teste = !(ja || []).length;
    }
    const vencimento = teste ? diaBR(TESTE_DIAS) : hoje;       // 1ª cobrança no 8º dia
    const testeAte = diaBR(TESTE_DIAS - 1);                    // último dia grátis

    const valorCheio = valorDo(String(body.plano)), ciclo = plano.ciclo || "MONTHLY";
    const valor = cupom ? comDesconto(valorCheio, cupom.desconto_pct) : valorCheio;
    const sub = await asaas("POST", "/subscriptions", {
      customer: clienteId, billingType: forma, value: valor, nextDueDate: vencimento, cycle: ciclo,
      description: plano.nome, externalReference: user.id,
    });
    // Grava a assinatura já, para o acesso não esperar o webhook nem a consulta de 5 minutos.
    const agora = new Date().toISOString();
    await db.from("asaas_assinaturas").upsert({
      asaas_id: sub.id, cliente_id: clienteId, valor, valor_cheio: valorCheio, plano: String(body.plano), ciclo, status: sub.status || "ACTIVE",
      descricao: plano.nome, forma_pagamento: forma, proximo_vencimento: vencimento, criado_em: agora, atualizado_em: agora,
    }, { onConflict: "asaas_id" });

    // Desfaz tudo quando um registro falha: a assinatura no Asaas é apagada e o aluno tenta de novo.
    const desfazer = async (msg: string) => {
      await asaas("DELETE", `/subscriptions/${sub.id}`).catch(() => {});
      await db.from("asaas_assinaturas").update({ status: "INACTIVE", cancelado_em: agora, atualizado_em: agora }).eq("asaas_id", sub.id);
      await db.from("teste_gratis").delete().eq("user_id", user.id).eq("assinatura_id", sub.id);
      await db.from("atribuicoes").delete().eq("assinatura_id", sub.id);
      return resp({ erro: msg }, 409);
    };

    if (teste) {
      const { error: et } = await db.from("teste_gratis").upsert({
        user_id: user.id, cpf_hash: cpfHash, assinatura_id: sub.id, plano: String(body.plano), inicio: hoje, fim: testeAte,
      }, { onConflict: "user_id" });
      // Não deu para registrar o teste (ex.: CPF já usado em outra conta ao mesmo tempo): desfaz e pede para tentar de novo.
      if (et) return await desfazer("Não foi possível iniciar o teste grátis. Tente de novo.");
    }

    if (cupom) {
      const { error: ea } = await db.from("atribuicoes").upsert({
        assinatura_id: sub.id, inicio: hoje, cupom: cupom.codigo, parceiro_id: cupom.parceiro_id, user_id: user.id,
        cpf_hash: cpfHash, plano: String(body.plano), valor_cheio: valorCheio, valor_desconto: valor,
        comissao_ate: fimJanela(hoje, cupom.meses),
      }, { onConflict: "assinatura_id,inicio" });
      if (ea) return await desfazer("Não foi possível aplicar o cupom. Tente de novo.");
    }

    const pays = await asaas("GET", `/subscriptions/${sub.id}/payments?limit=100`);
    // Preço cheio de volta para as próximas cobranças. Se falhar aqui, a asaas-sync tenta de novo em 5 minutos.
    if (cupom) await restaurarPreco(sub.id, hoje, valorCheio, valor, pays?.data).catch(() => false);

    if (teste) return resp({ ok: true, teste: true, teste_ate: testeAte, cobranca_em: vencimento, valor });

    const fatura = pays?.data?.[0]?.invoiceUrl;
    if (!fatura) return resp({ erro: "Assinatura criada, mas a fatura não foi encontrada. Fale com a gente." }, 502);
    return resp({ ok: true, url: fatura });
  } catch (e) {
    return resp({ erro: String((e as Error).message || e) }, 400);
  }
});

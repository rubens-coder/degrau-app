// DEGRAU · asaas-assinatura
// Chamada pelo app (aluno logado). Ações:
//   assinar  → cria/reaproveita o cliente no Asaas (externalReference = user_id), cria a assinatura
//              e devolve o link da 1ª fatura (página segura do Asaas: cartão ou Pix).
//              No Essencial, quem nunca testou ganha 7 dias grátis: a 1ª cobrança vence no 8º dia,
//              o acesso libera na hora e nada é cobrado agora (devolve { teste: true, teste_ate }).
//   fatura   → devolve o link da cobrança em aberto da assinatura ativa (para pagar antes ou depois do teste).
//   cancelar → cancela a assinatura ativa do próprio aluno (cancelamento em um clique).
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

const PLANOS: Record<string, { valor: number; nome: string; ciclo?: "MONTHLY" | "YEARLY" }> = {
  fundador:    { valor: 39.90,  nome: "DEGRAU Essencial · Fundador" },
  essencial:   { valor: 49.90,  nome: "DEGRAU Essencial" },
  anual:       { valor: 449.00, nome: "DEGRAU Essencial · Anual", ciclo: "YEARLY" },
  acompanhado: { valor: 149.00, nome: "DEGRAU Acompanhado" },
  premium:     { valor: 349.00, nome: "DEGRAU Premium" },
};

// Promoção do anual por tempo limitado (decisão do Rubens, 01/12/2026: normal R$ 449, promoção R$ 399 no início de janeiro).
// O preço vale para a 1ª anuidade e para as renovações dessa assinatura. O app repete estas datas em PROMO_ANUAL.
const PROMO_ANUAL = { valor: 399.00, de: new Date("2027-01-04T00:00:00-03:00").getTime(), ate: new Date("2027-01-24T23:59:59-03:00").getTime() };
function valorDo(plano: string) {
  const p = PLANOS[plano];
  if (plano === "anual" && Date.now() >= PROMO_ANUAL.de && Date.now() <= PROMO_ANUAL.ate) return PROMO_ANUAL.valor;
  return p.valor;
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
      }
      return resp({ ok: true, canceladas: (subs || []).length });
    }

    // ---- fatura: link da cobrança em aberto ----
    if (body.acao === "fatura") {
      const { data: cli } = await db.from("asaas_clientes").select("asaas_id").eq("user_id", user.id);
      const ids = (cli || []).map((c) => c.asaas_id);
      if (!ids.length) return resp({ erro: "Nenhuma assinatura encontrada." }, 404);
      const { data: sub } = await db.from("asaas_assinaturas").select("asaas_id").in("cliente_id", ids).eq("status", "ACTIVE").limit(1).maybeSingle();
      if (!sub) return resp({ erro: "Nenhuma assinatura ativa." }, 404);
      const pays = await asaas("GET", `/subscriptions/${sub.asaas_id}/payments`);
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
      const { count } = await db.from("asaas_assinaturas").select("*", { count: "exact", head: true }).eq("status", "ACTIVE").eq("valor", 39.90);
      if ((count || 0) >= 50) return resp({ erro: "As 50 vagas de fundador acabaram. Escolha o Essencial." }, 409);
    }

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
    await db.from("asaas_clientes").upsert({ asaas_id: clienteId, nome, email, telefone: aluno?.whatsapp || null, user_id: user.id, atualizado_em: new Date().toISOString() }, { onConflict: "asaas_id" });

    // Teste grátis: Essencial, nunca testou (conta e CPF) e não está no Desafio Sobe 21.
    const hoje = diaBR();
    const cpfHash = await sha256("degrau:" + cpf);
    let teste = false;
    if (TESTE_PLANOS.includes(String(body.plano)) && !aluno?.quer_desafio) {
      const { data: ja } = await db.from("teste_gratis").select("user_id").or(`user_id.eq.${user.id},cpf_hash.eq.${cpfHash}`).limit(1);
      teste = !(ja || []).length;
    }
    const vencimento = teste ? diaBR(TESTE_DIAS) : hoje;       // 1ª cobrança no 8º dia
    const testeAte = diaBR(TESTE_DIAS - 1);                    // último dia grátis

    const valor = valorDo(String(body.plano)), ciclo = plano.ciclo || "MONTHLY";
    const sub = await asaas("POST", "/subscriptions", {
      customer: clienteId, billingType: forma, value: valor, nextDueDate: vencimento, cycle: ciclo,
      description: plano.nome, externalReference: user.id,
    });
    // Grava a assinatura já, para o acesso não esperar o webhook nem a consulta de 5 minutos.
    const agora = new Date().toISOString();
    await db.from("asaas_assinaturas").upsert({
      asaas_id: sub.id, cliente_id: clienteId, valor, ciclo, status: sub.status || "ACTIVE",
      descricao: plano.nome, forma_pagamento: forma, proximo_vencimento: vencimento, criado_em: agora, atualizado_em: agora,
    }, { onConflict: "asaas_id" });

    if (teste) {
      const { error: et } = await db.from("teste_gratis").upsert({
        user_id: user.id, cpf_hash: cpfHash, assinatura_id: sub.id, plano: String(body.plano), inicio: hoje, fim: testeAte,
      }, { onConflict: "user_id" });
      if (et) {
        // Não deu para registrar o teste (ex.: CPF já usado em outra conta ao mesmo tempo): desfaz e pede para tentar de novo.
        await asaas("DELETE", `/subscriptions/${sub.id}`).catch(() => {});
        await db.from("asaas_assinaturas").update({ status: "INACTIVE", cancelado_em: agora, atualizado_em: agora }).eq("asaas_id", sub.id);
        return resp({ erro: "Não foi possível iniciar o teste grátis. Tente de novo." }, 409);
      }
      return resp({ ok: true, teste: true, teste_ate: testeAte, cobranca_em: vencimento, valor });
    }

    const pays = await asaas("GET", `/subscriptions/${sub.id}/payments`);
    const fatura = pays?.data?.[0]?.invoiceUrl;
    if (!fatura) return resp({ erro: "Assinatura criada, mas a fatura não foi encontrada. Fale com a gente." }, 502);
    return resp({ ok: true, url: fatura });
  } catch (e) {
    return resp({ erro: String((e as Error).message || e) }, 400);
  }
});

// DEGRAU · asaas-webhook
// Recebe os avisos do Asaas (pagamentos e assinaturas) e grava no banco com upsert pelo id do Asaas.
// Segredos (Supabase → Edge Functions → Secrets):
//   ASAAS_WEBHOOK_TOKEN  token que você inventa e cadastra igual no webhook do Asaas
//   ASAAS_API_KEY        chave de API do Asaas (busca nome/e-mail do cliente e dados da assinatura)
//   ASAAS_BASE_URL       opcional; padrão = sandbox (https://api-sandbox.asaas.com/v3)
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const BASE = (Deno.env.get("ASAAS_BASE_URL") || "https://api-sandbox.asaas.com/v3").replace(/\/$/, "");
const API_KEY = Deno.env.get("ASAAS_API_KEY") || "";
const TOKEN = Deno.env.get("ASAAS_WEBHOOK_TOKEN") || "";

const ok = (msg = "ok") => new Response(JSON.stringify({ ok: true, msg }), { headers: { "Content-Type": "application/json" } });

function igual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

async function asaas(path: string) {
  if (!API_KEY) return null;
  const r = await fetch(`${BASE}${path}`, { headers: { access_token: API_KEY, "User-Agent": "degrau-app" } });
  return r.ok ? await r.json() : null;
}

async function gravarCliente(id?: string) {
  if (!id) return null;
  const c = await asaas(`/customers/${id}`);
  if (!c) return null;
  await db.from("asaas_clientes").upsert({
    asaas_id: c.id, nome: c.name, email: c.email ? String(c.email).toLowerCase() : null,
    telefone: c.mobilePhone || c.phone || null, atualizado_em: new Date().toISOString(),
    ...(/^[0-9a-f-]{36}$/.test(c.externalReference || "") ? { user_id: c.externalReference } : {}),
  }, { onConflict: "asaas_id" });
  return c;
}

async function gravarAssinatura(s: Record<string, any>, evento: string) {
  const cancelada = /SUBSCRIPTION_(DELETED|INACTIVATED)/.test(evento) || s.deleted === true;
  await db.from("asaas_assinaturas").upsert({
    asaas_id: s.id, cliente_id: s.customer, valor: s.value, ciclo: s.cycle,
    status: cancelada ? "INACTIVE" : s.status, descricao: s.description, forma_pagamento: s.billingType,
    proximo_vencimento: s.nextDueDate || null, criado_em: s.dateCreated || null,
    ...(cancelada ? { cancelado_em: new Date().toISOString() } : {}),
    atualizado_em: new Date().toISOString(),
  }, { onConflict: "asaas_id" });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("método não permitido", { status: 405 });
  if (!TOKEN) return new Response("ASAAS_WEBHOOK_TOKEN não configurado", { status: 500 });
  if (!igual(req.headers.get("asaas-access-token") || "", TOKEN)) return new Response("não autorizado", { status: 401 });

  let body: Record<string, any>;
  try { body = await req.json(); } catch { return new Response("json inválido", { status: 400 }); }

  // Cobranças da DEGRAU Cuida (telemedicina) são tratadas pelo webhook do projeto degrau-saude
  if (String(body.payment?.externalReference || "").startsWith("cuida:")) return ok("cobrança da DEGRAU Cuida");

  const evento = String(body.event || "DESCONHECIDO");
  const alvo = body.payment?.id || body.subscription?.id || "";
  const idEvento = String(body.id || `${evento}:${alvo}:${body.dateCreated || ""}`);

  const { data: ja } = await db.from("asaas_eventos").select("processado").eq("id", idEvento).maybeSingle();
  if (ja?.processado) return ok("evento já processado");
  await db.from("asaas_eventos").upsert({ id: idEvento, evento, payload: body }, { onConflict: "id" });

  try {
    let clienteId: string | undefined;
    let assinaturaAtiva = false;

    if (body.subscription) {
      await gravarAssinatura(body.subscription, evento);
      clienteId = body.subscription.customer;
      assinaturaAtiva = body.subscription.status === "ACTIVE" && !/DELETED|INACTIVATED/.test(evento);
    }

    if (body.payment) {
      const p = body.payment;
      clienteId = clienteId || p.customer;
      await db.from("asaas_pagamentos").upsert({
        asaas_id: p.id, assinatura_id: p.subscription || null, cliente_id: p.customer, valor: p.value,
        valor_liquido: p.netValue ?? null, status: p.status, forma: p.billingType,
        vencimento: p.dueDate || null, pago_em: p.paymentDate || p.clientPaymentDate || null,
        descricao: p.description || null, atualizado_em: new Date().toISOString(),
      }, { onConflict: "asaas_id" });
      if (p.subscription) {
        const s = await asaas(`/subscriptions/${p.subscription}`);
        if (s) { await gravarAssinatura(s, evento); assinaturaAtiva = s.status === "ACTIVE"; }
      }
      if (!/^(CONFIRMED|RECEIVED|RECEIVED_IN_CASH)$/.test(p.status)) assinaturaAtiva = false;
    }

    const cliente = await gravarCliente(clienteId);

    // Quem estava na lista de fundadores e pagou vira "assinante" no painel
    if (assinaturaAtiva && cliente?.email) {
      await db.from("lista_espera")
        .update({ status: "assinante", convertido_em: new Date().toISOString(), atualizado_em: new Date().toISOString() })
        .eq("email", String(cliente.email).toLowerCase())
        .neq("status", "assinante");
    }

    await db.from("asaas_eventos").update({ processado: true, erro: null }).eq("id", idEvento);
    return ok();
  } catch (e) {
    // Responde 200 para o Asaas não pausar a fila; o erro fica registrado para reprocessar.
    await db.from("asaas_eventos").update({ erro: String(e) }).eq("id", idEvento);
    return ok("registrado com erro");
  }
});

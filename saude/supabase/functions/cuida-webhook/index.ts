// DEGRAU Cuida · cuida-webhook (verify_jwt = false; autenticação pelo token do Asaas)
// Só trata cobranças com externalReference "cuida:<consulta>". Grava com upsert pelo id do Asaas.
// Segredos: ASAAS_WEBHOOK_TOKEN (o mesmo cadastrado no webhook do Asaas), ASAAS_API_KEY (estorno quando o horário já foi perdido).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const TOKEN = Deno.env.get("ASAAS_WEBHOOK_TOKEN") || "";
const KEY = Deno.env.get("ASAAS_API_KEY") || "";
const BASE = (Deno.env.get("ASAAS_BASE_URL") || "https://api-sandbox.asaas.com/v3").replace(/\/$/, "");
const ok = (m = "ok") => new Response(JSON.stringify({ ok: true, m }), { headers: { "Content-Type": "application/json" } });

function igual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("método não permitido", { status: 405 });
  if (!TOKEN) return new Response("ASAAS_WEBHOOK_TOKEN não configurado", { status: 500 });
  if (!igual(req.headers.get("asaas-access-token") || "", TOKEN)) return new Response("não autorizado", { status: 401 });
  let body: Record<string, any>;
  try { body = await req.json(); } catch { return new Response("json inválido", { status: 400 }); }
  const p = body.payment;
  const ref = String(p?.externalReference || "");
  if (!p || !ref.startsWith("cuida:")) return ok("não é da DEGRAU Cuida");
  const consulta = ref.slice(6);
  if (!/^[0-9a-f-]{36}$/.test(consulta)) return ok("referência inválida");

  const estornado = /REFUNDED/.test(p.status) || body.event === "PAYMENT_REFUNDED";
  await db.from("pagamentos").upsert({
    asaas_payment_id: p.id, consulta_id: consulta, valor: p.value, status: p.status, billing_type: p.billingType,
    invoice_url: p.invoiceUrl, pago_em: p.paymentDate || p.clientPaymentDate || null,
    ...(estornado ? { estornado_em: new Date().toISOString() } : {}),
    raw: body, updated_at: new Date().toISOString(),
  }, { onConflict: "asaas_payment_id" });

  if (/^(CONFIRMED|RECEIVED|RECEIVED_IN_CASH)$/.test(p.status)) {
    const { data: confirmou, error } = await db.rpc("fn_confirmar_pagamento", { p_consulta: consulta });
    if (error) console.error("confirmar", error.message);
    else if (confirmou === false && KEY) {
      // Pagou depois de perder o horário: devolve o dinheiro automaticamente
      await fetch(`${BASE}/payments/${p.id}/refund`, {
        method: "POST", headers: { access_token: KEY, "Content-Type": "application/json", "User-Agent": "degrau-cuida" },
        body: JSON.stringify({ description: "Horário expirou antes do pagamento" }),
      });
      await db.from("pagamentos").update({ status: "REFUND_REQUESTED", updated_at: new Date().toISOString() }).eq("asaas_payment_id", p.id);
    }
  }
  return ok();
});

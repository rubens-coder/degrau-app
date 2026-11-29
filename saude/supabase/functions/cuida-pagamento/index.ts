// DEGRAU Cuida · cuida-pagamento (verify_jwt = true)
// Ações: "cobrar" (cria a cobrança avulsa da consulta no Asaas) e "cancelar" (aplica a regra e estorna quando couber).
// Segredos: ASAAS_API_KEY, ASAAS_BASE_URL (opcional; padrão sandbox).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_SB, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const BASE = (Deno.env.get("ASAAS_BASE_URL") || "https://api-sandbox.asaas.com/v3").replace(/\/$/, "");
const KEY = Deno.env.get("ASAAS_API_KEY") || "";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const resp = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

async function asaas(path: string, method = "GET", body?: unknown) {
  const r = await fetch(`${BASE}${path}`, {
    method, headers: { access_token: KEY, "Content-Type": "application/json", "User-Agent": "degrau-cuida" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.errors?.[0]?.description || `Asaas ${r.status}`);
  return j;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!KEY) return resp({ erro: "Pagamento ainda não configurado (ASAAS_API_KEY)." }, 500);
  const auth = req.headers.get("Authorization") || "";
  const user = createClient(URL_SB, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await user.auth.getUser();
  if (!u?.user) return resp({ erro: "Faça login." }, 401);

  let b: Record<string, any>;
  try { b = await req.json(); } catch { return resp({ erro: "pedido inválido" }, 400); }
  const consultaId = String(b.consulta_id || "");

  // Confere que a consulta é do paciente logado
  const { data: pac } = await admin.from("pacientes").select("*").eq("user_id", u.user.id).maybeSingle();
  if (!pac) return resp({ erro: "Complete seu cadastro." }, 400);
  const { data: c } = await admin.from("consultas").select("*").eq("id", consultaId).eq("paciente_id", pac.id).maybeSingle();
  if (!c) return resp({ erro: "Consulta não encontrada." }, 404);

  try {
    if (b.acao === "cobrar") {
      if (c.status !== "aguardando_pagamento" || Number(c.valor) <= 0) return resp({ erro: "Esta consulta não precisa de pagamento." }, 400);
      const { data: jaPag } = await admin.from("pagamentos").select("*").eq("consulta_id", c.id).eq("status", "PENDING").maybeSingle();
      if (jaPag?.invoice_url) return resp({ invoiceUrl: jaPag.invoice_url });
      let cliente = pac.asaas_customer_id;
      if (!cliente) {
        const novo = await asaas("/customers", "POST", {
          name: pac.nome, cpfCnpj: pac.cpf, email: pac.email, mobilePhone: pac.telefone || undefined,
          externalReference: `cuida:${u.user.id}`, notificationDisabled: false,
        });
        cliente = novo.id;
        await admin.from("pacientes").update({ asaas_customer_id: cliente }).eq("id", pac.id);
      }
      const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
      const p = await asaas("/payments", "POST", {
        customer: cliente, billingType: "UNDEFINED", value: Number(c.valor), dueDate: hoje,
        description: `DEGRAU Cuida · consulta médica on-line (${c.tipo})`, externalReference: `cuida:${c.id}`,
      });
      await admin.from("pagamentos").upsert({
        asaas_payment_id: p.id, consulta_id: c.id, valor: p.value, status: p.status, billing_type: p.billingType,
        invoice_url: p.invoiceUrl, raw: p, updated_at: new Date().toISOString(),
      }, { onConflict: "asaas_payment_id" });
      return resp({ invoiceUrl: p.invoiceUrl });
    }

    if (b.acao === "cancelar") {
      const { data: regra, error } = await user.rpc("fn_cancelar", { p_consulta: c.id });
      if (error) return resp({ erro: error.message }, 400);
      const { data: pags } = await admin.from("pagamentos").select("*").eq("consulta_id", c.id);
      for (const p of pags || []) {
        if (p.status === "PENDING" || p.status === "OVERDUE") {
          await asaas(`/payments/${p.asaas_payment_id}`, "DELETE");
          await admin.from("pagamentos").update({ status: "DELETED", updated_at: new Date().toISOString() }).eq("asaas_payment_id", p.asaas_payment_id);
        } else if (regra === "reembolso_integral" && /^(CONFIRMED|RECEIVED)$/.test(p.status)) {
          await asaas(`/payments/${p.asaas_payment_id}/refund`, "POST", { description: "Cancelamento com mais de 24h de antecedência" });
          await admin.from("pagamentos").update({ status: "REFUND_REQUESTED", updated_at: new Date().toISOString() }).eq("asaas_payment_id", p.asaas_payment_id);
        }
      }
      return resp({ regra });
    }
    return resp({ erro: "ação desconhecida" }, 400);
  } catch (e) {
    return resp({ erro: String((e as Error).message || e) }, 502);
  }
});

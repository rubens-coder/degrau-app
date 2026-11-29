// DEGRAU · asaas-assinatura
// Chamada pelo app (aluno logado). Ações:
//   assinar  → cria/reaproveita o cliente no Asaas (externalReference = user_id), cria a assinatura
//              e devolve o link da 1ª fatura (página segura do Asaas: cartão ou Pix).
//   cancelar → cancela a assinatura ativa do próprio aluno (cancelamento em um clique).
// Segredos: ASAAS_API_KEY, ASAAS_BASE_URL (opcional; padrão sandbox).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const BASE = (Deno.env.get("ASAAS_BASE_URL") || "https://api-sandbox.asaas.com/v3").replace(/\/$/, "");
const KEY = Deno.env.get("ASAAS_API_KEY") || "";
// Vendas abrem no lançamento; equipe pode testar antes.
const ABERTURA = new Date("2026-12-12T09:00:00-03:00").getTime();

const PLANOS: Record<string, { valor: number; nome: string }> = {
  fundador:    { valor: 39.90,  nome: "DEGRAU Essencial · Fundador" },
  essencial:   { valor: 49.90,  nome: "DEGRAU Essencial" },
  acompanhado: { valor: 119.00, nome: "DEGRAU Acompanhado" },
  premium:     { valor: 249.00, nome: "DEGRAU Premium" },
};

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
  const { data: aluno } = await db.from("alunos").select("nome,email,whatsapp").eq("user_id", user.id).maybeSingle();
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

    const hoje = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
    const sub = await asaas("POST", "/subscriptions", {
      customer: clienteId, billingType: forma, value: plano.valor, nextDueDate: hoje, cycle: "MONTHLY",
      description: plano.nome, externalReference: user.id,
    });
    const pays = await asaas("GET", `/subscriptions/${sub.id}/payments`);
    const fatura = pays?.data?.[0]?.invoiceUrl;
    if (!fatura) return resp({ erro: "Assinatura criada, mas a fatura não foi encontrada. Fale com a gente." }, 502);
    return resp({ ok: true, url: fatura });
  } catch (e) {
    return resp({ erro: String((e as Error).message || e) }, 400);
  }
});

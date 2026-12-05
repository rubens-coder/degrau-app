// DEGRAU · asaas-sync
// Rede de segurança do webhook: a cada 5 minutos (pg_cron, migração 023) lê no Asaas as assinaturas
// e as cobranças delas e grava no banco com upsert pelo id do Asaas, igual ao asaas-webhook.
// Os dois convivem sem duplicar. Só grava o que é da DEGRAU: cobrança sem assinatura (feita à mão no
// painel do Asaas) e o que é da DEGRAU Cuida (externalReference "cuida:") ficam de fora.
// Também cuida dos cupons de parceiro (migrações 028 e 029): devolve o preço cheio às assinaturas que tiveram
// desconto na 1ª cobrança e apura as comissões a cada rodada.
// Quem chama precisa mandar o token do vault (asaas_sync_token) no cabeçalho x-sync-token.
// Segredos: ASAAS_API_KEY, ASAAS_BASE_URL (opcional; padrão sandbox).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const BASE = (Deno.env.get("ASAAS_BASE_URL") || "https://api-sandbox.asaas.com/v3").replace(/\/$/, "");
const KEY = Deno.env.get("ASAAS_API_KEY") || "";
const DIAS_COBRANCAS = 45; // janela de cobranças criadas que são relidas a cada rodada
const PAGO = /^(CONFIRMED|RECEIVED|RECEIVED_IN_CASH)$/;

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

async function asaas(path: string) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(`${BASE}${path}`, {
      signal: ctl.signal,
      headers: { access_token: KEY, "User-Agent": "degrau-app" },
    });
    if (!r.ok) throw new Error(`Asaas ${r.status} em ${path.split("?")[0]}`);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

async function todas(path: string) {
  const itens: Record<string, any>[] = [];
  for (let offset = 0; offset < 5000; offset += 100) {
    const sep = path.includes("?") ? "&" : "?";
    const pag = await asaas(`${path}${sep}limit=100&offset=${offset}`);
    itens.push(...(pag.data || []));
    if (!pag.hasMore) break;
  }
  return itens;
}

const daCuida = (x: Record<string, any>) => String(x.externalReference || "").startsWith("cuida:");

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("método não permitido", { status: 405 });
  const { data: autorizado } = await db.rpc("asaas_sync_token_ok", { p_token: req.headers.get("x-sync-token") || "" });
  if (autorizado !== true) return new Response("não autorizado", { status: 401 });
  if (!KEY) return json({ ok: false, erro: "ASAAS_API_KEY não configurada" }, 500);

  const agora = new Date().toISOString();
  try {
    // 1. Assinaturas (todas: são poucas e o status muda sem aviso quando o webhook falha)
    const assinaturas = (await todas("/subscriptions")).filter((s) => !daCuida(s));
    const idsAssinatura = new Set(assinaturas.map((s) => s.id));
    if (assinaturas.length) {
      const { error } = await db.from("asaas_assinaturas").upsert(assinaturas.map((s) => ({
        asaas_id: s.id, cliente_id: s.customer, valor: s.value, ciclo: s.cycle,
        status: s.deleted ? "INACTIVE" : s.status, descricao: s.description, forma_pagamento: s.billingType,
        proximo_vencimento: s.nextDueDate || null, criado_em: s.dateCreated || null, atualizado_em: agora,
      })), { onConflict: "asaas_id" });
      if (error) throw new Error(`assinaturas: ${error.message}`);
      // Assinatura apagada no Asaas não volta na lista: quem está ACTIVE aqui e sumiu de lá fica INACTIVE
    }
    const { data: ativasAqui } = await db.from("asaas_assinaturas").select("asaas_id").eq("status", "ACTIVE");
    const sumiram = (ativasAqui || []).map((a) => a.asaas_id).filter((id) => !idsAssinatura.has(id));
    for (const id of sumiram) {
      try {
        const s = await asaas(`/subscriptions/${id}`);
        if (s?.deleted || s?.status !== "ACTIVE") {
          await db.from("asaas_assinaturas")
            .update({ status: "INACTIVE", cancelado_em: agora, atualizado_em: agora }).eq("asaas_id", id);
        }
      } catch (_) { /* 404 ou falha pontual: tenta de novo na próxima rodada */ }
    }

    // 2. Cobranças das assinaturas, criadas nos últimos 45 dias
    const desde = new Date(Date.now() - DIAS_COBRANCAS * 86400e3).toISOString().slice(0, 10);
    const cobrancas = (await todas(`/payments?dateCreated%5Bge%5D=${desde}`))
      .filter((p) => p.subscription && idsAssinatura.has(p.subscription) && !daCuida(p));
    if (cobrancas.length) {
      const { error } = await db.from("asaas_pagamentos").upsert(cobrancas.map((p) => ({
        asaas_id: p.id, assinatura_id: p.subscription, cliente_id: p.customer, valor: p.value,
        valor_liquido: p.netValue ?? null, status: p.deleted ? "DELETED" : p.status, forma: p.billingType,
        vencimento: p.dueDate || null, pago_em: p.paymentDate || p.clientPaymentDate || null,
        descricao: p.description || null, atualizado_em: agora,
      })), { onConflict: "asaas_id" });
      if (error) throw new Error(`cobranças: ${error.message}`);
    }

    // 3. Clientes que ainda não estão no banco
    const idsCliente = [...new Set(assinaturas.map((s) => s.customer).filter(Boolean))];
    const { data: conhecidos } = idsCliente.length
      ? await db.from("asaas_clientes").select("asaas_id").in("asaas_id", idsCliente)
      : { data: [] };
    const jaTem = new Set((conhecidos || []).map((c) => c.asaas_id));
    let clientesNovos = 0;
    for (const id of idsCliente.filter((i) => !jaTem.has(i))) {
      const c = await asaas(`/customers/${id}`);
      await db.from("asaas_clientes").upsert({
        asaas_id: c.id, nome: c.name, email: c.email ? String(c.email).toLowerCase() : null,
        telefone: c.mobilePhone || c.phone || null, atualizado_em: agora,
        ...(/^[0-9a-f-]{36}$/.test(c.externalReference || "") ? { user_id: c.externalReference } : {}),
      }, { onConflict: "asaas_id" });
      clientesNovos++;
    }

    // 4. Quem estava na lista de fundadores, tem assinatura ativa e pagou vira "assinante" (igual ao webhook)
    const pagas = new Set(cobrancas.filter((p) => PAGO.test(p.status)).map((p) => p.subscription));
    const clientesPagantes = assinaturas.filter((s) => s.status === "ACTIVE" && !s.deleted && pagas.has(s.id))
      .map((s) => s.customer);
    let convertidos = 0;
    if (clientesPagantes.length) {
      const { data: cli } = await db.from("asaas_clientes").select("email").in("asaas_id", clientesPagantes);
      const emails = (cli || []).map((c) => String(c.email || "").toLowerCase()).filter(Boolean);
      if (emails.length) {
        const { data: conv } = await db.from("lista_espera")
          .update({ status: "assinante", convertido_em: agora, atualizado_em: agora })
          .in("email", emails).neq("status", "assinante").select("email");
        convertidos = conv?.length || 0;
      }
    }

    // 5. Cupom: assinatura com desconto na 1ª cobrança volta ao preço cheio assim que essa cobrança existe no Asaas
    let restaurados = 0;
    const { data: pendentes } = await db.from("atribuicoes")
      .select("assinatura_id,inicio,valor_cheio,valor_desconto").eq("valor_restaurado", false).order("criado_em").limit(50);
    const { data: ativas } = await db.from("asaas_assinaturas").select("asaas_id")
      .in("asaas_id", (pendentes || []).map((a) => a.assinatura_id)).eq("status", "ACTIVE");
    const ativaSet = new Set((ativas || []).map((x) => x.asaas_id));
    for (const a of pendentes || []) {
      try {
        if (!ativaSet.has(a.assinatura_id)) {
          // Assinatura encerrada: não há preço a devolver. Marca para não ocupar a fila.
          await db.from("atribuicoes").update({ valor_restaurado: true }).eq("assinatura_id", a.assinatura_id).eq("inicio", a.inicio);
          continue;
        }
        const pays = (await asaas(`/subscriptions/${a.assinatura_id}/payments?limit=100`))?.data || [];
        const p = pays.find((x: any) => Math.abs(Number(x.value) - Number(a.valor_desconto)) < 0.005);
        if (!p) continue;
        const r = await fetch(`${BASE}/subscriptions/${a.assinatura_id}`, {
          method: "PUT",
          headers: { access_token: KEY, "Content-Type": "application/json", "User-Agent": "degrau-app" },
          body: JSON.stringify({ value: Number(a.valor_cheio), updatePendingPayments: false }),
        });
        if (!r.ok) continue;
        await db.from("atribuicoes").update({ valor_restaurado: true, desconto_pagamento_id: p.id })
          .eq("assinatura_id", a.assinatura_id).eq("inicio", a.inicio);
        restaurados++;
      } catch (_) { /* tenta de novo na próxima rodada */ }
    }

    // 6. Comissões dos parceiros (créditos, estornos e liberação depois de 30 dias)
    const { data: apuracao } = await db.rpc("fn_comissoes_apurar");

    return json({
      ok: true, assinaturas: assinaturas.length, cobrancas: cobrancas.length,
      inativadas: sumiram.length, clientes_novos: clientesNovos, convertidos,
      precos_restaurados: restaurados, comissoes: apuracao ?? null,
    });
  } catch (e) {
    return json({ ok: false, erro: String(e) }, 500);
  }
});

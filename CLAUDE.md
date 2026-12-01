# DEGRAU · treino online por assinatura

Treino que sobe com você, um por vez. Responda sempre em português do Brasil, com linguagem simples.

## Onde está cada coisa
- `site/` · site público estático (degrau.fit), publicado no projeto Vercel `degrau-site`.
- `supabase/migrations/` · banco próprio da DEGRAU no Supabase (projeto `degrau`, ref `qfqfohsjrjvowryovldz`, São Paulo). Nada se mistura com os bancos da Ícaro/ZZYON.
- `docs/` · plano completo, método, conteúdo do Instagram, roteiro de gravação e e-book.
- `scripts/gerar_posts.py` · gera as artes do Instagram em PNG.

## Regras
- Responsável técnico: Eduardo Geremias Lopes, CREF3/SC 009244. Treino, planilha e regra de evolução só vão ao ar com a aprovação dele.
- Nunca prometer quilos nem prazo. Nunca prescrever dieta (é do nutricionista).
- Dado de saúde é dado sensível (LGPD): consentimento explícito, nada exposto ao navegador sem RLS.
- Gravar com upsert pela chave natural (e-mail, id do Asaas). Nunca insert cego.
- Views: `CREATE OR REPLACE`, nunca `DROP` + `CREATE`.
- Segredos (chave do Asaas, service key do Supabase) só nas variáveis da Vercel. Nunca no código, nunca no chat.
- Cancelamento de assinatura sempre pelo próprio app, em um clique.
- Mudança entra por PR; o merge só com o OK do Rubens.
- Site em vários idiomas (pt, en, fr, de, es, it): o português é a origem. Mudança em `site/index.html` ou `site/lista.html` vai para todas as traduções no mesmo PR. A checagem `node scripts/checar_idiomas.mjs` roda sozinha em todo PR que mexe no site (estrutura, preços, números, seletor e hreflang); se a mudança só vale para o português, use a etiqueta "só português" no PR. Idioma novo: crie `site/<código>/` e acrescente o link no seletor do português.
- Em todo pedido do Rubens, acionar os orquestradores, agentes e especialistas da área (marketing, design, jurídico, contábil, educação física etc.) para revisar ou propor antes de entregar.

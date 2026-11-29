# DEGRAU Saúde (nome provisório)

Telemedicina e saúde preventiva ligada à DEGRAU FIT. Banco próprio, separado dos treinos.

- **Supabase:** projeto `degrau-saude` (ref `osysojtcgtlqqsctrbqh`, São Paulo, organização Icaro Express).
- **Médica:** Dra. Marilena Celino Cavalcante, CRM-SC 8733 (clínica geral, sem RQE: não anunciar especialidade).
- **Regras:** consulta paga por atendimento (nunca em mensalidade, para não virar plano de saúde); retorno grátis em 30 dias;
  cancelamento até 24h com reembolso integral, menos de 24h remarca uma vez, falta sem reembolso.
- **Prontuário:** só acréscimo (sem editar nem apagar), leitura só pela médica via `fn_abrir_prontuario`, com registro de acesso. Guardar 20 anos.
- **Antes de atender de verdade:** SPE registrada no CRM-SC com a Dra. Marilena como diretora técnica; conta Asaas da SPE.

Migrações em `supabase/migrations/`.

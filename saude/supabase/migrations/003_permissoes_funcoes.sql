-- Só a agenda pública fica aberta a visitantes; o resto exige login. Funções internas não ficam expostas.
revoke execute on function public.fn_abrir_prontuario(uuid), public.fn_cancelar(uuid), public.fn_remarcar(uuid, uuid),
  public.fn_reservar(uuid, text, text), public.fn_painel_saude(), public.fn_gerar_agenda(uuid, date, date, time, time, int[]),
  public.fn_meu_medico_id(), public.fn_meu_paciente_id(), public.fn_papel(), public.fn_novo_usuario()
  from public, anon;
revoke execute on function public.fn_novo_usuario() from authenticated;
alter function public.fn_bloqueia_alteracao() set search_path = public;
comment on table public.agenda_slots is 'Sem acesso direto: leitura por fn_slots_livres, escrita por fn_reservar/fn_gerar_agenda.';
comment on table public.auditoria_acessos is 'Sem acesso direto: só gravada por funções; leitura pelo service role.';

-- DEGRAU · 003 · Treino onde você estiver: inclui viagem/hotel, ar livre e "varia"
alter table public.lista_espera drop constraint if exists lista_espera_local_treino_check;
alter table public.lista_espera add constraint lista_espera_local_treino_check
  check (local_treino in ('casa_sem_equipamento','casa_com_equipamento','academia','viagem_hotel','ar_livre','varia'));

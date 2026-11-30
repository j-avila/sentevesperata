-- =====================================================================
-- SenteVesperata — BLOCO 6: acesso de visitante sem conta
-- Libera LEITURA do evento e dos obstáculos para quem não está logado.
-- Escrita (reportar, validar, pontos, admin) continua exigindo login.
-- Rodar uma única vez, depois dos Blocos 1 e 2.
-- =====================================================================

grant usage on schema public to anon;
grant select on public.interpretes, public.musicas, public.estado_evento,
                public.alertas, public.obstaculos to anon;

drop policy "interpretes: leitura" on public.interpretes;
create policy "interpretes: leitura" on public.interpretes
  for select to anon, authenticated using (true);

drop policy "musicas: leitura" on public.musicas;
create policy "musicas: leitura" on public.musicas
  for select to anon, authenticated using (true);

drop policy "estado: leitura" on public.estado_evento;
create policy "estado: leitura" on public.estado_evento
  for select to anon, authenticated using (true);

drop policy "alertas: leitura" on public.alertas;
create policy "alertas: leitura" on public.alertas
  for select to anon, authenticated using (true);

drop policy "obstaculos: leitura" on public.obstaculos;
create policy "obstaculos: leitura" on public.obstaculos
  for select to anon, authenticated using (true);

-- ranking visível para visitantes (só nome e pontos)
grant execute on function public.ranking(int) to anon;

-- fotos dos obstáculos visíveis para visitantes
drop policy "fotos: leitura" on storage.objects;
create policy "fotos: leitura" on storage.objects
  for select to anon, authenticated using (bucket_id = 'obstaculos');

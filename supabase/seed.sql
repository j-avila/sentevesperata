-- =====================================================================
-- SenteVesperata — BLOCO 2: dados iniciais
-- =====================================================================
insert into public.interpretes (nome, video_url, ordem) values
  ('Intérprete Ana',   'PENDENTE', 1),
  ('Intérprete Bruno', 'PENDENTE', 2);

insert into public.musicas (ordem, titulo, autor, banda, horario) values
  (1, 'Peixe Vivo',            'Tradicional mineira',              'Banda da Sacada 1', '20:00'),
  (2, 'Carinhoso',             'Pixinguinha',                      'Banda da Sacada 2', '20:12'),
  (3, 'Tico-Tico no Fubá',     'Zequinha de Abreu',                'Banda da Sacada 1', '20:24'),
  (4, 'Aquarela do Brasil',    'Ary Barroso',                      'Banda da Sacada 2', '20:36'),
  (5, 'Asa Branca',            'Luiz Gonzaga e Humberto Teixeira', 'Banda da Sacada 1', '20:48'),
  (6, 'Trem das Onze',         'Adoniran Barbosa',                 'Banda da Sacada 2', '21:00'),
  (7, 'Oh! Minas Gerais',      'Tradicional mineira',              'Banda da Sacada 1', '21:12'),
  (8, 'Cidade Maravilhosa',    'André Filho',                      'Bandas reunidas',   '21:24');

insert into public.estado_evento (id, interprete_ativo_id, musica_atual_id, duracao_turno_min)
values (1,
        (select id from public.interpretes order by ordem limit 1),
        (select id from public.musicas order by ordem limit 1),
        20);

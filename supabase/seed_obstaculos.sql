-- =====================================================================
-- SenteVesperata — obstáculos de demonstração (8, sem foto, semente = true)
-- Gerado por scripts/gerar-seed-obstaculos.mjs a partir de src/data/grafo.json.
-- Rodar no SQL Editor do Supabase depois do schema, do seed e da migração 001.
-- Pode rodar de novo: apaga os obstáculos de demonstração antigos (e as validações deles).
-- Precisa de uma conta de administrador (perfis.is_admin = true): ela aparece como quem reportou.
--
-- O 1º obstáculo fica na rota acessível da demonstração (Mercado Velho → Zona acessível,
-- perfil cadeirante). Confirmado (2 pessoas), a rota desvia por um caminho de tamanho parecido.
-- Os outros 7 ficam longe das rotas da demonstração.
-- =====================================================================

begin;

do $$
begin
  if not exists (select 1 from public.perfis where is_admin) then
    raise exception 'Nenhum administrador encontrado. Crie uma conta no app e rode: update public.perfis set is_admin = true where id = ''<id da conta>'';';
  end if;
end $$;

delete from public.obstaculos where semente = true;

insert into public.obstaculos (categoria, descricao, lat, lng, aresta_id, criado_em, reportado_por, semente)
select v.categoria, v.descricao, v.lat, v.lng, v.aresta_id, v.criado_em,
       (select id from public.perfis where is_admin order by criado_em limit 1), true
from (values
  -- 1. mesa_calcada · Rua do Amparo, 55 m da posição simulada · NA ROTA ACESSÍVEL DA DEMONSTRAÇÃO
  ('mesa_calcada', 'Mesas e cadeiras de bar ocupam a calçada inteira. Não passa cadeira de rodas.', -18.244542, -43.596059, 'w327478430-8163274505-3342680303', now() - interval '6 minutes'),
  -- 2. buraco · Beco da Gaivota, 97 m da posição simulada
  ('buraco', 'Buraco fundo no meio da calçada, perto do meio-fio.', -18.243261, -43.595957, 'w126985509-3342680191-1545772925', now() - interval '14 minutes'),
  -- 3. degrau · Travessa Conselheiro Mata, 123 m da posição simulada
  ('degrau', 'Degrau alto na entrada da calçada, sem rampa ao lado.', -18.244336, -43.597401, 'w327478448-1545772897-369889193', now() - interval '22 minutes'),
  -- 4. sem_rampa · Travessa Doutor Prado, 156 m da posição simulada
  ('sem_rampa', 'Esquina sem rampa: o meio-fio é alto dos dois lados.', -18.244089, -43.594785, 'w327478436-3342680300-1584632349', now() - interval '9 minutes'),
  -- 5. rua_lotada · Beco do Alecrim, 194 m da posição simulada
  ('rua_lotada', 'Muita gente parada na rua para ver as sacadas.', -18.245724, -43.596902, 'w327478410-3342680324-3342680328', now() - interval '31 minutes'),
  -- 6. mesa_calcada · Rua do Rosário, 197 m da posição simulada
  ('mesa_calcada', 'Cadeiras de bar ocupam a calçada até a esquina.', -18.245465, -43.595089, 'w706405412-3342680317-1406246998', now() - interval '18 minutes'),
  -- 7. outro · Beco da Paciência, 222 m da posição simulada
  ('outro', 'Cavalete de obra no caminho, com fita de isolamento.', -18.242413, -43.597409, 'w587226595-1584639559-1584639554', now() - interval '40 minutes'),
  -- 8. buraco · Rua do Ouro, 249 m da posição simulada
  ('buraco', 'Pedras soltas no calçamento formam um buraco.', -18.24185, -43.596203, 'w144988640-4064576659-1584632376', now() - interval '27 minutes')
) as v(categoria, descricao, lat, lng, aresta_id, criado_em);

commit;

-- Conferência: deve listar 8 linhas pendentes
select id, categoria, status, confirmacoes, aresta_id from public.obstaculos where semente order by id;

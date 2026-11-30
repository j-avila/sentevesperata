-- =====================================================================
-- SenteVesperata — BLOCO 1: schema (rodar uma única vez, inteiro)
-- =====================================================================

-- ---------- 1. PERFIS ----------
create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  perfil text not null default 'turista'
    check (perfil in ('surdo','cego','cadeirante_idoso','turista')),
  is_admin boolean not null default false,
  pontos integer not null default 0,
  preferencias jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

-- cria o perfil automaticamente no cadastro (nome e perfil vêm do app)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_perfil text := coalesce(new.raw_user_meta_data->>'perfil', 'turista');
begin
  if v_perfil not in ('surdo','cego','cadeirante_idoso','turista') then
    v_perfil := 'turista';
  end if;
  insert into public.perfis (id, nome, perfil)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'nome', ''), 'Visitante'), v_perfil);
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- o usuário logado é admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.perfis p where p.id = auth.uid()), false);
$$;

-- ---------- 2. EVENTO ----------
create table public.interpretes (
  id serial primary key,
  nome text not null,
  video_url text not null,
  ordem int not null default 0
);

create table public.musicas (
  id serial primary key,
  ordem int not null,
  titulo text not null,
  autor text,
  banda text,
  horario time
);

create table public.estado_evento (
  id int primary key default 1 check (id = 1),
  interprete_ativo_id int references public.interpretes(id),
  turno_iniciado_em timestamptz not null default now(),
  duracao_turno_min int not null default 20,
  musica_atual_id int references public.musicas(id),
  atualizado_em timestamptz not null default now()
);

create table public.alertas (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('chuva','seguranca','pausa','encerramento','geral')),
  titulo text not null,
  mensagem text not null,
  ativo boolean not null default true,
  criado_por uuid references public.perfis(id) default auth.uid(),
  criado_em timestamptz not null default now()
);

-- ---------- 3. CROWDSOURCING ----------
create table public.obstaculos (
  id bigint generated always as identity primary key,
  categoria text not null
    check (categoria in ('mesa_calcada','buraco','degrau','sem_rampa','rua_lotada','outro')),
  descricao text,
  foto_path text,
  lat double precision not null,
  lng double precision not null,
  aresta_id text,
  reportado_por uuid not null references public.perfis(id) default auth.uid(),
  status text not null default 'pendente'
    check (status in ('pendente','confirmado','removido')),
  confirmacoes int not null default 1,   -- o próprio reporte conta como 1
  remocoes int not null default 0,
  semente boolean not null default false, -- dados de demonstração
  criado_em timestamptz not null default now()
);

create table public.validacoes (
  obstaculo_id bigint not null references public.obstaculos(id) on delete cascade,
  usuario_id uuid not null references public.perfis(id) default auth.uid(),
  tipo text not null check (tipo in ('confirma','removido')),
  criado_em timestamptz not null default now(),
  primary key (obstaculo_id, usuario_id)   -- 1 voto por pessoa
);

-- +10 pontos por reporte
create or replace function public.pontos_por_reporte()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not new.semente then
    update public.perfis set pontos = pontos + 10 where id = new.reportado_por;
  end if;
  return new;
end; $$;

create trigger trg_pontos_reporte
  after insert on public.obstaculos
  for each row execute function public.pontos_por_reporte();

-- validação: atualiza contadores, aplica a RN1 e dá +5 pontos
create or replace function public.aplicar_validacao()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_dono uuid;
begin
  select o.reportado_por into v_dono from public.obstaculos o where o.id = new.obstaculo_id;
  if v_dono = new.usuario_id then
    raise exception 'Você não pode validar o próprio reporte';
  end if;

  if new.tipo = 'confirma' then
    update public.obstaculos
       set confirmacoes = confirmacoes + 1,
           status = case when status = 'pendente' and confirmacoes + 1 >= 2
                         then 'confirmado' else status end
     where id = new.obstaculo_id;
  else
    update public.obstaculos
       set remocoes = remocoes + 1,
           status = case when remocoes + 1 >= 2 then 'removido' else status end
     where id = new.obstaculo_id;
  end if;

  update public.perfis set pontos = pontos + 5 where id = new.usuario_id;
  return new;
end; $$;

create trigger trg_validacao
  after insert on public.validacoes
  for each row execute function public.aplicar_validacao();

-- ---------- 4. FUNÇÕES CHAMADAS PELO APP ----------
-- ranking sem expor o perfil de deficiência
create or replace function public.ranking(limite int default 10)
returns table (nome text, pontos int)
language sql stable security definer set search_path = '' as $$
  select p.nome, p.pontos from public.perfis p
   where p.is_admin = false
   order by p.pontos desc, p.criado_em asc
   limit limite;
$$;

-- passa para o próximo intérprete (só admin)
create or replace function public.revezar_interprete()
returns void language plpgsql security definer set search_path = '' as $$
declare v_proximo int;
begin
  if not public.is_admin() then
    raise exception 'Apenas administradores podem fazer o revezamento';
  end if;
  select i.id into v_proximo
    from public.interpretes i
   where i.ordem > coalesce((select ia.ordem from public.estado_evento e
                              join public.interpretes ia on ia.id = e.interprete_ativo_id
                             where e.id = 1), -1)
   order by i.ordem limit 1;
  if v_proximo is null then
    select i.id into v_proximo from public.interpretes i order by i.ordem limit 1;
  end if;
  update public.estado_evento
     set interprete_ativo_id = v_proximo, turno_iniciado_em = now(), atualizado_em = now()
   where id = 1;
end; $$;

-- limpa os dados de teste entre ensaios (só admin)
create or replace function public.resetar_demo()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Apenas administradores podem resetar a demonstração';
  end if;
  delete from public.validacoes where true;
  delete from public.obstaculos where semente = false;
  update public.obstaculos set status = 'pendente', confirmacoes = 1, remocoes = 0
   where semente = true;
  update public.alertas set ativo = false where ativo = true;
  update public.perfis set pontos = 0 where true;
  update public.estado_evento
     set interprete_ativo_id = (select i.id from public.interpretes i order by i.ordem limit 1),
         musica_atual_id = (select m.id from public.musicas m order by m.ordem limit 1),
         turno_iniciado_em = now(), atualizado_em = now()
   where id = 1;
end; $$;

-- ---------- 5. SEGURANÇA (RLS) ----------
alter table public.perfis        enable row level security;
alter table public.interpretes   enable row level security;
alter table public.musicas       enable row level security;
alter table public.estado_evento enable row level security;
alter table public.alertas       enable row level security;
alter table public.obstaculos    enable row level security;
alter table public.validacoes    enable row level security;

create policy "perfis: ler o próprio" on public.perfis
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "perfis: editar o próprio" on public.perfis
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "interpretes: leitura" on public.interpretes
  for select to authenticated using (true);
create policy "musicas: leitura" on public.musicas
  for select to authenticated using (true);
create policy "estado: leitura" on public.estado_evento
  for select to authenticated using (true);
create policy "estado: admin altera" on public.estado_evento
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "alertas: leitura" on public.alertas
  for select to authenticated using (true);
create policy "alertas: admin cria" on public.alertas
  for insert to authenticated with check (public.is_admin());
create policy "alertas: admin altera" on public.alertas
  for update to authenticated using (public.is_admin());

create policy "obstaculos: leitura" on public.obstaculos
  for select to authenticated using (true);
create policy "obstaculos: logado reporta" on public.obstaculos
  for insert to authenticated with check (reportado_por = auth.uid() and semente = false);
create policy "obstaculos: admin altera" on public.obstaculos
  for update to authenticated using (public.is_admin());
create policy "obstaculos: admin apaga" on public.obstaculos
  for delete to authenticated using (public.is_admin());

create policy "validacoes: leitura" on public.validacoes
  for select to authenticated using (true);
create policy "validacoes: logado valida" on public.validacoes
  for insert to authenticated with check (usuario_id = auth.uid());

-- permissões por coluna: ninguém se dá pontos, vira admin ou muda status pelo app
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke update on public.perfis from authenticated;
grant update (nome, perfil, preferencias) on public.perfis to authenticated;
revoke insert on public.obstaculos from authenticated;
grant insert (categoria, descricao, foto_path, lat, lng, aresta_id) on public.obstaculos to authenticated;

-- ---------- 6. FOTOS (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('obstaculos', 'obstaculos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "fotos: enviar na própria pasta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'obstaculos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: leitura" on storage.objects
  for select to authenticated using (bucket_id = 'obstaculos');
create policy "fotos: admin apaga" on storage.objects
  for delete to authenticated using (bucket_id = 'obstaculos' and public.is_admin());

-- ---------- 7. TEMPO REAL ----------
alter publication supabase_realtime
  add table public.obstaculos, public.validacoes, public.alertas, public.estado_evento;

-- ============================================================
-- VITRINE USADOS - configuração do Supabase
-- Cole no SQL Editor e clique em Run.
-- Antes de rodar, troque SEU-PROJETO (linha marcada com <<< EDITAR)
-- e, se a sua tabela se chamar produtoV, troque "produto" por "produtoV".
-- ============================================================

-- 1) Colunas que o site usa (só cria se ainda não existirem)
alter table public.produto add column if not exists preco       numeric(10,2);
alter table public.produto add column if not exists cidade      varchar;
alter table public.produto add column if not exists condicao    varchar;
alter table public.produto add column if not exists imagem_url  text;

-- 2) Bucket público para as fotos
insert into storage.buckets (id, name, public)
values ('produtos', 'produtos', true)
on conflict (id) do update set public = true;

-- 3) Permitir que qualquer pessoa LEIA as fotos do bucket
drop policy if exists "fotos produtos leitura publica" on storage.objects;
create policy "fotos produtos leitura publica"
  on storage.objects for select
  using (bucket_id = 'produtos');

-- 4) Permitir que o site (anon) LEIA a tabela de produtos
alter table public.produto enable row level security;

drop policy if exists "produto leitura publica" on public.produto;
create policy "produto leitura publica"
  on public.produto for select
  to anon, authenticated
  using (true);

-- 5) Preencher os 6 produtos (preços, cidade e condição são EXEMPLOS: edite)
do $$
declare
  base text := 'https://SEU-PROJETO.supabase.co/storage/v1/object/public/produtos/'; -- <<< EDITAR
begin
  update public.produto set imagem_url = base || 'smartphone.jpg',      preco = 899.90, cidade = 'Rio Claro', condicao = 'Seminovo'   where nome = 'Smartphone';
  update public.produto set imagem_url = base || 'fone.jpg',            preco = 129.90, cidade = 'Rio Claro', condicao = 'Usado'      where nome = 'Fone de ouvido';
  update public.produto set imagem_url = base || 'smartwatch.jpg',      preco = 249.90, cidade = 'Rio Claro', condicao = 'Seminovo'   where nome = 'Smartwatch';
  update public.produto set imagem_url = base || 'liquidificador.jpg',  preco = 89.90,  cidade = 'Rio Claro', condicao = 'Usado'      where nome = 'Liquidificador';
  update public.produto set imagem_url = base || 'cafeteira.jpg',       preco = 119.90, cidade = 'Rio Claro', condicao = 'Seminovo'   where nome = 'Cafeteira';
  update public.produto set imagem_url = base || 'airfryer.jpg',        preco = 279.90, cidade = 'Rio Claro', condicao = 'Seminovo'   where nome = 'Air fryer';
end $$;

-- 6) Conferir o resultado
select id, nome, categoria, preco, cidade, condicao, imagem_url from public.produto order by id;

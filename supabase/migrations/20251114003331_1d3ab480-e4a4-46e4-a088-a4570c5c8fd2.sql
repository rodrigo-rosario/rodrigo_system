-- Criar bucket para fotos dos colaboradores
insert into storage.buckets (id, name, public)
values ('colaboradores-fotos', 'colaboradores-fotos', true);

-- Políticas RLS para o bucket
create policy "Fotos são publicamente acessíveis"
on storage.objects for select
using (bucket_id = 'colaboradores-fotos');

create policy "Usuários autenticados podem fazer upload de fotos"
on storage.objects for insert
with check (
  bucket_id = 'colaboradores-fotos' 
  and auth.role() = 'authenticated'
);

create policy "Usuários autenticados podem atualizar fotos"
on storage.objects for update
using (
  bucket_id = 'colaboradores-fotos' 
  and auth.role() = 'authenticated'
);

create policy "Usuários autenticados podem deletar fotos"
on storage.objects for delete
using (
  bucket_id = 'colaboradores-fotos' 
  and auth.role() = 'authenticated'
);
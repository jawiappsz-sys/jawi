create table if not exists public.jawiz_progress (
 owner uuid references auth.users(id) on delete cascade not null,
 activity text not null check(char_length(activity)<100),
 value jsonb not null,
 primary key (owner,activity)
);
alter table public.jawiz_progress enable row level security;
revoke all on public.jawiz_progress from public, anon, authenticated;
grant select,insert,update,delete on public.jawiz_progress to authenticated;
drop policy if exists sendiri on public.jawiz_progress;
create policy sendiri on public.jawiz_progress for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
create table if not exists public.jawiz_video (
 bab int check (bab between 1 and 22),
 subbab int default 0 check(subbab>=0),
 url text not null check(url like 'https://%'),
 primary key (bab,subbab)
);
alter table public.jawiz_video enable row level security;
revoke all on public.jawiz_video from public, anon, authenticated;
grant select on public.jawiz_video to anon, authenticated;
drop policy if exists tonton on public.jawiz_video;
create policy tonton on public.jawiz_video for select to anon, authenticated using (true);
insert into storage.buckets(id,name,public,allowed_mime_types) values ('jawiz-video','jawiz-video',true,array['video/mp4','video/webm']) on conflict (id) do nothing;

-- =====================================================================
-- KELAS DAN MURID. Selamat dijalankan berulang kali.
-- Guru masuk dengan Google. Murid masuk dengan kod kelas + nama + PIN.
-- Murid memakai sesi tanpa nama Supabase, jadi tiada e-mel kanak-kanak disimpan.
-- =====================================================================
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.jawiz_kelas (
 id uuid primary key default gen_random_uuid(),
 guru uuid not null references auth.users(id) on delete cascade,
 nama text not null check(char_length(nama) between 1 and 40),
 kod text not null unique,
 dibuat timestamptz not null default now()
);
create index if not exists jawiz_kelas_guru on public.jawiz_kelas(guru);
create table if not exists public.jawiz_murid (
 id uuid primary key default gen_random_uuid(),
 kelas uuid not null references public.jawiz_kelas(id) on delete cascade,
 nama text not null check(char_length(nama) between 1 and 15),
 pin_hash text not null,
 gagal int not null default 0,
 kunci_hingga timestamptz,
 dibuat timestamptz not null default now()
);
create unique index if not exists jawiz_murid_nama on public.jawiz_murid(kelas, lower(nama));
create table if not exists public.jawiz_sesi (
 uid uuid primary key references auth.users(id) on delete cascade,
 murid uuid not null references public.jawiz_murid(id) on delete cascade
);
create index if not exists jawiz_sesi_murid on public.jawiz_sesi(murid);
create table if not exists public.jawiz_rekod (
 murid uuid not null references public.jawiz_murid(id) on delete cascade,
 activity text not null check(char_length(activity)<100),
 value jsonb not null check(pg_column_size(value)<4000),
 primary key (murid,activity)
);

alter table public.jawiz_kelas enable row level security;
alter table public.jawiz_murid enable row level security;
alter table public.jawiz_sesi enable row level security;
alter table public.jawiz_rekod enable row level security;
revoke all on public.jawiz_kelas, public.jawiz_murid, public.jawiz_sesi, public.jawiz_rekod from public, anon, authenticated;
grant select, delete on public.jawiz_kelas to authenticated;
-- pin_hash, gagal dan kunci_hingga tidak boleh dibaca oleh sesiapa melalui API
grant select (id,kelas,nama,dibuat) on public.jawiz_murid to authenticated;
grant delete on public.jawiz_murid to authenticated;
grant select, insert, update on public.jawiz_rekod to authenticated;

create or replace function public.jawiz_murid_saya() returns uuid
language sql stable security definer set search_path='' as $$
 select murid from public.jawiz_sesi where uid=(select auth.uid())
$$;
create or replace function public.jawiz_kelas_saya(p_kelas uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.jawiz_kelas where id=p_kelas and guru=(select auth.uid()))
$$;
create or replace function public.jawiz_guru_bagi(p_murid uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.jawiz_murid m join public.jawiz_kelas k on k.id=m.kelas
  where m.id=p_murid and k.guru=(select auth.uid()))
$$;

drop policy if exists guru_kelas on public.jawiz_kelas;
create policy guru_kelas on public.jawiz_kelas for all to authenticated using (guru=(select auth.uid())) with check (guru=(select auth.uid()));
drop policy if exists guru_murid on public.jawiz_murid;
create policy guru_murid on public.jawiz_murid for all to authenticated using (public.jawiz_kelas_saya(kelas)) with check (public.jawiz_kelas_saya(kelas));
drop policy if exists baca_rekod on public.jawiz_rekod;
create policy baca_rekod on public.jawiz_rekod for select to authenticated using (murid=(select public.jawiz_murid_saya()) or public.jawiz_guru_bagi(murid));
drop policy if exists tulis_rekod on public.jawiz_rekod;
create policy tulis_rekod on public.jawiz_rekod for insert to authenticated with check (murid=(select public.jawiz_murid_saya()));
drop policy if exists ubah_rekod on public.jawiz_rekod;
create policy ubah_rekod on public.jawiz_rekod for update to authenticated using (murid=(select public.jawiz_murid_saya())) with check (murid=(select public.jawiz_murid_saya()));

-- Nombor rawak yang selamat untuk PIN dan kod
create or replace function public.jawiz_rawak(n int) returns int
language sql volatile set search_path='' as $$
 select (('x'||encode(extensions.gen_random_bytes(4),'hex'))::bit(32)::bigint % n)::int
$$;
create or replace function public.jawiz_buat_kelas(p_nama text) returns text
language plpgsql security definer set search_path='' as $$
declare v_kod text; v_huruf text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
 if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Akaun guru diperlukan'; end if;
 if (select count(*) from public.jawiz_kelas where guru=auth.uid())>=20 then raise exception 'Had 20 kelas'; end if;
 loop
  select string_agg(substr(v_huruf,1+public.jawiz_rawak(length(v_huruf)),1),'') into v_kod from generate_series(1,6);
  exit when not exists(select 1 from public.jawiz_kelas where kod=v_kod);
 end loop;
 insert into public.jawiz_kelas(guru,nama,kod) values(auth.uid(),trim(p_nama),v_kod);
 return v_kod;
end $$;
create or replace function public.jawiz_tambah_murid(p_kelas uuid,p_nama text) returns text
language plpgsql security definer set search_path='' as $$
declare v_pin text := lpad(public.jawiz_rawak(10000)::text,4,'0');
begin
 if not public.jawiz_kelas_saya(p_kelas) then raise exception 'Bukan kelas anda'; end if;
 if (select count(*) from public.jawiz_murid where kelas=p_kelas)>=60 then raise exception 'Had 60 murid'; end if;
 insert into public.jawiz_murid(kelas,nama,pin_hash) values(p_kelas,trim(p_nama),extensions.crypt(v_pin,extensions.gen_salt('bf')));
 return v_pin;
end $$;
-- PIN baharu turut melog keluar peranti lama murid
create or replace function public.jawiz_pin_baharu(p_murid uuid) returns text
language plpgsql security definer set search_path='' as $$
declare v_pin text := lpad(public.jawiz_rawak(10000)::text,4,'0');
begin
 if not public.jawiz_guru_bagi(p_murid) then raise exception 'Bukan murid anda'; end if;
 update public.jawiz_murid set pin_hash=extensions.crypt(v_pin,extensions.gen_salt('bf')),gagal=0,kunci_hingga=null where id=p_murid;
 delete from public.jawiz_sesi where murid=p_murid;
 return v_pin;
end $$;
-- Lima PIN salah mengunci murid selama 10 minit
create or replace function public.jawiz_masuk(p_kod text,p_nama text,p_pin text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare m record;
begin
 if auth.uid() is null or not coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'Sesi murid diperlukan'; end if;
 select x.id,x.nama,x.pin_hash,x.kunci_hingga,k.nama as kelas into m
  from public.jawiz_murid x join public.jawiz_kelas k on k.id=x.kelas
  where k.kod=upper(trim(p_kod)) and lower(x.nama)=lower(trim(p_nama)) for update of x;
 if not found then return jsonb_build_object('ok',false,'sebab','salah'); end if;
 if m.kunci_hingga>now() then return jsonb_build_object('ok',false,'sebab','kunci'); end if;
 if extensions.crypt(p_pin,m.pin_hash)<>m.pin_hash then
  update public.jawiz_murid set
   gagal=case when gagal+1>=5 then 0 else gagal+1 end,
   kunci_hingga=case when gagal+1>=5 then now()+interval '10 minutes' else null end
   where id=m.id;
  return jsonb_build_object('ok',false,'sebab','salah');
 end if;
 update public.jawiz_murid set gagal=0,kunci_hingga=null where id=m.id;
 insert into public.jawiz_sesi(uid,murid) values(auth.uid(),m.id) on conflict(uid) do update set murid=excluded.murid;
 return jsonb_build_object('ok',true,'murid',jsonb_build_object('id',m.id,'nama',m.nama,'kelas',m.kelas));
end $$;
create or replace function public.jawiz_saya() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',m.id,'nama',m.nama,'kelas',k.nama)
 from public.jawiz_sesi s join public.jawiz_murid m on m.id=s.murid join public.jawiz_kelas k on k.id=m.kelas
 where s.uid=(select auth.uid())
$$;
revoke execute on function public.jawiz_rawak(int),public.jawiz_murid_saya(),public.jawiz_kelas_saya(uuid),public.jawiz_guru_bagi(uuid),public.jawiz_buat_kelas(text),public.jawiz_tambah_murid(uuid,text),public.jawiz_pin_baharu(uuid),public.jawiz_masuk(text,text,text),public.jawiz_saya() from public, anon, authenticated;
grant execute on function public.jawiz_murid_saya(),public.jawiz_kelas_saya(uuid),public.jawiz_guru_bagi(uuid),public.jawiz_buat_kelas(text),public.jawiz_tambah_murid(uuid,text),public.jawiz_pin_baharu(uuid),public.jawiz_masuk(text,text,text),public.jawiz_saya() to authenticated;

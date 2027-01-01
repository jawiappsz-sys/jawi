-- JawiZ: pangkalan data peserta dan kemajuan. Selamat dijalankan berulang kali.
-- Peserta masuk dengan Google. Setiap peserta hanya boleh membaca dan mengubah rekod sendiri.
--
--   jawiz_peserta    satu baris bagi setiap peserta (dibuat sendiri selepas log masuk pertama)
--   jawiz_progress   keadaan terkini: topik dibaca, bintang, markah, misi harian
--   jawiz_sejarah    catatan setiap topik, permainan dan kuiz yang dibuat
--   jawiz_video      pautan video pengajaran
--   jawiz_dalaman.*  laporan untuk pemilik sahaja, dibuka melalui papan pemuka Supabase

create schema if not exists jawiz_dalaman;
revoke all on schema jawiz_dalaman from public, anon, authenticated;

-- 1. PESERTA -----------------------------------------------------------
create table if not exists public.jawiz_peserta (
 id uuid primary key references auth.users(id) on delete cascade,
 nama text not null default 'Kawan' check (char_length(nama) between 1 and 15),
 watak smallint not null default 1 check (watak between 0 and 3),
 daftar timestamptz not null default now(),
 aktif timestamptz not null default now()
);
alter table public.jawiz_peserta enable row level security;
revoke all on public.jawiz_peserta from public, anon, authenticated;
grant select on public.jawiz_peserta to authenticated;
drop policy if exists sendiri on public.jawiz_peserta;
create policy sendiri on public.jawiz_peserta for select to authenticated using (id=(select auth.uid()));

create or replace function jawiz_dalaman.peserta_baharu() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.jawiz_peserta(id) values(new.id) on conflict (id) do nothing;
 return new;
end $$;
drop trigger if exists jawiz_peserta_baharu on auth.users;
create trigger jawiz_peserta_baharu after insert on auth.users for each row execute function jawiz_dalaman.peserta_baharu();
insert into public.jawiz_peserta(id) select id from auth.users on conflict (id) do nothing;

-- 2. KEMAJUAN TERKINI --------------------------------------------------
create table if not exists public.jawiz_progress (
 owner uuid not null references auth.users(id) on delete cascade,
 activity text not null,
 value jsonb not null,
 dikemas timestamptz not null default now(),
 primary key (owner,activity)
);
alter table public.jawiz_progress add column if not exists dikemas timestamptz not null default now();
-- Hanya kunci yang dikenali: profile, hari, last, baca3-0, kuiz5, tarik-tali8 ...
-- Profil anak tambahan dalam akaun yang sama memakai awalan k2. hingga k99. (k2.profile, k2.kuiz5). Tanpa awalan = profil pertama.
alter table public.jawiz_progress drop constraint if exists jawiz_progress_activity_check;
alter table public.jawiz_progress add constraint jawiz_progress_activity_check
 check (activity ~ '^(k([2-9]|[1-9][0-9])[.])?(profile|hari|last|baca([1-9]|1[0-9]|2[0-2])-[0-9]{1,2}|(?!baca)[a-z][a-z-]{1,24}([1-9]|1[0-9]|2[0-2]))$');
alter table public.jawiz_progress drop constraint if exists jawiz_progress_value_check;
alter table public.jawiz_progress add constraint jawiz_progress_value_check check (pg_column_size(value)<1000);
alter table public.jawiz_progress enable row level security;
revoke all on public.jawiz_progress from public, anon, authenticated;
grant select, insert, update, delete on public.jawiz_progress to authenticated;
drop policy if exists sendiri on public.jawiz_progress;
create policy sendiri on public.jawiz_progress for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);

-- 3. SEJARAH AKTIVITI --------------------------------------------------
create table if not exists public.jawiz_sejarah (
 id bigint generated always as identity primary key,
 owner uuid not null references auth.users(id) on delete cascade,
 jenis text not null check (jenis in ('baca','main','kuiz')),
 bab smallint not null check (bab between 1 and 22),
 topik smallint,
 aktiviti text not null,
 betul int,
 jumlah int,
 bintang smallint,
 cubaan int,
 masa timestamptz not null default now()
);
alter table public.jawiz_sejarah add column if not exists anak smallint not null default 1;
create index if not exists jawiz_sejarah_owner on public.jawiz_sejarah(owner, masa desc);
alter table public.jawiz_sejarah enable row level security;
revoke all on public.jawiz_sejarah from public, anon, authenticated;
grant select on public.jawiz_sejarah to authenticated;
drop policy if exists sendiri on public.jawiz_sejarah;
create policy sendiri on public.jawiz_sejarah for select to authenticated using (owner=(select auth.uid()));

-- Nombor bulat yang munasabah daripada JSON, jika tidak null
create or replace function jawiz_dalaman.nombor(v jsonb, k text, had numeric) returns numeric
language sql immutable set search_path='' as $$
 select case when jsonb_typeof(v->k)='number' and (v->>k)::numeric between 0 and had then trunc((v->>k)::numeric) end
$$;

-- Peranti lama tidak boleh menurunkan bintang yang sudah diperoleh
create or replace function jawiz_dalaman.jaga_kemajuan() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 -- Profil anak yang sudah dipadam tidak boleh dihidupkan semula oleh peranti lama
 if new.activity ~ '^k[0-9]+[.]' and exists(select 1 from public.jawiz_progress g where g.owner=new.owner
  and g.activity=split_part(new.activity,'.',1)||'.profile' and g.value ? 'hapus') then return null; end if;
 new.dikemas := now();
 if tg_op='UPDATE' and new.value ? 'stars' and old.value ? 'stars' then
  new.value := new.value || jsonb_build_object(
   'stars', greatest(jawiz_dalaman.nombor(new.value,'stars',3), jawiz_dalaman.nombor(old.value,'stars',3), 0),
   'tries', greatest(jawiz_dalaman.nombor(new.value,'tries',1e6), jawiz_dalaman.nombor(old.value,'tries',1e6), 1));
 end if;
 return new;
end $$;
drop trigger if exists jaga on public.jawiz_progress;
create trigger jaga before insert or update on public.jawiz_progress for each row execute function jawiz_dalaman.jaga_kemajuan();

-- Setiap perubahan kemajuan dicatat dan profil peserta dikemas kini
create or replace function jawiz_dalaman.catat_kemajuan() returns trigger
language plpgsql security definer set search_path='' as $$
declare v jsonb := new.value; m text[]; t numeric; w timestamptz := now(); a int := 1; k text := new.activity;
begin
 if tg_op='UPDATE' and v is not distinct from old.value then return null; end if;
 insert into public.jawiz_peserta(id) values(new.owner) on conflict (id) do update set aktif=now();
 if k ~ '^k[0-9]+[.]' then a := substring(k from '^k([0-9]+)')::int; k := split_part(k,'.',2); end if;
 if a>1 and k='profile' then
  if v ? 'hapus' then
   delete from public.jawiz_progress where owner=new.owner and activity like 'k'||a||'.%' and activity<>new.activity;
   delete from public.jawiz_sejarah where owner=new.owner and anak=a;
  end if;
  return null;
 end if;
 if k='profile' then
  update public.jawiz_peserta set
   nama=coalesce(nullif(left(trim(v->>'name'),15),''),nama),
   watak=coalesce(jawiz_dalaman.nombor(v,'watak',3)::smallint,watak)
   where id=new.owner;
  return null;
 end if;
 m := regexp_match(k,'^baca([0-9]+)-([0-9]+)$');
 if m is not null then
  if tg_op='INSERT' then
   insert into public.jawiz_sejarah(owner,anak,jenis,bab,topik,aktiviti) values(new.owner,a,'baca',m[1]::int,m[2]::int+1,'baca');
  end if;
  return null;
 end if;
 m := regexp_match(k,'^([a-z-]+)([0-9]+)$');
 if m is null then return null; end if;
 -- masa sebenar bermain, termasuk latihan di luar talian
 t := jawiz_dalaman.nombor(v,'date',9e12);
 if t is not null then w := least(now(), greatest(to_timestamp(t/1000), now()-interval '1 year')); end if;
 insert into public.jawiz_sejarah(owner,anak,jenis,bab,aktiviti,betul,jumlah,bintang,cubaan,masa) values(
  new.owner, a, case when m[1]='kuiz' then 'kuiz' else 'main' end, m[2]::int, m[1],
  jawiz_dalaman.nombor(v,'hits',1000)::int, jawiz_dalaman.nombor(v,'total',1000)::int,
  coalesce(jawiz_dalaman.nombor(v,'dapat',3),jawiz_dalaman.nombor(v,'stars',3))::smallint,
  jawiz_dalaman.nombor(v,'tries',1e6)::int, w);
 return null;
end $$;
drop trigger if exists catat on public.jawiz_progress;
create trigger catat after insert or update on public.jawiz_progress for each row execute function jawiz_dalaman.catat_kemajuan();

-- 4. PADAM AKAUN SENDIRI -----------------------------------------------
create or replace function public.jawiz_padam_akaun() returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Log masuk diperlukan'; end if;
 delete from auth.users where id=auth.uid(); -- semua rekod peserta turut dipadam
end $$;
revoke execute on function public.jawiz_padam_akaun() from public, anon, authenticated;
grant execute on function public.jawiz_padam_akaun() to authenticated;

-- 5. VIDEO -------------------------------------------------------------
create table if not exists public.jawiz_video (
 bab int check (bab between 1 and 22),
 subbab int default 0 check (subbab>=0),
 url text not null check (url like 'https://%'),
 primary key (bab,subbab)
);
alter table public.jawiz_video enable row level security;
revoke all on public.jawiz_video from public, anon, authenticated;
grant select on public.jawiz_video to anon, authenticated;
drop policy if exists tonton on public.jawiz_video;
create policy tonton on public.jawiz_video for select to anon, authenticated using (true);
insert into storage.buckets(id,name,public,allowed_mime_types) values ('jawiz-video','jawiz-video',true,array['video/mp4','video/webm']) on conflict (id) do nothing;

-- SEKATAN: e-mel yang tidak boleh menggunakan JawiZ. Boleh disekat sebelum orang itu mendaftar. Rekodnya tidak dipadam.
-- Titik dan "+label" diabaikan bagi Gmail kerana semuanya peti e-mel yang sama.
create or replace function jawiz_dalaman.kunci_emel(e text) returns text
language sql immutable set search_path='' as $$
 select case when d in ('gmail.com','googlemail.com') then replace(split_part(n,'+',1),'.','')||'@gmail.com' else n||'@'||d end
 from (select split_part(lower(trim(e)),'@',1) n, split_part(lower(trim(e)),'@',2) d) x
$$;
create table if not exists jawiz_dalaman.sekatan (
 kunci text primary key,
 emel text not null check (emel=lower(emel) and emel ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' and char_length(emel)<=120),
 oleh text,
 masa timestamptz not null default now()
);
alter table jawiz_dalaman.sekatan enable row level security;
-- JawiZ hanya menerima Google atau kod e-mel. Sesi kata laluan ditolak: sesiapa boleh mendaftar e-mel orang lain dengan kata laluan
-- sebelum pemiliknya masuk, dan kata laluan itu mungkin kekal selepas pemilik sebenar mengesahkan e-melnya.
create or replace function jawiz_dalaman.sesi_sah() returns boolean
language sql stable set search_path='' as $$
 select not coalesce(coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb->'amr' @> '[{"method":"password"}]'::jsonb,false)
$$;
-- true jika akaun yang sedang masuk boleh menggunakan JawiZ
create or replace function public.jawiz_akses() returns boolean
language sql stable security definer set search_path='' as $$
 select jawiz_dalaman.sesi_sah() and not exists(select 1 from auth.users u join jawiz_dalaman.sekatan s on s.kunci=jawiz_dalaman.kunci_emel(u.email) where u.id=auth.uid())
$$;
revoke execute on function public.jawiz_akses() from public, anon, authenticated;
grant execute on function public.jawiz_akses() to authenticated;
drop policy if exists akses on public.jawiz_progress;
create policy akses on public.jawiz_progress as restrictive for all to authenticated using ((select public.jawiz_akses())) with check ((select public.jawiz_akses()));

-- 6. LAPORAN PEMILIK (SQL Editor atau Table Editor, skema jawiz_dalaman) ---
create or replace view jawiz_dalaman.laporan_peserta as
select p.id, p.nama, u.email as emel, p.daftar, u.last_sign_in_at as log_masuk_akhir, p.aktif as aktif_akhir,
 (select count(*) from public.jawiz_progress g where g.owner=p.id and g.activity ~ '^baca[0-9]') as topik_dibaca,
 (select coalesce(sum(jawiz_dalaman.nombor(g.value,'stars',3)),0)::int from public.jawiz_progress g where g.owner=p.id and g.activity !~ '^k[0-9]+[.]') as bintang,
 (select count(*) from public.jawiz_progress g where g.owner=p.id and g.activity ~ '^kuiz[0-9]' and jawiz_dalaman.nombor(g.value,'stars',3)=3) as pelekat,
 (select count(*) from public.jawiz_sejarah s where s.owner=p.id and s.anak=1 and s.jenis='main') as kali_main,
 (select count(*) from public.jawiz_sejarah s where s.owner=p.id and s.anak=1 and s.jenis='kuiz') as kali_kuiz,
 (select round(100.0*sum(s.betul)/nullif(sum(s.jumlah),0)) from public.jawiz_sejarah s where s.owner=p.id and s.anak=1 and s.jenis='kuiz') as purata_kuiz
from public.jawiz_peserta p join auth.users u on u.id=p.id
order by p.aktif desc;
create or replace view jawiz_dalaman.laporan_bab as
select b as bab,
 count(distinct (s.owner,s.anak)) filter (where s.owner is not null) as peserta,
 count(*) filter (where s.jenis='baca') as topik_dibaca,
 count(*) filter (where s.jenis='main') as kali_main,
 count(*) filter (where s.jenis='kuiz') as kali_kuiz,
 round(100.0*sum(s.betul) filter (where s.jenis='kuiz')/nullif(sum(s.jumlah) filter (where s.jenis='kuiz'),0)) as purata_kuiz
from generate_series(1,22) b left join public.jawiz_sejarah s on s.bab=b
group by b order by b;
revoke all on all tables in schema jawiz_dalaman from public, anon, authenticated;
revoke execute on all functions in schema jawiz_dalaman from public, anon, authenticated;

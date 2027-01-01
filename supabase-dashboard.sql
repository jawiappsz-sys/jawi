-- JawiZ: akses dan laporan untuk dashboard cikgu. Jalankan selepas supabase.sql. Selamat dijalankan berulang kali.
-- Laporan boleh dibaca tanpa log masuk hanya apabila suis ini dihidupkan (asalnya mati):
--   update jawiz_dalaman.tetapan set terbuka=true;    -- tutup semula: set terbuka=false
-- Apabila suis mati, hanya e-mel dalam jawiz_dalaman.cikgu boleh membaca laporan. Cikgu utama juga boleh menambah cikgu dan memadam peserta.
-- Cikgu pertama ditambah sekali melalui SQL Editor:
--   insert into jawiz_dalaman.cikgu(emel,utama) values('nama@contoh.com',true);

create table if not exists jawiz_dalaman.cikgu (
 emel text primary key check (emel=lower(emel) and emel ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' and char_length(emel)<=120),
 utama boolean not null default false,
 oleh text,
 ditambah timestamptz not null default now()
);
create table if not exists jawiz_dalaman.log_masuk (
 id bigint generated always as identity primary key,
 owner uuid not null references auth.users(id) on delete cascade,
 peranti text not null default 'Peranti lain',
 masa timestamptz not null default now()
);
create index if not exists log_masuk_owner on jawiz_dalaman.log_masuk(owner, id desc);
create table if not exists jawiz_dalaman.log_cikgu (
 id bigint generated always as identity primary key,
 emel text not null,
 tindakan text not null,
 butiran text,
 masa timestamptz not null default now()
);
alter table jawiz_dalaman.cikgu enable row level security;
alter table jawiz_dalaman.log_masuk enable row level security;
alter table jawiz_dalaman.log_cikgu enable row level security;
create index if not exists jawiz_sejarah_masa on public.jawiz_sejarah(masa desc, id desc);

-- LOG MASUK: jenis peranti sahaja, alamat IP tidak disalin ----------------
create or replace function jawiz_dalaman.peranti(ua text) returns text
language sql immutable set search_path='' as $$
 select case when coalesce(ua,'')='' then 'Peranti lain' else
  case when ua ~ 'iPhone' then 'iPhone' when ua ~ 'iPad' then 'iPad' when ua ~ 'Android' then 'Android'
   when ua ~ 'Windows' then 'Windows' when ua ~ 'CrOS' then 'Chromebook' when ua ~ 'Macintosh' then 'Mac' when ua ~ 'Linux' then 'Linux' else 'Peranti lain' end
  || case when ua ~ 'Edg' then ' · Edge' when ua ~ 'SamsungBrowser' then ' · Samsung Internet' when ua ~ 'OPR|Opera' then ' · Opera'
   when ua ~ 'Firefox|FxiOS' then ' · Firefox' when ua ~ 'Chrome|CriOS' then ' · Chrome' when ua ~ 'Safari' then ' · Safari' else '' end end
$$;
create or replace function jawiz_dalaman.catat_masuk() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into jawiz_dalaman.log_masuk(owner,peranti) values(new.user_id,jawiz_dalaman.peranti(new.user_agent));
 return null;
exception when others then return null; -- catatan tidak boleh menghalang log masuk
end $$;
drop trigger if exists jawiz_catat_masuk on auth.sessions;
create trigger jawiz_catat_masuk after insert on auth.sessions for each row execute function jawiz_dalaman.catat_masuk();

-- SIAPA CIKGU -------------------------------------------------------------
create or replace function jawiz_dalaman.semak(p_utama boolean default false) returns text
language plpgsql stable security definer set search_path='' as $$
declare v text;
begin
 select c.emel into v from auth.users u join jawiz_dalaman.cikgu c on c.emel=lower(u.email)
  where u.id=auth.uid() and u.email_confirmed_at is not null and jawiz_dalaman.sesi_sah() and (c.utama or not p_utama);
 if v is null then raise exception 'Akses cikgu diperlukan' using errcode='42501'; end if;
 return v;
end $$;
create or replace view jawiz_dalaman.orang as
select p.id, p.nama, p.watak, u.email as emel, p.daftar,
 greatest(p.aktif,(select max(l.masa) from jawiz_dalaman.log_masuk l where l.owner=p.id)) as aktif, -- log masuk juga dikira aktif
 (c.emel is not null) as cikgu, s.masa as disekat
from public.jawiz_peserta p join auth.users u on u.id=p.id left join jawiz_dalaman.cikgu c on c.emel=lower(u.email)
 left join jawiz_dalaman.sekatan s on s.kunci=jawiz_dalaman.kunci_emel(u.email);
-- Status sekatan hanya untuk cikgu yang log masuk; pelawat dashboard terbuka mendapat null
create or replace function jawiz_dalaman.ialah_cikgu() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join jawiz_dalaman.cikgu c on c.emel=lower(u.email) where u.id=auth.uid() and u.email_confirmed_at is not null and jawiz_dalaman.sesi_sah())
$$;

create or replace function public.jawiz_dash_saya() returns jsonb
language plpgsql security definer set search_path='' as $$
declare v jawiz_dalaman.cikgu;
begin
 select c.* into v from auth.users u join jawiz_dalaman.cikgu c on c.emel=lower(u.email) where u.id=auth.uid() and u.email_confirmed_at is not null and jawiz_dalaman.sesi_sah();
 if v.emel is null then return jsonb_build_object('cikgu',false); end if;
 if not exists(select 1 from jawiz_dalaman.log_cikgu where emel=v.emel and tindakan='buka' and masa>now()-interval '30 minutes') then
  insert into jawiz_dalaman.log_cikgu(emel,tindakan) values(v.emel,'buka');
 end if;
 return jsonb_build_object('cikgu',true,'utama',v.utama,'emel',v.emel);
end $$;

-- SUIS DASHBOARD TERBUKA: untuk lima laporan baca sahaja. Tambah cikgu dan padam murid tetap perlu cikgu utama.
create table if not exists jawiz_dalaman.tetapan (satu boolean primary key default true check (satu), terbuka boolean not null default false);
insert into jawiz_dalaman.tetapan default values on conflict do nothing;
alter table jawiz_dalaman.tetapan enable row level security;
create or replace function jawiz_dalaman.semak_baca() returns void
language plpgsql stable security definer set search_path='' as $$
begin
 if not coalesce((select terbuka from jawiz_dalaman.tetapan),false) then perform jawiz_dalaman.semak(); end if;
end $$;

-- PROFIL ANAK: satu baris bagi setiap anak tambahan dalam satu akaun (profil pertama ialah jawiz_peserta sendiri)
create or replace view jawiz_dalaman.anak as
select g.owner, substring(g.activity from '^k([0-9]+)')::int as anak, coalesce(nullif(left(trim(g.value->>'name'),15),''),'Anak') as nama,
 coalesce(jawiz_dalaman.nombor(g.value,'watak',3),1)::int as watak
from public.jawiz_progress g where g.activity ~ '^k[0-9]+[.]profile$' and not g.value ? 'hapus';

-- RINGKASAN: murid sahaja, hari mengikut waktu Malaysia -------------------
create or replace function public.jawiz_dash_ringkasan(p_hari int default 14) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare z text := 'Asia/Kuala_Lumpur'; h date := (now() at time zone 'Asia/Kuala_Lumpur')::date; n int := least(greatest(coalesce(p_hari,14),7),90); mula timestamptz; r jsonb;
begin
 perform jawiz_dalaman.semak_baca();
 mula := (h-n+1)::timestamp at time zone z;
 with m as (select * from jawiz_dalaman.orang where not cikgu),
 s as (select x.* from public.jawiz_sejarah x join m on m.id=x.owner where x.masa>=mula),
 d as (select (masa at time zone z)::date as h, count(*) filter (where jenis='baca') baca, count(*) filter (where jenis='main') main, count(*) filter (where jenis='kuiz') kuiz, count(distinct (owner,anak)) murid from s group by 1),
 b as (select x.bab, count(distinct (x.owner,x.anak)) murid, count(*) filter (where x.jenis='baca') baca, count(*) filter (where x.jenis='main') main, count(*) filter (where x.jenis='kuiz') kuiz,
   round(100.0*sum(x.betul) filter (where x.jenis='kuiz')/nullif(sum(x.jumlah) filter (where x.jenis='kuiz'),0)) purata from public.jawiz_sejarah x join m on m.id=x.owner group by 1)
 select jsonb_build_object(
  'murid',(select count(*) from m)+(select count(*) from jawiz_dalaman.anak a join m on m.id=a.owner),
  'baharu',(select count(*) from m where daftar>=now()-interval '7 days'),
  'aktif_hari',(select count(*) from m where (aktif at time zone z)::date=h),
  'aktif_minggu',(select count(*) from m where aktif>=now()-interval '7 days'),
  'masuk_hari',(select count(*) from jawiz_dalaman.log_masuk l join m on m.id=l.owner where (l.masa at time zone z)::date=h),
  'baca',(select count(*) from s where jenis='baca'),'main',(select count(*) from s where jenis='main'),'kuiz',(select count(*) from s where jenis='kuiz'),
  'purata',(select round(100.0*sum(betul)/nullif(sum(jumlah),0)) from s where jenis='kuiz'),
  'siri',(select jsonb_agg(jsonb_build_object('h',g::date,'baca',coalesce(d.baca,0),'main',coalesce(d.main,0),'kuiz',coalesce(d.kuiz,0),'murid',coalesce(d.murid,0)) order by g) from generate_series(h-n+1,h,interval '1 day') g left join d on d.h=g::date),
  'bab',(select jsonb_agg(jsonb_build_object('bab',g,'murid',coalesce(b.murid,0),'baca',coalesce(b.baca,0),'main',coalesce(b.main,0),'kuiz',coalesce(b.kuiz,0),'purata',b.purata) order by g) from generate_series(1,22) g left join b on b.bab=g)
 ) into r;
 return r;
end $$;

-- SENARAI PESERTA ---------------------------------------------------------
create or replace function public.jawiz_dash_peserta() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare c boolean := jawiz_dalaman.ialah_cikgu();
begin
 perform jawiz_dalaman.semak_baca();
 return (with g as (select owner, count(*) filter (where activity ~ '^baca[0-9]') topik, coalesce(sum(jawiz_dalaman.nombor(value,'stars',3)),0)::int bintang,
   count(*) filter (where activity ~ '^kuiz[0-9]' and jawiz_dalaman.nombor(value,'stars',3)=3) pelekat from public.jawiz_progress where activity !~ '^k[0-9]+[.]' group by 1),
  s as (select owner, count(*) filter (where jenis='main') main, count(*) filter (where jenis='kuiz') kuiz,
   round(100.0*sum(betul) filter (where jenis='kuiz')/nullif(sum(jumlah) filter (where jenis='kuiz'),0)) purata from public.jawiz_sejarah where anak=1 group by 1),
  ga as (select owner, substring(activity from '^k([0-9]+)')::int anak, max(dikemas) aktif, count(*) filter (where activity ~ '[.]baca[0-9]') topik,
   coalesce(sum(jawiz_dalaman.nombor(value,'stars',3)),0)::int bintang, count(*) filter (where activity ~ '[.]kuiz[0-9]' and jawiz_dalaman.nombor(value,'stars',3)=3) pelekat
   from public.jawiz_progress where activity ~ '^k[0-9]+[.]' group by 1,2),
  sa as (select owner, anak, count(*) filter (where jenis='main') main, count(*) filter (where jenis='kuiz') kuiz,
   round(100.0*sum(betul) filter (where jenis='kuiz')/nullif(sum(jumlah) filter (where jenis='kuiz'),0)) purata from public.jawiz_sejarah where anak>1 group by 1,2),
  an as (select a.owner, jsonb_agg(jsonb_build_object('anak',a.anak,'nama',a.nama,'watak',a.watak,'aktif',ga.aktif,'topik',ga.topik,'bintang',ga.bintang,'pelekat',ga.pelekat,
   'main',coalesce(sa.main,0),'kuiz',coalesce(sa.kuiz,0),'purata',sa.purata) order by a.anak) senarai
   from jawiz_dalaman.anak a join ga on ga.owner=a.owner and ga.anak=a.anak left join sa on sa.owner=a.owner and sa.anak=a.anak group by 1),
  l as (select owner, count(*) masuk, max(masa) masuk_akhir from jawiz_dalaman.log_masuk group by 1)
  select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'nama',o.nama,'watak',o.watak,'emel',o.emel,'cikgu',o.cikgu,'daftar',o.daftar,'aktif',o.aktif,
   'topik',coalesce(g.topik,0),'bintang',coalesce(g.bintang,0),'pelekat',coalesce(g.pelekat,0),'main',coalesce(s.main,0),'kuiz',coalesce(s.kuiz,0),'purata',s.purata,
   'anak',coalesce(an.senarai,'[]'::jsonb),'masuk',coalesce(l.masuk,0),'masuk_akhir',l.masuk_akhir,'disekat',case when c then o.disekat is not null end) order by o.aktif desc),'[]'::jsonb)
  from jawiz_dalaman.orang o left join g on g.owner=o.id left join s on s.owner=o.id left join l on l.owner=o.id left join an on an.owner=o.id);
end $$;

create or replace function public.jawiz_dash_seorang(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 perform jawiz_dalaman.semak_baca();
 return (select jsonb_build_object('id',o.id,'nama',o.nama,'watak',o.watak,'emel',o.emel,'cikgu',o.cikgu,'daftar',o.daftar,'aktif',o.aktif,
  'disekat',case when jawiz_dalaman.ialah_cikgu() then o.disekat is not null end,
  'kemajuan',(select coalesce(jsonb_object_agg(activity,value),'{}'::jsonb) from public.jawiz_progress where owner=o.id),
  'anak',(select coalesce(jsonb_agg(jsonb_build_object('anak',a.anak,'nama',a.nama,'watak',a.watak) order by a.anak),'[]'::jsonb) from jawiz_dalaman.anak a where a.owner=o.id),
  'sejarah',(select coalesce(jsonb_agg(to_jsonb(x)-'owner'-'urut'),'[]'::jsonb) from (select * from (select s.*, row_number() over (partition by s.anak order by s.masa desc,s.id desc) urut from public.jawiz_sejarah s where s.owner=o.id) y where urut<=60 order by masa desc,id desc) x),
  'masuk',(select coalesce(jsonb_agg(jsonb_build_object('masa',x.masa,'peranti',x.peranti)),'[]'::jsonb) from (select * from jawiz_dalaman.log_masuk where owner=o.id order by id desc limit 20) x))
  from jawiz_dalaman.orang o where o.id=p_id);
end $$;

-- AKTIVITI, LOG MASUK DAN CATATAN CIKGU -----------------------------------
create or replace function public.jawiz_dash_aktiviti(p_cikgu boolean default false, p_jenis text default null, p_bab int default null, p_masa timestamptz default null, p_id bigint default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 perform jawiz_dalaman.semak_baca();
 return (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
  select s.id,s.owner,s.anak,coalesce(a.nama,o.nama) nama,coalesce(a.watak,o.watak) watak,s.jenis,s.bab,s.topik,s.aktiviti,s.betul,s.jumlah,s.bintang,s.cubaan,s.masa
  from public.jawiz_sejarah s join jawiz_dalaman.orang o on o.id=s.owner left join jawiz_dalaman.anak a on a.owner=s.owner and a.anak=s.anak
  where o.cikgu=coalesce(p_cikgu,false) and (p_jenis is null or s.jenis=p_jenis) and (p_bab is null or s.bab=p_bab)
   and (p_masa is null or (s.masa,s.id)<(p_masa,p_id))
  order by s.masa desc,s.id desc limit 50) x);
end $$;
create or replace function public.jawiz_dash_masuk(p_id bigint default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 perform jawiz_dalaman.semak_baca();
 return (select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (
  select l.id,l.owner,o.nama,o.watak,o.emel,o.cikgu,l.peranti,l.masa from jawiz_dalaman.log_masuk l join jawiz_dalaman.orang o on o.id=l.owner
  where p_id is null or l.id<p_id order by l.id desc limit 50) x);
end $$;
create or replace function public.jawiz_dash_cikgu() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 perform jawiz_dalaman.semak();
 return jsonb_build_object(
  'senarai',(select coalesce(jsonb_agg(jsonb_build_object('emel',c.emel,'utama',c.utama,'ditambah',c.ditambah,'nama',o.nama,'watak',o.watak,'id',o.id,
    'buka_akhir',(select max(masa) from jawiz_dalaman.log_cikgu g where g.emel=c.emel)) order by c.utama desc,c.ditambah),'[]'::jsonb)
   from jawiz_dalaman.cikgu c left join jawiz_dalaman.orang o on lower(o.emel)=c.emel),
  'catatan',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from (select * from jawiz_dalaman.log_cikgu order by id desc limit 100) x));
end $$;

-- TINDAKAN CIKGU UTAMA ----------------------------------------------------
create or replace function public.jawiz_dash_tambah_cikgu(p_emel text) returns void
language plpgsql security definer set search_path='' as $$
declare v text := jawiz_dalaman.semak(true); e text := lower(trim(p_emel));
begin
 insert into jawiz_dalaman.cikgu(emel,oleh) values(e,v) on conflict (emel) do nothing;
 if found then insert into jawiz_dalaman.log_cikgu(emel,tindakan,butiran) values(v,'tambah_cikgu',e); end if;
end $$;
create or replace function public.jawiz_dash_buang_cikgu(p_emel text) returns void
language plpgsql security definer set search_path='' as $$
declare v text := jawiz_dalaman.semak(true);
begin
 delete from jawiz_dalaman.cikgu where emel=lower(trim(p_emel)) and not utama;
 if found then insert into jawiz_dalaman.log_cikgu(emel,tindakan,butiran) values(v,'buang_cikgu',lower(trim(p_emel))); end if;
end $$;
create or replace function public.jawiz_dash_padam_peserta(p_id uuid) returns void
language plpgsql security definer set search_path='' as $$
declare v text := jawiz_dalaman.semak(true); n text;
begin
 select nama into n from jawiz_dalaman.orang where id=p_id and not cikgu;
 if n is null then raise exception 'Peserta tidak ditemui'; end if;
 delete from auth.users where id=p_id;
 insert into jawiz_dalaman.log_cikgu(emel,tindakan,butiran) values(v,'padam_peserta',n);
end $$;
-- SEKAT AKSES: semua cikgu berdaftar, sentiasa perlu log masuk walaupun dashboard terbuka
create or replace function public.jawiz_dash_akses() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare v text := jawiz_dalaman.semak();
begin
 return jsonb_build_object('saya',v,'utama',(select utama from jawiz_dalaman.cikgu where emel=v),
  'senarai',(select coalesce(jsonb_agg(to_jsonb(x) order by x.disekat desc nulls last, x.daftar desc),'[]'::jsonb) from (
    select o.id,o.nama,o.watak,o.emel,o.daftar,o.aktif,o.disekat from jawiz_dalaman.orang o where not o.cikgu
    union all
    select null,null,null,s.emel,null,null,s.masa from jawiz_dalaman.sekatan s where not exists(select 1 from auth.users u where jawiz_dalaman.kunci_emel(u.email)=s.kunci)) x),
  'cikgu',(select jsonb_agg(jsonb_build_object('emel',emel,'utama',utama) order by utama desc,ditambah) from jawiz_dalaman.cikgu));
end $$;
create or replace function public.jawiz_dash_sekat(p_emel text[]) returns jsonb
language plpgsql security definer set search_path='' as $$
declare v text := jawiz_dalaman.semak(); e text; n int := 0; c int := 0;
begin
 if coalesce(cardinality(p_emel),0) not between 1 and 500 then raise exception 'Masukkan 1 hingga 500 e-mel'; end if;
 for e in select distinct lower(trim(x)) from unnest(p_emel) x loop
  if exists(select 1 from jawiz_dalaman.cikgu where jawiz_dalaman.kunci_emel(emel)=jawiz_dalaman.kunci_emel(e)) then c := c+1; continue; end if;
  insert into jawiz_dalaman.sekatan(kunci,emel,oleh) values(jawiz_dalaman.kunci_emel(e),e,v) on conflict (kunci) do nothing;
  if found then n := n+1; insert into jawiz_dalaman.log_cikgu(emel,tindakan,butiran) values(v,'sekat',e); end if;
 end loop;
 return jsonb_build_object('disekat',n,'cikgu',c);
end $$;
create or replace function public.jawiz_dash_buka_sekatan(p_emel text) returns void
language plpgsql security definer set search_path='' as $$
declare v text := jawiz_dalaman.semak();
begin
 delete from jawiz_dalaman.sekatan where kunci=jawiz_dalaman.kunci_emel(p_emel);
 if found then insert into jawiz_dalaman.log_cikgu(emel,tindakan,butiran) values(v,'buka_sekatan',lower(trim(p_emel))); end if;
end $$;
create or replace function public.jawiz_dash_catat_eksport() returns void
language plpgsql security definer set search_path='' as $$
begin insert into jawiz_dalaman.log_cikgu(emel,tindakan) values(jawiz_dalaman.semak(),'eksport'); end $$;

-- KEBENARAN: pelawat tiada akses langsung; peserta biasa ditolak oleh semak()
do $$ declare f regprocedure; begin
 for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'jawiz\_dash\_%' loop
  execute format('revoke execute on function %s from public, anon, authenticated',f);
  execute format('grant execute on function %s to authenticated',f);
 end loop;
end $$;
-- Lima laporan baca boleh dipanggil tanpa akaun; semak_baca() menolak apabila suis mati
grant execute on function public.jawiz_dash_ringkasan(int), public.jawiz_dash_peserta(), public.jawiz_dash_seorang(uuid),
 public.jawiz_dash_aktiviti(boolean,text,int,timestamptz,bigint), public.jawiz_dash_masuk(bigint) to anon;
revoke all on all tables in schema jawiz_dalaman from public, anon, authenticated;
revoke execute on all functions in schema jawiz_dalaman from public, anon, authenticated;

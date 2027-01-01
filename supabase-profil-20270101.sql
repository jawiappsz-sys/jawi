-- Profil adik-beradik dalam satu akaun. Dijalankan sekali pada pangkalan data sebenar; isinya sudah ada dalam supabase.sql dan supabase-dashboard.sql.
begin;
set local lock_timeout='5s';
create temp table semak_dulu on commit drop as select (select md5(string_agg(owner::text||activity||value::text,'|' order by owner,activity)) from public.jawiz_progress where activity !~ '^k[0-9]+[.]' and activity<>'last') p, (select count(*) from public.jawiz_sejarah) s;
alter table public.jawiz_sejarah add column if not exists anak smallint not null default 1;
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
alter table public.jawiz_progress drop constraint if exists jawiz_progress_activity_check;
alter table public.jawiz_progress add constraint jawiz_progress_activity_check
 check (activity ~ '^(k([2-9]|[1-9][0-9])[.])?(profile|hari|last|baca([1-9]|1[0-9]|2[0-2])-[0-9]{1,2}|(?!baca)[a-z][a-z-]{1,24}([1-9]|1[0-9]|2[0-2]))$');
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
create or replace view jawiz_dalaman.anak as
select g.owner, substring(g.activity from '^k([0-9]+)')::int as anak, coalesce(nullif(left(trim(g.value->>'name'),15),''),'Anak') as nama,
 coalesce(jawiz_dalaman.nombor(g.value,'watak',3),1)::int as watak
from public.jawiz_progress g where g.activity ~ '^k[0-9]+[.]profile$' and not g.value ? 'hapus';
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
revoke all on all tables in schema jawiz_dalaman from public, anon, authenticated;
do $$ begin if exists(select 1 from semak_dulu d where d.p is distinct from (select md5(string_agg(owner::text||activity||value::text,'|' order by owner,activity)) from public.jawiz_progress where activity !~ '^k[0-9]+[.]' and activity<>'last') or d.s>(select count(*) from public.jawiz_sejarah)) then raise exception 'Rekod berubah, migrasi dibatalkan'; end if; end $$;
commit;
select 'SIAP' hasil, (select count(*) from public.jawiz_progress) kemajuan, (select count(*) from public.jawiz_sejarah) sejarah, (select count(*) from public.jawiz_sejarah where anak<>1) anak_lain;

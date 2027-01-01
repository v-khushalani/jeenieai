create table jeenie_private.main_archive_media(
 paper text primary key check(paper ~ '^[0-9a-f]{64}$'),
 frames bytea not null check (encode(sha256(frames),'hex')=paper)
);
revoke all on jeenie_private.main_archive_media from public,anon,authenticated;
alter table jeenie_private.main_archive_media enable row level security;
CREATE OR REPLACE FUNCTION jeenie_private.main_frames(p_hash text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select coalesce(
 (select to_jsonb(replace(encode(m.frames,'base64'),chr(10),'')) from jeenie_private.main_archive_media m where m.paper=p_hash),
 (select m.frames from jeenie_private.main_optional_media m join jeenie_private.main_sources s on s.sha256=m.paper where s.reviewed and s.exam_year in (2023,2024) and m.paper=p_hash),
 (select jsonb_agg(replace(encode(i.jpeg,'base64'),chr(10),'') order by i.frame)
 from jeenie_private.main_images i join jeenie_private.main_sources s on s.sha256=i.paper
 where s.reviewed and i.paper=p_hash having count(*)=315))
$function$
;

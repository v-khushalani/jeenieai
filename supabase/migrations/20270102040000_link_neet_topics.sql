-- Only fill missing links where the NEET-specific topic is unique within its chapter.
with matches as (
 select q.id, (array_agg(t.id))[1] topic_id
 from public.questions q join public.topics t on t.chapter_id=q.chapter_id
  and t.is_active and t.slug like 'neet-%'
  and lower(trim(q.topic)) in (lower(trim(t.name)),lower(trim(t.topic_name)))
 where q.is_active and q.exam='NEET' and q.topic_id is null
 group by q.id having count(*)=1
)
update public.questions q set topic_id=m.topic_id
from matches m where q.id=m.id and q.topic_id is null and q.exam='NEET';

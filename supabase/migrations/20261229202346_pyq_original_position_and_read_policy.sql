create policy "Read published original PYQ files" on storage.objects for select to authenticated using (
 bucket_id='pyq-originals' and exists(select 1 from public.pyq_originals p where p.stored and not p.incomplete and name=p.sha256||'.pdf')
);
create table public.pyq_question_order (
 paper_sha256 text not null references public.pyq_originals(sha256),
 ordinal smallint not null check(ordinal>0),
 official_id text,
 question_id uuid references public.questions(id),
 primary key(paper_sha256,ordinal),
 unique(paper_sha256,official_id),
 unique(paper_sha256,question_id)
);
create index pyq_order_by_question on public.pyq_question_order(question_id) where question_id is not null;
alter table public.pyq_question_order enable row level security;
revoke all on public.pyq_question_order from public, anon, authenticated;
grant select on public.pyq_question_order to authenticated;
create policy "Read paper positions" on public.pyq_question_order for select to authenticated using (
 exists(select 1 from public.pyq_originals p where p.sha256=paper_sha256 and p.stored and not p.incomplete)
);
insert into public.pyq_question_order(paper_sha256,ordinal,official_id)
select sha256,ord,id from public.pyq_originals cross join lateral unnest(question_ids) with ordinality as positions(id,ord)
where not incomplete;
-- Lets the daily trends job save a report WITHOUT the service-role key.
-- The job calls save_trend_report() with the publishable key plus the
-- app's CRON_SECRET; the function (SECURITY DEFINER) checks the secret
-- against a SHA-256 hash stored in a private schema, then writes.
--
-- Run once in the Supabase SQL Editor, then set the hash (replace the
-- placeholder with your CRON_SECRET; only its hash is stored):
--   insert into private.trend_job_secret (id, secret_hash)
--   values (1, encode(extensions.digest('<CRON_SECRET>', 'sha256'), 'hex'))
--   on conflict (id) do update set secret_hash = excluded.secret_hash;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.trend_job_secret (
  id int primary key check (id = 1),
  secret_hash text not null
);

create or replace function public.save_trend_report(
  p_secret text,
  p_date date,
  p_overview text,
  p_model text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_report_id uuid;
begin
  if not exists (
    select 1 from private.trend_job_secret s
    where s.secret_hash = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')
  ) then
    raise exception 'invalid secret' using errcode = '28000';
  end if;

  delete from public.trend_reports where report_date = p_date;

  insert into public.trend_reports (report_date, overview, model)
  values (p_date, p_overview, p_model)
  returning id into v_report_id;

  insert into public.trend_items (
    report_id, position, category, title, summary, why_trending, analysis,
    audience_interest, sentiment, content_angle, hook, slides, hashtags, sources
  )
  select
    v_report_id,
    (i.ord - 1)::int,
    i.item->>'category',
    i.item->>'title',
    i.item->>'summary',
    i.item->>'why_trending',
    i.item->>'analysis',
    (i.item->>'audience_interest')::int,
    i.item->>'sentiment',
    i.item->>'content_angle',
    i.item->>'hook',
    coalesce(i.item->'slides', '[]'::jsonb),
    coalesce(array(select jsonb_array_elements_text(i.item->'hashtags')), '{}'),
    coalesce(i.item->'sources', '[]'::jsonb)
  from jsonb_array_elements(p_items) with ordinality as i(item, ord);

  return v_report_id;
end;
$$;

revoke all on function public.save_trend_report(text, date, text, text, jsonb) from public;
grant execute on function public.save_trend_report(text, date, text, text, jsonb) to anon, authenticated;

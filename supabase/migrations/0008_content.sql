-- Content factory: each approved trend gets a Canva carousel (made each
-- night by a scheduled Claude task with the Canva connector), a posting
-- date and a short reel script.

alter table public.trend_items
  add column design_status text not null default 'none'
    check (design_status in ('none', 'queued', 'ready', 'failed')),
  add column canva_design_id text,
  add column canva_edit_url text,
  add column canva_thumbnail_url text,
  add column design_error text,
  add column publish_on date,
  add column reel_script text;

-- Approving a trend ("scheduled") queues its design automatically.
create or replace function public.queue_trend_design()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status = 'scheduled' and old.status is distinct from 'scheduled'
     and new.design_status in ('none', 'failed') then
    new.design_status := 'queued';
    new.design_error := null;
  end if;
  return new;
end;
$$;

create trigger trend_items_queue_design
  before update of status on public.trend_items
  for each row execute function public.queue_trend_design();

create index trend_items_design_queue_idx on public.trend_items (design_status)
  where design_status = 'queued';

-- Queue anything already approved before this migration.
update public.trend_items set design_status = 'queued' where status = 'scheduled';

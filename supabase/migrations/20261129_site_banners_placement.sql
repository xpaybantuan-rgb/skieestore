alter table public.site_banners
  add column if not exists placement text not null default 'home';

update public.site_banners
set placement = case
  when regexp_replace(coalesce(target_url, ''), '^https?://[^/]+', '', 'i') ~ '^/topup/?([?#].*)?$'
    then 'topup'
  else 'home'
end;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'site_banners_placement_check'
      and conrelid = 'public.site_banners'::regclass
  ) then
    alter table public.site_banners
      add constraint site_banners_placement_check
      check (placement in ('home', 'topup'));
  end if;
end $$;

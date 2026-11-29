alter table public.xpaypoint_vipayment_catalog
  add column if not exists note text,
  add column if not exists target_type text not null default 'single_id';

alter table public.xpaypoint_vipayment_catalog
  drop constraint if exists xpaypoint_vipayment_catalog_target_type_check;

alter table public.xpaypoint_vipayment_catalog
  add constraint xpaypoint_vipayment_catalog_target_type_check
  check (target_type in ('id_zone','uid_server','single_id','riot_id','via_login','voucher_email'));

update public.xpaypoint_vipayment_catalog
set note = coalesce(note, description, raw_data->>'description'),
    target_type = case
      when lower(coalesce(game,'')) like '%valorant%'
        or lower(coalesce(game,'')) like '%riot%'
        or lower(coalesce(description, raw_data->>'description','')) ~ '(riot id|nickname.{0,12}#|tagline)'
        then 'riot_id'
      when lower(coalesce(game,'')) like '%magic chess%'
        or lower(coalesce(game,'')) like '%mobile legends%'
        or lower(coalesce(description, raw_data->>'description','')) ~ '(zone id|zone/server|user id and server|input user id and server)'
        then 'id_zone'
      when lower(coalesce(description, raw_data->>'description','')) ~ '(via login|login required|login account|login method|akun login)'
        then 'via_login'
      when lower(coalesce(game,'')) like '%voucher%'
        or lower(coalesce(description, raw_data->>'description','')) ~ '(voucher.*email|email.*voucher|redeem.*email)'
        then 'voucher_email'
      when lower(coalesce(description, raw_data->>'description','')) ~ '(server id|server/region|user id.{0,20}server|input.{0,20}server)'
        then 'uid_server'
      else 'single_id'
    end;

comment on column public.xpaypoint_vipayment_catalog.note is 'Instruksi tujuan mentah dari deskripsi layanan VIPayment.';
comment on column public.xpaypoint_vipayment_catalog.target_type is 'Jenis data tujuan hasil klasifikasi game dan instruksi VIPayment.';

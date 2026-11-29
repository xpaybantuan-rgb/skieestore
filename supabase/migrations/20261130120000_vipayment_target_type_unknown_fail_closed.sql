alter table public.xpaypoint_vipayment_catalog
  alter column target_type drop default,
  alter column target_type drop not null;

alter table public.xpaypoint_vipayment_catalog
  drop constraint if exists xpaypoint_vipayment_catalog_target_type_check;

alter table public.xpaypoint_vipayment_catalog
  add constraint xpaypoint_vipayment_catalog_target_type_check
  check (
    target_type is null
    or target_type in ('id_zone','uid_server','single_id','riot_id','via_login','voucher_email')
  );

update public.xpaypoint_vipayment_catalog
set target_type = case
  when lower(coalesce(nullif(trim(note),''), nullif(trim(description),''), raw_data->>'description','')) ~ '(via login|login required|login account|login method|akun login|proses melalui login)' then 'via_login'
  when lower(coalesce(nullif(trim(note),''), nullif(trim(description),''), raw_data->>'description','')) ~ '(voucher.{0,30}email|email.{0,30}voucher|redeem.{0,30}email|email penerima|recipient email)' then 'voucher_email'
  when lower(coalesce(nullif(trim(note),''), nullif(trim(description),''), raw_data->>'description','')) ~ '(riot id|riot.{0,12}tag|nickname.{0,12}#|tagline)' then 'riot_id'
  when lower(coalesce(nullif(trim(note),''), nullif(trim(description),''), raw_data->>'description','')) ~ '(zone id|zone[[:space:]]*/[[:space:]]*server|zone id.{0,20}server|user id.{0,20}zone)' then 'id_zone'
  when lower(coalesce(nullif(trim(note),''), nullif(trim(description),''), raw_data->>'description','')) ~ '(server id|user id.{0,20}server|input.{0,20}server|masukan user id dan server)' then 'uid_server'
  when lower(coalesce(nullif(trim(note),''), nullif(trim(description),''), raw_data->>'description','')) ~ '(user id|player id|account id|userid|playerid|masukkan id|input id)' then 'single_id'
  else null
end;

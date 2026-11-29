update public.xpaypoint_vipayment_catalog
set target_type = case
  when lower(coalesce(description, note, raw_data->>'description','')) ~ '(via login|login required|login account|login method|akun login)' then 'via_login'
  when lower(coalesce(description, note, raw_data->>'description','')) ~ '(voucher.*email|email.*voucher|redeem.*email|email penerima|recipient email)' then 'voucher_email'
  when lower(coalesce(game,'')) like '%valorant%'
    or lower(coalesce(game,'')) like '%riot%'
    or lower(coalesce(description, note, raw_data->>'description','')) ~ '(riot id|riot.{0,12}tag|nickname.{0,12}#|tagline)' then 'riot_id'
  when lower(coalesce(game,'')) like '%magic chess%'
    or lower(coalesce(game,'')) like '%mobile legends%'
    or lower(coalesce(description, note, raw_data->>'description','')) ~ '(zone id|zone/server|zone id.{0,20}server)' then 'id_zone'
  when lower(coalesce(description, note, raw_data->>'description','')) ~ '(server id|user id.{0,20}server|input.{0,20}server|masukan user id dan server)' then 'uid_server'
  when lower(coalesce(game,'')) like '%voucher%' then 'voucher_email'
  else 'single_id'
end;

comment on column public.xpaypoint_vipayment_catalog.target_type is 'Jenis data tujuan VIPayment: ditentukan dari instruksi eksplisit note/deskripsi, lalu game.';

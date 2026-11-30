import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://skieestore.biz.id";
const cors = {
  "Access-Control-Allow-Origin": SITE,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, idempotency-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: cors });
const clip = (v: unknown, n = 300) => String(v ?? "").slice(0, n);
async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function isValidEmvQris(value: unknown): boolean {
  const raw = String(value ?? "");
  if (!raw.startsWith("000201") || !/^[\x20-\x7E]+$/.test(raw)) return false;
  let offset = 0;
  let crcTag = "";
  while (offset < raw.length) {
    if (offset + 4 > raw.length) return false;
    const tag = raw.slice(offset, offset + 2);
    const lengthText = raw.slice(offset + 2, offset + 4);
    if (!/^\d{2}$/.test(lengthText)) return false;
    const length = Number(lengthText);
    const end = offset + 4 + length;
    if (end > raw.length) return false;
    if (tag === "63") {
      if (length !== 4 || end !== raw.length) return false;
      crcTag = raw.slice(offset + 4, end);
      break;
    }
    offset = end;
  }
  if (!/^[0-9A-Fa-f]{4}$/.test(crcTag)) return false;
  let crc = 0xFFFF;
  for (let i = 0; i < raw.length - 4; i++) {
    crc ^= raw.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0") === crcTag.toUpperCase();
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const kaseraKey = Deno.env.get("KASERA_PAY_KEY");
  if (!supabaseUrl || !serviceKey || !kaseraKey) return json({ error: "Konfigurasi pembayaran server belum lengkap." }, 503);
  if (!kaseraKey.startsWith("kp_live_")) return json({ error: "KaseraPay Live belum dikonfigurasi. Gunakan key Live pada secret KASERA_PAY_KEY." }, 503);
  try {
    const body = await req.json();
    const productId = String(body?.product_id || "");
    const targetId = String(body?.target_id || "").trim();
    const zoneId = String(body?.zone_id || "").trim();
    const email = String(body?.receipt_email || "").trim().toLowerCase();
    const whatsapp = String(body?.receipt_whatsapp || "").replace(/[^0-9+]/g, "").slice(0, 24);
    const guestToken = String(body?.guest_token || "");
    const requestKey = req.headers.get("Idempotency-Key") || String(body?.idempotency_key || "");
    if (!productId || targetId.length < 3 || targetId.length > 100 ||
        !/^\S+@\S+\.\S+$/.test(email) || email.length > 254 ||
        (whatsapp && whatsapp.replace(/\D/g, "").length < 7) ||
        guestToken.length < 32 || guestToken.length > 128 ||
        requestKey.length < 8 || requestKey.length > 128) {
      return json({ error: "Data pesanan belum lengkap atau tidak valid." }, 400);
    }
    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    let user: any = null;
    const bearer = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (bearer && bearer !== (req.headers.get("apikey") || Deno.env.get("SUPABASE_ANON_KEY"))) {
      const { data, error } = await db.auth.getUser(bearer);
      if (error || !data?.user) return json({ error: "Sesi login tidak valid." }, 401);
      user = data.user;
    }
    const owner = String(user?.email || "").toLowerCase() === "adminskiee@gmail.com";
    if (!owner) return json({ error: "Pembayaran sementara hanya dibuka untuk akun pemilik saat pengujian." }, 403);
    const { data: storeSetting, error: storeError } = await db.from("xpaypoint_store_settings")
      .select("setting_value").eq("setting_key", "store_status").maybeSingle();
    if (storeError || storeSetting?.setting_value?.open !== true) {
      return json({ error: "Toko sedang ditutup untuk pembayaran." }, 503);
    }
    const { data: product, error: productError } = await db.from("xpaypoint_products")
      .select("id,game_id,name,sell_price,base_price,provider,provider_sku,is_active,metadata")
      .eq("id", productId).eq("is_active", true).maybeSingle();
    if (productError || !product || product.provider !== "vipayment" || !product.provider_sku) {
      return json({ error: "Produk VIPayment tidak ditemukan atau tidak aktif." }, 400);
    }
    const { data: game, error: gameError } = await db.from("xpaypoint_games")
      .select("id,name,category,is_active,form_config").eq("id", product.game_id).eq("is_active", true).maybeSingle();
    if (gameError || !game) return json({ error: "Game tidak tersedia." }, 404);
    const formConfig = game.form_config && typeof game.form_config === "object" ? game.form_config : null;
    const dataNoConfig = formConfig?.data_no && typeof formConfig.data_no === "object" ? formConfig.data_no : null;
    const dataZoneConfig = formConfig?.data_zone && typeof formConfig.data_zone === "object" ? formConfig.data_zone : null;
    const targetType = String(product.metadata?.target_type || "").trim();
    const allowedTargetTypes = ["id_zone", "uid_server", "single_id", "riot_id", "via_login", "voucher_email"];
    if (!dataNoConfig || !allowedTargetTypes.includes(targetType) || targetType === "via_login") {
      return json({ error: "Konfigurasi tujuan produk belum layak untuk checkout otomatis." }, 409);
    }
    if (dataNoConfig.required !== false && !targetId) return json({ error: "Data tujuan utama wajib diisi." }, 400);
    if (dataNoConfig.type === "select" && !(Array.isArray(dataNoConfig.options) && dataNoConfig.options.some((option: unknown) => String(option).split("|")[0].trim() === targetId))) {
      return json({ error: "Pilihan data tujuan tidak valid." }, 400);
    }
    if (game.category.toLowerCase() === "voucher" && !/^\S+@\S+\.\S+$/.test(targetId) && !/^(?:08|62)\d{8,12}$/.test(targetId.replace(/\D/g, ""))) {
      return json({ error: "Masukkan email atau nomor HP penerima voucher yang valid." }, 400);
    }
    if (targetType === "voucher_email" && !/^\S+@\S+\.\S+$/.test(targetId)) {
      return json({ error: "Format email tujuan voucher tidak valid." }, 400);
    }
    const zoneRequired = targetType === "id_zone" || product.metadata?.target_server_required === true || dataZoneConfig?.required === true;
    if (zoneRequired && !dataZoneConfig) return json({ error: "Konfigurasi Server / Zone ID belum tersedia." }, 409);
    if (zoneRequired && !zoneId) return json({ error: "Server / Zone ID wajib diisi." }, 400);
    if (dataZoneConfig?.type === "select" && zoneId && !(Array.isArray(dataZoneConfig.options) && dataZoneConfig.options.some((option: unknown) => String(option).split("|")[0].trim() === zoneId))) {
      return json({ error: "Pilihan Server / Zone ID tidak valid." }, 400);
    }
    const zoneForOrder = dataZoneConfig && (targetType === "uid_server" || targetType === "id_zone") ? zoneId : "";
    if (!Number.isSafeInteger(Number(product.base_price)) || Number(product.base_price) < 1) {
      return json({ error: "Harga modal produk tidak valid." }, 409);
    }
    const normalizeSupplierName = (value: unknown) => String(value || "")
      .trim().toLowerCase()
      .replace(/^(indonesia|global\s*\/\s*asia)\s*-\s*/i, "")
      .replace(/\s+/g, " ")
      .replace(/\s*\((usa|america|asia|europe|global|tw|hk|mo)\)$/i, "");
    const { data: supplierRows, error: supplierError } = await db.from("xpaypoint_vipayment_catalog")
      .select("name,server,status,base_price")
      .eq("code", product.provider_sku)
      .eq("status", "available");
    if (supplierError) return json({ error: "Status katalog supplier gagal diverifikasi." }, 503);
    const productServer = String(product.metadata?.server || "").trim().toLowerCase();
    const exactSupplierMatches = (supplierRows || []).filter((row: any) =>
      normalizeSupplierName(row.name) === normalizeSupplierName(product.name) &&
      String(row.server || "").trim().toLowerCase() === productServer &&
      Number(row.base_price) === Number(product.base_price)
    );
    if (exactSupplierMatches.length !== 1) {
      return json({ error: "SKU ditahan: harga modal atau varian server belum cocok dengan katalog VIPayment terbaru." }, 409);
    }
    const basePrice = Number(product.base_price);
    const amount = Number(product.sell_price);
    const checkoutFloor = Math.ceil(basePrice * 1.007);
    if (!Number.isSafeInteger(amount) || amount < checkoutFloor) {
      return json({ error: "Harga jual produk belum memenuhi batas minimum checkout." }, 409);
    }
    const orderCode = "SS-" + crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
    const externalId = orderCode;
    const guestHash = await sha256(guestToken);
    const { data: order, error: orderError } = await db.from("xpaypoint_orders").insert({
      order_code: orderCode, user_id: user.id, game_id: game.id, product_id: product.id,
      target_id: targetId, zone_id: zoneForOrder || null, product_name_snapshot: product.name,
      game_name_snapshot: game.name, sell_price: amount, discount_xc: 0, payable_amount: amount,
      status: "pending_payment", receipt_email: email, receipt_whatsapp: whatsapp || null,
      guest_token_hash: guestHash, checkout_idempotency_key: requestKey,
      base_price_snapshot: basePrice, savings_amount: Math.max(amount - basePrice, 0),
    }).select("id,order_code").single();
    if (orderError || !order) {
      console.error("SKIEESTORE order insert:", orderError?.message);
      return json({ error: "Pesanan gagal dibuat." }, 502);
    }
    const { data: payment, error: paymentError } = await db.from("xpaypoint_payments").insert({
      order_id: order.id, user_id: user.id, gateway: "kaserapay", payment_type: "qris",
      purpose: "topup", amount, status: "pending", merchant_order_id: externalId,
      idempotency_key: requestKey, raw_callback: { external_id: externalId, system: "skieestore" },
    }).select("id").single();
    if (paymentError || !payment) {
      await db.from("xpaypoint_orders").update({ status: "cancelled", failure_reason: "Payment intent creation failed" }).eq("id", order.id);
      console.error("SKIEESTORE payment insert:", paymentError?.message);
      return json({ error: "Tagihan gagal disiapkan." }, 502);
    }
    const kasera = await fetch("https://pay.kasera.id/v1/transactions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + kaseraKey, "Content-Type": "application/json",
        "Accept": "application/json", "Idempotency-Key": requestKey },
      body: JSON.stringify({
        amount, description: "SKIEESTORE - " + clip(game.name, 80) + " - " + clip(product.name, 100),
        external_id: externalId, return_url: SITE + "/cek-pesanan",
        payment_methods: ["qris"], checkout: { steps: ["payment"] },
      }),
      signal: AbortSignal.timeout(20000),
    });
    const result = await kasera.json().catch(() => ({}));
    const liveMode = result?.livemode === true;
    const qrString = result?.payment?.qr_string;
    const validQr = isValidEmvQris(qrString);
    if (!kasera.ok || !result?.id || !result?.checkout_url || !liveMode || !validQr) {
      await db.from("xpaypoint_payments").update({
        status: "failed",
        raw_callback: {
          kasera_error: clip(result?.message || result?.error || "Kasera response is not a valid Live QRIS"),
          http_status: kasera.status, livemode: liveMode,
          qr_format_valid: validQr, system: "skieestore",
        },
      }).eq("id", payment.id);
      await db.from("xpaypoint_orders").update({
        status: "cancelled",
        failure_reason: !liveMode ? "Kasera did not confirm Live mode" : "Kasera did not return a valid EMVCo QRIS",
      }).eq("id", order.id);
      return json({
        error: !liveMode ? "KaseraPay belum mengonfirmasi mode Live. Invoice dibatalkan; jangan bayar." :
          !validQr ? "KaseraPay tidak mengembalikan QRIS EMVCo yang valid. Invoice dibatalkan; jangan bayar." :
          clip(result?.message || result?.error || "Kasera gagal membuat invoice."),
      }, 502);
    }
    const { error: updateError } = await db.from("xpaypoint_payments").update({
      gateway_reference: result.id, checkout_url: result.checkout_url,
      qr_string: qrString, expires_at: result.expires_at || null,
      raw_callback: {
        kasera_status: result.status, external_id: externalId,
        livemode: liveMode, qr_format_valid: validQr, system: "skieestore",
      },
      updated_at: new Date().toISOString(),
    }).eq("id", payment.id);
    if (updateError) {
      console.error("SKIEESTORE payment update:", updateError.message);
      return json({ error: "Invoice terbentuk tetapi data tagihan gagal disimpan. Hubungi admin sebelum membayar." }, 502);
    }
    return json({ ok: true, order_code: order.order_code, guest_token: guestToken, payment: {
      id: payment.id, amount, payment_url: result.checkout_url,
      qr_string: qrString, expires_at: result.expires_at || null,
    } }, 201);
  } catch (error) {
    console.error("skieestore-kasera-create:", error);
    return json({ error: clip(error instanceof Error ? error.message : "Gagal membuat tagihan.") }, 500);
  }
});
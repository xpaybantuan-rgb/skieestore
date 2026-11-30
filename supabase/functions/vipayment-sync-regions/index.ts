import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://skieestore.biz.id",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-vipayment-key, x-cron-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: cors });

function normalizeStatus(value: unknown): "available" | "empty" {
  const s = String(value ?? "").trim().toLowerCase();
  if (s === "available" || s === "tersedia") return "available";
  return "empty";
}

function marginFor(base: number): number {
  const p = Math.max(0, Number(base) || 0);
  const bands = [
    { lo: 0, hi: 50000, min: 100, max: 137 },
    { lo: 50001, hi: 100000, min: 200, max: 257 },
    { lo: 100001, hi: 250000, min: 400, max: 507 },
    { lo: 250001, hi: 500000, min: 850, max: 1007 },
    { lo: 500001, hi: 1099000, min: 1007, max: 1507 },
  ];
  const band = bands.find((item) => p >= item.lo && p <= item.hi);
  if (!band) return p > 1099000 ? 1507 : 100;
  return Math.round(band.min + (p - band.lo) * (band.max - band.min) / (band.hi - band.lo));
}

function classifyTarget(item: Record<string, unknown>): "via_login" | "voucher_email" | "riot_id" | "id_zone" | "uid_server" | "single_id" | null {
  const rawNote = String(item.description || item.note || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
  const note = rawNote.toLowerCase();

  // Only explicit supplier instructions may determine the destination format.
  if (/(via login|login required|login account|login method|akun login|proses melalui login)/.test(note)) return "via_login";
  if (/(voucher.{0,30}email|email.{0,30}voucher|redeem.{0,30}email|email penerima|recipient email)/.test(note)) return "voucher_email";
  if (/(riot id|riot.{0,12}tag|nickname.{0,12}#|tagline)/.test(note)) return "riot_id";
  if (/(zone id|zone\s*\/\s*server|zone id.{0,20}server|user id.{0,20}zone)/.test(note)) return "id_zone";
  if (/(server id|user id.{0,20}server|input.{0,20}server|masukan user id dan server)/.test(note)) return "uid_server";
  if (/(user id|player id|account id|userid|playerid|masukkan id|input id)/.test(note)) return "single_id";

  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const apiKey = Deno.env.get("VIPAYMENT_API_KEY");
  const cronSecret = Deno.env.get("VIPAYMENT_CRON_SECRET") || "";
  if (!supabaseUrl || !serviceKey || !apiKey) return json({ error: "Secrets Supabase/VIPayment belum lengkap." }, 503);

  try {
    const auth = req.headers.get("Authorization") || "";
    const cronKey = req.headers.get("x-cron-key") || "";
    const isCron = cronSecret.length > 0 && cronKey.length > 0 && cronKey === cronSecret;
    const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    let isAdmin = false;
    if (auth.startsWith("Bearer ")) {
      const { data: claimsData, error: claimsError } = await db.auth.getClaims(auth.slice(7));
      const claims = claimsData?.claims as Record<string, unknown> | undefined;
      const userId = typeof claims?.sub === "string" ? claims.sub : "";
      if (!claimsError && userId && claims?.role === "authenticated") {
        const { data: admin, error: adminError } = await db
          .from("xpaypoint_admins")
          .select("user_id")
          .eq("user_id", userId)
          .maybeSingle();
        isAdmin = !adminError && !!admin;
      }
    }
    if (!isAdmin && !isCron) return json({ error: "Login admin atau pemanggilan Cron Worker yang sah diperlukan." }, 401);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    let gatewayResponse: Response;
    try {
      gatewayResponse = await fetch("https://xpaypoint-vipayment-gateway.xpaybantuan.workers.dev/vipayment-catalog", {
        method: "POST",
        headers: { ...(auth.startsWith("Bearer ") ? { "Authorization": auth } : { "x-cron-key": cronSecret }), "Accept": "application/json" },
        signal: controller.signal,
      });
    } finally { clearTimeout(timeout); }

    if (!gatewayResponse.ok) {
      const message = (await gatewayResponse.text()).slice(0, 400);
      console.error("VIPayment gateway error", gatewayResponse.status, message);
      return json({ error: "Gateway VIPayment gagal: HTTP " + gatewayResponse.status }, 502);
    }
    const gateway = await gatewayResponse.json();
    if (gateway?.ok !== true) return json({ error: gateway?.message || gateway?.error || "Respons gateway tidak valid." }, 502);

    const profileData = gateway.profile?.data ?? gateway.profile;
    const catalogData = gateway.catalog?.data ?? gateway.catalog;
    if (!Array.isArray(catalogData)) return json({ error: "Format katalog VIPayment tidak sesuai." }, 502);
    if (catalogData.length > 25000) return json({ error: "Jumlah katalog melewati batas aman 25.000; sinkronisasi dibatalkan." }, 413);
    if (catalogData.length === 0) return json({ error: "VIPayment mengembalikan katalog kosong. Data lama tidak dihapus." }, 422);

    const level = String(profileData?.level || "Basic").toLowerCase();
    const tier = level.includes("special") || level.includes("h2h") ? "special"
      : level.includes("premium") || level.includes("reseller") ? "premium" : "basic";

    const syncStartedAt = new Date().toISOString();
    const selected = new Map<string, Record<string, unknown>>();
    const rawByKey = new Map<string, string>();
    let invalid = 0;
    let duplicates = 0;
    let conflictingDuplicates = 0;
    for (const item of catalogData) {
      if (!item || typeof item.code !== "string" || !item.code.trim() || typeof item.name !== "string") { invalid++; continue; }
      const code = item.code.trim();
      const server = item.server == null ? "" : String(item.server);
      const name = String(item.name);
      // VIPayment can reuse one code for different server/variant products.
      // The local identity therefore includes supplier code + server + exact product name.
      const skuKey = code + "\u001f" + server + "\u001f" + name;
      const p = item.price || {};
      const basic = Number(p.basic);
      const premium = Number(p.premium);
      const special = Number(p.special);
      const chosen = tier === "special" ? special : tier === "premium" ? premium : basic;
      const comparable = JSON.stringify({
        code, game: String(item.game || ""), name, server,
        status: String(item.status ?? ""),
        note: String(item.description ?? item.note ?? ""),
        target_type: classifyTarget(item),
        basic: Number.isFinite(basic) ? Math.round(basic) : null,
        premium: Number.isFinite(premium) ? Math.round(premium) : null,
        special: Number.isFinite(special) ? Math.round(special) : null,
      });
      if (selected.has(skuKey)) {
        if (rawByKey.get(skuKey) !== comparable) {
          const first = selected.get(skuKey);
          const { error: diagnosticError } = await db.from("xpaypoint_vipayment_sync_diagnostics").insert({
            duplicate_code: code,
            first_item: first?.raw_data ?? first ?? {},
            conflicting_item: item
          });
          if (diagnosticError) console.error("Could not save duplicate diagnostic", diagnosticError);
          // Keep the first occurrence; skip this conflicting duplicate and continue syncing other SKUs.
          conflictingDuplicates++;
          continue;
        }
        duplicates++;
        continue;
      }
      const status = normalizeStatus(item.status);
      selected.set(skuKey, {
        sku_key: skuKey,
        code, game: String(item.game || ""), name,
        description: item.description == null ? null : String(item.description),
        note: String(item.description || item.note || "").trim() || null,
        target_type: classifyTarget(item),
        server: server || null,
        status,
        price_basic: Number.isFinite(basic) && basic >= 0 ? Math.round(basic) : null,
        price_premium: Number.isFinite(premium) && premium >= 0 ? Math.round(premium) : null,
        price_special: Number.isFinite(special) && special >= 0 ? Math.round(special) : null,
        selected_tier: tier,
        base_price: Number.isFinite(chosen) && chosen > 0 ? Math.round(chosen) : null,
        raw_data: item,
        supplier_updated_at: syncStartedAt,
      });
      rawByKey.set(skuKey, comparable);
    }
    if (invalid > 0) return json({ error: "Ada baris katalog VIPayment yang tidak valid. Data lama dipertahankan.", invalid_rows: invalid, received_from_vipayment: catalogData.length }, 422);
    if (!selected.size) return json({ error: "Tidak ada SKU valid. Data lama dipertahankan." }, 422);

    // A repeated supplier service code represents the same order service.
    // Reuse an explicit input type only when every explicitly classified variant
    // for the same game + service code agrees. Conflicting evidence stays NULL.
    const explicitTargetsByCode = new Map<string, Set<string>>();
    for (const row of selected.values()) {
      if (typeof row.target_type !== "string") continue;
      const key = String(row.game) + "\u001f" + String(row.code);
      const targets = explicitTargetsByCode.get(key) || new Set<string>();
      targets.add(row.target_type);
      explicitTargetsByCode.set(key, targets);
    }
    for (const row of selected.values()) {
      if (row.target_type) continue;
      const key = String(row.game) + "\u001f" + String(row.code);
      const targets = explicitTargetsByCode.get(key);
      if (targets?.size === 1) row.target_type = [...targets][0];
    }

    const unresolvedTargets = [...selected.values()].filter((row) => !row.target_type);
    const unresolvedTargetCount = unresolvedTargets.length;

    // Unresolved or conflicting supplier instructions remain NULL.
    // Products with unknown destination formats are disabled until verified.

    // Replace by reconciliation: fetch and validate the complete supplier snapshot first,
    // upsert every valid SKU, then remove stale SKUs only after all batches succeed.
    // This avoids emptying the live catalogue if VIPayment or a batch fails.
    const rows = [...selected.values()];
    let available = 0, empty = 0;
    for (let start = 0; start < rows.length; start += 500) {
      const batch = rows.slice(start, start + 500);
      const { error } = await db.from("xpaypoint_vipayment_catalog").upsert(batch, { onConflict: "sku_key" });
      if (error) throw error;
      for (const row of batch) {
        if (row.status === "available") available++; else empty++;
      }
    }
    const { error: pruneError, count: deletedOldRows } = await db
      .from("xpaypoint_vipayment_catalog")
      .delete({ count: "exact" })
      .lt("supplier_updated_at", syncStartedAt);
    if (pruneError) throw pruneError;

    // Manual sale-selection rows remain untouched. Live product prices are recalculated only when cost changes or sell_price is at/below cost.

    // Update existing live products only after a complete, validated supplier snapshot.
    // Ambiguous duplicate supplier codes are deactivated rather than assigned the wrong cost.
    const byCode = new Map<string, any[]>();
    for (const row of rows) byCode.set(row.code, [...(byCode.get(row.code) || []), row]);
    const normalizeVariant = (value: unknown) => String(value ?? "")
      .trim().toLowerCase().replace(/^s(?=\d)/, "").replace(/\s+/g, " ");
    const liveProducts: any[] = [];
    for (let offset = 0; ; offset += 500) {
      const { data: liveBatch, error: liveError } = await db
        .from("xpaypoint_products")
        .select("id,name,provider_sku,metadata,base_price,sell_price,is_active")
        .eq("provider", "vipayment")
        .range(offset, offset + 499);
      if (liveError) throw liveError;
      liveProducts.push(...(liveBatch || []));
      if (!liveBatch || liveBatch.length < 500) break;
    }
    let liveUpdated = 0, liveDeactivated = 0, sellPricesModified = 0, ambiguousSkipped = 0;
    const liveOperations: Array<{ id: string; patch: Record<string, unknown>; updated: boolean; deactivated: boolean; sellPriceModified: boolean }> = [];
    const liveUpdatedAt = new Date().toISOString();
    for (const product of liveProducts) {
      const matches = byCode.get(String(product.provider_sku || "")) || [];
      const productMetadata = (product.metadata && typeof product.metadata === "object")
        ? product.metadata as Record<string, unknown>
        : {};
      const exactMatches = matches.filter((row) =>
        normalizeVariant(row.name) === normalizeVariant(product.name) &&
        normalizeVariant(row.server) === normalizeVariant(productMetadata.server)
      );
      const supplier = matches.length === 1 ? matches[0] : exactMatches.length === 1 ? exactMatches[0] : null;
      if (supplier) {
        const validCost = Number.isSafeInteger(Number(supplier.base_price)) && Number(supplier.base_price) > 0;
        const active = supplier.status === "available" && validCost && !!supplier.target_type;
        const nextMetadata = {
          ...productMetadata,
          supplier_note: String(supplier.note || supplier.description || ""),
          supplier_description: String(supplier.description || supplier.note || ""),
          target_type: supplier.target_type || null,
          target_server_required: supplier.target_type ? (supplier.target_type === "id_zone" || (supplier.target_type === "uid_server" && /server|zone/i.test(String(supplier.note || supplier.description || "")) && !/(if needed|if required|jika dibutuhkan|jika diperlukan)/i.test(String(supplier.note || supplier.description || "")))) : false,
        };
        const patch: Record<string, unknown> = {};
        const oldBase = product.base_price == null ? null : Number(product.base_price);
        const oldSell = product.sell_price == null ? null : Number(product.sell_price);
        const nextBase = validCost ? Number(supplier.base_price) : oldBase;
        const baseChanged = validCost && oldBase !== nextBase;
        const repairUnderCost = validCost && (oldSell === null || oldSell <= nextBase);
        if (product.is_active !== active) patch.is_active = active;
        if (validCost && baseChanged) patch.base_price = nextBase;
        if (validCost && (baseChanged || repairUnderCost)) patch.sell_price = nextBase + marginFor(nextBase);
        const metadataChanged = productMetadata.supplier_note !== nextMetadata.supplier_note
          || productMetadata.supplier_description !== nextMetadata.supplier_description
          || productMetadata.target_type !== nextMetadata.target_type
          || productMetadata.target_server_required !== nextMetadata.target_server_required;
        if (metadataChanged) patch.metadata = nextMetadata;
        if (Object.keys(patch).length > 0) {
          patch.updated_at = liveUpdatedAt;
          liveOperations.push({
            id: product.id,
            patch,
            updated: true,
            deactivated: product.is_active !== false && !active,
            sellPriceModified: Object.prototype.hasOwnProperty.call(patch, "sell_price"),
          });
        }
      } else if (matches.length > 1) {
        // Supplier code is shared by multiple variants. Do not guess which
        // price belongs to the live product and do not deactivate it.
        ambiguousSkipped++;
      } else if (product.is_active !== false) {
        liveOperations.push({
          id: product.id,
          patch: { is_active: false, updated_at: liveUpdatedAt },
          updated: true,
          deactivated: true,
          sellPriceModified: false,
        });
      }
    }

    // Run bounded parallel batches instead of serial PATCH requests. This keeps
    // the full catalogue reconciliation inside the Edge Function execution window.
    const liveBatchSize = 50;
    for (let start = 0; start < liveOperations.length; start += liveBatchSize) {
      const batch = liveOperations.slice(start, start + liveBatchSize);
      const results = await Promise.all(batch.map(async (operation) => {
        const { error } = await db.from("xpaypoint_products")
          .update(operation.patch)
          .eq("id", operation.id);
        return { operation, error };
      }));
      const failures = results.filter((result) => result.error);
      if (failures.length) {
        console.error("VIPayment live product batch failed", {
          batch_start: start,
          batch_size: batch.length,
          failed_count: failures.length,
        });
        throw new Error("Gagal memperbarui " + failures.length + " produk pada batch " + start + ".");
      }
      for (const result of results) {
        if (result.operation.updated) liveUpdated++;
        if (result.operation.deactivated) liveDeactivated++;
        if (result.operation.sellPriceModified) sellPricesModified++;
      }
    }

    return json({
      success: true, supplier: "VIPayment", account_level: profileData?.level || "Basic",
      selected_price_tier: tier, region_filter: ["All VIPayment regions included"],
      received_from_vipayment: catalogData.length, saved_unique_skus: rows.length,
      unresolved_target_count: unresolvedTargetCount,
      unresolved_target_sample: unresolvedTargets.slice(0, 100).map((row) => ({ code: row.code, game: row.game, name: row.name, note: row.note })),
      unresolved_targets_truncated: unresolvedTargetCount > 100,
      available, empty, live_updated: liveUpdated, live_deactivated: liveDeactivated, sell_prices_modified: sellPricesModified, ambiguous_codes_skipped: ambiguousSkipped, invalid_rows: invalid, identical_duplicate_rows: duplicates,
      conflicting_duplicate_rows: conflictingDuplicates,
      deleted_old_rows: deletedOldRows ?? 0,
      raw_vipayment_data_saved: true,
      message: "Katalog VIPayment berhasil direkonsiliasi. Setiap varian dibedakan berdasarkan kode, server, dan nama; data mentah supplier ikut disimpan."
    });
  } catch (error) {
    console.error("vipayment-sync-regions error", error);
    return json({ error: error instanceof Error ? error.message : "Gagal sinkronisasi VIPayment." }, 502);
  }
});
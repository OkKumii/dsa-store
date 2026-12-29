/**
 * =============================================================================
 * DsA Store // Multi-Stage Publishing, Multi-Photo Media & Accounting Engine
 * =============================================================================
 * Працює в обох режимах:
 *  - Live API (Cloudflare Workers + D1 + R2) коли заданий `DSA_CONFIG.apiBaseUrl`
 *  - Autonomous Direct Mode (IndexedDB `dsa_store_ops_v1`) для великих фото-галерей
 *    та повного обліку до/після без обмежень 5 МБ localStorage.
 *
 * ГАРАНТІЯ ПРИВАТНОСТІ ЦІН:
 *  - `toPublicProduct()` та `getPublicPublishedProducts()` фізично вирізають
 *    `master_price`, маржу, націнку, `raw_images` і службові нотатки.
 *  - Покупець у каталозі завжди бачить ЛИШЕ 1 ціну (`retail_price`) і ЛИШЕ схвалені фото!
 * =============================================================================
 */

(function () {
  const DB_NAME = "dsa_store_ops_v1";
  const DB_VERSION = 1;
  const STORES = ["products", "sales", "purchases", "payouts"];
  const MAX_PHOTOS_PER_PRODUCT = 8;

  const SUPPLY_LABELS = {
    consignment: "🤝 На реалізацію від майстра",
    shop_purchase: "📦 Закупівля магазину (Опт)",
    own_craft: "🔨 Власна майстерня DsA",
  };

  const CHANNEL_LABELS = {
    site: "🌐 Сайт DsA",
    darynok: "🏪 Даринок (офлайн)",
    festival: "🎪 Фестиваль / Івент",
    instagram_tg: "💬 Telegram / Instagram",
  };

  const PAYMENT_LABELS = {
    card: "💳 Картка / ФОП",
    cash: "💵 Готівка",
    cod: "📦 Післяплата НП",
    transfer: "🏦 Переказ",
  };

  const PURCHASE_TYPE_LABELS = {
    stock_purchase: "📦 Закупівля товару / Опт",
    materials: "🎨 Матеріали майстерні",
    packaging: "🎁 Пакування / Бірки / НП",
    rent_fest: "🏪 Оренда / Стіл на фесті",
    other: "🧾 Інші витрати",
  };

  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        resolve(null);
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        STORES.forEach((name) => {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: "id" });
          }
        });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function idbGetAll(storeName) {
    const db = await openDb();
    if (!db) return [];
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPut(storeName, record) {
    const db = await openDb();
    if (!db) return record;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbDelete(storeName, id) {
    const db = await openDb();
    if (!db) return;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbClearAndBulkPut(storeName, rows) {
    const db = await openDb();
    if (!db) return;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
      store.clear();
      (rows || []).forEach((r) => {
        if (r && r.id !== undefined) store.put(r);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function genId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function genCode(prefix) {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${prefix}-${dd}${mm}-${rand}`;
  }

  // Migrate any legacy `dsa_demo_products` once into IndexedDB
  let migratedOnce = false;
  async function ensureLegacyMigrated() {
    if (migratedOnce) return;
    migratedOnce = true;
    try {
      const raw = localStorage.getItem("dsa_demo_products");
      if (!raw) return;
      const legacy = JSON.parse(raw);
      if (!Array.isArray(legacy) || legacy.length === 0) return;
      const existing = await idbGetAll("products");
      if (existing.length > 0) return;
      const now = Math.floor(Date.now() / 1000);
      for (const p of legacy) {
        await idbPut("products", {
          id: p.id || Date.now() + Math.floor(Math.random() * 1000),
          title: p.title || "Товар майстерні",
          category: p.category || "handmade",
          subcategory: p.subcategory || "handmade_jewelry",
          supply_type: p.supply_type || "consignment",
          master_telegram_id: p.author_telegram_id || null,
          master_name: p.master_name || p.author_name || "Майстер DsA",
          master_price: Number(p.master_price ?? p.price ?? 0),
          retail_price: Number(p.retail_price || 0),
          price_approved: Boolean(p.price_approved),
          price_note: p.price_note || "",
          raw_images: Array.isArray(p.raw_images) ? p.raw_images : [],
          approved_images: Array.isArray(p.approved_images) ? p.approved_images : [],
          photo_fit: p.photo_fit || "cover",
          visual_approved: Boolean(p.visual_approved),
          visual_note: p.visual_note || "",
          publish_stage: p.publish_stage || "submitted",
          stock_qty: Number(p.stock_qty ?? 1),
          status: p.status || "in_stock",
          description: p.description || "",
          tags: Array.isArray(p.tags) ? p.tags : [],
          created_at: p.created_at || now,
          updated_at: p.updated_at || now,
        });
      }
      localStorage.removeItem("dsa_demo_products");
    } catch {
      // ignore migration issues
    }
  }

  // ===========================================================================
  // 1. MULTI-PHOTO IMAGE PROCESSING & ASPECT RATIO ANALYZER
  // ===========================================================================

  function analyzeRatio(width, height) {
    if (!width || !height) return { aspectRatio: 1, ratioLabel: "?", aspectWarning: false };
    const r = width / height;
    const known = [
      { label: "1:1", val: 1.0 },
      { label: "4:5", val: 0.8 },
      { label: "3:4", val: 0.75 },
      { label: "4:3", val: 1.333 },
      { label: "3:2", val: 1.5 },
      { label: "16:9", val: 1.778 },
      { label: "9:16", val: 0.5625 },
    ];
    let best = known[0];
    let bestDiff = Math.abs(r - best.val);
    for (const k of known) {
      const diff = Math.abs(r - k.val);
      if (diff < bestDiff) {
        best = k;
        bestDiff = diff;
      }
    }
    const ratioLabel = bestDiff < 0.08 ? best.label : `${r.toFixed(2)}:1`;
    // Storefront cards are 4:3 / 1:1 / 4:5 friendly. Warn if super skinny vertical or ultra-wide!
    const aspectWarning = r < 0.72 || r > 1.65;
    return { aspectRatio: Number(r.toFixed(3)), ratioLabel, aspectWarning };
  }

  function readFileAsImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Не вдалося прочитати файл"));
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Пошкоджене або непідтримуване зображення"));
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function processSingleFile(file, opts = {}) {
    const maxDim = opts.maxDim || 1200;
    const quality = opts.quality || 0.85;
    const scope = opts.scope || "raw";
    const img = await readFileAsImage(file);

    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;
    let targetW = origW;
    let targetH = origH;
    if (origW > maxDim || origH > maxDim) {
      if (origW >= origH) {
        targetW = maxDim;
        targetH = Math.round((origH / origW) * maxDim);
      } else {
        targetH = maxDim;
        targetW = Math.round((origW / origH) * maxDim);
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, targetW);
    canvas.height = Math.max(1, targetH);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    let dataUrl = canvas.toDataURL("image/webp", quality);
    let mime = "image/webp";
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      mime = "image/jpeg";
    }

    let finalUrl = dataUrl;
    // If live Worker API + R2 is configured, try uploading directly to R2 first!
    if (window.DSA_AUTH?.isLiveApiConfigured() && window.DSA_AUTH?.getToken()) {
      try {
        const blob = await new Promise((res) => canvas.toBlob(res, mime, quality));
        if (blob) {
          const resp = await fetch(
            `${window.DSA_AUTH.getApiBase()}/api/media/upload?scope=${encodeURIComponent(scope)}`,
            {
              method: "POST",
              headers: {
                "Content-Type": mime,
                Authorization: `Bearer ${window.DSA_AUTH.getToken()}`,
              },
              body: blob,
            }
          );
          if (resp.ok) {
            const uploaded = await resp.json();
            if (uploaded.ok && uploaded.url) finalUrl = uploaded.url;
          }
        }
      } catch {
        // Gracefully keep compressed dataUrl if R2 isn't bound yet
      }
    }

    const approxKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
    const ratioInfo = analyzeRatio(targetW, targetH);

    return {
      id: genId("img"),
      url: finalUrl,
      name: (file.name || "photo.webp").slice(0, 100),
      width: targetW,
      height: targetH,
      origWidth: origW,
      origHeight: origH,
      aspectRatio: ratioInfo.aspectRatio,
      ratioLabel: ratioInfo.ratioLabel,
      aspectWarning: ratioInfo.aspectWarning,
      sizeKb: approxKb,
      fit: ratioInfo.aspectWarning ? "contain" : "cover",
    };
  }

  async function processImageFiles(fileList, existingCount = 0, opts = {}) {
    const allowed = Math.max(0, MAX_PHOTOS_PER_PRODUCT - existingCount);
    const files = Array.from(fileList || [])
      .filter((f) => f && f.type && f.type.startsWith("image/"))
      .slice(0, allowed);
    const out = [];
    for (const f of files) {
      try {
        out.push(await processSingleFile(f, opts));
      } catch (e) {
        console.warn("[DsA Media] Skipped file:", f.name, e.message);
      }
    }
    return out;
  }

  function createExternalPhotoEntry(urlStr) {
    const clean = String(urlStr || "").trim();
    if (!clean) return null;
    return {
      id: genId("img"),
      url: clean,
      name: clean.split("/").pop()?.slice(0, 60) || "url_photo",
      width: 0,
      height: 0,
      aspectRatio: 1,
      ratioLabel: "URL",
      aspectWarning: false,
      sizeKb: 0,
      fit: "cover",
    };
  }

  function buildNb3PromptBrief(product) {
    const rawInfo = (product.raw_images || [])
      .map((im, i) => `Фото ${i + 1}: ${im.width || "?"}x${im.height || "?"} (${im.ratioLabel || "?"})`)
      .join(", ");
    return [
      `=== DsA STORE // NB3 & NB2.1 PRODUCT PHOTO BRIEF ===`,
      `Товар: ${product.title}`,
      `Категорія: ${product.category} / ${product.subcategory}`,
      `Майстер / Тип: ${product.master_name || "DsA"} (${SUPPLY_LABELS[product.supply_type] || product.supply_type})`,
      `Сирі фото (${(product.raw_images || []).length} шт.): ${rawInfo || "без сирих фото"}`,
      `Цільовий формат вітрини: 1:1 (1024x1024) або 4:5 (1024x1280), об'єкт 1-в-1 по центру з відступом 12% по краях`,
      `Вимога 2-х тем (Dark Obsidian + Light Washi): чистий нейтральний або студійний фон із м'якою контактною тінню, високий контраст силуету, без тексту й водяних знаків!`,
    ].join("\n");
  }

  // ===========================================================================
  // 2. STRICT PUBLIC PROJECTION (ZERO `master_price` / MARKUP LEAK!)
  // ===========================================================================

  function toPublicProduct(p) {
    const approved = Array.isArray(p.approved_images) ? p.approved_images : [];
    const urls = approved.map((im) => (typeof im === "string" ? im : im?.url || "")).filter(Boolean);
    const cover = urls[0] || p.image || "";
    const finalPrice = Number(p.retail_price || p.price || 0);
    return {
      id: p.id,
      title: p.title,
      category: p.category || "handmade",
      subcategory: p.subcategory || "handmade_jewelry",
      price: finalPrice,
      stock_qty: Number(p.stock_qty || 0),
      status: p.status || "in_stock",
      description: p.description || "",
      tags: Array.isArray(p.tags) ? p.tags : [],
      image: cover,
      images: urls.length ? urls : cover ? [cover] : [],
      photo_fit: p.photo_fit === "contain" ? "contain" : "cover",
      author_name: p.master_name || p.author_name || "",
      is_verified: true,
      updated_at: p.updated_at || 0,
    };
  }

  async function getPublicPublishedProducts() {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      const data = await window.DSA_AUTH.apiFetch("/api/catalog");
      return (data.products || []).map(toPublicProduct);
    }
    await ensureLegacyMigrated();
    const all = await idbGetAll("products");
    return all
      .filter(
        (p) =>
          p.publish_stage === "published" &&
          p.price_approved === true &&
          p.visual_approved === true &&
          Number(p.retail_price) > 0 &&
          p.status !== "draft"
      )
      .sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0))
      .map(toPublicProduct);
  }

  // ===========================================================================
  // 3. MULTI-STAGE WORKBENCH CRUD (SUBMIT -> OWNER PRICE -> DESIGNER VISUAL)
  // ===========================================================================

  function computeStage(priceApproved, visualApproved, retailPrice, rejected = false) {
    if (rejected) return "needs_revision";
    if (priceApproved && visualApproved && Number(retailPrice) > 0) return "published";
    return "submitted";
  }

  async function listWorkbenchProducts(user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      const res = await window.DSA_AUTH.apiFetch("/api/workbench/products");
      return res.products || [];
    }
    await ensureLegacyMigrated();
    const all = await idbGetAll("products");
    const sorted = all.sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
    if (user && user.role === "master") {
      return sorted.filter(
        (p) =>
          String(p.master_telegram_id || "") === String(user.telegram_id) ||
          (p.master_name && p.master_name.toLowerCase() === (user.first_name || "").toLowerCase())
      );
    }
    return sorted;
  }

  async function submitProduct(payload, user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    await ensureLegacyMigrated();
    const now = Math.floor(Date.now() / 1000);
    const isFinance = user && ["owner", "admin"].includes(user.role);
    const canPrePrice = isFinance && Number(payload.retail_price) > 0 && Boolean(payload.price_approved);
    const retailPrice = canPrePrice ? Math.round(Number(payload.retail_price)) : 0;
    const priceApproved = canPrePrice;
    const approvedImages = Array.isArray(payload.approved_images) ? payload.approved_images : [];
    const visualApproved = isFinance && approvedImages.length > 0 && Boolean(payload.visual_approved);

    const record = {
      id: Date.now(),
      title: String(payload.title || "").trim(),
      category: payload.category || "handmade",
      subcategory: payload.subcategory || "handmade_jewelry",
      supply_type: payload.supply_type || "consignment",
      master_telegram_id: payload.master_telegram_id || user?.telegram_id || null,
      master_name: String(payload.master_name || user?.first_name || "Майстер DsA").trim(),
      author_telegram_id: user?.telegram_id || null,
      author_name: user?.first_name || "Майстер",
      master_price: Math.max(0, Math.round(Number(payload.master_price || 0))),
      retail_price: retailPrice,
      price_approved: priceApproved,
      price_approved_by: priceApproved ? user?.first_name || "Власниця" : null,
      price_approved_at: priceApproved ? now : null,
      price_note: "",
      raw_images: Array.isArray(payload.raw_images) ? payload.raw_images.slice(0, MAX_PHOTOS_PER_PRODUCT) : [],
      approved_images: approvedImages.slice(0, MAX_PHOTOS_PER_PRODUCT),
      photo_fit: payload.photo_fit === "contain" ? "contain" : "cover",
      visual_approved: visualApproved,
      visual_approved_by: visualApproved ? user?.first_name || "Дизайнер" : null,
      visual_approved_at: visualApproved ? now : null,
      visual_note: "",
      publish_stage: computeStage(priceApproved, visualApproved, retailPrice, false),
      stock_qty: Math.max(0, Math.round(Number(payload.stock_qty ?? 1))),
      status: payload.status || "in_stock",
      description: String(payload.description || "").trim(),
      tags: Array.isArray(payload.tags)
        ? payload.tags
        : String(payload.tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
      created_at: now,
      updated_at: now,
    };

    await idbPut("products", record);
    return { ok: true, id: record.id, product: record, publish_stage: record.publish_stage };
  }

  async function approveProductPrice(productId, { master_price, retail_price, approved, note }, user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch(`/api/products/${productId}/approve-price`, {
        method: "PATCH",
        body: JSON.stringify({ master_price, retail_price, approved, note }),
      });
    }
    const all = await idbGetAll("products");
    const target = all.find((x) => String(x.id) === String(productId));
    if (!target) throw new Error("Товар не знайдено");
    const now = Math.floor(Date.now() / 1000);
    const mp = master_price !== undefined ? Math.max(0, Math.round(Number(master_price))) : Number(target.master_price || 0);
    const rp = retail_price !== undefined ? Math.max(0, Math.round(Number(retail_price))) : Number(target.retail_price || 0);
    const isOk = approved !== false;
    if (isOk && rp <= 0) throw new Error("Вкажи фінальну роздрібну ціну (> 0 грн)");

    target.master_price = mp;
    target.retail_price = rp;
    target.price_approved = isOk;
    target.price_approved_by = user?.first_name || "Власниця";
    target.price_approved_at = now;
    target.price_note = String(note || "").trim();
    target.publish_stage = computeStage(target.price_approved, target.visual_approved, target.retail_price, !isOk);
    target.updated_at = now;
    await idbPut("products", target);
    return { ok: true, publish_stage: target.publish_stage, product: target };
  }

  async function approveProductVisual(productId, { approved_images, photo_fit, approved, note }, user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch(`/api/products/${productId}/approve-visual`, {
        method: "PATCH",
        body: JSON.stringify({ approved_images, photo_fit, approved, note }),
      });
    }
    const all = await idbGetAll("products");
    const target = all.find((x) => String(x.id) === String(productId));
    if (!target) throw new Error("Товар не знайдено");
    const now = Math.floor(Date.now() / 1000);
    const imgs = Array.isArray(approved_images) ? approved_images.slice(0, MAX_PHOTOS_PER_PRODUCT) : target.approved_images || [];
    const isOk = approved !== false;
    if (isOk && imgs.length === 0) throw new Error("Додай щонайменше 1 фото для вітрини");

    target.approved_images = imgs;
    target.photo_fit = photo_fit === "contain" ? "contain" : "cover";
    target.visual_approved = isOk;
    target.visual_approved_by = user?.first_name || "Дизайнер";
    target.visual_approved_at = now;
    target.visual_note = String(note || "").trim();
    target.publish_stage = computeStage(target.price_approved, target.visual_approved, target.retail_price, !isOk);
    target.updated_at = now;
    await idbPut("products", target);
    return { ok: true, publish_stage: target.publish_stage, product: target };
  }

  async function updateProductBasic(productId, patch, user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch(`/api/products/${productId}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }
    const all = await idbGetAll("products");
    const target = all.find((x) => String(x.id) === String(productId));
    if (!target) throw new Error("Товар не знайдено");
    const now = Math.floor(Date.now() / 1000);
    if (patch.status !== undefined) target.status = patch.status;
    if (patch.stock_qty !== undefined) target.stock_qty = Math.max(0, Math.round(Number(patch.stock_qty)));
    if (patch.title !== undefined) target.title = String(patch.title).trim();
    if (patch.description !== undefined) target.description = String(patch.description).trim();
    if (patch.raw_images !== undefined) {
      target.raw_images = patch.raw_images.slice(0, MAX_PHOTOS_PER_PRODUCT);
      if (user?.role === "master") {
        target.visual_approved = false;
        target.publish_stage = computeStage(target.price_approved, false, target.retail_price, false);
      }
    }
    if (patch.master_price !== undefined) {
      const nextMp = Math.max(0, Math.round(Number(patch.master_price)));
      if (user?.role === "master" && nextMp !== target.master_price) {
        target.price_approved = false;
        target.publish_stage = computeStage(false, target.visual_approved, target.retail_price, false);
      }
      target.master_price = nextMp;
    }
    target.updated_at = now;
    await idbPut("products", target);
    return { ok: true, product: target };
  }

  async function deleteProduct(productId) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch(`/api/products/${productId}`, { method: "DELETE" });
    }
    await idbDelete("products", Number(productId) || productId);
    return { ok: true };
  }

  // ===========================================================================
  // 4. ACCOUNTING LEDGER (SALES, PURCHASES, MASTER PAYOUTS, KPI, CSV)
  // ===========================================================================

  function periodStartUnix(period) {
    const now = Math.floor(Date.now() / 1000);
    if (period === "today") {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return Math.floor(d.getTime() / 1000);
    }
    if (period === "7d") return now - 7 * 86400;
    if (period === "30d") return now - 30 * 86400;
    return 0;
  }

  async function recordSale(payload, user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch("/api/accounting/sales", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    await ensureLegacyMigrated();
    const now = Math.floor(Date.now() / 1000);
    const products = await idbGetAll("products");
    const product = payload.product_id ? products.find((p) => String(p.id) === String(payload.product_id)) : null;

    const qty = Math.max(1, Math.round(Number(payload.qty || 1)));
    const supplyType = payload.supply_type || product?.supply_type || "consignment";
    const unitRetail = Math.max(0, Math.round(Number(payload.unit_retail_price ?? product?.retail_price ?? 0)));
    const unitMaster = Math.max(0, Math.round(Number(payload.unit_master_price ?? product?.master_price ?? 0)));
    const discount = Math.max(0, Math.round(Number(payload.discount_uah || 0)));
    const grossRetail = Math.max(0, unitRetail * qty - discount);
    const masterPayout = supplyType === "consignment" ? unitMaster * qty : 0;
    const shopMargin = grossRetail - unitMaster * qty;

    const entry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      sale_code: genCode("SALE"),
      order_id: payload.order_id || null,
      product_id: product ? product.id : payload.product_id || null,
      product_title: String(payload.product_title || product?.title || "Товар DsA").trim(),
      supply_type: supplyType,
      master_telegram_id: payload.master_telegram_id ?? product?.master_telegram_id ?? null,
      master_name: String(payload.master_name || product?.master_name || (supplyType === "consignment" ? "Майстер DsA" : "Магазин DsA")).trim(),
      qty,
      unit_master_price: unitMaster,
      unit_retail_price: unitRetail,
      discount_uah: discount,
      gross_retail_uah: grossRetail,
      master_payout_uah: masterPayout,
      shop_margin_uah: shopMargin,
      channel: payload.channel || "darynok",
      payment_method: payload.payment_method || "card",
      note: String(payload.note || "").trim(),
      recorded_by: user?.first_name || "Адмін",
      created_at: now,
    };

    await idbPut("sales", entry);

    if (product) {
      product.stock_qty = Math.max(0, Number(product.stock_qty || 0) - qty);
      if (product.stock_qty === 0 && product.status === "in_stock") product.status = "out_of_stock";
      product.updated_at = now;
      await idbPut("products", product);
    }

    return { ok: true, sale: entry };
  }

  async function recordPurchase(payload, user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch("/api/accounting/purchases", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    const now = Math.floor(Date.now() / 1000);
    const qty = Math.max(1, Math.round(Number(payload.qty || 1)));
    const totalUah = Math.max(0, Math.round(Number(payload.total_uah || 0)));
    if (!payload.title || totalUah <= 0) throw new Error("Вкажи назву і суму закупівлі (> 0 грн)");

    const entry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      purchase_type: payload.purchase_type || "stock_purchase",
      title: String(payload.title).trim(),
      supplier: String(payload.supplier || "").trim(),
      product_id: payload.product_id || null,
      qty,
      total_uah: totalUah,
      payment_method: payload.payment_method || "card",
      note: String(payload.note || "").trim(),
      recorded_by: user?.first_name || "Власниця",
      created_at: now,
    };
    await idbPut("purchases", entry);

    if (payload.product_id && payload.restock !== false) {
      const products = await idbGetAll("products");
      const prod = products.find((p) => String(p.id) === String(payload.product_id));
      if (prod) {
        prod.stock_qty = Number(prod.stock_qty || 0) + qty;
        if (prod.status === "out_of_stock") prod.status = "in_stock";
        prod.updated_at = now;
        await idbPut("products", prod);
      }
    }
    return { ok: true, purchase: entry };
  }

  async function recordMasterPayout(payload, user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch("/api/accounting/payouts", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    const now = Math.floor(Date.now() / 1000);
    const amount = Math.max(0, Math.round(Number(payload.amount_uah || 0)));
    const masterName = String(payload.master_name || "").trim();
    if (!masterName || amount <= 0) throw new Error("Вкажи майстра і суму виплати (> 0 грн)");

    const entry = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      master_telegram_id: payload.master_telegram_id || null,
      master_name: masterName,
      amount_uah: amount,
      payment_method: payload.payment_method || "card",
      note: String(payload.note || "").trim(),
      paid_by: user?.first_name || "Власниця",
      created_at: now,
    };
    await idbPut("payouts", entry);
    return { ok: true, payout: entry };
  }

  async function getAccountingSummary(period = "30d") {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch(`/api/accounting/summary?period=${encodeURIComponent(period)}`);
    }
    await ensureLegacyMigrated();
    const since = periodStartUnix(period);
    const [allSales, allPurchases, allPayouts, products] = await Promise.all([
      idbGetAll("sales"),
      idbGetAll("purchases"),
      idbGetAll("payouts"),
      idbGetAll("products"),
    ]);

    const sales = allSales.filter((s) => (s.created_at || 0) >= since).sort((a, b) => b.created_at - a.created_at);
    const purchases = allPurchases.filter((p) => (p.created_at || 0) >= since).sort((a, b) => b.created_at - a.created_at);
    const payouts = allPayouts.filter((p) => (p.created_at || 0) >= since).sort((a, b) => b.created_at - a.created_at);

    // Lifetime per-master consignment ledger (matches by telegram_id OR normalized master_name!)
    const masterMap = new Map();
    const nameToKey = new Map();
    for (const s of allSales.filter((x) => x.supply_type === "consignment")) {
      const normName = String(s.master_name || "Майстер").trim().toLowerCase();
      const key = s.master_telegram_id ? `id:${s.master_telegram_id}` : nameToKey.get(normName) || `name:${normName}`;
      if (!masterMap.has(key)) {
        masterMap.set(key, {
          master_key: key,
          master_telegram_id: s.master_telegram_id || null,
          master_name: s.master_name || "Майстер",
          sold_qty: 0,
          retail_total_uah: 0,
          earned_master_uah: 0,
          paid_uah: 0,
          balance_due_uah: 0,
        });
      }
      if (normName && !nameToKey.has(normName)) nameToKey.set(normName, key);
      const m = masterMap.get(key);
      m.sold_qty += Number(s.qty || 0);
      m.retail_total_uah += Number(s.gross_retail_uah || 0);
      m.earned_master_uah += Number(s.master_payout_uah || 0);
    }
    for (const p of allPayouts) {
      const normName = String(p.master_name || "Майстер").trim().toLowerCase();
      const idKey = p.master_telegram_id ? `id:${p.master_telegram_id}` : null;
      const key =
        (idKey && masterMap.has(idKey) ? idKey : null) ||
        (normName && nameToKey.get(normName)) ||
        idKey ||
        `name:${normName}`;
      if (!masterMap.has(key)) {
        masterMap.set(key, {
          master_key: key,
          master_telegram_id: p.master_telegram_id || null,
          master_name: p.master_name || "Майстер",
          sold_qty: 0,
          retail_total_uah: 0,
          earned_master_uah: 0,
          paid_uah: 0,
          balance_due_uah: 0,
        });
      }
      if (normName && !nameToKey.has(normName)) nameToKey.set(normName, key);
      masterMap.get(key).paid_uah += Number(p.amount_uah || 0);
    }
    const masters_ledger = Array.from(masterMap.values())
      .map((m) => ({ ...m, balance_due_uah: m.earned_master_uah - m.paid_uah }))
      .sort((a, b) => b.balance_due_uah - a.balance_due_uah);

    const revenueUah = sales.reduce((a, r) => a + Number(r.gross_retail_uah || 0), 0);
    const masterShareUah = sales.reduce((a, r) => a + Number(r.master_payout_uah || 0), 0);
    const grossMarginUah = sales.reduce((a, r) => a + Number(r.shop_margin_uah || 0), 0);
    const purchasesUah = purchases.reduce((a, r) => a + Number(r.total_uah || 0), 0);
    const totalDebtUah = masters_ledger.reduce((a, m) => a + Math.max(0, m.balance_due_uah), 0);
    const stockUnits = products.reduce((a, r) => a + Number(r.stock_qty || 0), 0);
    const stockRetailVal = products.reduce((a, r) => a + Number(r.stock_qty || 0) * Number(r.retail_price || 0), 0);

    return {
      ok: true,
      kpi: {
        sales_count: sales.length,
        revenue_uah: revenueUah,
        master_share_period_uah: masterShareUah,
        total_master_debt_uah: totalDebtUah,
        purchases_uah: purchasesUah,
        gross_margin_uah: grossMarginUah,
        net_cashflow_uah: revenueUah - masterShareUah - purchasesUah,
        stock_units: stockUnits,
        stock_retail_value_uah: stockRetailVal,
      },
      sales,
      purchases,
      payouts,
      masters_ledger,
    };
  }

  async function getMyMasterPayouts(user) {
    if (window.DSA_AUTH?.isLiveApiConfigured()) {
      return window.DSA_AUTH.apiFetch("/api/accounting/my-payouts");
    }
    const [allSales, allPayouts] = await Promise.all([idbGetAll("sales"), idbGetAll("payouts")]);
    const matchMaster = (r) =>
      (r.master_telegram_id && String(r.master_telegram_id) === String(user?.telegram_id)) ||
      (r.master_name && user?.first_name && r.master_name.toLowerCase() === user.first_name.toLowerCase());
    const sales = allSales.filter((s) => s.supply_type === "consignment" && matchMaster(s)).sort((a, b) => b.created_at - a.created_at);
    const payouts = allPayouts.filter(matchMaster).sort((a, b) => b.created_at - a.created_at);
    const earned = sales.reduce((a, r) => a + Number(r.master_payout_uah || 0), 0);
    const paid = payouts.reduce((a, r) => a + Number(r.amount_uah || 0), 0);
    return {
      ok: true,
      summary: {
        sold_qty: sales.reduce((a, r) => a + Number(r.qty || 0), 0),
        earned_uah: earned,
        paid_uah: paid,
        balance_due_uah: Math.max(0, earned - paid),
      },
      sales,
      payouts,
    };
  }

  // ===========================================================================
  // 5. EXPORT / IMPORT BACKUP & EXCEL-FRIENDLY CSV
  // ===========================================================================

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 300);
  }

  function exportCsv(filename, headers, rows) {
    const escCsv = (val) => {
      const s = String(val ?? "");
      return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [headers.map(escCsv).join(";")];
    rows.forEach((r) => lines.push(r.map(escCsv).join(";")));
    // UTF-8 BOM so Ukrainian opens flawlessly in Excel!
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    downloadBlob(blob, filename);
  }

  async function exportBackupJson() {
    const [products, sales, purchases, payouts] = await Promise.all([
      idbGetAll("products"),
      idbGetAll("sales"),
      idbGetAll("purchases"),
      idbGetAll("payouts"),
    ]);
    const payload = {
      schema: "dsa-store-ops-v1",
      exported_at: new Date().toISOString(),
      products,
      sales,
      purchases,
      payouts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    downloadBlob(blob, `dsa-store-backup-${new Date().toISOString().slice(0, 10)}.json`);
  }

  async function importBackupJson(file) {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data || data.schema !== "dsa-store-ops-v1") {
      throw new Error("Невідомий формат файлу бекапу");
    }
    await Promise.all([
      idbClearAndBulkPut("products", data.products || []),
      idbClearAndBulkPut("sales", data.sales || []),
      idbClearAndBulkPut("purchases", data.purchases || []),
      idbClearAndBulkPut("payouts", data.payouts || []),
    ]);
    return {
      products: (data.products || []).length,
      sales: (data.sales || []).length,
      purchases: (data.purchases || []).length,
      payouts: (data.payouts || []).length,
    };
  }

  function formatDateShort(unixSec) {
    if (!unixSec) return "—";
    const d = new Date(Number(unixSec) * 1000);
    return d.toLocaleString("uk-UA", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  }

  window.DSA_ENGINE = {
    MAX_PHOTOS_PER_PRODUCT,
    SUPPLY_LABELS,
    CHANNEL_LABELS,
    PAYMENT_LABELS,
    PURCHASE_TYPE_LABELS,
    processImageFiles,
    createExternalPhotoEntry,
    analyzeRatio,
    buildNb3PromptBrief,
    toPublicProduct,
    getPublicPublishedProducts,
    listWorkbenchProducts,
    submitProduct,
    approveProductPrice,
    approveProductVisual,
    updateProductBasic,
    deleteProduct,
    recordSale,
    recordPurchase,
    recordMasterPayout,
    getAccountingSummary,
    getMyMasterPayouts,
    exportCsv,
    exportBackupJson,
    importBackupJson,
    formatDateShort,
  };
})();

/**
 * =============================================================================
 * DsA Store // Unified Telegram Auth, 4-Tier RBAC & Shared UI Controller
 * =============================================================================
 * Працює однаково на всіх сторінках (Головна, Каталог, Кабінет) на ПК та телефоні.
 * - Якщо `DSA_CONFIG.apiBaseUrl` заданий: 100% реальна криптографічна перевірка
 *   Telegram Login Widget / Telegram WebApp initData / 6-значного коду @VEX_dsa_bot.
 * - Поки `DSA_CONFIG.apiBaseUrl` порожній: працює прямий 1-в-1 вхід через
 *   @VEX_dsa_bot (Magic Link), Telegram Mini App та опціонально Telegram Login Widget.
 * =============================================================================
 */

(function () {
  const STORAGE_TOKEN = "dsa_auth_jwt";
  const STORAGE_USER = "dsa_auth_user";
  const STORAGE_DEMO_ROLE = "dsa_demo_role";
  const STORAGE_CART = "dsa_cart";
  const STORAGE_FAVS = "dsa_favorites";
  const STORAGE_FX = "dsa_fx_clean";

  const ROLE_META = {
    owner: {
      key: "owner",
      label: "Власниця DsA (Ціни & Облік)",
      short: "Власниця",
      icon: "fa-gem",
      emoji: "👑",
      badgeClass: "role-owner",
      desc: "Затвердження цін ДО/ПІСЛЯ та націнки, облік продажів, закупівель, виплат майстрам і замовлень.",
    },
    admin: {
      key: "admin",
      label: "Адмін / Дизайнер",
      short: "Адмін",
      icon: "fa-palette",
      emoji: "🎨",
      badgeClass: "role-admin",
      desc: "Схвалення фото-галерей (Dark/Light NB3), ролі, аудит, технічний контроль і фінансовий облік.",
    },
    manager: {
      key: "manager",
      label: "Менеджер",
      short: "Менеджер",
      icon: "fa-boxes-stacked",
      emoji: "📦",
      badgeClass: "role-manager",
      desc: "Замовлення клієнтів, ТТН, приймання товарів на перевірку та швидка фіксація продажів на точці.",
    },
    master: {
      key: "master",
      label: "Майстер / Крафтер",
      short: "Майстер",
      icon: "fa-hammer",
      emoji: "🛠️",
      badgeClass: "role-master",
      desc: "Подача виробів на реалізацію (своя ціна + кілька фото), статуси перевірки та баланс власних виплат.",
    },
    customer: {
      key: "customer",
      label: "Відвідувач / Покупець",
      short: "Покупець",
      icon: "fa-user",
      emoji: "👤",
      badgeClass: "role-customer",
      desc: "Особистий кабінет, обране, історія замовлень, дані НП та голосування за дропи.",
    },
  };

  const DEMO_PROFILES = {
    owner: {
      telegram_id: 100000001,
      username: "magazindsa",
      first_name: "Дар'я",
      last_name: "Семенова",
      photo_url: "",
      role: "owner",
      staff_title: "Власниця D&A / DsA Store",
      phone: "",
      city: "Київ",
      nova_poshta: "Самовивіз Даринок",
      is_demo: true,
    },
    admin: {
      telegram_id: 7545877842,
      username: "artist_kumii",
      first_name: "Кумі",
      last_name: "Семпай",
      photo_url: "",
      role: "admin",
      staff_title: "Арт-директор & Дизайнер",
      phone: "+380 (XX) XXX-XX-XX",
      city: "Київ",
      nova_poshta: "Відділення №1",
      is_demo: true,
    },
    manager: {
      telegram_id: 100000002,
      username: "dsa_manager",
      first_name: "Менеджер",
      last_name: "Даринок",
      photo_url: "",
      role: "manager",
      staff_title: "Менеджер полиць & Замовлень",
      phone: "",
      city: "Київ",
      nova_poshta: "Самовивіз Даринок",
      is_demo: true,
    },
    master: {
      telegram_id: 100000003,
      username: "dsa_crafter",
      first_name: "Майстер DsA",
      last_name: "",
      photo_url: "",
      role: "master",
      staff_title: "Крафтер студії DsA",
      phone: "",
      city: "Київ",
      nova_poshta: "",
      is_demo: true,
    },
    customer: {
      telegram_id: 100000004,
      username: "anime_fan_kyiv",
      first_name: "Олександр",
      last_name: "",
      photo_url: "",
      role: "customer",
      staff_title: "",
      phone: "+380 67 000 00 00",
      city: "Київ",
      nova_poshta: "Поштомат №1234",
      is_demo: true,
    },
  };

  function getConfig() {
    return window.DSA_CONFIG || {};
  }

  function getApiBase() {
    return String(getConfig().apiBaseUrl || "").trim().replace(/\/+$/, "");
  }

  function isLiveApiConfigured() {
    return Boolean(getApiBase());
  }

  function getToken() {
    return localStorage.getItem(STORAGE_TOKEN) || "";
  }

  function setSession(token, user) {
    if (token) localStorage.setItem(STORAGE_TOKEN, token);
    if (user) localStorage.setItem(STORAGE_USER, JSON.stringify(user));
    localStorage.removeItem(STORAGE_DEMO_ROLE);
    window.dispatchEvent(new CustomEvent("dsa:auth-changed", { detail: { user } }));
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
    localStorage.removeItem(STORAGE_DEMO_ROLE);
    window.dispatchEvent(new CustomEvent("dsa:auth-changed", { detail: { user: null } }));
  }

  function isAdminIdentity(tgId, username) {
    const cfg = getConfig();
    const adminIds = (cfg.adminTelegramIds || [7545877842, 7932505356]).map((x) => Number(x));
    const adminUnames = (cfg.adminUsernames || ["artist_kumii", "kumiinokizunakumii"]).map((u) =>
      String(u || "").replace(/^@/, "").toLowerCase()
    );
    const cleanU = String(username || "").replace(/^@/, "").toLowerCase();
    return adminIds.includes(Number(tgId)) || (cleanU && adminUnames.includes(cleanU));
  }

  function isOwnerIdentity(tgId, username) {
    const cfg = getConfig();
    const ownerIds = (cfg.ownerTelegramIds || []).map((x) => Number(x));
    const ownerUnames = (cfg.ownerUsernames || ["magazindsa"]).map((u) =>
      String(u || "").replace(/^@/, "").toLowerCase()
    );
    const cleanU = String(username || "").replace(/^@/, "").toLowerCase();
    return ownerIds.includes(Number(tgId)) || (cleanU && ownerUnames.includes(cleanU));
  }

  function isSuperRoleIdentity(tgId, username) {
    return isAdminIdentity(tgId, username) || isOwnerIdentity(tgId, username);
  }

  function resolveDirectRole(tgId, username, hintedRole, hintedTitle) {
    if (isAdminIdentity(tgId, username)) {
      return { role: "admin", staff_title: hintedTitle || "Арт-директор & Дизайнер" };
    }
    if (isOwnerIdentity(tgId, username)) {
      return { role: "owner", staff_title: hintedTitle || "Власниця DsA" };
    }
    const staffMap = getConfig().staffRoles || {};
    const cfgStaff = staffMap[String(tgId)];
    if (cfgStaff && ROLE_META[cfgStaff.role]) {
      return { role: cfgStaff.role, staff_title: cfgStaff.staff_title || hintedTitle || "" };
    }
    if (hintedRole && ROLE_META[hintedRole]) {
      return { role: hintedRole, staff_title: hintedTitle || "" };
    }
    return { role: "customer", staff_title: "" };
  }

  function decodeBase64UrlUtf8(b64url) {
    const norm = String(b64url || "").replace(/-/g, "+").replace(/_/g, "/");
    const pad = norm.length % 4 ? "=".repeat(4 - (norm.length % 4)) : "";
    const bin = atob(norm + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function buildDirectTelegramUser(raw, source) {
    const tgId = Number(raw.id || raw.telegram_id || 0);
    if (!tgId) return null;
    const uname = String(raw.username || raw.u || "").replace(/^@/, "").trim();
    const fn = String(raw.first_name || raw.fn || "Гість").trim();
    const ln = String(raw.last_name || raw.ln || "").trim();
    const resolved = resolveDirectRole(tgId, uname, raw.role || raw.r, raw.staff_title || raw.st);
    const savedPatch = JSON.parse(localStorage.getItem(`dsa_user_patch_${tgId}`) || "{}");
    return {
      telegram_id: tgId,
      username: uname,
      first_name: fn,
      last_name: ln,
      photo_url: String(raw.photo_url || ""),
      role: resolved.role,
      staff_title: resolved.staff_title,
      phone: savedPatch.phone || "",
      city: savedPatch.city || "",
      nova_poshta: savedPatch.nova_poshta || "",
      auth_source: source,
      is_demo: false,
    };
  }

  function consumeMagicLoginFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("tg_login");
      if (!token) return null;

      // Immediately clean token from address bar so it isn't leaked in screenshots/history
      params.delete("tg_login");
      const nextSearch = params.toString();
      const cleanUrl = window.location.pathname + (nextSearch ? `?${nextSearch}` : "") + window.location.hash;
      history.replaceState(null, "", cleanUrl);

      const parsed = JSON.parse(decodeBase64UrlUtf8(token));
      const now = Math.floor(Date.now() / 1000);
      if (!parsed || !parsed.id) return null;
      if (parsed.exp && Number(parsed.exp) < now - 60) {
        sessionStorage.setItem("dsa_login_err", "Посилання для входу застаріло (10 хв). Натисни «Увійти через @VEX_dsa_bot» ще раз!");
        return null;
      }

      const user = buildDirectTelegramUser(parsed, "vex_bot_magic");
      if (!user) return null;
      setSession("tg_direct_session", user);
      sessionStorage.setItem("dsa_just_logged_in", user.first_name);
      return user;
    } catch (e) {
      console.warn("[DsA Auth] Magic link parse error:", e);
      return null;
    }
  }

  function getUser() {
    // 1. Real Telegram session (Cloudflare Worker JWT, @VEX_dsa_bot Magic Link, Login Widget or Mini App)
    try {
      const raw = localStorage.getItem(STORAGE_USER);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.telegram_id) {
          // If an admin or owner switched into temporary preview role to inspect another role's UI
          const previewRole = localStorage.getItem(STORAGE_DEMO_ROLE);
          if (!isLiveApiConfigured() && previewRole && ROLE_META[previewRole] && isSuperRoleIdentity(parsed.telegram_id, parsed.username)) {
            return { ...parsed, role: previewRole, is_role_preview: true, real_role: parsed.role };
          }
          return parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }

    // 2. Fallback dev sandbox ONLY if explicitly toggled via ?dev=1
    if (!isLiveApiConfigured()) {
      const demoRole = localStorage.getItem(STORAGE_DEMO_ROLE);
      if (demoRole && DEMO_PROFILES[demoRole]) {
        const savedOverrides = JSON.parse(localStorage.getItem("dsa_demo_profile_patch") || "{}");
        return { ...DEMO_PROFILES[demoRole], ...(savedOverrides[demoRole] || {}) };
      }
    }
    return null;
  }

  function setDemoRole(role) {
    if (isLiveApiConfigured()) return null;
    if (!role || !ROLE_META[role]) {
      localStorage.removeItem(STORAGE_DEMO_ROLE);
      const u = getUser();
      window.dispatchEvent(new CustomEvent("dsa:auth-changed", { detail: { user: u } }));
      return u;
    }
    localStorage.setItem(STORAGE_DEMO_ROLE, role);
    const u = getUser();
    window.dispatchEvent(new CustomEvent("dsa:auth-changed", { detail: { user: u } }));
    return u;
  }

  function getRoleMeta(role) {
    return ROLE_META[role] || ROLE_META.customer;
  }

  function hasRole(...roles) {
    const u = getUser();
    if (!u) return false;
    return roles.includes(u.role);
  }

  async function apiFetch(path, options = {}) {
    const base = getApiBase();
    if (!base) {
      throw new Error("API_NOT_CONFIGURED");
    }
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const resp = await fetch(`${base}${path}`, {
      ...options,
      headers,
    });
    const data = await resp.json().catch(() => ({ ok: false, error: `HTTP ${resp.status}` }));
    if (!resp.ok || data.ok === false) {
      if (resp.status === 401) clearSession();
      throw new Error(data.error || `HTTP ${resp.status}`);
    }
    return data;
  }

  async function refreshSession() {
    if (!isLiveApiConfigured()) {
      // Auto-login inside Telegram Mini App even without Cloudflare Worker!
      const existing = getUser();
      if (existing) return existing;
      const tgWebUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
      if (tgWebUser && tgWebUser.id) {
        const u = buildDirectTelegramUser(tgWebUser, "telegram_webapp");
        if (u) {
          setSession("tg_webapp_session", u);
          return u;
        }
      }
      return null;
    }
    const token = getToken();
    if (token) {
      try {
        const res = await apiFetch("/api/auth/me");
        if (res.user) {
          localStorage.setItem(STORAGE_USER, JSON.stringify(res.user));
          window.dispatchEvent(new CustomEvent("dsa:auth-changed", { detail: { user: res.user } }));
          return res.user;
        }
      } catch {
        clearSession();
      }
    }
    // Auto-login if opened inside Telegram Mini App
    const tgInitData = window.Telegram?.WebApp?.initData;
    if (tgInitData) {
      try {
        const res = await apiFetch("/api/auth/telegram/webapp", {
          method: "POST",
          body: JSON.stringify({ initData: tgInitData }),
        });
        if (res.token && res.user) {
          setSession(res.token, res.user);
          return res.user;
        }
      } catch (e) {
        console.warn("[DsA Auth] WebApp initData failed:", e.message);
      }
    }
    return null;
  }

  async function loginWithTelegramWidget(tgUser) {
    if (isLiveApiConfigured()) {
      const res = await apiFetch("/api/auth/telegram/widget", {
        method: "POST",
        body: JSON.stringify(tgUser),
      });
      setSession(res.token, res.user);
      return res.user;
    }
    // Direct 1-in-1 Telegram Widget Auth (zero Worker needed; uses real Telegram id/username/photo!)
    const user = buildDirectTelegramUser(tgUser, "telegram_widget");
    if (!user) throw new Error("Некоректні дані Telegram");
    setSession("tg_widget_session", user);
    return user;
  }

  async function loginWithBotCode(code) {
    const res = await apiFetch("/api/auth/bot-code/verify", {
      method: "POST",
      body: JSON.stringify({ code: String(code || "").trim() }),
    });
    setSession(res.token, res.user);
    return res.user;
  }

  // Favorites helper (works locally + syncs to D1 when logged in)
  function getLocalFavorites() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_FAVS) || "[]");
    } catch {
      return [];
    }
  }

  function isFavorite(productId) {
    const pid = String(productId);
    return getLocalFavorites().some((f) => String(f.id) === pid);
  }

  async function toggleFavorite(product) {
    const pid = String(product.id);
    let favs = getLocalFavorites();
    const exists = favs.some((f) => String(f.id) === pid);
    if (exists) {
      favs = favs.filter((f) => String(f.id) !== pid);
    } else {
      favs.unshift({
        id: product.id,
        title: product.title,
        price: product.price,
        category: product.category,
        subcategory: product.subcategory,
        description: product.description || "",
      });
    }
    localStorage.setItem(STORAGE_FAVS, JSON.stringify(favs));

    if (isLiveApiConfigured() && getToken()) {
      try {
        if (exists) {
          await apiFetch(`/api/favorites/${encodeURIComponent(pid)}`, { method: "DELETE" });
        } else {
          await apiFetch("/api/favorites", {
            method: "POST",
            body: JSON.stringify({ product_id: pid, snapshot: product }),
          });
        }
      } catch (e) {
        console.warn("[DsA Auth] Favorite sync skipped:", e.message);
      }
    }
    window.dispatchEvent(new CustomEvent("dsa:favorites-changed", { detail: { favs } }));
    return !exists;
  }

  function getCartCount() {
    try {
      const cart = JSON.parse(localStorage.getItem(STORAGE_CART) || "[]");
      return cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    } catch {
      return 0;
    }
  }

  function syncCartBadges() {
    const count = getCartCount();
    document.querySelectorAll("[data-cart-badge]").forEach((el) => {
      el.textContent = String(count);
      el.classList.toggle("is-empty", count === 0);
    });
    // Smart cart links outside /catalog/: never force-open an empty cart drawer!
    document.querySelectorAll("[data-smart-cart-link]").forEach((link) => {
      const baseHref = link.getAttribute("data-smart-cart-link");
      if (baseHref) {
        link.setAttribute("href", count > 0 ? `${baseHref}#cart` : baseHref);
      }
    });
  }

  function syncStaffQuickBar() {
    const existing = document.getElementById("dsa-staff-quick-bar");
    const user = getUser();
    const isStaff = user && ["owner", "admin", "manager", "master"].includes(user.role);
    const inCabinet = window.location.pathname.includes("/cabinet") || window.location.pathname.includes("/owner-brief");

    if (!isStaff || inCabinet) {
      if (existing) existing.remove();
      return;
    }

    const authSlot = document.querySelector("[data-auth-slot]");
    const cabHref = authSlot?.getAttribute("data-cabinet-href") || "cabinet/index.html";
    const meta = getRoleMeta(user.role);
    const links = [];
    if (["master", "manager", "owner", "admin"].includes(user.role)) {
      links.push(`<a href="${cabHref}?tab=workbench" class="staff-quick-chip"><i class="fas fa-hammer"></i> Подача товару</a>`);
    }
    if (["owner", "admin"].includes(user.role)) {
      links.push(`<a href="${cabHref}?tab=pricing" class="staff-quick-chip"><i class="fas fa-tags"></i> Ціни ДО/ПІСЛЯ</a>`);
      links.push(`<a href="${cabHref}?tab=visuals" class="staff-quick-chip"><i class="fas fa-images"></i> Фото-студія</a>`);
      links.push(`<a href="${cabHref}?tab=accounting" class="staff-quick-chip"><i class="fas fa-chart-line"></i> Облік &amp; Каса</a>`);
    }
    if (["manager", "owner", "admin"].includes(user.role)) {
      links.push(`<a href="${cabHref}?tab=ops" class="staff-quick-chip"><i class="fas fa-boxes-stacked"></i> Замовлення</a>`);
    }
    if (["owner", "admin"].includes(user.role)) {
      links.push(`<a href="${cabHref}?tab=admin" class="staff-quick-chip"><i class="fas fa-crown"></i> Ролі</a>`);
    }

    const bar = existing || document.createElement("div");
    bar.id = "dsa-staff-quick-bar";
    bar.className = "staff-quick-bar";
    bar.innerHTML = `
      <div class="staff-quick-bar-inner">
        <span class="staff-quick-label">${meta.emoji} ${escapeHtml(meta.label)}: ${escapeHtml(user.first_name)}</span>
        <div class="staff-quick-links">${links.join("")}</div>
      </div>
    `;
    if (!existing) {
      const header = document.querySelector(".site-header");
      if (header && header.parentNode) {
        header.insertAdjacentElement("afterend", bar);
      }
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function syncHeaderAuthUI() {
    const user = getUser();
    const slots = document.querySelectorAll("[data-auth-slot]");
    slots.forEach((slot) => {
      const basePath = slot.getAttribute("data-cabinet-href") || "cabinet/index.html";
      if (!user) {
        slot.innerHTML = `
          <a href="${basePath}" class="auth-pill auth-pill-guest" title="Увійти через Telegram">
            <i class="fab fa-telegram-plane"></i>
            <span class="auth-pill-text">Увійти</span>
          </a>
        `;
      } else {
        const meta = getRoleMeta(user.role);
        const initials = (user.first_name || "U").slice(0, 1).toUpperCase();
        const avatarHtml = user.photo_url
          ? `<img src="${escapeHtml(user.photo_url)}" alt="" class="auth-avatar-img">`
          : `<span class="auth-avatar-fallback">${escapeHtml(initials)}</span>`;
        slot.innerHTML = `
          <a href="${basePath}" class="auth-pill auth-pill-user ${meta.badgeClass}" title="${escapeHtml(user.first_name)} (${meta.label})">
            ${avatarHtml}
            <span class="auth-pill-meta">
              <span class="auth-pill-name">${escapeHtml(user.first_name)}</span>
              <span class="auth-pill-role">${meta.emoji} ${escapeHtml(meta.short)}</span>
            </span>
          </a>
        `;
      }
    });
    syncStaffQuickBar();
  }

  // CRT / Glitch visual effect toggle (for crisp reading comfort)
  function initEffectsToggle() {
    const isClean = localStorage.getItem(STORAGE_FX) === "1";
    document.body.classList.toggle("fx-clean", isClean);
    document.querySelectorAll("[data-fx-toggle]").forEach((btn) => {
      const updateBtn = () => {
        const clean = document.body.classList.contains("fx-clean");
        btn.setAttribute("aria-pressed", clean ? "true" : "false");
        btn.title = clean ? "Увімкнути CRT-ефекти" : "Вимкнути CRT-лінії (чистий режим)";
        btn.classList.toggle("is-clean", clean);
      };
      updateBtn();
      btn.addEventListener("click", () => {
        const next = !document.body.classList.contains("fx-clean");
        document.body.classList.toggle("fx-clean", next);
        localStorage.setItem(STORAGE_FX, next ? "1" : "0");
        updateBtn();
      });
    });
  }

  window.DSA_AUTH = {
    ROLE_META,
    DEMO_PROFILES,
    isLiveApiConfigured,
    isAdminIdentity,
    isOwnerIdentity,
    isSuperRoleIdentity,
    getApiBase,
    getToken,
    getUser,
    setSession,
    clearSession,
    setDemoRole,
    getRoleMeta,
    hasRole,
    apiFetch,
    refreshSession,
    loginWithTelegramWidget,
    loginWithBotCode,
    getLocalFavorites,
    isFavorite,
    toggleFavorite,
    getCartCount,
    syncCartBadges,
    syncHeaderAuthUI,
    escapeHtml,
  };

  // Consume 1-click Magic Link from @VEX_dsa_bot immediately before page scripts render!
  consumeMagicLoginFromUrl();

  // Global callback for official Telegram Login Widget
  window.onTelegramAuth = async function (tgUser) {
    try {
      const user = await loginWithTelegramWidget(tgUser);
      syncHeaderAuthUI();
      window.dispatchEvent(new CustomEvent("dsa:telegram-login-ok", { detail: { user } }));
    } catch (err) {
      window.dispatchEvent(new CustomEvent("dsa:telegram-login-err", { detail: { error: err.message } }));
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    try {
      const tgApp = window.Telegram?.WebApp;
      if (tgApp) {
        if (typeof tgApp.ready === "function") tgApp.ready();
        if (typeof tgApp.expand === "function") tgApp.expand();
        if (tgApp.initData || (tgApp.platform && tgApp.platform !== "unknown")) {
          document.documentElement.classList.add("is-tg-webview");
          window.DSA_TG_WEBVIEW = true;
        }
      }
    } catch {
      // ignore non-Telegram environments
    }
    initEffectsToggle();
    syncHeaderAuthUI();
    syncCartBadges();
    refreshSession().then(() => syncHeaderAuthUI());
  });

  window.addEventListener("dsa:auth-changed", syncHeaderAuthUI);
  window.addEventListener("storage", () => {
    syncHeaderAuthUI();
    syncCartBadges();
  });
})();

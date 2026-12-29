/**
 * =============================================================================
 * DsA Store // 5-Role Telegram Cabinet, Two-Key Product Publishing & Accounting
 * Roles: owner (👑 Даша) | admin (🎨 Кумі) | manager (📦) | master (🛠️) | customer (👤)
 * =============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  const AUTH = window.DSA_AUTH;
  const ENG = window.DSA_ENGINE;
  const authGate = document.getElementById("auth-gate");
  const cabinetApp = document.getElementById("cabinet-app");
  const previewAuthBox = document.getElementById("preview-auth-box");
  const demoRibbon = document.getElementById("demo-ribbon");
  const apiModeTag = document.getElementById("api-mode-tag");
  const userSummaryCard = document.getElementById("user-summary-card");
  const cabinetNav = document.getElementById("cabinet-nav");
  const cabinetMain = document.getElementById("cabinet-main");
  const logoutBtn = document.getElementById("btn-logout");
  const toastEl = document.getElementById("cabinet-toast");
  const botCodeForm = document.getElementById("bot-code-form");
  const botCodeInput = document.getElementById("bot-code-input");
  const isDevQuery = new URLSearchParams(window.location.search).get("dev") === "1";

  const initialTab = new URLSearchParams(window.location.search).get("tab");
  let activeTab = initialTab || "profile";
  let widgetMounted = false;

  // Persistent tab UI filters & temporary draft photo buffers
  let pricingFilter = "pending";
  let visualsFilter = "pending";
  let accountingPeriod = "30d";
  let accountingSubtab = "sales";
  let workbenchDraftPhotos = [];
  const visualDrafts = new Map(); // productId -> { images: [...], fit: 'cover'|'contain' }
  let pendingBadges = { pricing: 0, visuals: 0 };

  const ORDER_STATUS_LABELS = {
    new: "🆕 Нове",
    confirmed: "✅ Підтверджено",
    in_craft: "🛠️ У крафті",
    ready: "📦 Готово",
    shipped: "🚚 Відправлено",
    done: "🎉 Завершено",
    cancelled: "❌ Скасовано",
  };

  const demoState = {
    inventoryMode: localStorage.getItem("dsa_demo_inv_mode") || "preview",
    users: [
      { telegram_id: 100000001, username: "magazindsa", first_name: "Дар'я Семенова", role: "owner", staff_title: "Власниця DsA", is_active: 1 },
      { telegram_id: 7545877842, username: "artist_kumii", first_name: "Кумі", role: "admin", staff_title: "Арт-директор & Дизайнер", is_active: 1 },
      { telegram_id: 100000002, username: "dsa_manager", first_name: "Менеджер Даринок", role: "manager", staff_title: "Менеджер полиць", is_active: 1 },
      { telegram_id: 100000003, username: "dsa_crafter", first_name: "Майстер DsA", role: "master", staff_title: "Крафтер & Розпис", is_active: 1 },
      { telegram_id: 100000004, username: "anime_fan_kyiv", first_name: "Олександр", role: "customer", staff_title: "", is_active: 1 },
    ],
    votes: JSON.parse(
      localStorage.getItem("dsa_demo_votes") ||
        '[{"fandom_title":"Arcane — Jinx","votes_count":14,"sample_wish":"Акриловий стенд + пін"},{"fandom_title":"TGCF — Хуа Чен","votes_count":11,"sample_wish":"Стенд і брелок"}]'
    ),
    audit: [
      { actor_name: "Кумі", action: "inventory_mode_change", target_id: "preview", details_json: '{"mode":"preview"}', created_at: Math.floor(Date.now() / 1000) - 300 },
    ],
  };

  const esc = (s) => AUTH.escapeHtml(s);

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  function roundNicePrice(val) {
    if (val <= 0) return 0;
    return Math.ceil(val / 5) * 5;
  }

  function mountTelegramWidget() {
    const widgetSection = document.getElementById("tg-widget-section");
    const holder = document.getElementById("tg-widget-container");
    const enabled = Boolean(window.DSA_CONFIG?.telegramWidgetEnabled);
    if (!enabled || !holder) {
      if (widgetSection) widgetSection.style.display = "none";
      return;
    }
    if (widgetMounted) return;
    const host = window.location.hostname || "";
    const isLocalHost = !host || host === "localhost" || host === "127.0.0.1" || window.location.protocol !== "https:";
    if (isLocalHost) {
      if (widgetSection) widgetSection.style.display = "none";
      widgetMounted = true;
      return;
    }
    if (widgetSection) widgetSection.style.display = "block";
    const botName = window.DSA_CONFIG?.telegramBotUsername || "VEX_dsa_bot";
    const surface = document.createElement("div");
    surface.className = "tg-widget-surface";
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://telegram.org/js/telegram-widget.js?22";
    s.setAttribute("data-telegram-login", botName);
    s.setAttribute("data-size", "large");
    s.setAttribute("data-radius", "10");
    s.setAttribute("data-onauth", "onTelegramAuth(user)");
    s.setAttribute("data-request-access", "write");
    surface.appendChild(s);
    holder.innerHTML = "";
    holder.appendChild(surface);
    widgetMounted = true;
  }

  function getTabsForRole(role) {
    const tabs = [
      { id: "profile", label: "Профіль", icon: "fa-id-card", group: "Особисте" },
      { id: "orders", label: "Мої замовлення", icon: "fa-bag-shopping", group: "Особисте" },
      { id: "favorites", label: "Обране", icon: "fa-heart", group: "Особисте" },
      { id: "votes", label: "Дроп-голосування", icon: "fa-fire", group: "Особисте" },
    ];
    if (["master", "manager", "owner", "admin"].includes(role)) {
      tabs.push({ id: "workbench", label: "Подача товару", icon: "fa-hammer", group: "Публікація & Майстерня" });
    }
    if (["owner", "admin"].includes(role)) {
      tabs.push({
        id: "pricing",
        label: "Ціни ДО/ПІСЛЯ (Даша)",
        icon: "fa-tags",
        group: "Публікація & Майстерня",
        badge: pendingBadges.pricing,
      });
      tabs.push({
        id: "visuals",
        label: "Фото-студія (Кумі)",
        icon: "fa-images",
        group: "Публікація & Майстерня",
        badge: pendingBadges.visuals,
      });
    }
    if (["owner", "admin"].includes(role)) {
      tabs.push({ id: "accounting", label: "Облік, Каса & Виплати", icon: "fa-chart-line", group: "Операції та Фінанси" });
    }
    if (["manager", "owner", "admin"].includes(role)) {
      tabs.push({ id: "ops", label: "Замовлення & Точка", icon: "fa-boxes-stacked", group: "Операції та Фінанси" });
    }
    if (["owner", "admin"].includes(role)) {
      tabs.push({ id: "admin", label: "Ролі, Бриф & Аудит", icon: "fa-crown", group: "Адміністрування" });
    }
    return tabs;
  }

  async function refreshPendingCounts(user) {
    if (!user || !["owner", "admin"].includes(user.role)) {
      pendingBadges = { pricing: 0, visuals: 0 };
      return;
    }
    try {
      const items = await ENG.listWorkbenchProducts(user);
      pendingBadges.pricing = items.filter((p) => !p.price_approved).length;
      pendingBadges.visuals = items.filter((p) => !p.visual_approved).length;
    } catch {
      pendingBadges = { pricing: 0, visuals: 0 };
    }
  }

  function renderNavOnly(user) {
    const tabs = getTabsForRole(user.role);
    if (!tabs.some((t) => t.id === activeTab)) activeTab = "profile";
    let navHtml = "";
    let lastGroup = "";
    tabs.forEach((t) => {
      if (t.group !== lastGroup) {
        navHtml += `<div class="cab-nav-divider">${esc(t.group)}</div>`;
        lastGroup = t.group;
      }
      const badgeHtml = t.badge > 0 ? `<span class="cab-tab-badge">${t.badge}</span>` : "";
      navHtml += `
        <button type="button" class="cab-tab-btn ${t.id === activeTab ? "is-active" : ""}" data-tab="${t.id}">
          <i class="fas ${t.icon}"></i>
          <span>${esc(t.label)}</span>
          ${badgeHtml}
        </button>
      `;
    });
    cabinetNav.innerHTML = navHtml;
  }

  async function renderView() {
    const isLive = AUTH.isLiveApiConfigured();
    const user = AUTH.getUser();

    if (apiModeTag) apiModeTag.textContent = isLive ? "LIVE API" : "TG AUTH";

    if (!user) {
      authGate.style.display = "flex";
      cabinetApp.style.display = "none";
      mountTelegramWidget();
      if (botCodeForm) botCodeForm.style.display = isLive ? "flex" : "none";
      if (previewAuthBox) previewAuthBox.style.display = !isLive && isDevQuery ? "block" : "none";
      return;
    }

    authGate.style.display = "none";
    cabinetApp.style.display = "block";
    const canSwitchPreview =
      !isLive && (isDevQuery || AUTH.isSuperRoleIdentity(user.telegram_id, user.username) || user.is_demo);
    if (demoRibbon) demoRibbon.style.display = canSwitchPreview ? "block" : "none";

    const meta = AUTH.getRoleMeta(user.role);
    const initials = (user.first_name || "U").slice(0, 1).toUpperCase();
    userSummaryCard.innerHTML = `
      ${
        user.photo_url
          ? `<img src="${esc(user.photo_url)}" alt="" class="user-big-avatar">`
          : `<span class="user-big-avatar">${esc(initials)}</span>`
      }
      <div class="user-summary-meta">
        <strong>${esc(user.first_name)} ${esc(user.last_name || "")}</strong>
        <small>${user.username ? "@" + esc(user.username) : "ID " + esc(user.telegram_id)}</small>
        <span class="role-badge ${meta.badgeClass}">${meta.emoji} ${esc(meta.label)}</span>
      </div>
    `;

    await refreshPendingCounts(user);
    renderNavOnly(user);
    await renderActiveTab(user);
  }

  async function renderActiveTab(user) {
    if (activeTab === "profile") return renderProfileTab(user);
    if (activeTab === "orders") return renderMyOrdersTab(user);
    if (activeTab === "favorites") return renderFavoritesTab();
    if (activeTab === "votes") return renderVotesTab();
    if (activeTab === "workbench") return renderWorkbenchTab(user);
    if (activeTab === "pricing") return renderPricingTab(user);
    if (activeTab === "visuals") return renderVisualsTab(user);
    if (activeTab === "accounting") return renderAccountingTab(user);
    if (activeTab === "ops") return renderOpsTab(user);
    if (activeTab === "admin") return renderAdminTab(user);
  }

  // ===========================================================================
  // SHARED HELPER: 2-KEY APPROVAL STATUS BADGES
  // ===========================================================================
  function renderGateBadges(p) {
    const priceCls = p.price_approved ? "is-ok" : p.price_note ? "is-rejected" : "is-pending";
    const priceTxt = p.price_approved
      ? `💰 Ціна: ${p.retail_price} грн ✓`
      : p.price_note
        ? `💰 Ціна: повернуто`
        : `💰 Ціна: чекає Дашу`;

    const visCount = (p.approved_images || []).length;
    const rawCount = (p.raw_images || []).length;
    const visCls = p.visual_approved ? "is-ok" : p.visual_note ? "is-rejected" : "is-pending";
    const visTxt = p.visual_approved
      ? `🎨 Фото: ${visCount} шт. ✓`
      : p.visual_note
        ? `🎨 Фото: повернуто`
        : `🎨 Фото: чекає Кумі (${rawCount} сирих)`;

    const stageCls = p.publish_stage === "published" ? "is-live" : p.publish_stage === "needs_revision" ? "is-rejected" : "is-pending";
    const stageTxt =
      p.publish_stage === "published"
        ? "🌐 НА ВІТРИНІ"
        : p.publish_stage === "needs_revision"
          ? "↩️ Потребує правок"
          : "⏳ На перевірці (не видно покупцям)";

    return `
      <div class="gate-strip">
        <span class="gate-pill ${priceCls}">${priceTxt}</span>
        <span class="gate-pill ${visCls}">${visTxt}</span>
        <span class="gate-pill ${stageCls}">${stageTxt}</span>
      </div>
    `;
  }

  // ===========================================================================
  // TAB 1: PROFILE
  // ===========================================================================
  function renderProfileTab(user) {
    const meta = AUTH.getRoleMeta(user.role);
    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>Особистий профіль Telegram</h2>
            <p class="panel-sub">${esc(meta.desc)}</p>
          </div>
          <span class="mono-code">TG ID: ${esc(user.telegram_id)}</span>
        </div>

        <form id="profile-form" class="form-grid-2">
          <div class="field-col">
            <label for="prof-phone">Телефон (для Нової Пошти)</label>
            <input type="tel" id="prof-phone" value="${esc(user.phone || "")}" placeholder="+380...">
          </div>
          <div class="field-col">
            <label for="prof-city">Місто</label>
            <input type="text" id="prof-city" value="${esc(user.city || "")}" placeholder="Київ">
          </div>
          <div class="field-col span-2">
            <label for="prof-np">Відділення / Поштомат НП (автопідстановка в кошику)</label>
            <input type="text" id="prof-np" value="${esc(user.nova_poshta || "")}" placeholder="Відділення №1 або Самовивіз Даринок">
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-sm">
              <i class="fas fa-save"></i> Зберегти дані доставки
            </button>
          </div>
        </form>
      </div>
    `;

    document.getElementById("profile-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        phone: document.getElementById("prof-phone").value.trim(),
        city: document.getElementById("prof-city").value.trim(),
        nova_poshta: document.getElementById("prof-np").value.trim(),
      };
      if (AUTH.isLiveApiConfigured()) {
        try {
          const res = await AUTH.apiFetch("/api/profile", { method: "PATCH", body: JSON.stringify(payload) });
          AUTH.setSession(AUTH.getToken(), res.user);
          showToast("✅ Профіль оновлено в базі!");
        } catch (err) {
          showToast("Помилка: " + err.message);
        }
      } else {
        if (user.telegram_id && !user.is_demo) {
          localStorage.setItem(`dsa_user_patch_${user.telegram_id}`, JSON.stringify(payload));
          try {
            const storedRaw = localStorage.getItem("dsa_auth_user");
            const baseUser = storedRaw ? JSON.parse(storedRaw) : user;
            const merged = {
              ...baseUser,
              ...payload,
              role: user.real_role || baseUser.role || user.role,
            };
            delete merged.is_role_preview;
            delete merged.real_role;
            localStorage.setItem("dsa_auth_user", JSON.stringify(merged));
          } catch {}
          showToast("✅ Дані доставки збережено у твоєму профілі!");
        } else {
          const patches = JSON.parse(localStorage.getItem("dsa_demo_profile_patch") || "{}");
          patches[user.role] = payload;
          localStorage.setItem("dsa_demo_profile_patch", JSON.stringify(patches));
          showToast("✅ Профіль збережено!");
        }
      }
    });
  }

  // ===========================================================================
  // TAB 2: MY ORDERS
  // ===========================================================================
  async function renderMyOrdersTab() {
    cabinetMain.innerHTML = `<div class="panel-card"><div class="panel-head"><h2>Мої замовлення</h2></div><p class="panel-sub">Завантаження...</p></div>`;
    let orders = [];
    if (AUTH.isLiveApiConfigured()) {
      try {
        const res = await AUTH.apiFetch("/api/orders/my");
        orders = res.orders || [];
      } catch (e) {
        showToast("Помилка завантаження замовлень: " + e.message);
      }
    } else {
      orders = JSON.parse(localStorage.getItem("dsa_local_orders") || "[]");
    }

    const listHtml = orders.length
      ? orders
          .map((o) => {
            const itemsTxt = (o.items || []).map((i) => `${esc(i.title)} ×${i.quantity}`).join(" · ");
            return `
              <div class="list-card">
                <div class="list-card-top">
                  <span class="mono-code">${esc(o.order_code)}</span>
                  <span class="role-badge role-manager">${ORDER_STATUS_LABELS[o.status] || esc(o.status)}</span>
                </div>
                <div class="list-card-meta">${itemsTxt}</div>
                <div class="list-card-top">
                  <strong>${o.total_uah} грн</strong>
                  <span class="list-card-meta">${o.tracking_number ? "ТТН: " + esc(o.tracking_number) : esc(o.delivery_details || o.delivery_method)}</span>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-box">Поки що замовлень немає. Зазирни в <a href="../catalog/index.html" style="color:var(--accent-red);font-weight:700;">Каталог</a>!</div>`;

    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <h2>Мої замовлення</h2>
          <a href="../catalog/index.html" class="btn btn-secondary btn-sm">До каталогу →</a>
        </div>
        <div class="stack-list">${listHtml}</div>
      </div>
    `;
  }

  // ===========================================================================
  // TAB 3: FAVORITES
  // ===========================================================================
  function renderFavoritesTab() {
    const favs = AUTH.getLocalFavorites();
    const html = favs.length
      ? favs
          .map(
            (f) => `
            <div class="list-card">
              <div class="list-card-top">
                <strong>${esc(f.title)}</strong>
                <span class="mono-code">${f.price} грн</span>
              </div>
              <div class="list-card-meta">${esc((f.description || "").slice(0, 120))}</div>
              <div class="inline-controls">
                <a href="../catalog/index.html" class="btn btn-secondary btn-sm">Відкрити каталог</a>
                <button type="button" class="btn btn-ghost btn-sm" data-rm-fav="${esc(f.id)}">Прибрати</button>
              </div>
            </div>
          `
          )
          .join("")
      : `<div class="empty-box">Список обраного порожній. Натисни ❤️ на будь-якому товарі в каталозі!</div>`;

    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head"><h2>Обрані товари (${favs.length})</h2></div>
        <div class="stack-list">${html}</div>
      </div>
    `;

    cabinetMain.querySelectorAll("[data-rm-fav]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await AUTH.toggleFavorite({ id: btn.getAttribute("data-rm-fav") });
        renderFavoritesTab();
        showToast("Прибрано з обраного");
      });
    });
  }

  // ===========================================================================
  // TAB 4: DROP VOTING
  // ===========================================================================
  async function renderVotesTab() {
    let votes = demoState.votes;
    if (AUTH.isLiveApiConfigured()) {
      try {
        const res = await AUTH.apiFetch("/api/votes");
        votes = res.votes || [];
      } catch {}
    }

    const listHtml = votes.length
      ? votes
          .map(
            (v) => `
            <div class="list-card">
              <div class="list-card-top">
                <strong>${esc(v.fandom_title)}</strong>
                <span class="role-badge role-admin">🔥 ${v.votes_count}</span>
              </div>
              ${v.sample_wish ? `<div class="list-card-meta">Ідея мерчу: ${esc(v.sample_wish)}</div>` : ""}
            </div>
          `
          )
          .join("")
      : `<div class="empty-box">Ще немає пропозицій — стань першим!</div>`;

    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>Краудвоутинг нових дропів (Demand-First)</h2>
            <p class="panel-sub">Збираємо 15+ вогників — і беремо тайтл у розробку в майстерні DsA!</p>
          </div>
        </div>
        <form id="vote-form" class="form-grid-2">
          <div class="field-col">
            <label for="vote-fandom">Аніме / Гра / Персонаж</label>
            <input type="text" id="vote-fandom" required placeholder="Наприклад: Chainsaw Man — Павер">
          </div>
          <div class="field-col">
            <label for="vote-wish">Який мерч хочеш?</label>
            <input type="text" id="vote-wish" placeholder="Акриловий стенд, пін, хаорі, фігурка...">
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-fire"></i> Проголосувати за дроп</button>
          </div>
        </form>
        <div class="stack-list">${listHtml}</div>
      </div>
    `;

    document.getElementById("vote-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fandom = document.getElementById("vote-fandom").value.trim();
      const wish = document.getElementById("vote-wish").value.trim();
      if (!fandom) return;
      if (AUTH.isLiveApiConfigured()) {
        try {
          await AUTH.apiFetch("/api/votes", { method: "POST", body: JSON.stringify({ fandom_title: fandom, merch_wish: wish }) });
          showToast("🔥 Голос зараховано!");
          renderVotesTab();
        } catch (err) {
          showToast("Помилка: " + err.message);
        }
      } else {
        const existing = demoState.votes.find((v) => v.fandom_title.toLowerCase() === fandom.toLowerCase());
        if (existing) existing.votes_count += 1;
        else demoState.votes.unshift({ fandom_title: fandom, votes_count: 1, sample_wish: wish });
        localStorage.setItem("dsa_demo_votes", JSON.stringify(demoState.votes));
        showToast("🔥 Голос зараховано!");
        renderVotesTab();
      }
    });
  }

  // ===========================================================================
  // TAB 5: WORKBENCH — MULTI-PHOTO PRODUCT SUBMISSION + MASTER PAYOUTS SUMMARY
  // ===========================================================================
  async function renderWorkbenchTab(user) {
    const items = await ENG.listWorkbenchProducts(user);
    const isMaster = user.role === "master";
    const myPayouts = isMaster ? await ENG.getMyMasterPayouts(user) : null;

    const masterPayoutBox =
      isMaster && myPayouts
        ? `
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h2>💰 Мої реалізації та виплати</h2>
              <p class="panel-sub">Суми пораховані за твоєю узгодженою ціною майстра («ДО»).</p>
            </div>
          </div>
          <div class="kpi-grid">
            <div class="kpi-card">
              <span class="kpi-label">Продано шт.</span>
              <strong class="kpi-value">${myPayouts.summary.sold_qty}</strong>
            </div>
            <div class="kpi-card is-accent-cyan">
              <span class="kpi-label">Нараховано</span>
              <strong class="kpi-value">${myPayouts.summary.earned_uah} грн</strong>
            </div>
            <div class="kpi-card is-accent-green">
              <span class="kpi-label">Виплачено</span>
              <strong class="kpi-value">${myPayouts.summary.paid_uah} грн</strong>
            </div>
            <div class="kpi-card is-accent-amber">
              <span class="kpi-label">До виплати</span>
              <strong class="kpi-value">${myPayouts.summary.balance_due_uah} грн</strong>
            </div>
          </div>
        </div>
      `
        : "";

    const renderDraftThumbs = () => {
      if (workbenchDraftPhotos.length === 0) {
        return `<div class="list-card-meta" style="margin-top:6px;">Ще не додано фото. Можна додати до ${ENG.MAX_PHOTOS_PER_PRODUCT} ракурсів (загальний план, деталі, розмір у руці).</div>`;
      }
      return `
        <div class="photo-thumb-grid">
          ${workbenchDraftPhotos
            .map(
              (im, idx) => `
              <div class="photo-thumb-card ${idx === 0 ? "is-cover" : ""}">
                <div class="photo-thumb-img-wrap">
                  <img src="${esc(im.url)}" alt="">
                  ${idx === 0 ? `<span class="photo-cover-badge">#1</span>` : ""}
                  <span class="photo-ratio-badge ${im.aspectWarning ? "is-warn" : ""}">${esc(im.ratioLabel)}${im.aspectWarning ? " ⚠️" : ""}</span>
                </div>
                <div class="photo-thumb-actions">
                  <span style="font-size:0.68rem;color:var(--text-muted);">${im.sizeKb ? im.sizeKb + "KB" : "URL"}</span>
                  <button type="button" class="photo-mini-btn is-danger" data-rm-draft-photo="${idx}" title="Видалити">✕</button>
                </div>
              </div>
            `
            )
            .join("")}
        </div>
      `;
    };

    const listHtml = items.length
      ? items
          .map((p) => {
            const thumbs = (p.approved_images?.length ? p.approved_images : p.raw_images || []).slice(0, 4);
            const thumbsHtml = thumbs.length
              ? `<div class="inline-controls" style="gap:6px;">${thumbs
                  .map(
                    (im) =>
                      `<img src="${esc(im.url || im)}" alt="" style="width:46px;height:46px;border-radius:7px;object-fit:cover;border:1px solid var(--border-strong);">`
                  )
                  .join("")}</div>`
              : "";
            const notesHtml = [
              p.price_note ? `<div class="note-alert">💬 Коментар щодо ціни (Даша): ${esc(p.price_note)}</div>` : "",
              p.visual_note ? `<div class="note-alert">🎨 Коментар щодо фото (Кумі): ${esc(p.visual_note)}</div>` : "",
            ].join("");

            return `
              <div class="list-card">
                <div class="list-card-top">
                  <div>
                    <strong>${esc(p.title)}</strong>
                    <div class="list-card-meta">${esc(ENG.SUPPLY_LABELS[p.supply_type] || p.supply_type)} · Майстер: <strong>${esc(p.master_name || p.author_name || "DsA")}</strong> · Залишок: <strong>${p.stock_qty} шт.</strong></div>
                  </div>
                  <div style="text-align:right;">
                    <span class="mono-code">ДО (майстру): ${p.master_price || 0} грн</span>
                    ${p.price_approved ? `<div class="list-card-meta" style="margin-top:4px;">Вітрина: <strong style="color:#6ee7b7;">${p.retail_price} грн</strong></div>` : ""}
                  </div>
                </div>
                ${renderGateBadges(p)}
                ${thumbsHtml}
                ${notesHtml}
                <div class="inline-controls">
                  <select data-prod-status="${p.id}">
                    <option value="in_stock" ${p.status === "in_stock" ? "selected" : ""}>✅ В наявності</option>
                    <option value="preorder" ${p.status === "preorder" ? "selected" : ""}>🛠️ Під замовлення</option>
                    <option value="out_of_stock" ${p.status === "out_of_stock" ? "selected" : ""}>⏳ Немає</option>
                    <option value="draft" ${p.status === "draft" ? "selected" : ""}>📝 Чернетка</option>
                  </select>
                  <input type="number" min="0" style="max-width:96px;" data-prod-qty="${p.id}" value="${p.stock_qty}" title="Кількість">
                  <button type="button" class="btn btn-secondary btn-sm" data-save-prod="${p.id}">Зберегти</button>
                  ${["owner", "admin"].includes(user.role) && !p.price_approved ? `<button type="button" class="btn btn-ghost btn-sm" data-jump-tab="pricing">💰 До цін →</button>` : ""}
                  ${["owner", "admin"].includes(user.role) && !p.visual_approved ? `<button type="button" class="btn btn-ghost btn-sm" data-jump-tab="visuals">🎨 До фото →</button>` : ""}
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-box">Поданих позицій ще немає — заповни форму вище і прикріпи кілька фото!</div>`;

    cabinetMain.innerHTML = `
      ${masterPayoutBox}
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>🛠️ Подати товар на перевірку та публікацію</h2>
            <p class="panel-sub">Двоетапна публікація: <strong>1) Даша (Власниця)</strong> встановлює фінальну ціну «ПІСЛЯ» · <strong>2) Кумі (Дизайнер)</strong> готує й схвалює фото під Dark/Light теми · <strong>Покупець бачить ЛИШЕ 1 ціну!</strong></p>
          </div>
        </div>
        <form id="add-prod-form" class="form-grid-2">
          <div class="field-col">
            <label for="p-title">Назва позиції *</label>
            <input type="text" id="p-title" required placeholder="Наприклад: Готична корона з трояндами">
          </div>
          <div class="field-col">
            <label for="p-cat">Категорія</label>
            <select id="p-cat">
              <option value="handmade|handmade_jewelry">👑 Корони / Шпильки / Прикраси</option>
              <option value="handmade|handmade_toys">🔨 Хендмейд / Амігурумі</option>
              <option value="handmade|handmade_bags">👜 Сумки / Торбинки</option>
              <option value="handmade|handmade_candles">✨ Смола / Декор / Брелоки</option>
              <option value="figures|figures_anime">🗾 Японська фігурка</option>
              <option value="merch|merch_cards">🃏 Колекційні картки TCG</option>
              <option value="merch|merch_pins">📌 Піни / Стікери</option>
              <option value="cosplay|cosplay_accessories">🖤 Біжутерія / Косплей</option>
              <option value="merch|merch_dice">🎲 НРІ / Кубики</option>
            </select>
          </div>
          <div class="field-col">
            <label for="p-supply">Тип надходження</label>
            <select id="p-supply" ${isMaster ? "disabled" : ""}>
              <option value="consignment" selected>🤝 На реалізацію від майстра</option>
              <option value="shop_purchase">📦 Закупівля магазину (Опт)</option>
              <option value="own_craft">🔨 Власна майстерня DsA</option>
            </select>
          </div>
          <div class="field-col">
            <label for="p-master-name">Ім'я майстра / постачальника</label>
            <input type="text" id="p-master-name" value="${esc(user.first_name + (user.last_name ? " " + user.last_name : ""))}" ${isMaster ? "readonly" : ""} placeholder="Ім'я або @нік майстра">
          </div>
          <div class="field-col">
            <label for="p-master-price">Ціна «ДО» — майстру до виплати / закуп (грн) *</label>
            <input type="number" id="p-master-price" min="0" required placeholder="Наприклад: 300">
            <small style="color:var(--text-muted);font-size:0.74rem;">🔒 Прихована від покупців! Фінальну ціну на вітрину поставить Даша.</small>
          </div>
          <div class="field-col">
            <label for="p-qty">Кількість (шт. передано)</label>
            <input type="number" id="p-qty" min="1" value="1">
          </div>
          <div class="field-col span-2">
            <label for="p-desc">Опис, матеріали, розміри</label>
            <textarea id="p-desc" rows="2" placeholder="Розмір у см, матеріали, особливості догляду..."></textarea>
          </div>
          <div class="field-col span-2">
            <label>Сирі фото товару (кілька ракурсів, до ${ENG.MAX_PHOTOS_PER_PRODUCT} шт.)</label>
            <div class="photo-dropzone" id="wb-dropzone">
              <i class="fas fa-cloud-arrow-up"></i>
              <strong>Натисни або перетягни кілька фото товару сюди</strong>
              <small>Телефонна камера, PNG/JPG/WebP — автоматично стиснемо і перевіримо пропорції</small>
              <input type="file" id="wb-photo-input" accept="image/*" multiple>
            </div>
            <div id="wb-draft-thumbs">${renderDraftThumbs()}</div>
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-sm">
              <i class="fas fa-paper-plane"></i> Відправити на перевірку (Даші та Кумі)
            </button>
          </div>
        </form>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <h2>Черга та позиції (${items.length})</h2>
        </div>
        <div class="stack-list">${listHtml}</div>
      </div>
    `;

    // Bind multi-photo dropzone
    const photoInput = document.getElementById("wb-photo-input");
    const dropzone = document.getElementById("wb-dropzone");
    const thumbsHolder = document.getElementById("wb-draft-thumbs");

    const bindRemoveDraftBtns = () => {
      thumbsHolder?.querySelectorAll("[data-rm-draft-photo]").forEach((b) => {
        b.addEventListener("click", () => {
          const idx = Number(b.getAttribute("data-rm-draft-photo"));
          workbenchDraftPhotos.splice(idx, 1);
          thumbsHolder.innerHTML = renderDraftThumbs();
          bindRemoveDraftBtns();
        });
      });
    };
    bindRemoveDraftBtns();

    const handleFiles = async (files) => {
      if (!files || files.length === 0) return;
      showToast("⏳ Обробляю фото...");
      const added = await ENG.processImageFiles(files, workbenchDraftPhotos.length, { scope: "raw" });
      workbenchDraftPhotos = [...workbenchDraftPhotos, ...added].slice(0, ENG.MAX_PHOTOS_PER_PRODUCT);
      thumbsHolder.innerHTML = renderDraftThumbs();
      bindRemoveDraftBtns();
      showToast(`📷 Додано фото: ${added.length} шт. (усього ${workbenchDraftPhotos.length})`);
    };

    photoInput?.addEventListener("change", (e) => {
      handleFiles(e.target.files);
      e.target.value = "";
    });
    dropzone?.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
    dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone?.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      handleFiles(e.dataTransfer?.files);
    });

    document.getElementById("add-prod-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const [category, subcategory] = document.getElementById("p-cat").value.split("|");
      const payload = {
        title: document.getElementById("p-title").value.trim(),
        category,
        subcategory,
        supply_type: document.getElementById("p-supply").value,
        master_name: document.getElementById("p-master-name").value.trim() || user.first_name,
        master_price: Number(document.getElementById("p-master-price").value || 0),
        stock_qty: Number(document.getElementById("p-qty").value || 1),
        description: document.getElementById("p-desc").value.trim(),
        raw_images: [...workbenchDraftPhotos],
        status: "in_stock",
      };
      try {
        await ENG.submitProduct(payload, user);
        workbenchDraftPhotos = [];
        showToast("✅ Позицію відправлено Даші (ціна) та Кумі (фото)!");
        await renderView();
      } catch (err) {
        showToast("Помилка: " + err.message);
      }
    });

    cabinetMain.querySelectorAll("[data-save-prod]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.getAttribute("data-save-prod");
        const status = cabinetMain.querySelector(`[data-prod-status="${pid}"]`)?.value;
        const qty = Number(cabinetMain.querySelector(`[data-prod-qty="${pid}"]`)?.value || 0);
        try {
          await ENG.updateProductBasic(pid, { status, stock_qty: qty }, user);
          showToast("✅ Залишок і статус оновлено!");
          await renderView();
        } catch (err) {
          showToast("Помилка: " + err.message);
        }
      });
    });

    cabinetMain.querySelectorAll("[data-jump-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-jump-tab");
        renderView();
      });
    });
  }

  // ===========================================================================
  // TAB 6: OWNER PRICE APPROVAL GATE — «ДО / ПІСЛЯ» (ДАША / OWNER + ADMIN)
  // ===========================================================================
  async function renderPricingTab(user) {
    if (!["owner", "admin"].includes(user.role)) {
      cabinetMain.innerHTML = `<div class="panel-card"><div class="empty-box">Доступ лише для Власниці DsA (Даші) або Адміна.</div></div>`;
      return;
    }

    const allItems = await ENG.listWorkbenchProducts(user);
    const pendingCnt = allItems.filter((p) => !p.price_approved).length;
    const approvedCnt = allItems.filter((p) => p.price_approved).length;
    const defaultMarkup = Number(window.DSA_CONFIG?.defaultMarkupPct || 50);

    const filtered = allItems.filter((p) => {
      if (pricingFilter === "pending") return !p.price_approved;
      if (pricingFilter === "approved") return p.price_approved;
      if (pricingFilter === "revision") return p.publish_stage === "needs_revision";
      return true;
    });

    const cardsHtml = filtered.length
      ? filtered
          .map((p) => {
            const mp = Number(p.master_price || 0);
            const suggestedRetail = p.retail_price > 0 ? p.retail_price : mp > 0 ? roundNicePrice(mp * (1 + defaultMarkup / 100)) : 0;
            const marginUah = suggestedRetail - mp;
            const marginPct = mp > 0 ? Math.round((marginUah / mp) * 100) : 0;
            const thumbs = (p.approved_images?.length ? p.approved_images : p.raw_images || []).slice(0, 5);

            return `
              <div class="list-card" data-price-card="${p.id}">
                <div class="list-card-top">
                  <div>
                    <strong>${esc(p.title)}</strong>
                    <div class="list-card-meta">${esc(ENG.SUPPLY_LABELS[p.supply_type] || p.supply_type)} · Майстер: <strong>${esc(p.master_name || "DsA")}</strong> · На полицю: <strong>${p.stock_qty} шт.</strong></div>
                  </div>
                  ${renderGateBadges(p)}
                </div>

                ${
                  thumbs.length
                    ? `<div class="inline-controls" style="gap:6px;">${thumbs
                        .map(
                          (im) =>
                            `<img src="${esc(im.url || im)}" alt="" style="width:54px;height:54px;border-radius:8px;object-fit:cover;border:1px solid var(--border-strong);">`
                        )
                        .join("")}</div>`
                    : `<div class="list-card-meta">📷 Фото ще не прикріплені — можна схвалити ціну вже зараз, а товар вийде на вітрину після фото від Кумі.</div>`
                }

                <div class="pricing-calc-box">
                  <div class="pricing-inputs-row">
                    <div class="field-col">
                      <label>Ціна «ДО» — майстру до виплати / закуп (грн)</label>
                      <input type="number" min="0" data-in-master-price="${p.id}" value="${mp}">
                    </div>
                    <div class="field-col">
                      <label>Ціна «ПІСЛЯ» — фінальна на вітрину (грн)</label>
                      <input type="number" min="0" data-in-retail-price="${p.id}" value="${suggestedRetail}" placeholder="Введи ціну для покупців">
                    </div>
                  </div>

                  <div class="markup-presets">
                    <span style="font-size:0.74rem;color:var(--text-muted);">Швидка націнка:</span>
                    ${[30, 40, 50, 70, 100]
                      .map((pct) => `<button type="button" class="markup-chip" data-preset-pid="${p.id}" data-preset-pct="${pct}">+${pct}%</button>`)
                      .join("")}
                  </div>

                  <div class="margin-preview-strip" data-margin-strip="${p.id}">
                    <div class="margin-stat">
                      <small>🤝 Майстру / Закуп («ДО»)</small>
                      <strong data-m-before>${mp} грн</strong>
                    </div>
                    <div class="margin-stat is-profit">
                      <small>🏪 Різниця / Націнка DsA</small>
                      <strong data-m-diff>${marginUah >= 0 ? "+" : ""}${marginUah} грн (${marginPct}%)</strong>
                    </div>
                    <div class="margin-stat is-buyer">
                      <small>🏷️ Покупець бачить ЛИШЕ:</small>
                      <strong data-m-after>${suggestedRetail} грн</strong>
                    </div>
                  </div>

                  <div class="inline-controls">
                    <input type="text" style="flex:1;" data-in-price-note="${p.id}" value="${esc(p.price_note || "")}" placeholder="Нотатка (якщо повертаєш на уточнення ціни)">
                    <button type="button" class="btn btn-primary btn-sm" data-approve-price="${p.id}">
                      <i class="fas fa-check"></i> Схвалити ціну
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm" data-reject-price="${p.id}">
                      ↩️ Повернути
                    </button>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-box">У цьому фільтрі позицій немає. ${pendingCnt === 0 ? "Усі ціни схвалено! 🎉" : ""}</div>`;

    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>💰 Затвердження цін «ДО / ПІСЛЯ» (Власниця D&amp;A)</h2>
            <p class="panel-sub">Ти фіксуєш скільки віддати майстру («ДО») і яку ціну поставити на вітрину («ПІСЛЯ»). <strong>Покупці на сайті НІКОЛИ не бачать двох цін — лише фінальну!</strong></p>
          </div>
          <div class="filter-pills">
            <button type="button" class="filter-pill ${pricingFilter === "pending" ? "is-active" : ""}" data-pfilter="pending">⏳ Чекають (${pendingCnt})</button>
            <button type="button" class="filter-pill ${pricingFilter === "approved" ? "is-active" : ""}" data-pfilter="approved">✅ Схвалені (${approvedCnt})</button>
            <button type="button" class="filter-pill ${pricingFilter === "all" ? "is-active" : ""}" data-pfilter="all">Усі (${allItems.length})</button>
          </div>
        </div>
        <div class="stack-list">${cardsHtml}</div>
      </div>
    `;

    // Live ДО/ПІСЛЯ recalculation
    const recalcCard = (pid) => {
      const mp = Math.max(0, Number(cabinetMain.querySelector(`[data-in-master-price="${pid}"]`)?.value || 0));
      const rp = Math.max(0, Number(cabinetMain.querySelector(`[data-in-retail-price="${pid}"]`)?.value || 0));
      const diff = rp - mp;
      const pct = mp > 0 ? Math.round((diff / mp) * 100) : 0;
      const strip = cabinetMain.querySelector(`[data-margin-strip="${pid}"]`);
      if (!strip) return;
      strip.querySelector("[data-m-before]").textContent = `${mp} грн`;
      strip.querySelector("[data-m-diff]").textContent = `${diff >= 0 ? "+" : ""}${diff} грн (${pct}%)`;
      strip.querySelector("[data-m-after]").textContent = `${rp} грн`;
    };

    cabinetMain.querySelectorAll("[data-in-master-price], [data-in-retail-price]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const pid = inp.getAttribute("data-in-master-price") || inp.getAttribute("data-in-retail-price");
        recalcCard(pid);
      });
    });

    cabinetMain.querySelectorAll("[data-preset-pid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-preset-pid");
        const pct = Number(btn.getAttribute("data-preset-pct"));
        const mp = Math.max(0, Number(cabinetMain.querySelector(`[data-in-master-price="${pid}"]`)?.value || 0));
        const nextRetail = roundNicePrice(mp * (1 + pct / 100));
        const rpInput = cabinetMain.querySelector(`[data-in-retail-price="${pid}"]`);
        if (rpInput) rpInput.value = String(nextRetail);
        recalcCard(pid);
      });
    });

    cabinetMain.querySelectorAll("[data-pfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pricingFilter = btn.getAttribute("data-pfilter");
        renderPricingTab(user);
      });
    });

    cabinetMain.querySelectorAll("[data-approve-price]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.getAttribute("data-approve-price");
        const mp = Number(cabinetMain.querySelector(`[data-in-master-price="${pid}"]`)?.value || 0);
        const rp = Number(cabinetMain.querySelector(`[data-in-retail-price="${pid}"]`)?.value || 0);
        const note = cabinetMain.querySelector(`[data-in-price-note="${pid}"]`)?.value.trim() || "";
        try {
          const res = await ENG.approveProductPrice(pid, { master_price: mp, retail_price: rp, approved: true, note }, user);
          showToast(
            res.publish_stage === "published"
              ? `🚀 Ціну ${rp} грн схвалено — товар ОПУБЛІКОВАНО на вітрині!`
              : `✅ Ціну ${rp} грн схвалено! Залишилось схвалення фото від Кумі.`
          );
          await renderView();
        } catch (err) {
          showToast("❌ " + err.message);
        }
      });
    });

    cabinetMain.querySelectorAll("[data-reject-price]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.getAttribute("data-reject-price");
        const mp = Number(cabinetMain.querySelector(`[data-in-master-price="${pid}"]`)?.value || 0);
        const rp = Number(cabinetMain.querySelector(`[data-in-retail-price="${pid}"]`)?.value || 0);
        const note = cabinetMain.querySelector(`[data-in-price-note="${pid}"]`)?.value.trim() || "Потрібно уточнити ціну";
        try {
          await ENG.approveProductPrice(pid, { master_price: mp, retail_price: rp, approved: false, note }, user);
          showToast("↩️ Повернуто на уточнення ціни.");
          await renderView();
        } catch (err) {
          showToast("❌ " + err.message);
        }
      });
    });
  }

  // ===========================================================================
  // TAB 7: DESIGNER VISUAL STUDIO — MULTI-PHOTO + DARK/LIGHT PREVIEW (КУМІ)
  // ===========================================================================
  async function renderVisualsTab(user) {
    if (!["admin", "owner"].includes(user.role)) {
      cabinetMain.innerHTML = `<div class="panel-card"><div class="empty-box">Доступ лише для Адміна-Дизайнера (Кумі) або Власниці.</div></div>`;
      return;
    }

    const allItems = await ENG.listWorkbenchProducts(user);
    const pendingCnt = allItems.filter((p) => !p.visual_approved).length;
    const approvedCnt = allItems.filter((p) => p.visual_approved).length;

    const filtered = allItems.filter((p) => {
      if (visualsFilter === "pending") return !p.visual_approved;
      if (visualsFilter === "approved") return p.visual_approved;
      return true;
    });

    const getDraft = (p) => {
      const key = String(p.id);
      if (!visualDrafts.has(key)) {
        const initialImgs = Array.isArray(p.approved_images) ? p.approved_images.map((x) => ({ ...x })) : [];
        visualDrafts.set(key, { images: initialImgs, fit: p.photo_fit === "contain" ? "contain" : "cover" });
      }
      return visualDrafts.get(key);
    };

    const renderDualPreviewHtml = (p, draft) => {
      const cover = draft.images[0]?.url || "";
      const fitCls = draft.fit === "contain" ? "fit-contain" : "";
      const priceTxt = p.price_approved && p.retail_price > 0 ? `${p.retail_price} грн` : "Ціна очікується";
      const imgTag = cover
        ? `<img src="${esc(cover)}" alt="">`
        : `<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:0.76rem;opacity:0.65;">Додай студійне фото</div>`;

      return `
        <div class="dual-theme-preview">
          <div class="theme-preview-box preview-dark">
            <span class="theme-preview-label">🌑 DARK THEME (Obsidian Cyber)</span>
            <div class="mini-store-card">
              <div class="mini-store-img ${fitCls}">${imgTag}</div>
              <div class="mini-store-body">
                <div class="mini-store-title">${esc(p.title)}</div>
                <div class="mini-store-price">${priceTxt}${draft.images.length > 1 ? ` · 📷 ${draft.images.length}` : ""}</div>
              </div>
            </div>
          </div>
          <div class="theme-preview-box preview-light">
            <span class="theme-preview-label">☀️ LIGHT THEME (Washi Sumi-e)</span>
            <div class="mini-store-card">
              <div class="mini-store-img ${fitCls}">${imgTag}</div>
              <div class="mini-store-body">
                <div class="mini-store-title">${esc(p.title)}</div>
                <div class="mini-store-price">${priceTxt}${draft.images.length > 1 ? ` · 📷 ${draft.images.length}` : ""}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    };

    const cardsHtml = filtered.length
      ? filtered
          .map((p) => {
            const draft = getDraft(p);
            const rawImgs = Array.isArray(p.raw_images) ? p.raw_images : [];
            const rawStrip = rawImgs.length
              ? `
                <div>
                  <div class="list-card-top" style="margin-bottom:6px;">
                    <span style="font-size:0.8rem;font-weight:700;color:var(--text-secondary);">📥 Сирі фото від майстра (${rawImgs.length} шт.)</span>
                    <div class="inline-controls">
                      <button type="button" class="btn btn-ghost btn-sm" data-copy-nb3="${p.id}">📋 Промпт-бриф NB3</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-copy-raw-to-studio="${p.id}">➡️ Перенести сирі у фінальні</button>
                    </div>
                  </div>
                  <div class="photo-thumb-grid">
                    ${rawImgs
                      .map(
                        (im, i) => `
                        <div class="photo-thumb-card">
                          <div class="photo-thumb-img-wrap">
                            <img src="${esc(im.url || im)}" alt="">
                            <span class="photo-ratio-badge ${im.aspectWarning ? "is-warn" : ""}">${esc(im.ratioLabel || "RAW")}${im.aspectWarning ? " ⚠️" : ""}</span>
                          </div>
                          <div class="photo-thumb-actions">
                            <span style="font-size:0.68rem;color:var(--text-muted);">${im.width ? `${im.width}×${im.height}` : `#${i + 1}`}</span>
                            <a href="${esc(im.url || im)}" download="raw_${p.id}_${i + 1}.webp" class="photo-mini-btn" title="Скачати для NB3">⬇️</a>
                          </div>
                        </div>
                      `
                      )
                      .join("")}
                  </div>
                </div>
              `
              : `<div class="list-card-meta">Сирі фото від майстра відсутні — ти можеш завантажити готові фото одразу нижче.</div>`;

            const studioThumbs = draft.images.length
              ? `
                <div class="photo-thumb-grid">
                  ${draft.images
                    .map(
                      (im, idx) => `
                      <div class="photo-thumb-card ${idx === 0 ? "is-cover" : ""}">
                        <div class="photo-thumb-img-wrap ${draft.fit === "contain" ? "fit-contain" : ""}">
                          <img src="${esc(im.url || im)}" alt="">
                          ${idx === 0 ? `<span class="photo-cover-badge">★ ОБКЛАДИНКА</span>` : ""}
                          <span class="photo-ratio-badge ${im.aspectWarning ? "is-warn" : ""}">${esc(im.ratioLabel || "OK")}</span>
                        </div>
                        <div class="photo-thumb-actions">
                          <div>
                            ${idx > 0 ? `<button type="button" class="photo-mini-btn" data-st-move="${p.id}" data-idx="${idx}" data-dir="-1" title="Ліворуч">←</button>` : ""}
                            ${idx < draft.images.length - 1 ? `<button type="button" class="photo-mini-btn" data-st-move="${p.id}" data-idx="${idx}" data-dir="1" title="Праворуч">→</button>` : ""}
                            ${idx > 0 ? `<button type="button" class="photo-mini-btn" data-st-cover="${p.id}" data-idx="${idx}" title="Зробити обкладинкою">★</button>` : ""}
                          </div>
                          <button type="button" class="photo-mini-btn is-danger" data-st-rm="${p.id}" data-idx="${idx}" title="Видалити">✕</button>
                        </div>
                      </div>
                    `
                    )
                    .join("")}
                </div>
              `
              : `<div class="list-card-meta" style="margin-top:6px;">Фінальна галерея ще порожня — завантаж оброблені NB3/NB2.1 фото (до ${ENG.MAX_PHOTOS_PER_PRODUCT} шт.).</div>`;

            return `
              <div class="list-card" data-vis-card="${p.id}">
                <div class="list-card-top">
                  <div>
                    <strong>${esc(p.title)}</strong>
                    <div class="list-card-meta">Майстер: ${esc(p.master_name || "DsA")} · Категорія: ${esc(p.category)}</div>
                  </div>
                  ${renderGateBadges(p)}
                </div>

                ${rawStrip}

                <div style="border-top:1px solid var(--border-subtle);padding-top:12px;display:flex;flex-direction:column;gap:10px;">
                  <div class="list-card-top">
                    <span style="font-size:0.82rem;font-weight:700;color:var(--accent-cyan);">🎨 Схвалена галерея вітрини (NB3 / NB2.1 · ${draft.images.length}/${ENG.MAX_PHOTOS_PER_PRODUCT})</span>
                    <div class="inline-controls">
                      <button type="button" class="filter-pill ${draft.fit === "cover" ? "is-active" : ""}" data-st-fit="${p.id}" data-fit="cover">⬜ Cover (заповнити)</button>
                      <button type="button" class="filter-pill ${draft.fit === "contain" ? "is-active" : ""}" data-st-fit="${p.id}" data-fit="contain">🖼️ Contain (цілком)</button>
                    </div>
                  </div>

                  <div class="photo-dropzone" data-st-drop="${p.id}">
                    <i class="fas fa-wand-magic-sparkles"></i>
                    <strong>Завантажити оброблені студійні фото (кілька файлів)</strong>
                    <small>Перше фото стане обкладинкою в каталозі, решта — горталка в Quick View</small>
                    <input type="file" accept="image/*" multiple data-st-file="${p.id}">
                  </div>

                  <div class="inline-controls">
                    <input type="url" style="flex:1;" data-st-url-in="${p.id}" placeholder="Або встав пряме посилання на фото (https://...)">
                    <button type="button" class="btn btn-ghost btn-sm" data-st-url-add="${p.id}">+ URL</button>
                  </div>

                  ${studioThumbs}
                  ${renderDualPreviewHtml(p, draft)}

                  <div class="inline-controls">
                    <input type="text" style="flex:1;" data-st-note="${p.id}" value="${esc(p.visual_note || "")}" placeholder="Нотатка (якщо потрібні додаткові ракурси від майстра)">
                    <button type="button" class="btn btn-primary btn-sm" data-approve-vis="${p.id}">
                      <i class="fas fa-check-double"></i> Схвалити візуал
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm" data-reject-vis="${p.id}">
                      ↩️ Потрібні кращі фото
                    </button>
                  </div>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-box">У цьому фільтрі позицій немає. ${pendingCnt === 0 ? "Усі фото-галереї схвалено! 🎨" : ""}</div>`;

    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>🎨 Фото-студія та візуальне схвалення (Кумі)</h2>
            <p class="panel-sub">Скачуй сирі фото майстрів, проганяй через свої промпти NB3/NB2.1, завантажуй багатофотову галерею й перевіряй вигляд картки <strong>одразу на Темній та Світлій темах</strong>!</p>
          </div>
          <div class="filter-pills">
            <button type="button" class="filter-pill ${visualsFilter === "pending" ? "is-active" : ""}" data-vfilter="pending">⏳ Чекають (${pendingCnt})</button>
            <button type="button" class="filter-pill ${visualsFilter === "approved" ? "is-active" : ""}" data-vfilter="approved">✅ Схвалені (${approvedCnt})</button>
            <button type="button" class="filter-pill ${visualsFilter === "all" ? "is-active" : ""}" data-vfilter="all">Усі (${allItems.length})</button>
          </div>
        </div>
        <div class="stack-list">${cardsHtml}</div>
      </div>
    `;

    cabinetMain.querySelectorAll("[data-vfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        visualsFilter = btn.getAttribute("data-vfilter");
        renderVisualsTab(user);
      });
    });

    // Copy NB3 brief
    cabinetMain.querySelectorAll("[data-copy-nb3]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.getAttribute("data-copy-nb3");
        const prod = allItems.find((x) => String(x.id) === String(pid));
        if (!prod) return;
        const brief = ENG.buildNb3PromptBrief(prod);
        try {
          await navigator.clipboard.writeText(brief);
          showToast("📋 Промпт-бриф для NB3/NB2.1 скопійовано!");
        } catch {
          showToast("Скопіюй вручну з консолі");
        }
      });
    });

    // Copy raw images straight into studio draft (when raw photos are already studio quality)
    cabinetMain.querySelectorAll("[data-copy-raw-to-studio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-copy-raw-to-studio");
        const prod = allItems.find((x) => String(x.id) === String(pid));
        if (!prod) return;
        const draft = getDraft(prod);
        const existingUrls = new Set(draft.images.map((x) => x.url));
        (prod.raw_images || []).forEach((im) => {
          if (!existingUrls.has(im.url) && draft.images.length < ENG.MAX_PHOTOS_PER_PRODUCT) {
            draft.images.push({ ...im });
          }
        });
        renderVisualsTab(user);
        showToast("➡️ Сирі фото додано в студійну галерею!");
      });
    });

    // Upload processed studio photos
    cabinetMain.querySelectorAll("[data-st-file]").forEach((inp) => {
      inp.addEventListener("change", async (e) => {
        const pid = inp.getAttribute("data-st-file");
        const prod = allItems.find((x) => String(x.id) === String(pid));
        if (!prod || !e.target.files?.length) return;
        const draft = getDraft(prod);
        showToast("⏳ Оптимізую студійні фото...");
        const added = await ENG.processImageFiles(e.target.files, draft.images.length, { scope: "approved" });
        draft.images = [...draft.images, ...added].slice(0, ENG.MAX_PHOTOS_PER_PRODUCT);
        renderVisualsTab(user);
        showToast(`🎨 Додано ${added.length} студійних фото!`);
      });
    });

    // Add studio photo by URL
    cabinetMain.querySelectorAll("[data-st-url-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-st-url-add");
        const prod = allItems.find((x) => String(x.id) === String(pid));
        const urlIn = cabinetMain.querySelector(`[data-st-url-in="${pid}"]`);
        const entry = ENG.createExternalPhotoEntry(urlIn?.value);
        if (!prod || !entry) return showToast("Встав коректне посилання на фото");
        const draft = getDraft(prod);
        if (draft.images.length >= ENG.MAX_PHOTOS_PER_PRODUCT) return showToast(`Максимум ${ENG.MAX_PHOTOS_PER_PRODUCT} фото`);
        draft.images.push(entry);
        renderVisualsTab(user);
      });
    });

    // Reorder / Cover / Delete / Fit
    cabinetMain.querySelectorAll("[data-st-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-st-move");
        const idx = Number(btn.getAttribute("data-idx"));
        const dir = Number(btn.getAttribute("data-dir"));
        const draft = visualDrafts.get(String(pid));
        if (!draft) return;
        const next = idx + dir;
        if (next < 0 || next >= draft.images.length) return;
        const [moved] = draft.images.splice(idx, 1);
        draft.images.splice(next, 0, moved);
        renderVisualsTab(user);
      });
    });

    cabinetMain.querySelectorAll("[data-st-cover]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-st-cover");
        const idx = Number(btn.getAttribute("data-idx"));
        const draft = visualDrafts.get(String(pid));
        if (!draft || idx <= 0) return;
        const [moved] = draft.images.splice(idx, 1);
        draft.images.unshift(moved);
        renderVisualsTab(user);
      });
    });

    cabinetMain.querySelectorAll("[data-st-rm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-st-rm");
        const idx = Number(btn.getAttribute("data-idx"));
        const draft = visualDrafts.get(String(pid));
        if (!draft) return;
        draft.images.splice(idx, 1);
        renderVisualsTab(user);
      });
    });

    cabinetMain.querySelectorAll("[data-st-fit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-st-fit");
        const fit = btn.getAttribute("data-fit");
        const draft = visualDrafts.get(String(pid));
        if (!draft) return;
        draft.fit = fit;
        renderVisualsTab(user);
      });
    });

    // Approve / Reject visual gate
    cabinetMain.querySelectorAll("[data-approve-vis]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.getAttribute("data-approve-vis");
        const draft = visualDrafts.get(String(pid)) || { images: [], fit: "cover" };
        const note = cabinetMain.querySelector(`[data-st-note="${pid}"]`)?.value.trim() || "";
        try {
          const res = await ENG.approveProductVisual(
            pid,
            { approved_images: draft.images, photo_fit: draft.fit, approved: true, note },
            user
          );
          visualDrafts.delete(String(pid));
          showToast(
            res.publish_stage === "published"
              ? `🚀 Візуал схвалено — товар ОПУБЛІКОВАНО на вітрині з ${draft.images.length} фото!`
              : `✅ Візуал схвалено! Залишилось затвердження ціни від Даші.`
          );
          await renderView();
        } catch (err) {
          showToast("❌ " + err.message);
        }
      });
    });

    cabinetMain.querySelectorAll("[data-reject-vis]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.getAttribute("data-reject-vis");
        const draft = visualDrafts.get(String(pid)) || { images: [], fit: "cover" };
        const note = cabinetMain.querySelector(`[data-st-note="${pid}"]`)?.value.trim() || "Потрібні чіткіші ракурси";
        try {
          await ENG.approveProductVisual(
            pid,
            { approved_images: draft.images, photo_fit: draft.fit, approved: false, note },
            user
          );
          showToast("↩️ Повернуто майстру на дозйомку фото.");
          await renderView();
        } catch (err) {
          showToast("❌ " + err.message);
        }
      });
    });
  }

  // ===========================================================================
  // TAB 8: ACCOUNTING — SALES, PURCHASES & MASTER PAYOUTS (OWNER + ADMIN)
  // ===========================================================================
  async function renderAccountingTab(user) {
    if (!["owner", "admin"].includes(user.role)) {
      cabinetMain.innerHTML = `<div class="panel-card"><div class="empty-box">Фінансовий облік доступний лише Власниці (Даші) або Адміну.</div></div>`;
      return;
    }

    const [summary, products] = await Promise.all([
      ENG.getAccountingSummary(accountingPeriod),
      ENG.listWorkbenchProducts(user),
    ]);
    const kpi = summary.kpi;

    const prodOptions = products
      .map(
        (p) =>
          `<option value="${p.id}" data-rp="${p.retail_price || 0}" data-mp="${p.master_price || 0}" data-mn="${esc(p.master_name || "")}" data-st="${esc(p.supply_type || "consignment")}">${esc(p.title)} (${p.retail_price || 0} грн · зал. ${p.stock_qty})</option>`
      )
      .join("");

    let bodyHtml = "";

    if (accountingSubtab === "sales") {
      const salesRows = summary.sales.length
        ? summary.sales
            .map(
              (s) => `
              <div class="list-card">
                <div class="list-card-top">
                  <div>
                    <span class="mono-code">${esc(s.sale_code)}</span>
                    <strong>${esc(s.product_title)}</strong> ×${s.qty}
                  </div>
                  <strong>${s.gross_retail_uah} грн</strong>
                </div>
                <div class="list-card-meta">
                  ${esc(ENG.CHANNEL_LABELS[s.channel] || s.channel)} · ${esc(ENG.PAYMENT_LABELS[s.payment_method] || s.payment_method)} · ${ENG.formatDateShort(s.created_at)}
                  ${s.note ? ` · ${esc(s.note)}` : ""}
                </div>
                <div class="gate-strip">
                  <span class="gate-pill">${esc(ENG.SUPPLY_LABELS[s.supply_type] || s.supply_type)}</span>
                  ${s.master_payout_uah > 0 ? `<span class="gate-pill is-pending">🤝 Майстру (${esc(s.master_name)}): ${s.master_payout_uah} грн</span>` : ""}
                  <span class="gate-pill is-ok">🏪 Маржа DsA: ${s.shop_margin_uah >= 0 ? "+" : ""}${s.shop_margin_uah} грн</span>
                </div>
              </div>
            `
            )
            .join("")
        : `<div class="empty-box">Продажів за обраний період ще немає.</div>`;

      bodyHtml = `
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h2>➕ Зафіксувати продаж (Даринок / Сайт / Фестиваль)</h2>
              <p class="panel-sub">Автоматично списує залишок, нараховує частку майстру (якщо реалізація) і рахує чисту маржу DsA.</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-export-sales-csv"><i class="fas fa-file-csv"></i> CSV Продажі</button>
          </div>
          <form id="acc-sale-form" class="form-grid-2">
            <div class="field-col span-2">
              <label for="s-prod">Обери товар із бази (або залиш «Вільна позиція»)</label>
              <select id="s-prod">
                <option value="">— Вільна позиція (ввести вручну) —</option>
                ${prodOptions}
              </select>
            </div>
            <div class="field-col">
              <label for="s-title">Назва товару *</label>
              <input type="text" id="s-title" required placeholder="Назва проданого виробу">
            </div>
            <div class="field-col">
              <label for="s-supply">Тип товару</label>
              <select id="s-supply">
                <option value="consignment">🤝 На реалізацію (борг майстру)</option>
                <option value="shop_purchase">📦 Закупівля магазину</option>
                <option value="own_craft">🔨 Власна майстерня DsA</option>
              </select>
            </div>
            <div class="field-col">
              <label for="s-master">Майстер (для виплати)</label>
              <input type="text" id="s-master" placeholder="Ім'я майстра">
            </div>
            <div class="field-col">
              <label for="s-qty">Кількість (шт.)</label>
              <input type="number" id="s-qty" min="1" value="1">
            </div>
            <div class="field-col">
              <label for="s-mp">Ціна «ДО» за 1 шт. (майстру / собівартість, грн)</label>
              <input type="number" id="s-mp" min="0" value="0">
            </div>
            <div class="field-col">
              <label for="s-rp">Ціна «ПІСЛЯ» за 1 шт. (продано клієнту, грн) *</label>
              <input type="number" id="s-rp" min="0" required placeholder="450">
            </div>
            <div class="field-col">
              <label for="s-channel">Канал продажу</label>
              <select id="s-channel">
                <option value="darynok">🏪 Даринок (офлайн)</option>
                <option value="site">🌐 Сайт DsA</option>
                <option value="festival">🎪 Фестиваль</option>
                <option value="instagram_tg">💬 Instagram / Telegram</option>
              </select>
            </div>
            <div class="field-col">
              <label for="s-pay">Оплата</label>
              <select id="s-pay">
                <option value="card">💳 Картка / ФОП</option>
                <option value="cash">💵 Готівка</option>
                <option value="cod">📦 Післяплата НП</option>
                <option value="transfer">🏦 Переказ</option>
              </select>
            </div>
            <div class="field-col">
              <label for="s-disc">Знижка клієнту (грн)</label>
              <input type="number" id="s-disc" min="0" value="0">
            </div>
            <div class="field-col">
              <label for="s-note">Коментар</label>
              <input type="text" id="s-note" placeholder="Наприклад: чек Даринок">
            </div>
            <div class="span-2">
              <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-cash-register"></i> Провести продаж</button>
            </div>
          </form>
        </div>

        <div class="panel-card">
          <div class="panel-head"><h2>Історія продажів (${summary.sales.length})</h2></div>
          <div class="stack-list">${salesRows}</div>
        </div>
      `;
    } else if (accountingSubtab === "masters") {
      const mastersRows = summary.masters_ledger.length
        ? summary.masters_ledger
            .map(
              (m) => `
              <div class="list-card">
                <div class="list-card-top">
                  <div>
                    <strong>🛠️ ${esc(m.master_name)}</strong>
                    <div class="list-card-meta">Продано: ${m.sold_qty} шт. · Роздріб: ${m.retail_total_uah} грн · Нараховано майстру: <strong>${m.earned_master_uah} грн</strong> · Виплачено: ${m.paid_uah} грн</div>
                  </div>
                  <span class="debt-pill ${m.balance_due_uah <= 0 ? "is-zero" : ""}">
                    ${m.balance_due_uah > 0 ? `До виплати: ${m.balance_due_uah} грн` : "✅ Розраховано (0 грн)"}
                  </span>
                </div>
                ${
                  m.balance_due_uah > 0
                    ? `<div class="inline-controls">
                        <button type="button" class="btn btn-secondary btn-sm" data-prefill-payout="${esc(m.master_name)}" data-prefill-amt="${m.balance_due_uah}" data-prefill-tid="${m.master_telegram_id || ""}">
                          💸 Заповнити виплату ${m.balance_due_uah} грн
                        </button>
                      </div>`
                    : ""
                }
              </div>
            `
            )
            .join("")
        : `<div class="empty-box">Продажів товарів на реалізації поки немає — щойно продаси виріб майстра, тут з'явиться його баланс!</div>`;

      const payoutsRows = summary.payouts.length
        ? summary.payouts
            .map(
              (p) => `
              <div class="list-card">
                <div class="list-card-top">
                  <strong>💸 ${esc(p.master_name)}</strong>
                  <strong style="color:#6ee7b7;">${p.amount_uah} грн</strong>
                </div>
                <div class="list-card-meta">${esc(ENG.PAYMENT_LABELS[p.payment_method] || p.payment_method)} · ${ENG.formatDateShort(p.created_at)}${p.note ? " · " + esc(p.note) : ""}</div>
              </div>
            `
            )
            .join("")
        : `<div class="empty-box">Зафіксованих виплат за цей період ще немає.</div>`;

      bodyHtml = `
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h2>🤝 Баланс розрахунків з майстрами (увесь час)</h2>
              <p class="panel-sub">Точно видно скільки заробив кожен майстер за цінами «ДО», скільки вже віддано і який залишок.</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-export-masters-csv"><i class="fas fa-file-csv"></i> CSV Майстри</button>
          </div>
          <div class="stack-list">${mastersRows}</div>
        </div>

        <div class="panel-card">
          <div class="panel-head"><h2>💸 Зафіксувати виплату майстру</h2></div>
          <form id="acc-payout-form" class="form-grid-2">
            <input type="hidden" id="pay-tid" value="">
            <div class="field-col">
              <label for="pay-master">Ім'я майстра *</label>
              <input type="text" id="pay-master" required placeholder="Кому виплатили">
            </div>
            <div class="field-col">
              <label for="pay-amount">Сума виплати (грн) *</label>
              <input type="number" id="pay-amount" min="1" required placeholder="600">
            </div>
            <div class="field-col">
              <label for="pay-method">Спосіб виплати</label>
              <select id="pay-method">
                <option value="card">💳 На картку</option>
                <option value="cash">💵 Готівкою на Даринку</option>
                <option value="transfer">🏦 Банківський переказ</option>
              </select>
            </div>
            <div class="field-col">
              <label for="pay-note">Коментар / період</label>
              <input type="text" id="pay-note" placeholder="Наприклад: Розрахунок за грудень">
            </div>
            <div class="span-2">
              <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-hand-holding-dollar"></i> Записати виплату</button>
            </div>
          </form>
        </div>

        <div class="panel-card">
          <div class="panel-head"><h2>Історія виплат (${summary.payouts.length})</h2></div>
          <div class="stack-list">${payoutsRows}</div>
        </div>
      `;
    } else if (accountingSubtab === "purchases") {
      const purchRows = summary.purchases.length
        ? summary.purchases
            .map(
              (p) => `
              <div class="list-card">
                <div class="list-card-top">
                  <div>
                    <strong>${esc(p.title)}</strong>
                    <div class="list-card-meta">${esc(ENG.PURCHASE_TYPE_LABELS[p.purchase_type] || p.purchase_type)} · ×${p.qty}${p.supplier ? " · " + esc(p.supplier) : ""} · ${ENG.formatDateShort(p.created_at)}</div>
                  </div>
                  <strong style="color:#fca5a5;">−${p.total_uah} грн</strong>
                </div>
                ${p.note ? `<div class="list-card-meta">${esc(p.note)}</div>` : ""}
              </div>
            `
            )
            .join("")
        : `<div class="empty-box">Закупівель та витрат за цей період ще немає.</div>`;

      bodyHtml = `
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h2>📥 Додати закупівлю товару або витрату</h2>
              <p class="panel-sub">Оптова закупка фігурок/карток, матеріали для майстерні, пакування, оренда чи стіл на фесті.</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-export-purch-csv"><i class="fas fa-file-csv"></i> CSV Закупівлі</button>
          </div>
          <form id="acc-purch-form" class="form-grid-2">
            <div class="field-col">
              <label for="pu-type">Стаття витрат</label>
              <select id="pu-type">
                <option value="stock_purchase">📦 Закупівля товару / Опт</option>
                <option value="materials">🎨 Матеріали майстерні</option>
                <option value="packaging">🎁 Пакування / Бірки / НП</option>
                <option value="rent_fest">🏪 Оренда / Стіл на фесті</option>
                <option value="other">🧾 Інші витрати</option>
              </select>
            </div>
            <div class="field-col">
              <label for="pu-title">Що купили / Назва *</label>
              <input type="text" id="pu-title" required placeholder="Наприклад: Партія бустерів Frieren (20 шт.)">
            </div>
            <div class="field-col">
              <label for="pu-supplier">Постачальник / Джерело</label>
              <input type="text" id="pu-supplier" placeholder="Постачальник, магазин або сервіс">
            </div>
            <div class="field-col">
              <label for="pu-total">Загальна сума (грн) *</label>
              <input type="number" id="pu-total" min="1" required placeholder="1200">
            </div>
            <div class="field-col">
              <label for="pu-qty">Кількість (шт.)</label>
              <input type="number" id="pu-qty" min="1" value="1">
            </div>
            <div class="field-col">
              <label for="pu-prod">Прив'язати до товару (автододати залишок)</label>
              <select id="pu-prod">
                <option value="">— Без прив'язки до складу —</option>
                ${prodOptions}
              </select>
            </div>
            <div class="field-col span-2">
              <label for="pu-note">Коментар</label>
              <input type="text" id="pu-note" placeholder="Номер накладної або примітка">
            </div>
            <div class="span-2">
              <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-plus"></i> Записати закупівлю</button>
            </div>
          </form>
        </div>

        <div class="panel-card">
          <div class="panel-head"><h2>Історія закупівель та витрат (${summary.purchases.length})</h2></div>
          <div class="stack-list">${purchRows}</div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <h2>💾 Бекап та перенесення бази (JSON)</h2>
              <p class="panel-sub">Поки не підключений хмарний Worker D1, усі фото, товари, продажі й виплати зберігаються в браузерному IndexedDB. Ти можеш завантажити повний JSON-бекап або передати його між пристроями Даші й Кумі!</p>
            </div>
          </div>
          <div class="inline-controls">
            <button type="button" class="btn btn-primary btn-sm" id="btn-export-json"><i class="fas fa-download"></i> Експортувати JSON-бекап</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              <i class="fas fa-upload"></i> Імпортувати JSON-бекап
              <input type="file" id="in-import-json" accept="application/json" style="display:none;">
            </label>
          </div>
        </div>
      `;
    }

    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>📊 Фінансовий облік D&amp;A (Продажі, Закупівлі &amp; Виплати)</h2>
            <p class="panel-sub">Закрита панель виключно для Власниці та Адміна. Покупці та майстри не бачать маржі магазину.</p>
          </div>
          <div class="filter-pills">
            ${[
              ["today", "Сьогодні"],
              ["7d", "7 днів"],
              ["30d", "30 днів"],
              ["all", "Увесь час"],
            ]
              .map(
                ([k, lbl]) =>
                  `<button type="button" class="filter-pill ${accountingPeriod === k ? "is-active" : ""}" data-acc-period="${k}">${lbl}</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card is-accent-cyan">
            <span class="kpi-label">Виручка (Продажі)</span>
            <strong class="kpi-value">${kpi.revenue_uah} грн</strong>
            <span class="kpi-sub">Чеків: ${kpi.sales_count}</span>
          </div>
          <div class="kpi-card is-accent-amber">
            <span class="kpi-label">Борг майстрам (Реалізація)</span>
            <strong class="kpi-value">${kpi.total_master_debt_uah} грн</strong>
            <span class="kpi-sub">За період: ${kpi.master_share_period_uah} грн</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Закупівлі &amp; Витрати</span>
            <strong class="kpi-value">${kpi.purchases_uah} грн</strong>
            <span class="kpi-sub">Опт, матеріали, витрати</span>
          </div>
          <div class="kpi-card is-accent-green">
            <span class="kpi-label">Чистий баланс DsA</span>
            <strong class="kpi-value">${kpi.net_cashflow_uah >= 0 ? "+" : ""}${kpi.net_cashflow_uah} грн</strong>
            <span class="kpi-sub">Валова маржа: +${kpi.gross_margin_uah} грн</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Склад (База)</span>
            <strong class="kpi-value">${kpi.stock_units} шт.</strong>
            <span class="kpi-sub">Роздріб: ~${kpi.stock_retail_value_uah} грн</span>
          </div>
        </div>

        <div class="acc-subtabs">
          <button type="button" class="acc-subtab-btn ${accountingSubtab === "sales" ? "is-active" : ""}" data-acc-sub="sales">🛒 Продажі</button>
          <button type="button" class="acc-subtab-btn ${accountingSubtab === "masters" ? "is-active" : ""}" data-acc-sub="masters">🤝 Виплати майстрам</button>
          <button type="button" class="acc-subtab-btn ${accountingSubtab === "purchases" ? "is-active" : ""}" data-acc-sub="purchases">📥 Закупівлі &amp; Витрати</button>
          <button type="button" class="acc-subtab-btn ${accountingSubtab === "backup" ? "is-active" : ""}" data-acc-sub="backup">💾 Бекап JSON</button>
        </div>
      </div>

      ${bodyHtml}
    `;

    cabinetMain.querySelectorAll("[data-acc-period]").forEach((btn) => {
      btn.addEventListener("click", () => {
        accountingPeriod = btn.getAttribute("data-acc-period");
        renderAccountingTab(user);
      });
    });
    cabinetMain.querySelectorAll("[data-acc-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        accountingSubtab = btn.getAttribute("data-acc-sub");
        renderAccountingTab(user);
      });
    });

    // Sales form auto-fill from product select
    const sProdSel = document.getElementById("s-prod");
    sProdSel?.addEventListener("change", () => {
      const opt = sProdSel.options[sProdSel.selectedIndex];
      if (!opt || !opt.value) return;
      document.getElementById("s-title").value = opt.textContent.replace(/\s*\([^)]*\)\s*$/, "");
      document.getElementById("s-rp").value = opt.getAttribute("data-rp") || "0";
      document.getElementById("s-mp").value = opt.getAttribute("data-mp") || "0";
      document.getElementById("s-master").value = opt.getAttribute("data-mn") || "";
      document.getElementById("s-supply").value = opt.getAttribute("data-st") || "consignment";
    });

    document.getElementById("acc-sale-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await ENG.recordSale(
          {
            product_id: document.getElementById("s-prod").value || null,
            product_title: document.getElementById("s-title").value.trim(),
            supply_type: document.getElementById("s-supply").value,
            master_name: document.getElementById("s-master").value.trim(),
            qty: Number(document.getElementById("s-qty").value || 1),
            unit_master_price: Number(document.getElementById("s-mp").value || 0),
            unit_retail_price: Number(document.getElementById("s-rp").value || 0),
            discount_uah: Number(document.getElementById("s-disc").value || 0),
            channel: document.getElementById("s-channel").value,
            payment_method: document.getElementById("s-pay").value,
            note: document.getElementById("s-note").value.trim(),
          },
          user
        );
        showToast("✅ Продаж зафіксовано у касі та обліку!");
        renderAccountingTab(user);
      } catch (err) {
        showToast("❌ " + err.message);
      }
    });

    // Master payout form + prefill
    cabinetMain.querySelectorAll("[data-prefill-payout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mName = btn.getAttribute("data-prefill-payout");
        const amt = btn.getAttribute("data-prefill-amt");
        const tid = btn.getAttribute("data-prefill-tid");
        const mIn = document.getElementById("pay-master");
        const aIn = document.getElementById("pay-amount");
        const tIn = document.getElementById("pay-tid");
        if (mIn) mIn.value = mName;
        if (aIn) aIn.value = amt;
        if (tIn) tIn.value = tid;
        mIn?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });

    document.getElementById("acc-payout-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await ENG.recordMasterPayout(
          {
            master_telegram_id: document.getElementById("pay-tid").value || null,
            master_name: document.getElementById("pay-master").value.trim(),
            amount_uah: Number(document.getElementById("pay-amount").value || 0),
            payment_method: document.getElementById("pay-method").value,
            note: document.getElementById("pay-note").value.trim(),
          },
          user
        );
        showToast("💸 Виплату майстру зафіксовано!");
        renderAccountingTab(user);
      } catch (err) {
        showToast("❌ " + err.message);
      }
    });

    // Purchase form
    document.getElementById("acc-purch-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await ENG.recordPurchase(
          {
            purchase_type: document.getElementById("pu-type").value,
            title: document.getElementById("pu-title").value.trim(),
            supplier: document.getElementById("pu-supplier").value.trim(),
            total_uah: Number(document.getElementById("pu-total").value || 0),
            qty: Number(document.getElementById("pu-qty").value || 1),
            product_id: document.getElementById("pu-prod").value || null,
            restock: true,
            note: document.getElementById("pu-note").value.trim(),
          },
          user
        );
        showToast("📥 Закупівлю/витрату записано!");
        renderAccountingTab(user);
      } catch (err) {
        showToast("❌ " + err.message);
      }
    });

    // CSV & JSON Backup buttons
    document.getElementById("btn-export-sales-csv")?.addEventListener("click", () => {
      ENG.exportCsv(
        `dsa-sales-${accountingPeriod}.csv`,
        ["Код", "Дата", "Товар", "Тип", "Майстер", "К-сть", "ДО (грн)", "ПІСЛЯ (грн)", "Знижка", "Виручка", "Майстру", "Маржа DsA", "Канал", "Оплата", "Коментар"],
        summary.sales.map((s) => [
          s.sale_code,
          ENG.formatDateShort(s.created_at),
          s.product_title,
          s.supply_type,
          s.master_name,
          s.qty,
          s.unit_master_price,
          s.unit_retail_price,
          s.discount_uah,
          s.gross_retail_uah,
          s.master_payout_uah,
          s.shop_margin_uah,
          s.channel,
          s.payment_method,
          s.note,
        ])
      );
      showToast("📥 CSV продажів завантажено!");
    });

    document.getElementById("btn-export-masters-csv")?.addEventListener("click", () => {
      ENG.exportCsv(
        `dsa-masters-balance.csv`,
        ["Майстер", "Продано шт.", "Роздріб (грн)", "Нараховано майстру (грн)", "Виплачено (грн)", "Залишок до виплати (грн)"],
        summary.masters_ledger.map((m) => [
          m.master_name,
          m.sold_qty,
          m.retail_total_uah,
          m.earned_master_uah,
          m.paid_uah,
          m.balance_due_uah,
        ])
      );
      showToast("📥 CSV балансу майстрів завантажено!");
    });

    document.getElementById("btn-export-purch-csv")?.addEventListener("click", () => {
      ENG.exportCsv(
        `dsa-purchases-${accountingPeriod}.csv`,
        ["Дата", "Стаття", "Назва", "Постачальник", "К-сть", "Сума (грн)", "Коментар"],
        summary.purchases.map((p) => [
          ENG.formatDateShort(p.created_at),
          p.purchase_type,
          p.title,
          p.supplier,
          p.qty,
          p.total_uah,
          p.note,
        ])
      );
      showToast("📥 CSV закупівель завантажено!");
    });

    document.getElementById("btn-export-json")?.addEventListener("click", async () => {
      await ENG.exportBackupJson();
      showToast("💾 Повний JSON-бекап завантажено!");
    });

    document.getElementById("in-import-json")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const res = await ENG.importBackupJson(file);
        showToast(`✅ Імпортовано: товарів ${res.products}, продажів ${res.sales}, виплат ${res.payouts}`);
        await renderView();
      } catch (err) {
        showToast("❌ " + err.message);
      }
      e.target.value = "";
    });
  }

  // ===========================================================================
  // TAB 9: OPERATIONS (MANAGER + OWNER + ADMIN)
  // ===========================================================================
  async function renderOpsTab(user) {
    let orders = JSON.parse(localStorage.getItem("dsa_local_orders") || "[]");
    let invMode = demoState.inventoryMode;

    if (AUTH.isLiveApiConfigured()) {
      try {
        const [ordRes, setRes] = await Promise.all([
          AUTH.apiFetch("/api/workbench/orders"),
          AUTH.apiFetch("/api/settings/public"),
        ]);
        orders = ordRes.orders || [];
        invMode = setRes.inventory_mode || "preview";
      } catch (e) {
        showToast("Помилка: " + e.message);
      }
    }

    const ordersHtml = orders.length
      ? orders
          .map(
            (o) => `
            <div class="list-card">
              <div class="list-card-top">
                <span class="mono-code">${esc(o.order_code)}</span>
                <strong>${esc(o.customer_name)} ${o.customer_username ? "(@" + esc(o.customer_username) + ")" : ""}</strong>
                <strong>${o.total_uah} грн</strong>
              </div>
              <div class="list-card-meta">${(o.items || []).map((i) => `${esc(i.title)} ×${i.quantity}`).join(" · ")}</div>
              <div class="inline-controls">
                <select data-ord-status="${o.id || o.order_code}">
                  ${Object.entries(ORDER_STATUS_LABELS)
                    .map(([k, lbl]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${lbl}</option>`)
                    .join("")}
                </select>
                <input type="text" data-ord-ttn="${o.id || o.order_code}" value="${esc(o.tracking_number || "")}" placeholder="ТТН Нової Пошти">
                <button type="button" class="btn btn-secondary btn-sm" data-save-ord="${o.id || o.order_code}">Зберегти</button>
                ${o.sale_recorded ? `<span class="gate-pill is-ok">💰 У касі</span>` : ""}
              </div>
            </div>
          `
          )
          .join("")
      : `<div class="empty-box">Нових замовлень поки немає.</div>`;

    const publishedProds = await ENG.getPublicPublishedProducts();
    const posOptions = publishedProds
      .map((p) => `<option value="${p.id}" data-rp="${p.price}">${esc(p.title)} (${p.price} грн · зал. ${p.stock_qty})</option>`)
      .join("");

    cabinetMain.innerHTML = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>📦 Статус інвентаризації вітрини</h2>
            <p class="panel-sub">Поточний режим: <strong>${invMode === "live" ? "✅ LIVE (підтверджений каталог)" : "⏳ PREVIEW (демо-заглушки до інвентаризації)"}</strong></p>
          </div>
          <div class="inline-controls">
            <button type="button" class="btn btn-sm ${invMode === "preview" ? "btn-primary" : "btn-secondary"}" data-set-inv="preview">⏳ Preview</button>
            <button type="button" class="btn btn-sm ${invMode === "live" ? "btn-primary" : "btn-secondary"}" data-set-inv="live">✅ Live</button>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>🏪 Швидкий продаж на точці (Даринок / Фестиваль)</h2>
            <p class="panel-sub">Для продавця/менеджера: фіксує продаж і списує залишок, автоматично передаючи дані у фінансовий облік власниці.</p>
          </div>
        </div>
        <form id="pos-quick-sale" class="form-grid-2">
          <div class="field-col">
            <label for="pos-prod">Товар з вітрини</label>
            <select id="pos-prod">
              <option value="">— Обрати товар або ввести назву —</option>
              ${posOptions}
            </select>
          </div>
          <div class="field-col">
            <label for="pos-title">Назва *</label>
            <input type="text" id="pos-title" required placeholder="Що продали на точці">
          </div>
          <div class="field-col">
            <label for="pos-price">Ціна за 1 шт. (грн) *</label>
            <input type="number" id="pos-price" min="1" required placeholder="350">
          </div>
          <div class="field-col">
            <label for="pos-qty">К-сть</label>
            <input type="number" id="pos-qty" min="1" value="1">
          </div>
          <div class="field-col">
            <label for="pos-pay">Оплата</label>
            <select id="pos-pay">
              <option value="card">💳 Картка</option>
              <option value="cash">💵 Готівка</option>
            </select>
          </div>
          <div class="field-col" style="justify-content:flex-end;">
            <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-check"></i> Записати продаж</button>
          </div>
        </form>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>Усі замовлення (${orders.length})</h2>
            <p class="panel-sub">При переведенні замовлення в статус <strong>🎉 Завершено</strong> воно автоматично зараховується в облік продажів!</p>
          </div>
        </div>
        <div class="stack-list">${ordersHtml}</div>
      </div>
    `;

    const posProd = document.getElementById("pos-prod");
    posProd?.addEventListener("change", () => {
      const opt = posProd.options[posProd.selectedIndex];
      if (!opt || !opt.value) return;
      document.getElementById("pos-title").value = opt.textContent.replace(/\s*\([^)]*\)\s*$/, "");
      document.getElementById("pos-price").value = opt.getAttribute("data-rp") || "";
    });

    document.getElementById("pos-quick-sale")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await ENG.recordSale(
          {
            product_id: document.getElementById("pos-prod").value || null,
            product_title: document.getElementById("pos-title").value.trim(),
            qty: Number(document.getElementById("pos-qty").value || 1),
            unit_retail_price: Number(document.getElementById("pos-price").value || 0),
            channel: "darynok",
            payment_method: document.getElementById("pos-pay").value,
            note: "Швидкий продаж на точці",
          },
          user
        );
        showToast("✅ Продаж на точці записано в облік!");
        e.target.reset();
      } catch (err) {
        showToast("❌ " + err.message);
      }
    });

    cabinetMain.querySelectorAll("[data-set-inv]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const mode = btn.getAttribute("data-set-inv");
        if (AUTH.isLiveApiConfigured()) {
          try {
            await AUTH.apiFetch("/api/settings", { method: "PATCH", body: JSON.stringify({ inventory_mode: mode }) });
            showToast(`Режим каталогу: ${mode.toUpperCase()}`);
            renderOpsTab(user);
          } catch (err) {
            showToast("Помилка: " + err.message);
          }
        } else {
          demoState.inventoryMode = mode;
          localStorage.setItem("dsa_demo_inv_mode", mode);
          showToast(`Режим каталогу: ${mode.toUpperCase()}`);
          renderOpsTab(user);
        }
      });
    });

    cabinetMain.querySelectorAll("[data-save-ord]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.getAttribute("data-save-ord");
        const status = cabinetMain.querySelector(`[data-ord-status="${key}"]`)?.value;
        const tracking = cabinetMain.querySelector(`[data-ord-ttn="${key}"]`)?.value.trim();
        if (AUTH.isLiveApiConfigured()) {
          try {
            const res = await AUTH.apiFetch(`/api/orders/${key}`, {
              method: "PATCH",
              body: JSON.stringify({ status, tracking_number: tracking }),
            });
            showToast(res.sale_recorded ? "✅ Замовлення оновлено і зараховано в продажі!" : "✅ Замовлення оновлено!");
            renderOpsTab(user);
          } catch (err) {
            showToast("Помилка: " + err.message);
          }
        } else {
          const all = JSON.parse(localStorage.getItem("dsa_local_orders") || "[]");
          const target = all.find((x) => String(x.id || x.order_code) === String(key));
          if (target) {
            target.status = status;
            target.tracking_number = tracking;
            if (status === "done" && !target.sale_recorded) {
              for (const it of target.items || []) {
                await ENG.recordSale(
                  {
                    order_id: target.order_code,
                    product_id: it.id,
                    product_title: it.title,
                    qty: it.quantity || 1,
                    unit_retail_price: it.price || 0,
                    channel: target.delivery_method === "darynok_pickup" ? "darynok" : target.delivery_method === "festival" ? "festival" : "site",
                    payment_method: target.delivery_method === "nova_poshta" ? "cod" : "card",
                    note: `Замовлення ${target.order_code}`,
                  },
                  user
                );
              }
              target.sale_recorded = true;
            }
            localStorage.setItem("dsa_local_orders", JSON.stringify(all));
          }
          showToast("✅ Замовлення оновлено!");
          renderOpsTab(user);
        }
      });
    });
  }

  // ===========================================================================
  // TAB 10: ADMIN / OWNER — ROLES, OWNER BRIEF LINK & AUDIT
  // ===========================================================================
  async function renderAdminTab(user) {
    let users = demoState.users;
    let logs = demoState.audit;

    if (AUTH.isLiveApiConfigured()) {
      try {
        const [uRes, aRes] = await Promise.all([
          AUTH.apiFetch("/api/admin/users"),
          AUTH.apiFetch("/api/admin/audit"),
        ]);
        users = uRes.users || [];
        logs = aRes.logs || [];
      } catch (e) {
        showToast("Помилка: " + e.message);
      }
    }

    const usersHtml = users
      .map((u) => {
        const meta = AUTH.getRoleMeta(u.role);
        return `
          <div class="list-card">
            <div class="list-card-top">
              <div>
                <strong>${esc(u.first_name)} ${esc(u.last_name || "")}</strong>
                <span class="list-card-meta">${u.username ? "@" + esc(u.username) : ""} · ID ${esc(u.telegram_id)}</span>
              </div>
              <span class="role-badge ${meta.badgeClass}">${meta.emoji} ${esc(meta.short)}</span>
            </div>
            <div class="inline-controls">
              <select data-user-role="${u.telegram_id}">
                <option value="customer" ${u.role === "customer" ? "selected" : ""}>👤 Покупець</option>
                <option value="master" ${u.role === "master" ? "selected" : ""}>🛠️ Майстер</option>
                <option value="manager" ${u.role === "manager" ? "selected" : ""}>📦 Менеджер</option>
                <option value="owner" ${u.role === "owner" ? "selected" : ""}>👑 Власниця DsA</option>
                <option value="admin" ${u.role === "admin" ? "selected" : ""}>🎨 Адмін / Дизайнер</option>
              </select>
              <input type="text" data-user-title="${u.telegram_id}" value="${esc(u.staff_title || "")}" placeholder="Посада / бейдж">
              <button type="button" class="btn btn-primary btn-sm" data-save-role="${u.telegram_id}">Зафіксувати роль</button>
            </div>
          </div>
        `;
      })
      .join("");

    const logsHtml = logs.length
      ? logs
          .slice(0, 15)
          .map(
            (l) => `
            <div class="list-card">
              <div class="list-card-top">
                <span class="mono-code">${esc(l.action)}</span>
                <span class="list-card-meta">${esc(l.actor_name || "ID " + l.actor_telegram_id)} → ${esc(l.target_id)}</span>
              </div>
            </div>
          `
          )
          .join("")
      : `<div class="empty-box">Журнал дій поки порожній.</div>`;

    const briefCardHtml = `
      <div class="panel-card" style="border-top-color: rgba(245, 158, 11, 0.7);">
        <div class="panel-head">
          <div>
            <h2>📋 Веб-опитувальник для власниці D&amp;A (Даші)</h2>
            <p class="panel-sub">Зручна анкета на 8 блоків: націнка, знижки, графік виплат майстрам, синхронізація Даринок ↔ Сайт, передплата й права команди. Відповіді одразу надсилаються в Telegram!</p>
          </div>
        </div>
        <div class="inline-controls">
          <a href="../owner-brief/index.html" class="btn btn-primary btn-sm"><i class="fas fa-clipboard-list"></i> Відкрити анкету для Даші</a>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-brief-link"><i class="fas fa-link"></i> Скопіювати посилання для Даші</button>
        </div>
      </div>
    `;

    const botRoleCardHtml = !AUTH.isLiveApiConfigured()
      ? `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>🤖 Видача реальних ролей через @VEX_dsa_bot (VPS)</h2>
            <p class="panel-sub">Запиши роль у пам'ять Векс на VPS — при вході через <code>@VEX_dsa_bot</code> людина автоматично отримає ці права на будь-якому пристрої!</p>
          </div>
        </div>
        <form id="bot-role-cmd-form" class="form-grid-2">
          <div class="field-col">
            <label for="br-target">Telegram ID або @username</label>
            <input type="text" id="br-target" required placeholder="Наприклад: @magazindsa або 123456789">
          </div>
          <div class="field-col">
            <label for="br-role">Роль доступу</label>
            <select id="br-role">
              <option value="owner">👑 Власниця DsA (Ціни & Облік)</option>
              <option value="master">🛠️ Майстер / Крафтер</option>
              <option value="manager">📦 Менеджер</option>
              <option value="admin">🎨 Адмін / Дизайнер</option>
              <option value="customer">👤 Покупець (зняти права)</option>
            </select>
          </div>
          <div class="field-col span-2">
            <label for="br-title">Посада / бейдж (необов'язково)</label>
            <input type="text" id="br-title" placeholder="Наприклад: Власниця DsA або Крафтер розпису">
          </div>
          <div class="field-col span-2 inline-controls">
            <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-copy"></i> Скопіювати команду /site_role</button>
            <a href="https://t.me/VEX_dsa_bot" target="_blank" rel="noopener" class="btn btn-telegram btn-sm"><i class="fab fa-telegram-plane"></i> Відкрити @VEX_dsa_bot</a>
          </div>
        </form>
      </div>
      `
      : "";

    const cfg = window.DSA_CONFIG || {};
    const ownerUnamesHtml = (cfg.ownerUsernames || []).map((u) => `<span class="mono-code">@${esc(u)}</span>`).join(" ");
    const adminIdsHtml = (cfg.adminTelegramIds || []).map((id) => `<span class="mono-code">ID ${esc(id)}</span>`).join(" ");
    const adminUnamesHtml = (cfg.adminUsernames || []).map((u) => `<span class="mono-code">@${esc(u)}</span>`).join(" ");

    const directAdminDirectoryHtml = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>👑 Вшиті ролі Власниці та Адмінів</h2>
            <p class="panel-sub">Власниця (<code>owner</code>) і Адміни (<code>admin</code>) отримують доступ автоматично, решта — Покупці до призначення ролі.</p>
          </div>
        </div>
        <div class="stack-list">
          <div class="list-card">
            <div class="list-card-top">
              <strong>Власниця DsA (Ціни ДО/ПІСЛЯ &amp; Облік)</strong>
              <span class="role-badge role-owner">👑 Власниця</span>
            </div>
            <div class="inline-controls">${ownerUnamesHtml || '<span class="list-card-meta">Призначається через /site_role</span>'}</div>
          </div>
          <div class="list-card">
            <div class="list-card-top">
              <strong>Адміни / Дизайнери (Фото-студія &amp; Ролі)</strong>
              <span class="role-badge role-admin">🎨 Адмін</span>
            </div>
            <div class="inline-controls">${adminIdsHtml} ${adminUnamesHtml}</div>
          </div>
        </div>
      </div>
    `;

    const fullUserTableHtml = `
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2>👑 Фіксація ролей користувачів Telegram</h2>
            <p class="panel-sub">Призначай ролі Власниці, Дизайнера, Менеджера або Майстра.</p>
          </div>
        </div>
        <div class="stack-list">${usersHtml}</div>
      </div>

      <div class="panel-card">
        <div class="panel-head"><h2>📋 Журнал дій (Audit Log)</h2></div>
        <div class="stack-list">${logsHtml}</div>
      </div>
    `;

    cabinetMain.innerHTML = `
      ${briefCardHtml}
      ${botRoleCardHtml}
      ${AUTH.isLiveApiConfigured() || isDevQuery ? fullUserTableHtml : directAdminDirectoryHtml}
    `;

    document.getElementById("btn-copy-brief-link")?.addEventListener("click", async () => {
      const briefUrl = new URL("../owner-brief/", window.location.href).href;
      try {
        await navigator.clipboard.writeText(briefUrl);
        showToast("🔗 Посилання на анкету для Даші скопійовано!");
      } catch {
        showToast(briefUrl);
      }
    });

    document.getElementById("bot-role-cmd-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const target = document.getElementById("br-target")?.value.trim();
      const role = document.getElementById("br-role")?.value || "master";
      const title = document.getElementById("br-title")?.value.trim();
      if (!target) return;
      const cmd = `/site_role ${target} ${role}${title ? " " + title : ""}`;
      try {
        await navigator.clipboard.writeText(cmd);
        showToast(`Скопійовано: ${cmd} — встав у чат @VEX_dsa_bot!`);
      } catch {
        showToast(`Надішли Векс: ${cmd}`);
      }
    });

    cabinetMain.querySelectorAll("[data-save-role]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const tgId = btn.getAttribute("data-save-role");
        const role = cabinetMain.querySelector(`[data-user-role="${tgId}"]`)?.value;
        const staffTitle = cabinetMain.querySelector(`[data-user-title="${tgId}"]`)?.value.trim();
        if (AUTH.isLiveApiConfigured()) {
          try {
            await AUTH.apiFetch(`/api/admin/users/${tgId}/role`, {
              method: "PATCH",
              body: JSON.stringify({ role, staff_title: staffTitle, is_active: true }),
            });
            showToast(`✅ Роль для ID ${tgId} оновлено: ${role}`);
            renderAdminTab(user);
          } catch (err) {
            showToast("Помилка: " + err.message);
          }
        } else {
          const target = demoState.users.find((x) => String(x.telegram_id) === String(tgId));
          if (target) {
            target.role = role;
            target.staff_title = staffTitle;
          }
          demoState.audit.unshift({ actor_name: user.first_name, action: "role_change", target_id: `${tgId} -> ${role}`, created_at: Math.floor(Date.now() / 1000) });
          showToast(`✅ Роль оновлено: ${role}`);
          renderAdminTab(user);
        }
      });
    });
  }

  // ===========================================================================
  // GLOBAL EVENTS
  // ===========================================================================
  cabinetNav.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tab]");
    if (!btn) return;
    activeTab = btn.getAttribute("data-tab");
    renderView();
  });

  document.body.addEventListener("click", (e) => {
    const demoBtn = e.target.closest("[data-demo-login]");
    if (!demoBtn) return;
    const role = demoBtn.getAttribute("data-demo-login");
    AUTH.setDemoRole(role);
    activeTab =
      role === "owner"
        ? "pricing"
        : role === "admin"
          ? "visuals"
          : role === "manager"
            ? "ops"
            : role === "master"
              ? "workbench"
              : "profile";
    showToast(`Перемкнуто вид ролі: ${AUTH.getRoleMeta(role).label}`);
    renderView();
  });

  logoutBtn?.addEventListener("click", () => {
    AUTH.clearSession();
    showToast("Ти вийшов із кабінету.");
    renderView();
  });

  botCodeForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = (botCodeInput?.value || "").trim();
    try {
      const user = await AUTH.loginWithBotCode(code);
      showToast(`👋 Вітаємо, ${user.first_name}!`);
      renderView();
    } catch (err) {
      showToast("❌ " + err.message);
    }
  });

  window.addEventListener("dsa:telegram-login-ok", (e) => {
    showToast(`✅ Вхід виконано: ${e.detail.user.first_name}`);
    renderView();
  });
  window.addEventListener("dsa:telegram-login-err", (e) => {
    showToast("❌ Помилка входу: " + e.detail.error);
  });
  window.addEventListener("dsa:auth-changed", renderView);

  const justLogged = sessionStorage.getItem("dsa_just_logged_in");
  if (justLogged) {
    sessionStorage.removeItem("dsa_just_logged_in");
    setTimeout(() => showToast(`✅ Вітаємо, ${justLogged}! Вхід через Telegram виконано.`), 150);
  }
  const loginErr = sessionStorage.getItem("dsa_login_err");
  if (loginErr) {
    sessionStorage.removeItem("dsa_login_err");
    setTimeout(() => showToast("⚠️ " + loginErr), 150);
  }

  renderView();
});

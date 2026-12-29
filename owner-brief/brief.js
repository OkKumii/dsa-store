/**
 * D&A Store // Owner Questionnaire Controller — Round 1 (Auto-save + Dynamic Masters Roster + Telegram + Copy + JSON)
 */
document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "dsa_owner_brief_draft_v2";
  const LEGACY_KEY = "dsa_owner_brief_draft_v1";
  const form = document.getElementById("owner-brief-form");
  const progressText = document.getElementById("brief-progress-text");
  const progressFill = document.getElementById("brief-progress-fill");
  const rosterList = document.getElementById("roster-list");
  const addRosterBtn = document.getElementById("btn-add-roster");
  const toastEl = document.getElementById("brief-toast");

  let roster = [
    { name: "", role: "master", telegram: "", craft: "", terms: "" },
    { name: "", role: "master", telegram: "", craft: "", terms: "" },
  ];

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function renderRoster() {
    if (!rosterList) return;
    rosterList.innerHTML = roster
      .map(
        (m, idx) => `
        <div class="roster-row" data-ridx="${idx}">
          <div class="roster-row-head">
            <span class="roster-row-num">Учасник #${idx + 1}</span>
            ${roster.length > 1 ? `<button type="button" class="roster-del-btn" data-rm-roster="${idx}">✕ Прибрати</button>` : ""}
          </div>
          <div class="roster-grid">
            <input type="text" data-rf="name" value="${esc(m.name)}" placeholder="Ім'я або псевдонім (напр. Аліна)">
            <select data-rf="role">
              <option value="master" ${m.role === "master" ? "selected" : ""}>🛠️ Майстер / Крафтер</option>
              <option value="manager" ${m.role === "manager" ? "selected" : ""}>📦 Менеджер / Продавець</option>
            </select>
            <input type="text" data-rf="telegram" value="${esc(m.telegram)}" placeholder="Telegram @нік або контакт">
            <input type="text" data-rf="craft" value="${esc(m.craft)}" placeholder="Що робить (в'язання, смола, 3D, розпис...)">
            <input type="text" class="span-2" data-rf="terms" value="${esc(m.terms)}" placeholder="Умови реалізації / примітка (напр. ціна ДО, виплата раз на 2 тижні)">
          </div>
        </div>
      `
      )
      .join("");
  }

  function syncRosterFromDom() {
    if (!rosterList) return;
    roster = Array.from(rosterList.querySelectorAll(".roster-row")).map((row) => ({
      name: row.querySelector('[data-rf="name"]')?.value.trim() || "",
      role: row.querySelector('[data-rf="role"]')?.value || "master",
      telegram: row.querySelector('[data-rf="telegram"]')?.value.trim() || "",
      craft: row.querySelector('[data-rf="craft"]')?.value.trim() || "",
      terms: row.querySelector('[data-rf="terms"]')?.value.trim() || "",
    }));
  }

  rosterList?.addEventListener("input", () => {
    syncRosterFromDom();
    saveDraft();
  });
  rosterList?.addEventListener("change", () => {
    syncRosterFromDom();
    saveDraft();
  });
  rosterList?.addEventListener("click", (e) => {
    const rmBtn = e.target.closest("[data-rm-roster]");
    if (!rmBtn) return;
    syncRosterFromDom();
    const idx = Number(rmBtn.getAttribute("data-rm-roster"));
    if (roster.length > 1) {
      roster.splice(idx, 1);
      renderRoster();
      saveDraft();
    }
  });

  addRosterBtn?.addEventListener("click", () => {
    syncRosterFromDom();
    roster.push({ name: "", role: "master", telegram: "", craft: "", terms: "" });
    renderRoster();
    saveDraft();
  });

  function collectAnswers() {
    syncRosterFromDom();
    const filledRoster = roster.filter((m) => m.name || m.telegram || m.craft || m.terms);
    return {
      round: 1,
      markup_model: form.querySelector('input[name="markup_model"]:checked')?.value || "",
      price_rounding: form.querySelector('input[name="price_rounding"]:checked')?.value || "",
      markup_notes: document.getElementById("markup_notes")?.value.trim() || "",
      discount_split: form.querySelector('input[name="discount_split"]:checked')?.value || "",
      bank_fee_track: form.querySelector('input[name="bank_fee_track"]:checked')?.value || "",
      payout_schedule: form.querySelector('input[name="payout_schedule"]:checked')?.value || "",
      master_visibility: form.querySelector('input[name="master_visibility"]:checked')?.value || "",
      payout_notes: document.getElementById("payout_notes")?.value.trim() || "",
      offline_sync: form.querySelector('input[name="offline_sync"]:checked')?.value || "",
      zero_stock_rule: form.querySelector('input[name="zero_stock_rule"]:checked')?.value || "",
      delivery_rules: Array.from(form.querySelectorAll('input[name="delivery_rules"]:checked')).map((el) => el.value),
      refund_notes: document.getElementById("refund_notes")?.value.trim() || "",
      two_key_ok: form.querySelector('input[name="two_key_ok"]:checked')?.value || "",
      staff_list_notes: document.getElementById("staff_list_notes")?.value.trim() || "",
      expense_types: Array.from(form.querySelectorAll('input[name="expense_types"]:checked')).map((el) => el.value),
      need_csv: form.querySelector('input[name="need_csv"]:checked')?.value || "",
      biggest_pain: document.getElementById("biggest_pain")?.value.trim() || "",
      dream_features: document.getElementById("dream_features")?.value.trim() || "",
      masters_roster: filledRoster,
      launch_priority: Array.from(form.querySelectorAll('input[name="launch_priority"]:checked')).map((el) => el.value),
      tg_alerts: Array.from(form.querySelectorAll('input[name="tg_alerts"]:checked')).map((el) => el.value),
      next_round_topics: document.getElementById("next_round_topics")?.value.trim() || "",
    };
  }

  function updateProgress() {
    const blocks = form.querySelectorAll("[data-block]");
    let filled = 0;
    blocks.forEach((sec) => {
      const hasChecked = sec.querySelector("input:checked") !== null;
      const hasText = Array.from(sec.querySelectorAll('input[type="text"], textarea')).some((el) => el.value.trim().length > 0);
      const isOk = hasChecked || hasText;
      sec.classList.toggle("is-filled", isOk);
      if (isOk) filled += 1;
    });
    const pct = Math.round((filled / blocks.length) * 100);
    if (progressText) progressText.textContent = `${filled} / ${blocks.length} блоків`;
    if (progressFill) progressFill.style.width = `${pct}%`;
  }

  function saveDraft() {
    const data = collectAnswers();
    data._raw_roster = roster;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    updateProgress();
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) {
        renderRoster();
        return updateProgress();
      }
      const d = JSON.parse(raw);
      if (Array.isArray(d._raw_roster) && d._raw_roster.length > 0) {
        roster = d._raw_roster;
      } else if (Array.isArray(d.masters_roster) && d.masters_roster.length > 0) {
        roster = d.masters_roster;
      }
      renderRoster();
      Object.entries(d).forEach(([k, val]) => {
        if (k === "masters_roster" || k === "_raw_roster" || k === "round") return;
        if (Array.isArray(val)) {
          val.forEach((v) => {
            const cb = form.querySelector(`input[name="${k}"][value="${CSS.escape(v)}"]`);
            if (cb) cb.checked = true;
          });
        } else if (val) {
          const radio = form.querySelector(`input[type="radio"][name="${k}"][value="${CSS.escape(val)}"]`);
          if (radio) {
            radio.checked = true;
          } else {
            const field = document.getElementById(k);
            if (field) field.value = val;
          }
        }
      });
    } catch {
      renderRoster();
    }
    updateProgress();
  }

  function formatReport(d) {
    const line = (label, val) => (val ? `• ${label}: ${val}` : null);
    const rosterLines =
      d.masters_roster && d.masters_roster.length
        ? d.masters_roster.map((m, i) => {
            const roleLbl = m.role === "manager" ? "Менеджер" : "Майстер";
            return `  ${i + 1}) [${roleLbl}] ${m.name || "Без імені"}${m.telegram ? ` (${m.telegram})` : ""}${m.craft ? ` — ${m.craft}` : ""}${m.terms ? ` | ${m.terms}` : ""}`;
          })
        : ["  • (поки не заповнено)"];

    const sections = [
      "👑 ВІДПОВІДІ ВЛАСНИЦІ D&A (ДАШІ) — БРИФ РАУНД 1",
      "",
      "1️⃣ РЕАЛІЗАЦІЯ ТА НАЦІНКА:",
      line("Модель націнки", d.markup_model),
      line("Заокруглення", d.price_rounding),
      line("Коментар по %", d.markup_notes),
      "",
      "2️⃣ ЗНИЖКИ ТА КОМІСІЇ:",
      line("Знижки на реалізацію", d.discount_split),
      line("Комісія банку/ФОП", d.bank_fee_track),
      "",
      "3️⃣ ВИПЛАТИ МАЙСТРАМ:",
      line("Графік виплат", d.payout_schedule),
      line("Що бачить майстер", d.master_visibility),
      line("Особливі умови", d.payout_notes),
      "",
      "4️⃣ ДАРИНОК ↔ САЙТ:",
      line("Списання офлайн-продажів", d.offline_sync),
      line("Коли залишок = 0", d.zero_stock_rule),
      "",
      "5️⃣ ОПЛАТА І ПОВЕРНЕННЯ:",
      line("Умови оплати", d.delivery_rules.join(", ")),
      line("Уточнення", d.refund_notes),
      "",
      "6️⃣ ПРАВА КОМАНДИ І ПУБЛІКАЦІЯ:",
      line("Подвійне схвалення", d.two_key_ok),
      line("Команда / коментар", d.staff_list_notes),
      "",
      "7️⃣ ОБЛІК ТА ЗВІТНІСТЬ:",
      line("Статті витрат", d.expense_types.join(", ")),
      line("Експорт CSV/Excel", d.need_csv),
      "",
      "8️⃣ ПОБАЖАННЯ ТА БОЛІ:",
      line("Що забирає час зараз", d.biggest_pain),
      line("Ідеї та бажані фішки", d.dream_features),
      "",
      "9️⃣ ПРИБЛИЗНИЙ СПИСОК МАЙСТРІВ ТА МЕНЕДЖЕРІВ:",
      ...rosterLines,
      "",
      "🔟 ПРІОРИТЕТИ ЗАПУСКУ ТА НАСТУПНІ РАУНДИ:",
      line("Перші категорії", d.launch_priority.join(", ")),
      line("TG-сповіщення", d.tg_alerts.join(", ")),
      line("Теми для Раунду 2", d.next_round_topics),
    ];
    return sections.filter((x) => x !== null).join("\n");
  }

  async function trySaveToApi(answers) {
    if (!window.DSA_AUTH?.isLiveApiConfigured()) return;
    try {
      await fetch(`${window.DSA_AUTH.getApiBase()}/api/owner-brief`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responder_name: "Даша (Власниця D&A)", answers }),
      });
    } catch {}
  }

  form.addEventListener("input", (e) => {
    if (!e.target.closest("#roster-list")) saveDraft();
  });
  form.addEventListener("change", (e) => {
    if (!e.target.closest("#roster-list")) saveDraft();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const answers = collectAnswers();
    const report = formatReport(answers);
    await trySaveToApi(answers);
    const adminHandle = (window.DSA_CONFIG?.adminUsernames || ["artist_kumii"])[0];
    window.open(`https://t.me/${adminHandle}?text=${encodeURIComponent(report)}`, "_blank", "noopener");
    showToast("📤 Відкрито Telegram із готовим звітом (Раунд 1)!");
  });

  document.getElementById("btn-copy-report")?.addEventListener("click", async () => {
    const report = formatReport(collectAnswers());
    try {
      await navigator.clipboard.writeText(report);
      showToast("📋 Звіт (Раунд 1 + майстри) скопійовано!");
    } catch {
      showToast("Не вдалося скопіювати автоматично");
    }
  });

  document.getElementById("btn-download-json")?.addEventListener("click", () => {
    const payload = {
      schema: "dsa-owner-brief-v2",
      round: 1,
      created_at: new Date().toISOString(),
      answers: collectAnswers(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `da-owner-brief-round1-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 300);
    showToast("💾 JSON-файл анкети завантажено!");
  });

  document.getElementById("btn-reset-brief")?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_KEY);
    form.reset();
    roster = [
      { name: "", role: "master", telegram: "", craft: "", terms: "" },
      { name: "", role: "master", telegram: "", craft: "", terms: "" },
    ];
    renderRoster();
    updateProgress();
    showToast("Анкету очищено");
  });

  restoreDraft();
});

/**
 * D&A Store // Module 06: Clean Native Header Theme Switcher (Zero Dev Toolbar Clutter!)
 * - Injects ONE clean compact theme button right inside .header-actions (next to TV/FX & Cart)
 * - Cycles/picks 3 production storefront themes: Obsidian Dark / Washi Light / Neo-Manga Mix
 * - Keeps 21+ unlocked cleanly by default without screaming dev badges
 */
(() => {
  "use strict";

  const THEMES = [
    { id: "obsidian", icon: "fa-moon", label: "Темна", title: "Тема: Темна (Obsidian)" },
    { id: "washi", icon: "fa-sun", label: "Світла", title: "Тема: Світла (Washi)" },
    { id: "neomanga", icon: "fa-bolt", label: "Мікс", title: "Тема: Neo-Manga Мікс" },
  ];

  const KEY_THEME = "dsa_theme";
  const KEY_FX = "dsa_fx_clean";

  // 21+ unlocked cleanly by default
  if (localStorage.getItem("dsa_age_unlocked") === null) {
    localStorage.setItem("dsa_age_unlocked", "true");
  }
  window.DSA_AGE_UNLOCKED = localStorage.getItem("dsa_age_unlocked") !== "false";

  function getTheme() {
    const t = document.documentElement.dataset.theme || localStorage.getItem(KEY_THEME) || "obsidian";
    return THEMES.some((x) => x.id === t) ? t : "obsidian";
  }

  function setTheme(theme, silent = false) {
    if (!THEMES.some((x) => x.id === theme)) theme = "obsidian";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(KEY_THEME, theme); } catch {}
    updateButtons(theme);
    if (!silent) {
      window.dispatchEvent(new CustomEvent("dsa:theme-change", { detail: { theme } }));
    }
  }

  function updateButtons(theme) {
    const cur = THEMES.find((x) => x.id === theme) || THEMES[0];
    document.querySelectorAll("[data-dsa-theme-cycle]").forEach((btn) => {
      btn.title = `${cur.title} (натисни, щоб змінити)`;
      btn.innerHTML = `<i class="fas ${cur.icon}"></i><span class="dsa-theme-lbl">${cur.label}</span>`;
    });
  }

  function injectStyles() {
    if (document.getElementById("dsa-header-theme-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-header-theme-css";
    s.textContent = `
      .dsa-theme-pill-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 38px;
        padding: 0 11px;
        border-radius: 10px;
        border: 1px solid var(--border-subtle, rgba(255,255,255,0.12));
        background: var(--bg-surface, rgba(19,19,30,0.9));
        color: var(--text-primary, #f8f9fc);
        font-family: var(--font-display, sans-serif);
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        transition: border-color 0.2s ease, transform 0.16s ease, background 0.2s ease;
        white-space: nowrap;
      }
      .dsa-theme-pill-btn:hover {
        border-color: var(--accent-red, #ef4444);
        transform: translateY(-1px);
      }
      .dsa-theme-pill-btn i {
        color: var(--accent-red, #ef4444);
        font-size: 0.85rem;
      }
      @media (max-width: 640px) {
        .dsa-theme-lbl { display: none; }
        .dsa-theme-pill-btn { width: 38px; padding: 0; justify-content: center; }
      }
    `;
    document.head.appendChild(s);
  }

  function mountThemeSwitch() {
    const actions = document.querySelector(".header-actions");
    if (!actions || actions.querySelector("[data-dsa-theme-cycle]")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dsa-theme-pill-btn";
    btn.setAttribute("data-dsa-theme-cycle", "1");
    btn.setAttribute("aria-label", "Змінити тему оформлення");

    btn.addEventListener("click", () => {
      const cur = getTheme();
      const idx = THEMES.findIndex((x) => x.id === cur);
      const next = THEMES[(idx + 1) % THEMES.length].id;
      setTheme(next, false);
    });

    actions.prepend(btn);
    updateButtons(getTheme());
  }

  function boot() {
    injectStyles();
    const q = new URLSearchParams(location.search).get("theme");
    const initTheme = q && THEMES.some((x) => x.id === q) ? q : getTheme();
    setTheme(initTheme, true);
    if (localStorage.getItem(KEY_FX) === "1") {
      document.body.classList.add("fx-clean");
    }
    mountThemeSwitch();
    window.DSA_THEME = { get: getTheme, set: setTheme };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();

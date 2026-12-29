/**
 * =============================================================================
 * D&A Store // Full 1,763-Sticker Transparent Studio (modules/23-sticker-studio.js)
 * - 79 720p VP9 Alpha WebM + 94 1280px Pack HQ/EXTRA WebP + 1,590 Moderated WebP
 * - Split Obsidian / Washi Alpha QA Stage + PNG Clipboard Copy + Download
 * - 60-per-page Paginated Grid + IntersectionObserver WebM Lazy Playback
 * - 21+ Unlocked by Default (window.DSA_AGE_UNLOCKED !== false) + 3-Theme Sync
 * =============================================================================
 */
(() => {
  "use strict";

  (window.DSA_LOADED_MODULES = window.DSA_LOADED_MODULES || []).push("23-sticker-studio");

  const PAGE_SIZE = 60;

  function showToast(msg) {
    const toast = document.getElementById("dsa-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2300);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString("en-US");
  }

  function debounce(fn, ms) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), ms);
    };
  }

  function init() {
    const assets = window.DSA_MASTER_ASSETS;
    const gridEl = document.getElementById("stk-grid");
    if (!assets || !gridEl) return;

    const BASE = window.DSA_BASE || "";
    const assetUrl = (p) => (p ? BASE + p : "");

    if (typeof window.DSA_AGE_UNLOCKED === "undefined") {
      window.DSA_AGE_UNLOCKED = localStorage.getItem("dsa_age_unlocked") !== "0";
    }

    // -------------------------------------------------------------------------
    // 1. Normalize 1,763 Stickers from window.DSA_MASTER_ASSETS
    // -------------------------------------------------------------------------
    const ALL_STICKERS = [];

    (assets.pack_anim || []).forEach((item, idx) => {
      const nsfw = item.pack === "21PLUS";
      const cleanStem = String(item.stem || `ANIM_${idx + 1}`);
      ALL_STICKERS.push({
        uid: `anim_${idx}`,
        kind: "anim",
        pack: item.pack || "SFW",
        stem: cleanStem,
        label: cleanStem.replace(/_/g, " "),
        style: "vp9_alpha",
        bucket: nsfw ? "anim_21plus" : "anim_sfw",
        nsfw,
        extra: false,
        hasText: true,
        kb: Number(item.kb || 0),
        resLabel: "720p WebM",
        file: item.file,
        searchBlob: `${cleanStem} ${item.pack || ""} vp9_alpha webm video ${nsfw ? "21+ nsfw" : "sfw"}`.toLowerCase(),
      });
    });

    (assets.pack_static || []).forEach((item, idx) => {
      const nsfw = item.pack === "21PLUS";
      const extra = Boolean(item.extra);
      const cleanStem = String(item.stem || `STATIC_${idx + 1}`);
      const style = extra ? "pack_extra" : "pack_hq";
      ALL_STICKERS.push({
        uid: `static_${idx}`,
        kind: "static",
        pack: item.pack || "SFW",
        stem: cleanStem,
        label: cleanStem.replace(/_/g, " "),
        style,
        bucket: nsfw ? "static_21plus" : "static_sfw",
        nsfw,
        extra,
        hasText: !extra,
        kb: Number(item.kb || 0),
        resLabel: "1280px WebP",
        file: item.file,
        searchBlob: `${cleanStem} ${item.pack || ""} ${style} webp ${extra ? "extra" : "hq"} ${nsfw ? "21+ nsfw" : "sfw"}`.toLowerCase(),
      });
    });

    (assets.moderated_stickers || assets.moderated_transparent || []).forEach((item, idx) => {
      const nsfw = Boolean(item.nsfw);
      const slug = String(item.slug || "");
      const desc = String(item.desc_ru || slug || `Sticker #${item.id || idx + 1}`);
      const style = String(item.style || "manga_bw");
      const bucket = String(item.bucket || (nsfw ? "nsfw_notext" : "sfw_notext"));
      ALL_STICKERS.push({
        uid: `mod_${item.id || idx}`,
        kind: "mod",
        id: item.id,
        pack: nsfw ? "21PLUS" : "SFW",
        stem: slug || `mod_${item.id || idx}`,
        slug,
        label: desc,
        style,
        bucket,
        nsfw,
        extra: false,
        hasText: Boolean(item.has_text),
        kb: 0,
        resLabel: "640px WebP",
        file: item.file,
        searchBlob: `${item.id || ""} ${desc} ${slug} ${style} ${bucket} ${nsfw ? "21+ nsfw" : "sfw"}`.toLowerCase(),
      });
    });

    // -------------------------------------------------------------------------
    // 2. DOM References (All Guarded)
    // -------------------------------------------------------------------------
    const heroBgEl = document.getElementById("stk-hero-bg");
    const heroEmblemEl = document.getElementById("stk-hero-emblem");
    const heroStampEl = document.getElementById("stk-hero-stamp");
    const heroMascotEl = document.getElementById("stk-hero-mascot");
    const statsRowEl = document.getElementById("stk-stats-row");
    const ageToggleBtn = document.getElementById("stk-age-toggle");
    const ageLabelEl = document.getElementById("stk-age-label");

    const qaViewportEl = document.getElementById("stk-qa-viewport");
    const qaMediaEl = document.getElementById("stk-qa-media");
    const qaRangeEl = document.getElementById("stk-qa-range");
    const qaPresetsEl = document.getElementById("stk-qa-presets");
    const shadowBtnEl = document.getElementById("stk-shadow-btn");
    const qaUnlockBtn = document.getElementById("stk-qa-unlock-btn");

    const qaKickerEl = document.getElementById("stk-qa-kicker");
    const qaTitleEl = document.getElementById("stk-qa-title");
    const qaSubEl = document.getElementById("stk-qa-sub");
    const qaBadgesEl = document.getElementById("stk-qa-badges");
    const qaPrevBtn = document.getElementById("stk-qa-prev");
    const qaNextBtn = document.getElementById("stk-qa-next");
    const copyBtn = document.getElementById("stk-copy-btn");
    const dlBtn = document.getElementById("stk-dl-btn");
    const vexBtn = document.getElementById("stk-vex-btn");

    const searchInput = document.getElementById("stk-search");
    const clearSearchBtn = document.getElementById("stk-clear-search");
    const styleSelect = document.getElementById("stk-style-select");
    const countEl = document.getElementById("stk-count");
    const tabsEl = document.getElementById("stk-tabs");
    const emptyEl = document.getElementById("stk-empty");
    const resetBtn = document.getElementById("stk-reset-filters");
    const paginationEl = document.getElementById("stk-pagination");

    // -------------------------------------------------------------------------
    // 3. State + URL Hash Sync
    // -------------------------------------------------------------------------
    const state = {
      tab: "all",
      style: "all",
      query: "",
      page: 1,
      selectedUid: ALL_STICKERS[0]?.uid || null,
      split: 50,
      checker: false,
      shadow: true,
      unlocked: window.DSA_AGE_UNLOCKED !== false,
    };

    function readHashState() {
      const raw = (window.location.hash || "").replace(/^#/, "");
      if (!raw) return;
      try {
        const params = new URLSearchParams(raw);
        const tab = params.get("tab");
        const style = params.get("style");
        const q = params.get("q");
        const p = Number(params.get("p"));
        if (tab && ["all", "anim", "static", "sfw_text", "sfw_notext", "21plus"].includes(tab)) {
          state.tab = tab;
        }
        if (style) state.style = style;
        if (q) state.query = q;
        if (p && Number.isFinite(p) && p >= 1) state.page = Math.floor(p);
      } catch (_) {
        // Safe fallback on malformed hash
      }
    }

    function writeHashState() {
      try {
        const params = new URLSearchParams();
        if (state.tab !== "all") params.set("tab", state.tab);
        if (state.style !== "all") params.set("style", state.style);
        if (state.query) params.set("q", state.query);
        if (state.page > 1) params.set("p", String(state.page));
        const str = params.toString();
        const nextHash = str ? `#${str}` : "";
        if (window.location.hash !== nextHash && history.replaceState) {
          history.replaceState(null, "", nextHash || window.location.pathname + window.location.search);
        }
      } catch (_) {
        // Ignore on restricted file:// histories
      }
    }

    readHashState();

    // -------------------------------------------------------------------------
    // 4. Theme & Hero Brand Asset Sync
    // -------------------------------------------------------------------------
    function syncThemeHeroAssets(themeName) {
      const theme = themeName || document.documentElement.dataset.theme || "obsidian";
      const brand = assets.brand || {};
      const banners2k = assets.banners_2k || {};
      const isInkSurface = theme === "washi";

      if (heroBgEl && banners2k.cat_pins_merch) {
        heroBgEl.style.backgroundImage = `url("${assetUrl(banners2k.cat_pins_merch)}")`;
      }
      if (heroMascotEl && banners2k.mascot_white_2k) {
        heroMascotEl.src = assetUrl(banners2k.mascot_white_2k);
      }
      if (heroEmblemEl) {
        const emblemPath = isInkSurface
          ? (brand.logo_emblem_ink || brand.logo_da_crimson)
          : (brand.logo_emblem_dark || brand.logo_da_crimson);
        if (emblemPath) heroEmblemEl.src = assetUrl(emblemPath);
      }
      if (heroStampEl) {
        const stampPath = isInkSurface
          ? (brand.stamp_gentei_ink || brand.stamp_gentei_white)
          : (brand.stamp_gentei_white || brand.stamp_gentei_ink);
        if (stampPath) heroStampEl.src = assetUrl(stampPath);
      }
    }

    if (statsRowEl) {
      const animCnt = (assets.pack_anim || []).length;
      const staticCnt = (assets.pack_static || []).length;
      const modCnt = (assets.moderated_stickers || assets.moderated_transparent || []).length;
      const totalCnt = ALL_STICKERS.length;
      statsRowEl.innerHTML = `
        <span class="stk-stat-pill"><i class="fas fa-layer-group"></i> ${formatNum(totalCnt)} Прозорі</span>
        <span class="stk-stat-pill"><i class="fas fa-film"></i> ${animCnt} 720p WebM</span>
        <span class="stk-stat-pill"><i class="fas fa-image"></i> ${staticCnt} Pack HQ</span>
        <span class="stk-stat-pill"><i class="fas fa-wand-magic-sparkles"></i> ${formatNum(modCnt)} Модеровані</span>
      `;
    }

    // -------------------------------------------------------------------------
    // 5. Filtering
    // -------------------------------------------------------------------------
    let filtered = [];

    function applyFilter() {
      const qTokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      filtered = ALL_STICKERS.filter((item) => {
        if (state.tab === "anim" && item.kind !== "anim") return false;
        if (state.tab === "static" && item.kind !== "static") return false;
        if (state.tab === "sfw_text" && !(item.kind === "mod" && item.bucket === "sfw_text")) return false;
        if (state.tab === "sfw_notext" && !(item.kind === "mod" && item.bucket === "sfw_notext")) return false;
        if (state.tab === "21plus" && !item.nsfw) return false;

        if (state.style !== "all" && item.style !== state.style) return false;

        if (qTokens.length) {
          for (let i = 0; i < qTokens.length; i++) {
            if (!item.searchBlob.includes(qTokens[i])) return false;
          }
        }
        return true;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (state.page > totalPages) state.page = totalPages;
      if (state.page < 1) state.page = 1;

      if (countEl) {
        countEl.textContent = `Показано ${formatNum(filtered.length)} з ${formatNum(ALL_STICKERS.length)}`;
      }
      if (clearSearchBtn) {
        clearSearchBtn.hidden = !state.query;
      }

      // Ensure selected sticker stays valid or pick first in filtered
      if (!filtered.some((s) => s.uid === state.selectedUid)) {
        state.selectedUid = filtered[0]?.uid || ALL_STICKERS[0]?.uid || null;
      }
    }

    // -------------------------------------------------------------------------
    // 6. 21+ Lock / Unlock Controls
    // -------------------------------------------------------------------------
    function syncAgeButtonUI() {
      const nsfwCount = ALL_STICKERS.filter((s) => s.nsfw).length;
      if (ageToggleBtn) {
        ageToggleBtn.setAttribute("aria-pressed", state.unlocked ? "true" : "false");
        const icon = ageToggleBtn.querySelector("i");
        if (icon) icon.className = state.unlocked ? "fas fa-unlock" : "fas fa-lock";
      }
      if (ageLabelEl) {
        ageLabelEl.textContent = state.unlocked
          ? `21+: ВІДКРИТО (${nsfwCount})`
          : `21+: БЛЮР-ПРЕВ'Ю (${nsfwCount})`;
      }
    }

    function setAgeUnlocked(nextUnlocked, emitEvent = true) {
      state.unlocked = Boolean(nextUnlocked);
      window.DSA_AGE_UNLOCKED = state.unlocked;
      try {
        localStorage.setItem("dsa_age_unlocked", state.unlocked ? "1" : "0");
      } catch (_) {}
      syncAgeButtonUI();
      renderQAStage();
      renderGrid();
      if (emitEvent) {
        window.dispatchEvent(new CustomEvent("dsa:age-change", { detail: { unlocked: state.unlocked } }));
      }
    }

    ageToggleBtn?.addEventListener("click", () => {
      setAgeUnlocked(!state.unlocked, true);
      showToast(state.unlocked ? "🔞 Режим 21+ відкрито для всієї студії" : "🔒 Увімкнено блюр-прев'ю 21+");
    });

    qaUnlockBtn?.addEventListener("click", () => {
      setAgeUnlocked(true, true);
      showToast("🔞 Контент 21+ розблоковано");
    });

    window.addEventListener("dsa:age-change", (e) => {
      const next = e?.detail?.unlocked !== false;
      if (next !== state.unlocked) {
        setAgeUnlocked(next, false);
      }
    });

    // -------------------------------------------------------------------------
    // 7. Split Obsidian / Washi Alpha QA Stage
    // -------------------------------------------------------------------------
    function updateSplitUI() {
      if (qaViewportEl) {
        qaViewportEl.style.setProperty("--qa-split", `${state.split}%`);
        qaViewportEl.classList.toggle("is-checker", state.checker);
      }
      if (qaRangeEl) {
        qaRangeEl.value = String(state.split);
      }
      if (qaMediaEl) {
        qaMediaEl.classList.toggle("has-shadow", state.shadow);
      }
      if (shadowBtnEl) {
        shadowBtnEl.classList.toggle("is-active", state.shadow);
        shadowBtnEl.setAttribute("aria-pressed", state.shadow ? "true" : "false");
      }
      qaPresetsEl?.querySelectorAll("[data-qa-preset]").forEach((btn) => {
        const preset = btn.getAttribute("data-qa-preset");
        const active =
          (preset === "checker" && state.checker) ||
          (!state.checker && preset === "obsidian" && state.split === 0) ||
          (!state.checker && preset === "split" && state.split === 50) ||
          (!state.checker && preset === "washi" && state.split === 100);
        btn.classList.toggle("is-active", active);
      });
    }

    function getSelectedSticker() {
      return (
        filtered.find((s) => s.uid === state.selectedUid) ||
        ALL_STICKERS.find((s) => s.uid === state.selectedUid) ||
        ALL_STICKERS[0] ||
        null
      );
    }

    function renderQAStage() {
      const sticker = getSelectedSticker();
      if (!sticker || !qaMediaEl) return;

      const idxInFiltered = filtered.findIndex((s) => s.uid === sticker.uid);
      const posText = idxInFiltered >= 0 ? `#${idxInFiltered + 1} / ${filtered.length}` : sticker.uid;
      const isLocked = sticker.nsfw && !state.unlocked;

      if (qaViewportEl) {
        qaViewportEl.classList.toggle("is-nsfw-locked", isLocked);
      }

      if (qaKickerEl) {
        qaKickerEl.textContent = `ALPHA QA STAGE // ${posText}`;
      }
      if (qaTitleEl) {
        qaTitleEl.textContent = sticker.label;
      }
      if (qaSubEl) {
        qaSubEl.textContent = `${sticker.file}`;
      }

      if (qaBadgesEl) {
        const badges = [];
        badges.push(
          `<span class="stk-badge ${sticker.kind === "anim" ? "stk-badge-anim" : ""}">${escapeHtml(sticker.resLabel)}</span>`
        );
        if (sticker.kb > 0) {
          badges.push(`<span class="stk-badge">${sticker.kb.toFixed(0)} KB</span>`);
        }
        badges.push(`<span class="stk-badge">${escapeHtml(sticker.style)}</span>`);
        if (sticker.extra) {
          badges.push(`<span class="stk-badge stk-badge-extra">EXTRA</span>`);
        }
        if (sticker.nsfw) {
          badges.push(`<span class="stk-badge stk-badge-nsfw">21+</span>`);
        } else {
          badges.push(`<span class="stk-badge">SFW</span>`);
        }
        qaBadgesEl.innerHTML = badges.join("");
      }

      const fullUrl = assetUrl(sticker.file);
      if (sticker.kind === "anim") {
        qaMediaEl.innerHTML = `<video src="${escapeHtml(fullUrl)}" autoplay loop muted playsinline class="stk-qa-video"></video>`;
        const vid = qaMediaEl.querySelector("video");
        vid?.play().catch(() => {});
      } else {
        qaMediaEl.innerHTML = `<img src="${escapeHtml(fullUrl)}" alt="${escapeHtml(sticker.label)}" decoding="async">`;
      }

      if (dlBtn) {
        dlBtn.href = fullUrl;
        const ext = sticker.kind === "anim" ? "webm" : "webp";
        dlBtn.setAttribute("download", `${sticker.stem || sticker.uid}.${ext}`);
      }

      // Update selected card highlight without full re-render
      gridEl.querySelectorAll(".stk-card").forEach((card) => {
        card.classList.toggle("is-selected", card.dataset.uid === sticker.uid);
      });
    }

    function selectSticker(uid, scrollToQA = false, emitVex = true) {
      state.selectedUid = uid;
      renderQAStage();
      const sticker = getSelectedSticker();
      if (scrollToQA && qaViewportEl) {
        qaViewportEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      if (emitVex && sticker) {
        window.dispatchEvent(
          new CustomEvent("dsa:vex-react", {
            detail: { type: "sticker", text: `✨ ${sticker.label}`, sticker },
          })
        );
      }
    }

    function stepSelected(delta) {
      const pool = filtered.length ? filtered : ALL_STICKERS;
      if (!pool.length) return;
      const curIdx = Math.max(0, pool.findIndex((s) => s.uid === state.selectedUid));
      const nextIdx = (curIdx + delta + pool.length) % pool.length;
      const target = pool[nextIdx];
      const targetPage = Math.floor(nextIdx / PAGE_SIZE) + 1;
      if (targetPage !== state.page && filtered.length) {
        state.page = targetPage;
        writeHashState();
        renderGrid();
        renderPagination();
      }
      selectSticker(target.uid, false, true);
    }

    qaRangeEl?.addEventListener("input", () => {
      state.checker = false;
      state.split = Number(qaRangeEl.value);
      updateSplitUI();
    });

    qaPresetsEl?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qa-preset]");
      if (!btn) return;
      const preset = btn.getAttribute("data-qa-preset");
      if (preset === "obsidian") {
        state.checker = false;
        state.split = 0;
      } else if (preset === "split") {
        state.checker = false;
        state.split = 50;
      } else if (preset === "washi") {
        state.checker = false;
        state.split = 100;
      } else if (preset === "checker") {
        state.checker = !state.checker;
      }
      updateSplitUI();
    });

    shadowBtnEl?.addEventListener("click", () => {
      state.shadow = !state.shadow;
      updateSplitUI();
    });

    // Pointer drag directly inside QA viewport
    if (qaViewportEl) {
      let dragging = false;
      const updateSplitFromClientX = (clientX) => {
        const rect = qaViewportEl.getBoundingClientRect();
        if (!rect.width) return;
        const pct = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
        state.checker = false;
        state.split = pct;
        updateSplitUI();
      };
      qaViewportEl.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button, a")) return;
        dragging = true;
        qaViewportEl.setPointerCapture?.(e.pointerId);
        updateSplitFromClientX(e.clientX);
      });
      qaViewportEl.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        updateSplitFromClientX(e.clientX);
      });
      const stopDrag = () => {
        dragging = false;
      };
      qaViewportEl.addEventListener("pointerup", stopDrag);
      qaViewportEl.addEventListener("pointercancel", stopDrag);
    }

    qaPrevBtn?.addEventListener("click", () => stepSelected(-1));
    qaNextBtn?.addEventListener("click", () => stepSelected(1));

    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepSelected(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepSelected(1);
      }
    });

    // Copy PNG bitmap (with clean fallback if WebM or file:// blocks ClipboardItem)
    copyBtn?.addEventListener("click", async () => {
      const sticker = getSelectedSticker();
      if (!sticker) return;
      const mediaNode = qaMediaEl?.querySelector("img, video");
      try {
        if (mediaNode && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
          const canvas = document.createElement("canvas");
          let w = 0;
          let h = 0;
          if (mediaNode.tagName === "IMG" && mediaNode.naturalWidth) {
            w = mediaNode.naturalWidth;
            h = mediaNode.naturalHeight;
          } else if (mediaNode.tagName === "VIDEO" && mediaNode.videoWidth) {
            w = mediaNode.videoWidth;
            h = mediaNode.videoHeight;
          }
          if (w > 0 && h > 0) {
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(mediaNode, 0, 0, w, h);
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
            if (blob) {
              await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
              showToast(`📋 PNG скопійовано: ${sticker.stem}`);
              window.dispatchEvent(
                new CustomEvent("dsa:vex-react", {
                  detail: { type: "sticker", text: `📋 PNG скопійовано: ${sticker.label}`, sticker },
                })
              );
              return;
            }
          }
        }
      } catch (_) {
        // Canvas tainted on file:// or ClipboardItem disallowed — fall back to path copy
      }

      try {
        await navigator.clipboard?.writeText(sticker.file);
        showToast(`🔗 Шлях скопійовано (file:// fallback): ${sticker.stem}`);
      } catch (_) {
        showToast("💾 Натисни «Завантажити» для збереження файлу");
      }
    });

    vexBtn?.addEventListener("click", () => {
      const sticker = getSelectedSticker();
      if (!sticker) return;
      const msg = sticker.nsfw
        ? `🔞 Векс: «Ого, гарячий дроп! ${sticker.label}»`
        : `⚡ Векс: «Чітка альфа на ${sticker.label}!»`;
      window.dispatchEvent(
        new CustomEvent("dsa:vex-react", {
          detail: { type: "sticker", text: msg, sticker },
        })
      );
      showToast(msg);
    });

    // -------------------------------------------------------------------------
    // 8. Lazy Video IntersectionObserver (60 FPS Safe)
    // -------------------------------------------------------------------------
    let videoObserver = null;
    if ("IntersectionObserver" in window) {
      videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (!(vid instanceof HTMLVideoElement)) return;
            if (entry.isIntersecting && !document.hidden) {
              const src = vid.dataset.src;
              if (src && vid.getAttribute("src") !== src) {
                vid.src = src;
              }
              if (!document.body.classList.contains("fx-clean")) {
                vid.play().catch(() => {});
              }
            } else {
              vid.pause();
            }
          });
        },
        { rootMargin: "140px 0px", threshold: 0.02 }
      );
    }

    // -------------------------------------------------------------------------
    // 9. Paginated Grid Rendering (Max 60 Cards)
    // -------------------------------------------------------------------------
    function renderGrid() {
      videoObserver?.disconnect();
      gridEl.innerHTML = "";

      if (!filtered.length) {
        if (emptyEl) emptyEl.hidden = false;
        return;
      }
      if (emptyEl) emptyEl.hidden = true;

      const start = (state.page - 1) * PAGE_SIZE;
      const slice = filtered.slice(start, start + PAGE_SIZE);
      const frag = document.createDocumentFragment();

      slice.forEach((item) => {
        const card = document.createElement("article");
        card.className = "stk-card cyber-card";
        if (item.uid === state.selectedUid) card.classList.add("is-selected");
        const isLocked = item.nsfw && !state.unlocked;
        if (isLocked) card.classList.add("is-nsfw-locked");
        card.dataset.uid = item.uid;
        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", item.label);

        const fullUrl = assetUrl(item.file);
        const mediaHtml =
          item.kind === "anim"
            ? `<video class="stk-card-media stk-video" muted loop playsinline preload="none" data-dsa-video data-src="${escapeHtml(fullUrl)}"></video>`
            : `<img class="stk-card-media" loading="lazy" decoding="async" src="${escapeHtml(fullUrl)}" alt="${escapeHtml(item.label)}">`;

        const leftFlag =
          item.kind === "anim"
            ? `<span class="stk-flag stk-flag-webm">720p WebM</span>`
            : item.extra
            ? `<span class="stk-flag stk-flag-extra">EXTRA</span>`
            : `<span class="stk-flag">${item.kind === "static" ? "1280px" : "640px"}</span>`;

        const rightFlag = item.nsfw
          ? `<span class="stk-flag stk-flag-nsfw">21+</span>`
          : `<span class="stk-flag">${escapeHtml(item.style)}</span>`;

        const footLeft = item.id ? `#${item.id}` : item.pack;
        const footRight = item.kb > 0 ? `${item.kb.toFixed(0)} KB` : item.hasText ? "З текстом" : "Без тексту";

        card.innerHTML = `
          <div class="stk-card-stage">
            ${mediaHtml}
            <div class="stk-card-flags">${leftFlag}${rightFlag}</div>
            <div class="stk-card-lock-pill">
              <i class="fas fa-lock"></i>
              <span>21+ ПРИХОВАНО</span>
            </div>
          </div>
          <div class="stk-card-meta">
            <div class="stk-card-title">${escapeHtml(item.label)}</div>
            <div class="stk-card-foot">
              <span>${escapeHtml(footLeft)}</span>
              <span>${escapeHtml(footRight)}</span>
            </div>
          </div>
        `;

        card.addEventListener("click", () => {
          selectSticker(item.uid, window.innerWidth <= 900, true);
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectSticker(item.uid, window.innerWidth <= 900, true);
          }
        });
        card.addEventListener("mouseenter", () => {
          const vid = card.querySelector("video");
          if (vid) {
            if (!vid.getAttribute("src") && vid.dataset.src) vid.src = vid.dataset.src;
            vid.play().catch(() => {});
          }
        });

        frag.appendChild(card);
      });

      gridEl.appendChild(frag);

      if (videoObserver) {
        gridEl.querySelectorAll("video[data-src]").forEach((v) => videoObserver.observe(v));
      } else {
        gridEl.querySelectorAll("video[data-src]").forEach((v) => {
          v.src = v.dataset.src;
        });
      }
    }

    // -------------------------------------------------------------------------
    // 10. Pagination
    // -------------------------------------------------------------------------
    function renderPagination() {
      if (!paginationEl) return;
      paginationEl.innerHTML = "";
      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (totalPages <= 1) return;

      const makeBtn = (label, pageNum, disabled = false, active = false) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `stk-page-btn${active ? " is-active" : ""}`;
        btn.textContent = label;
        btn.disabled = disabled;
        if (!disabled && !active) {
          btn.addEventListener("click", () => goToPage(pageNum));
        }
        return btn;
      };

      paginationEl.appendChild(makeBtn("‹ Назад", state.page - 1, state.page <= 1));

      const pages = new Set([1, totalPages, state.page - 1, state.page, state.page + 1]);
      const sorted = Array.from(pages)
        .filter((p) => p >= 1 && p <= totalPages)
        .sort((a, b) => a - b);

      let prev = 0;
      sorted.forEach((p) => {
        if (prev && p - prev > 1) {
          const dots = document.createElement("span");
          dots.className = "stk-page-ellipsis";
          dots.textContent = "…";
          paginationEl.appendChild(dots);
        }
        paginationEl.appendChild(makeBtn(String(p), p, false, p === state.page));
        prev = p;
      });

      paginationEl.appendChild(makeBtn("Далі ›", state.page + 1, state.page >= totalPages));

      const jumpWrap = document.createElement("label");
      jumpWrap.className = "stk-page-jump";
      jumpWrap.innerHTML = `<span>Стор.</span><input type="number" min="1" max="${totalPages}" value="${state.page}" aria-label="Номер сторінки">`;
      const jumpInput = jumpWrap.querySelector("input");
      jumpInput?.addEventListener("change", () => {
        const val = Math.max(1, Math.min(totalPages, Number(jumpInput.value) || 1));
        goToPage(val);
      });
      paginationEl.appendChild(jumpWrap);
    }

    function goToPage(nextPage) {
      state.page = nextPage;
      writeHashState();
      renderGrid();
      renderPagination();
      const toolbarEl = document.getElementById("stk-toolbar");
      toolbarEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // -------------------------------------------------------------------------
    // 11. Tabs, Style & Search Controls
    // -------------------------------------------------------------------------
    function syncToolbarControlsUI() {
      if (searchInput && searchInput.value !== state.query) {
        searchInput.value = state.query;
      }
      if (styleSelect) {
        styleSelect.value = state.style;
      }
      tabsEl?.querySelectorAll("[data-tab]").forEach((btn) => {
        const active = btn.dataset.tab === state.tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    function refreshAll() {
      applyFilter();
      writeHashState();
      syncToolbarControlsUI();
      renderGrid();
      renderPagination();
      renderQAStage();
    }

    tabsEl?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab]");
      if (!btn) return;
      state.tab = btn.dataset.tab || "all";
      state.page = 1;
      refreshAll();
    });

    styleSelect?.addEventListener("change", () => {
      state.style = styleSelect.value || "all";
      state.page = 1;
      refreshAll();
    });

    const onSearchInput = debounce(() => {
      state.query = searchInput?.value || "";
      state.page = 1;
      refreshAll();
    }, 140);

    searchInput?.addEventListener("input", onSearchInput);

    clearSearchBtn?.addEventListener("click", () => {
      state.query = "";
      state.page = 1;
      if (searchInput) searchInput.value = "";
      refreshAll();
      searchInput?.focus();
    });

    resetBtn?.addEventListener("click", () => {
      state.tab = "all";
      state.style = "all";
      state.query = "";
      state.page = 1;
      refreshAll();
    });

    // Theme listener
    window.addEventListener("dsa:theme-change", (e) => {
      syncThemeHeroAssets(e?.detail?.theme);
    });

    // -------------------------------------------------------------------------
    // 12. Initial Boot
    // -------------------------------------------------------------------------
    syncThemeHeroAssets();
    syncAgeButtonUI();
    updateSplitUI();
    refreshAll();
  }

  if (document.readyState !== "loading") {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();

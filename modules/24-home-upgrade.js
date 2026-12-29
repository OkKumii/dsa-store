/**
 * D&A Store // Module 24: Clean 1-to-1 Home Enhancements
 * - Strictly preserves the exact 1-to-1 release Home layout & Ukrainian store text
 * - Upgrades the 3 existing Gateways with crisp 3D animated VEX (Workshop) and real theme-matched
 *   Business Card preview (About) without dumping extra preview/demo blocks onto the homepage
 * - Adds a subtle narrative animated VEX wave sticker peeking gently near the footer
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  function findAnim(stem) {
    const hit = (ASSETS.pack_anim || []).find((a) => a.stem === stem);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function findStatic(stem) {
    const hit = (ASSETS.pack_static || []).find((a) => a.stem === stem);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function isLiteMedia() {
    const ua = navigator.userAgent || "";
    return Boolean(
      window.DSA_TG_WEBVIEW ||
      document.documentElement.classList.contains("is-tg-webview") ||
      /iPhone|iPad|iPod|Telegram|AyuGram|;\s*wv\)/i.test(ua) ||
      (window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth <= 900)
    );
  }

  function pickThemeCardFront() {
    const t = document.documentElement.dataset.theme || "obsidian";
    const cards = ASSETS.cards_12 || [];
    const want = t === "washi" ? "04_Sumie" : t === "neomanga" ? "02_Manga" : "05_Neon";
    const hit = cards.find((c) => c.id.includes(want)) || cards[0];
    return hit ? `${BASE}${hit.front}` : "";
  }

  function injectStyles() {
    if (document.getElementById("dsa-home-clean-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-home-clean-css";
    s.textContent = `
      .gw-workshop .dsa-gw-vex-video {
        width: 148px;
        height: 148px;
        object-fit: contain;
        filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.45));
      }
      .gw-about .gw-card-img {
        border-radius: 12px;
        box-shadow: 0 12px 26px rgba(0, 0, 0, 0.45);
        transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .gw-about:hover .gw-card-img {
        transform: perspective(600px) rotateY(-8deg) rotateX(4deg) scale(1.03);
      }
      /* Large expressive VEX farewell sticker sitting cleanly above footer links */
      .dsa-footer-vex-story {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        margin: 0 auto 18px;
        padding: 10px 18px;
        border-radius: 20px;
        background: var(--bg-surface, rgba(19, 19, 30, 0.72));
        border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.1));
        max-width: min(560px, 100%);
        text-align: left;
      }
      .dsa-footer-vex-story video,
      .dsa-footer-vex-story img {
        width: clamp(148px, 16vw, 192px);
        height: clamp(148px, 16vw, 192px);
        object-fit: contain;
        flex-shrink: 0;
        filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.36));
        cursor: pointer;
        transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .dsa-footer-vex-story video:hover,
      .dsa-footer-vex-story img:hover {
        transform: scale(1.05) rotate(-2deg);
      }
      .dsa-footer-vex-copy {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .dsa-footer-vex-role {
        font-family: var(--font-mono);
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: var(--accent-red, #ef4444);
        text-transform: uppercase;
      }
      .dsa-footer-vex-copy strong {
        font-family: var(--font-display);
        font-size: 1.05rem;
        color: var(--text-primary);
      }
      .dsa-footer-vex-copy span {
        font-size: 0.84rem;
        color: var(--text-secondary);
        line-height: 1.42;
      }
      @media (max-width: 560px) {
        .dsa-footer-vex-story {
          flex-direction: column;
          text-align: center;
          gap: 10px;
          padding: 14px;
        }
      }
    `;
    document.head.appendChild(s);
  }

  function boot() {
    injectStyles();
    const lite = isLiteMedia();

    if (document.getElementById("hero")) {
      // 1. Workshop Gateway: live animated Vex on desktop, crisp transparent WebP on Telegram/mobile WebView
      const gwWorkshopArt = document.querySelector(".gw-workshop .gw-art");
      const craftAnim = findAnim("08_VEX_KRAFTYMO");
      const craftStatic = findStatic("08_VEX_KRAFTYMO");
      if (gwWorkshopArt) {
        if (lite) {
          if (craftStatic) gwWorkshopArt.src = craftStatic;
          gwWorkshopArt.classList.add("dsa-gw-vex-video");
        } else if (craftAnim) {
          const v = document.createElement("video");
          v.className = "dsa-gw-vex-video";
          v.src = craftAnim;
          if (craftStatic) v.poster = craftStatic;
          v.autoplay = true;
          v.loop = true;
          v.muted = true;
          v.playsInline = true;
          v.preload = "none";
          v.setAttribute("aria-label", "Майстерня D&A");
          gwWorkshopArt.replaceWith(v);
        }
      }

      // 2. About Gateway: live theme-matched real Business Card front preview
      const cardImg = document.querySelector(".gw-about .gw-card-img");
      function syncCardThumb() {
        if (!cardImg) return;
        const src = pickThemeCardFront();
        if (src) cardImg.src = src;
      }
      syncCardThumb();
      window.addEventListener("dsa:theme-change", syncCardThumb);
    }

    // 3. Large expressive VEX farewell sticker above footer links
    const footer = document.querySelector("footer.site-footer");
    const waveAnim = findAnim("20_VEX_DO_ZUSTRICHI");
    const waveStatic = findStatic("20_VEX_DO_ZUSTRICHI");
    const altByeStatic = ASSETS.ui_stickers?.bye_peace ? `${BASE}${ASSETS.ui_stickers.bye_peace}` : "";
    if (footer && (waveAnim || waveStatic) && !footer.querySelector(".dsa-footer-vex-story")) {
      const wrap = document.createElement("div");
      wrap.className = "dsa-footer-vex-story";
      let mediaEl;
      if (lite && waveStatic) {
        mediaEl = document.createElement("img");
        mediaEl.src = waveStatic;
        mediaEl.alt = "Векс — До зустрічі!";
        mediaEl.loading = "lazy";
      } else if (waveAnim) {
        mediaEl = document.createElement("video");
        mediaEl.src = waveAnim;
        if (waveStatic) mediaEl.poster = waveStatic;
        mediaEl.autoplay = true;
        mediaEl.loop = true;
        mediaEl.muted = true;
        mediaEl.playsInline = true;
        mediaEl.preload = "none";
        mediaEl.setAttribute("aria-label", "Векс — До зустрічі!");
      }
      if (mediaEl) {
        const farewellModes = [
          { stem: "20_VEX_DO_ZUSTRICHI", uiKey: "", text: "До зустрічі на «Даринку» або в Telegram! Заходь ще!", fx: "hearts" },
          { stem: "22_VEX_NAKAMA", uiKey: "bye_peace", text: "Накама! Залітай у наш чат спільноти D&A — там завжди живий двіж!", fx: "impact" },
          { stem: "18_VEX_OBIIMAYU", uiKey: "", text: "Обіймаю! Дякую, що заглянув у D&A Store!", fx: "hearts", badge: "ОБІЙМАЮ!" },
          { stem: "26_VEX_ROK_N_ROL", uiKey: "", text: "Рок-н-рол! Зустрінемось на наступному аніме-фесті у Києві!", fx: "crit" },
        ];
        let fIdx = 0;
        mediaEl.title = "Натисни на Векс!";
        mediaEl.addEventListener("click", () => {
          fIdx = (fIdx + 1) % farewellModes.length;
          const m = farewellModes[fIdx];
          if (lite) {
            const nextSrc = (m.uiKey && ASSETS.ui_stickers?.[m.uiKey] ? `${BASE}${ASSETS.ui_stickers[m.uiKey]}` : "") || findStatic(m.stem);
            if (nextSrc) mediaEl.src = nextSrc;
          } else {
            const nextAnim = findAnim(m.stem);
            if (nextAnim) {
              mediaEl.src = nextAnim;
              const p = findStatic(m.stem);
              if (p) mediaEl.poster = p;
              mediaEl.play?.().catch(() => {});
            }
          }
          window.dispatchEvent(
            new CustomEvent("dsa:vex-react", {
              detail: {
                stem: m.stem,
                role: "Векс // Гід D&A Store",
                text: m.text,
                fx: m.fx,
                badge: m.badge || "",
                duration: 3800,
              },
            })
          );
        });
        wrap.appendChild(mediaEl);
      }
      const copy = document.createElement("div");
      copy.className = "dsa-footer-vex-copy";
      copy.innerHTML = `
        <span class="dsa-footer-vex-role"><i class="fas fa-bolt"></i> Векс // Гід D&amp;A Store</span>
        <strong>До зустрічі на «Даринку» або в Telegram!</strong>
        <span>Не знайшов потрібної позиції? Напиши в <b>@VEX_dsa_bot</b> чи <b>@magazindsa</b> — знайдемо або скрафтимо під тебе.</span>
      `;
      wrap.appendChild(copy);
      footer.prepend(wrap);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();

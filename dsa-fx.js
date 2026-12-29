/**
 * =============================================================================
 * DsA Store v2.5 // Shared Cyber-Punk Visual FX Engine (Light & Battery-Safe)
 * - Dynamic cursor spotlight (--mx, --my) on .cyber-card
 * - Subtle 3D tilt on [data-tilt] (desktop pointer only)
 * - Smooth IntersectionObserver scroll-reveal on [data-reveal]
 * - Interactive ambient particle mesh on #bg-canvas (respects 📺 fx-clean)
 * =============================================================================
 */

(function () {
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia?.("(pointer: coarse)").matches;

  // 1. Dynamic Spotlight + Optional 3D Tilt on .cyber-card
  function initCyberCards() {
    if (window.__DSA_3D_TILT_V2__) return;
    if (isTouch || prefersReduced) return;
    document.addEventListener("pointermove", (e) => {
      if (document.body.classList.contains("fx-clean")) return;
      const card = e.target.closest?.(".cyber-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      if (card.hasAttribute("data-tilt")) {
        const px = (x / rect.width - 0.5) * 2;
        const py = (y / rect.height - 0.5) * 2;
        const maxDeg = Number(card.getAttribute("data-tilt")) || 5;
        card.style.transform = `perspective(900px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) translateY(-4px)`;
      }
    });

    document.addEventListener("pointerout", (e) => {
      const card = e.target.closest?.(".cyber-card[data-tilt]");
      if (!card) return;
      if (!card.contains(e.relatedTarget)) {
        card.style.transform = "";
      }
    });
  }

  // 2. Zero-Void Tactile Scroll Accent (NEVER sets opacity: 0 — content is ALWAYS visible!)
  function initScrollReveal() {
    const els = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!els.length || prefersReduced || !("IntersectionObserver" in window)) return;

    const foldY = window.innerHeight + 40;
    const belowFold = els.filter((el) => el.getBoundingClientRect().top > foldY);
    if (!belowFold.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            if (!document.body.classList.contains("fx-clean")) {
              el.classList.add("reveal-pop");
            }
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.05 }
    );

    belowFold.forEach((el) => obs.observe(el));
  }

  // 3. Ambient Cyber Particle Web Canvas (#bg-canvas)
  function initParticles() {
    if (window.__DSA_PARTICLES_V2__ || window.DSA_TG_WEBVIEW || document.documentElement.classList.contains("is-tg-webview")) return;
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 26 : 52;
    const maxDist = isMobile ? 95 : 138;
    const mouse = { x: -999, y: -999 };
    const particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    if (!isTouch) {
      window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }, { passive: true });
      window.addEventListener("mouseleave", () => {
        mouse.x = -999;
        mouse.y = -999;
      });
    }

    for (let i = 0; i < count; i++) {
      const tone = Math.random();
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 2 + 0.9,
        color:
          tone < 0.46
            ? "rgba(239, 68, 68, 0.52)"
            : tone < 0.72
            ? "rgba(0, 242, 254, 0.4)"
            : "rgba(220, 224, 245, 0.3)",
      });
    }

    let rafId = 0;
    const tick = () => {
      if (!document.body.classList.contains("fx-clean") && !document.hidden) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = (p.x + p.vx + canvas.width) % canvas.width;
          p.y = (p.y + p.vy + canvas.height) % canvas.height;

          // Subtle mouse repulsion/attraction sparkle
          if (mouse.x > 0) {
            const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
            if (md < 140) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.strokeStyle = `rgba(239, 68, 68, ${(1 - md / 140) * 0.28})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < maxDist) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / maxDist) * 0.11})`;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }
      } else if (document.body.classList.contains("fx-clean")) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      rafId = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCyberCards();
    initScrollReveal();
    initParticles();
  });
})();

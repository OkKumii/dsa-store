/**
 * =============================================================================
 * D&A Store // Dual-Theme Ambient Canvas Particles v2 (modules/10-fx-particles-v2.js)
 * - Three harmonized procedural Canvas 2D modes:
 *   1. obsidian : glowing crimson/cyan/silver sparks + dual-halo glow + constellation
 *   2. washi    : 5-lobed sakura petals (sinusoidal sway + 3D tumble) + sumi-e ink droplets
 *   3. neomanga : crisp tilted manga speed-flecks + sparse crimson ink-threads + reticle pull
 * - Zero-burn RAF pause on document.hidden, body.fx-clean, or prefers-reduced-motion
 * - HiDPI (<= 2x) + delta-time normalized 60fps loop, no fetch(), safe on file:// & http://
 * =============================================================================
 */

(() => {
  "use strict";

  // Signal legacy dsa-fx.js particle engine to stand down immediately
  window.__DSA_PARTICLES_V2__ = true;

  // Shared contract base helper (pure procedural canvas; no raster assets fetched)
  const BASE = window.DSA_BASE || "";
  void BASE;

  if (window.__DSA_PARTICLES_V2_ACTIVE__) return;
  window.__DSA_PARTICLES_V2_ACTIVE__ = true;

  const VALID_THEMES = new Set(["obsidian", "washi", "neomanga"]);
  const MAX_BURST_PARTICLES = 42;
  const WRAP_MARGIN = 22;

  function getTheme() {
    const raw = document.documentElement?.dataset?.theme;
    return VALID_THEMES.has(raw) ? raw : "obsidian";
  }

  function prefersReducedMotion() {
    return !!(
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function isCoarsePointer() {
    return !!(
      window.matchMedia &&
      window.matchMedia("(pointer: coarse)").matches
    );
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function init() {
    if (window.__DSA_LEGACY_PARTICLES_RAF__) {
      cancelAnimationFrame(window.__DSA_LEGACY_PARTICLES_RAF__);
      window.__DSA_LEGACY_PARTICLES_RAF__ = 0;
    }

    // Skip continuous 60fps Canvas 2D loop in Telegram / Android WebView to prevent GPU OOM crashes
    if (window.DSA_TG_WEBVIEW || document.documentElement.classList.contains("is-tg-webview")) {
      const c = document.getElementById("bg-canvas");
      if (c) c.style.display = "none";
      return;
    }

    let canvas = document.getElementById("bg-canvas");
    if (!canvas) return;

    // Clone & replace #bg-canvas once if an earlier legacy script bound to the original node
    if (canvas.dataset.v2Particles !== "1" && canvas.parentNode) {
      const fresh = canvas.cloneNode(false);
      fresh.dataset.v2Particles = "1";
      canvas.parentNode.replaceChild(fresh, canvas);
      canvas = fresh;
    } else {
      canvas.dataset.v2Particles = "1";
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = Math.max(1, window.innerWidth || 390);
    let height = Math.max(1, window.innerHeight || 844);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isMobile = width < 768;
    let coarse = isCoarsePointer();
    let currentTheme = getTheme();
    let reduced = prefersReducedMotion();

    let rafId = null;
    let lastNow = performance.now();
    let elapsed = 0;
    let impulseRemaining = 0;
    let impulseSign = 1;
    let resizeTimer = null;
    let destroyed = false;

    const mouse = { x: -9999, y: -9999, active: false };
    const particles = [];
    const bursts = [];

    function targetCount() {
      return isMobile ? 24 : 54;
    }

    function linkDistance() {
      if (currentTheme === "neomanga") return isMobile ? 82 : 110;
      return isMobile ? 88 : 138;
    }

    function applyThemeStyle(p, theme) {
      const tone = Math.random();
      p.phase = p.phase ?? rand(0, Math.PI * 2);
      p.tumble = p.tumble ?? rand(0, Math.PI * 2);
      p.rot = p.rot ?? rand(0, Math.PI * 2);

      if (theme === "washi") {
        // ~65% sakura petals, ~35% sumi-e ink droplets
        if (tone < 0.65) {
          p.kind = "sakura";
          const shade = Math.random();
          p.fill =
            shade < 0.45
              ? "#f497aa"
              : shade < 0.82
              ? "#f9c5d1"
              : "#f0849c";
          p.edge = "rgba(217, 30, 54, 0.52)";
          p.alpha = rand(0.58, 0.86);
          p.r = rand(4.2, 7.6);
          p.swayAmp = rand(0.22, 0.52);
          p.swayFreq = rand(1.1, 2.2);
          p.tumbleSpeed = rand(0.018, 0.042);
          p.rotSpeed = rand(-0.022, 0.022);
          p.vx = rand(0.12, 0.44);
          p.vy = rand(0.36, 0.82);
        } else {
          p.kind = "inkdrop";
          p.inkAlpha = rand(0.14, 0.30);
          p.r = rand(1.8, 4.6);
          p.swayAmp = rand(0.06, 0.16);
          p.swayFreq = rand(0.6, 1.3);
          p.vx = rand(-0.18, 0.22);
          p.vy = rand(0.14, 0.38);
        }
      } else if (theme === "neomanga") {
        if (tone < 0.85) {
          p.kind = "fleck";
          const isCrimson = tone < 0.42;
          p.fill = isCrimson
            ? "rgba(217, 30, 54, 0.65)"
            : "rgba(20, 20, 24, 0.55)";
          p.isCrimson = isCrimson;
          p.r = rand(5.5, 11.5);
          p.thick = rand(1.1, 2.1);
          const speed = rand(0.45, 1.05);
          const angle = rand(-0.55, 0.55) + (Math.random() < 0.5 ? 0 : Math.PI);
          p.vx = Math.cos(angle) * speed;
          p.vy = Math.sin(angle) * speed + rand(-0.22, 0.22);
        } else {
          p.kind = "microspark";
          const cyan = Math.random() < 0.45;
          p.fill = cyan
            ? "rgba(0, 242, 254, 0.58)"
            : "rgba(255, 255, 255, 0.78)";
          p.outline = "rgba(20, 20, 24, 0.45)";
          p.isCrimson = false;
          p.r = rand(1.4, 2.4);
          p.vx = rand(-0.45, 0.45);
          p.vy = rand(-0.45, 0.45);
        }
      } else {
        // obsidian (default cyber-punk dark)
        p.kind = "spark";
        if (tone < 0.46) {
          p.rgb = "239, 68, 68";
          p.alpha = rand(0.55, 0.72);
          p.toneType = "crimson";
        } else if (tone < 0.76) {
          p.rgb = "0, 242, 254";
          p.alpha = rand(0.44, 0.60);
          p.toneType = "cyan";
        } else {
          p.rgb = "220, 224, 245";
          p.alpha = rand(0.26, 0.38);
          p.toneType = "silver";
        }
        p.r = rand(1.1, 2.6);
        p.vx = rand(-0.36, 0.36);
        p.vy = rand(-0.36, 0.36);
        if (Math.abs(p.vx) + Math.abs(p.vy) < 0.14) {
          p.vx = (p.vx >= 0 ? 1 : -1) * 0.22;
        }
      }
    }

    function createParticle(theme) {
      const p = {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        evx: 0,
        evy: 0,
        r: 2,
        phase: rand(0, Math.PI * 2),
        tumble: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2),
      };
      applyThemeStyle(p, theme);
      return p;
    }

    function syncParticleCount() {
      const needed = targetCount();
      while (particles.length < needed) {
        particles.push(createParticle(currentTheme));
      }
      if (particles.length > needed) {
        particles.length = needed;
      }
    }

    function reskinParticles(nextTheme) {
      currentTheme = nextTheme;
      for (let i = 0; i < particles.length; i++) {
        applyThemeStyle(particles[i], currentTheme);
        particles[i].evx *= 0.35;
        particles[i].evy *= 0.35;
      }
      triggerImpulse(0.65);
    }

    function resizeCanvas() {
      width = Math.max(1, window.innerWidth || 390);
      height = Math.max(1, window.innerHeight || 844);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      isMobile = width < 768;
      coarse = isCoarsePointer();

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.x > width + WRAP_MARGIN) p.x = Math.random() * width;
        if (p.y > height + WRAP_MARGIN) p.y = Math.random() * height;
      }
      syncParticleCount();
    }

    function triggerImpulse(durationSec) {
      impulseRemaining = Math.max(impulseRemaining, durationSec);
      impulseSign = Math.random() < 0.5 ? 1 : -1;
    }

    function emitBurst(cx, cy, count) {
      if (reduced || document.hidden || document.body.classList.contains("fx-clean")) {
        return;
      }
      for (let i = 0; i < count; i++) {
        if (bursts.length >= MAX_BURST_PARTICLES) {
          bursts.shift();
        }
        const angle = (Math.PI * 2 * i) / count + rand(-0.3, 0.3);
        const speed = rand(1.1, 2.7);
        const b = {
          x: cx + rand(-6, 6),
          y: cy + rand(-6, 6),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: rand(0.018, 0.032),
          rot: angle,
          tumble: rand(0, Math.PI * 2),
          kind: "spark",
          r: rand(1.6, 3.0),
          fill: "rgba(239, 68, 68, 0.78)",
          rgb: "239, 68, 68",
        };

        if (currentTheme === "washi") {
          b.kind = i % 3 === 0 ? "inkdrop" : "sakura";
          b.r = b.kind === "sakura" ? rand(4.0, 6.2) : rand(1.8, 3.4);
          b.fill = i % 2 === 0 ? "#f497aa" : "#f9c5d1";
          b.edge = "rgba(217, 30, 54, 0.55)";
          b.vy -= 0.45;
        } else if (currentTheme === "neomanga") {
          b.kind = "fleck";
          b.r = rand(5.5, 9.5);
          b.thick = rand(1.1, 1.9);
          b.fill = i % 2 === 0 ? "rgba(217, 30, 54, 0.78)" : "rgba(20, 20, 24, 0.72)";
        } else {
          const isCyan = i % 2 === 1;
          b.rgb = isCyan ? "0, 242, 254" : "239, 68, 68";
          b.fill = `rgba(${b.rgb}, 0.75)`;
        }
        bursts.push(b);
      }
    }

    function drawSakuraPetal(x, y, radius, rot, tumble, fill, edge, alpha) {
      const scaleY = Math.max(0.24, Math.abs(Math.cos(tumble)));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(1, scaleY);
      ctx.globalAlpha = alpha;

      // 5-lobed sakura blossom silhouette
      ctx.beginPath();
      const lobes = 5;
      for (let i = 0; i < lobes; i++) {
        const a0 = (i * Math.PI * 2) / lobes - Math.PI / 2;
        const aMid1 = a0 - 0.34;
        const aNotch = a0;
        const aMid2 = a0 + 0.34;
        const tipR = radius;
        const notchR = radius * 0.74;
        const innerR = radius * 0.22;

        if (i === 0) {
          ctx.moveTo(Math.cos(a0 - 0.48) * innerR, Math.sin(a0 - 0.48) * innerR);
        }
        ctx.quadraticCurveTo(
          Math.cos(aMid1) * (tipR * 1.08),
          Math.sin(aMid1) * (tipR * 1.08),
          Math.cos(aNotch) * notchR,
          Math.sin(aNotch) * notchR
        );
        ctx.quadraticCurveTo(
          Math.cos(aMid2) * (tipR * 1.08),
          Math.sin(aMid2) * (tipR * 1.08),
          Math.cos(a0 + 0.48) * innerR,
          Math.sin(a0 + 0.48) * innerR
        );
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = edge;
      ctx.stroke();

      // Tiny crimson stamen center
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.8, radius * 0.16), 0, Math.PI * 2);
      ctx.fillStyle = "#d91e36";
      ctx.fill();

      ctx.restore();
    }

    function drawFleck(x, y, len, thick, angle, fill, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      if (alpha !== undefined) ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(0, -thick);
      ctx.lineTo(len, 0);
      ctx.lineTo(0, thick);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    }

    function drawObsidianSpark(x, y, r, rgb, alpha) {
      // Simulated dual-circle radial alpha halo (no shadowBlur cost)
      ctx.beginPath();
      ctx.arc(x, y, r * 2.7, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.22).toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, r * 1.55, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.42).toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    function drawInkDrop(x, y, r, alpha) {
      ctx.beginPath();
      ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(20, 20, 24, ${(alpha * 0.28).toFixed(3)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(20, 20, 24, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    function clearCanvas() {
      ctx.clearRect(0, 0, width, height);
    }

    function shouldRun() {
      return (
        !destroyed &&
        !reduced &&
        !document.hidden &&
        !document.body.classList.contains("fx-clean")
      );
    }

    function stopLoop(shouldClear) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (shouldClear) clearCanvas();
    }

    function startLoop() {
      if (rafId !== null || !shouldRun()) return;
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function syncRunState() {
      if (shouldRun()) {
        startLoop();
      } else {
        stopLoop(reduced || document.body.classList.contains("fx-clean"));
      }
    }

    function tick(now) {
      rafId = null;
      if (!shouldRun()) {
        if (reduced || document.body.classList.contains("fx-clean")) {
          clearCanvas();
        }
        return;
      }

      const dt = Math.min(Math.max((now - lastNow) / 16.667, 0.1), 2.5);
      lastNow = now;
      elapsed += dt * 0.016667;

      let impulseForce = 0;
      if (impulseRemaining > 0) {
        const progress = Math.max(0, Math.min(1, impulseRemaining / 1.2));
        impulseForce = Math.sin(progress * Math.PI) * 0.14;
        impulseRemaining = Math.max(0, impulseRemaining - dt * 0.016667);
      }

      const decay = Math.pow(0.92, dt);
      const maxLinkDist = linkDistance();
      const pointerActive = !coarse && mouse.active;
      const len = particles.length;

      clearCanvas();

      // Update positions & pointer interactions
      for (let i = 0; i < len; i++) {
        const p = particles[i];

        if (impulseForce > 0) {
          if (currentTheme === "washi") {
            p.evx += impulseSign * impulseForce * 1.15 * dt;
            p.evy += Math.sin(elapsed * 3 + p.phase) * impulseForce * 0.35 * dt;
          } else {
            p.evx += Math.cos(p.phase + elapsed * 2) * impulseForce * dt;
            p.evy += Math.sin(p.phase + elapsed * 2) * impulseForce * dt;
          }
        }

        if (currentTheme === "washi" && p.kind === "sakura") {
          const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
          p.x += (p.vx + sway + p.evx) * dt;
          p.y += (p.vy + p.evy) * dt;
          p.tumble += p.tumbleSpeed * dt;
          p.rot += p.rotSpeed * dt;
        } else if (currentTheme === "washi") {
          const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
          p.x += (p.vx + sway + p.evx) * dt;
          p.y += (p.vy + p.evy) * dt;
        } else {
          p.x += (p.vx + p.evx) * dt;
          p.y += (p.vy + p.evy) * dt;
        }

        p.evx *= decay;
        p.evy *= decay;

        // Desktop cursor interaction per theme
        if (pointerActive) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const md = Math.hypot(dx, dy);

          if (currentTheme === "washi" && md > 1 && md < 120) {
            const gust = (1 - md / 120) * 0.22 * dt;
            p.evx -= (dx / md) * gust;
            p.evy -= (dy / md) * gust * 0.7;
          } else if (currentTheme === "neomanga" && md > 4 && md < 130) {
            const pull = (1 - md / 130) * 0.08 * dt;
            p.evx += (dx / md) * pull;
            p.evy += (dy / md) * pull;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(217, 30, 54, ${((1 - md / 130) * 0.24).toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          } else if (currentTheme === "obsidian" && md < 145) {
            const factor = 1 - md / 145;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle =
              p.toneType === "cyan"
                ? `rgba(0, 242, 254, ${(factor * 0.28).toFixed(3)})`
                : `rgba(239, 68, 68, ${(factor * 0.34).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Seamless viewport wrap
        if (p.x < -WRAP_MARGIN) p.x = width + WRAP_MARGIN;
        else if (p.x > width + WRAP_MARGIN) p.x = -WRAP_MARGIN;
        if (p.y < -WRAP_MARGIN) p.y = height + WRAP_MARGIN;
        else if (p.y > height + WRAP_MARGIN) p.y = -WRAP_MARGIN;
      }

      // Draw inter-particle connections (obsidian constellation & neomanga ink-threads)
      if (currentTheme === "obsidian" || currentTheme === "neomanga") {
        for (let i = 0; i < len; i++) {
          const p = particles[i];
          for (let j = i + 1; j < len; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < maxLinkDist) {
              const ratio = 1 - dist / maxLinkDist;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              if (currentTheme === "neomanga") {
                ctx.strokeStyle = `rgba(217, 30, 54, ${(ratio * 0.14).toFixed(3)})`;
                ctx.lineWidth = 0.65;
              } else {
                ctx.strokeStyle = `rgba(225, 232, 248, ${(ratio * 0.12).toFixed(3)})`;
                ctx.lineWidth = 0.6;
              }
              ctx.stroke();
            }
          }
        }
      }

      // Draw particles
      for (let i = 0; i < len; i++) {
        const p = particles[i];
        if (currentTheme === "washi") {
          if (p.kind === "sakura") {
            drawSakuraPetal(p.x, p.y, p.r, p.rot, p.tumble, p.fill, p.edge, p.alpha);
          } else {
            drawInkDrop(p.x, p.y, p.r, p.inkAlpha);
          }
        } else if (currentTheme === "neomanga") {
          if (p.kind === "fleck") {
            const angle = Math.atan2(p.vy + p.evy, p.vx + p.evx);
            drawFleck(p.x, p.y, p.r, p.thick, angle, p.fill);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.fill;
            ctx.fill();
            ctx.lineWidth = 0.7;
            ctx.strokeStyle = p.outline;
            ctx.stroke();
          }
        } else {
          const shimmer = 0.9 + 0.1 * Math.sin(elapsed * 2.2 + p.phase);
          drawObsidianSpark(p.x, p.y, p.r, p.rgb, p.alpha * shimmer);
        }
      }

      // Update & draw transient burst particles (tap pulse / dsa:vex-react)
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.95, dt);
        b.vy *= Math.pow(0.95, dt);
        b.tumble += 0.08 * dt;
        b.rot += 0.04 * dt;
        b.life -= b.decay * dt;

        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        if (b.kind === "sakura") {
          drawSakuraPetal(b.x, b.y, b.r, b.rot, b.tumble, b.fill, b.edge, b.life * 0.85);
        } else if (b.kind === "inkdrop") {
          drawInkDrop(b.x, b.y, b.r, b.life * 0.32);
        } else if (b.kind === "fleck") {
          drawFleck(b.x, b.y, b.r, b.thick, Math.atan2(b.vy, b.vx), b.fill, b.life);
        } else {
          drawObsidianSpark(b.x, b.y, b.r, b.rgb, b.life * 0.82);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    // --- Event Listeners & Observers ---
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        if (!destroyed) resizeCanvas();
      }, 90);
    };

    const onPointerMove = (e) => {
      if (coarse) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const onPointerLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const onPointerDown = (e) => {
      if (typeof e.clientX !== "number" || typeof e.clientY !== "number") return;
      emitBurst(e.clientX, e.clientY, 6);
    };

    const onVisibilityChange = () => {
      syncRunState();
    };

    const onThemeChange = (e) => {
      const next = e?.detail?.theme;
      const resolved = VALID_THEMES.has(next) ? next : getTheme();
      if (resolved !== currentTheme) {
        reskinParticles(resolved);
      }
    };

    const onEnergyEvent = () => {
      triggerImpulse(1.2);
    };

    const onVexReact = () => {
      const vexStage = document.getElementById("vex-stage");
      if (!vexStage) return;
      const rect = vexStage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      emitBurst(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 10);
    };

    const onFxToggleClick = (e) => {
      if (e.target?.closest?.("[data-fx-toggle]")) {
        queueMicrotask(syncRunState);
      }
    };

    let bodyObserver = null;
    let htmlObserver = null;

    if (typeof MutationObserver !== "undefined") {
      bodyObserver = new MutationObserver(() => syncRunState());
      bodyObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });

      htmlObserver = new MutationObserver(() => {
        const next = getTheme();
        if (next !== currentTheme) {
          reskinParticles(next);
        }
      });
      htmlObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }

    const motionMq = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    const onMotionChange = () => {
      reduced = prefersReducedMotion();
      syncRunState();
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onPointerLeave, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("dsa:theme-change", onThemeChange);
    window.addEventListener("dsa:banners-shuffle", onEnergyEvent);
    window.addEventListener("dsa:bg-change", onEnergyEvent);
    window.addEventListener("dsa:vex-react", onVexReact);
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("click", onFxToggleClick, { passive: true });

    if (motionMq?.addEventListener) {
      motionMq.addEventListener("change", onMotionChange);
    }

    function cleanup() {
      if (destroyed) return;
      destroyed = true;
      stopLoop(false);
      if (resizeTimer) clearTimeout(resizeTimer);
      bodyObserver?.disconnect();
      htmlObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("dsa:theme-change", onThemeChange);
      window.removeEventListener("dsa:banners-shuffle", onEnergyEvent);
      window.removeEventListener("dsa:bg-change", onEnergyEvent);
      window.removeEventListener("dsa:vex-react", onVexReact);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("click", onFxToggleClick);
      if (motionMq?.removeEventListener) {
        motionMq.removeEventListener("change", onMotionChange);
      }
    }

    window.addEventListener("pagehide", cleanup);
    window.addEventListener("beforeunload", cleanup);

    // Initialize backing store & particles
    resizeCanvas();

    if (reduced) {
      clearCanvas();
      return;
    }

    syncRunState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

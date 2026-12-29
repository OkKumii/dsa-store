/* ==========================================================================
   DsA Store v2.5 // Home Portal Interactions (Interactive Vex Quotes)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const quoteEl = document.getElementById("vex-quote-text");
  const quoteBtn = document.getElementById("vex-quote-btn");
  const vexTarget = document.getElementById("vex-click-target");

  const VEX_QUOTES = [
    "«Йоу! Залітай у каталог або тисни на мене — підкажу, де найжирніший мерч DsA!»",
    "«Паперову манґу не тримаємо, зате японські фігурки, картки TCG і хендмейд — чистий вогонь!»",
    "«Хочеш кастомний розпис худі чи маску Оні? Заглядай у вкладку “Майстерня”!»",
    "«Наша база — Київ, маркет-молл “Даринок” біля м. Лісова. Працюємо щодня з 10:00 до 20:00!»",
    "«Увійди через Telegram у Кабінет — збережеш Обране, замовлення й зможеш голосувати за нові дропи!»",
    "«Шукаєш партію в НРІ? Наш бро Кумі водить по різних сетингах — питай у чаті DsA!»",
    "«Заціни мій новий анімований манга-стікерпак — кнопка зі стікером прямо піді мною! 🖤»",
    "«Поки триває інвентаризація, свіжу наявність на полицях найшвидше уточнити в @magazindsa!»",
  ];

  let quoteIdx = 0;

  function cycleVexQuote() {
    if (!quoteEl) return;
    quoteIdx = (quoteIdx + 1) % VEX_QUOTES.length;
    quoteEl.textContent = VEX_QUOTES[quoteIdx];

    if (vexTarget) {
      vexTarget.classList.remove("is-spark");
      void vexTarget.offsetWidth;
      vexTarget.classList.add("is-spark");
      setTimeout(() => vexTarget.classList.remove("is-spark"), 340);
    }
  }

  quoteBtn?.addEventListener("click", cycleVexQuote);
  vexTarget?.addEventListener("click", cycleVexQuote);
});

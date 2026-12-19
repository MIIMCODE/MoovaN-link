/* ==========================================================================
   MOOVAN — social redirect configuration & interactions
   --------------------------------------------------------------------------
   ▸ CONFIGURATION — this is the single place to edit the channel links.
     Replace the values below if the channel addresses ever change;
     the buttons on the page pick them up automatically.
   ========================================================================== */

const RUBIKA_URL   = "https://rubika.ir/moovanclub"; // ← کانال مووان در روبیکا
const TELEGRAM_URL = "https://t.me/moovanclub";      // ← کانال مووان در تلگرام

/* --------------------------------------------------------------------------
   Applied once the DOM is ready. Safe to run on any page: each button is
   looked up by id and only updated when the configured value is a real
   http(s) URL, so a typo can never produce a broken destination.
--------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  applyLink('btn-rubika', RUBIKA_URL);
  applyLink('btn-telegram', TELEGRAM_URL);
  initPointerGlow();
});

function applyLink(elementId, url) {
  const el = document.getElementById(elementId);
  if (!el) return;
  if (typeof url === 'string' && /^https?:\/\//i.test(url.trim())) {
    el.href = url.trim();
  }
}

/* --------------------------------------------------------------------------
   Subtle warm highlight that follows the cursor across the card.
   Only enabled for fine pointers (mouse/trackpad) and skipped entirely when
   the visitor prefers reduced motion — touch devices never run it.
--------------------------------------------------------------------------- */
function initPointerGlow() {
  const card = document.getElementById('card');
  if (!card) return;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches || reducedMotion.matches) return;

  let frame = 0;
  let x = 50;
  let y = -12;

  card.addEventListener('pointermove', (event) => {
    const rect = card.getBoundingClientRect();
    x = ((event.clientX - rect.left) / rect.width) * 100;
    y = ((event.clientY - rect.top) / rect.height) * 100;

    if (frame) return;
    frame = requestAnimationFrame(() => {
      card.style.setProperty('--mx', x.toFixed(1) + '%');
      card.style.setProperty('--my', y.toFixed(1) + '%');
      frame = 0;
    });
  });
}

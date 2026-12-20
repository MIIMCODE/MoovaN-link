/* ==========================================================================
   MOOVAN — لینک‌بیوم مووان
   --------------------------------------------------------------------------
   ▸ CONFIGURATION — تنها جا برای تغییر لینک شبکه‌های اجتماعی.
     مقادیر زیر را عوض کنید؛ دکمه‌ها خودکار به‌روز می‌شوند.
     (لینک سروش‌پلاس مووان هنوز ثبت نشده — در صورت ساخت کانال،
      دکمه و آیکون آن را به index.html اضافه کنید.)
   ========================================================================== */

const TELEGRAM_URL = "https://t.me/moovanclub";            // ← کانال تلگرام مووان
const INSTAGRAM_URL = "https://www.instagram.com/moovantext/"; // ← صفحه اینستاگرام مووان
const RUBIKA_URL = "https://rubika.ir/moovanclub";         // ← کانال روبیکا مووان

/* --------------------------------------------------------------------------
   اعمال لینک‌ها + شروع افکت‌ها وقتی DOM آماده است.
--------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    applyLink('btn-telegram', TELEGRAM_URL);
    applyLink('btn-instagram', INSTAGRAM_URL);
    applyLink('btn-rubika', RUBIKA_URL);

    initClickBurst();
    initParticles();
});

/* فقط لینک‌های معتبر http(s) اعمال می‌شوند تا غلط تایپی لینک خراب نسازد */
function applyLink(elementId, url) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (typeof url === 'string' && /^https?:\/\//i.test(url.trim())) {
        el.href = url.trim();
    }
}

/* افکت کلیک — انفجار ستاره از محل کلیک (روی لینک‌ها و دکمه‌ها):
   ۱۰ ستاره در حلقه به بیرون پرتاب + یک ستاره درخشان وسط کلیک.
   با prefers-reduced-motion اصلاً فعال نمی‌شود. */
function initClickBurst() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) return;

    const STARS = 10;

    // نوع ورودیِ آخرین فشار — فقط کلیک موس تأخیر می‌خورد؛ لمس بومی می‌ماند
    let lastPointerType = null;
    document.addEventListener('pointerdown', (e) => {
        lastPointerType = e.pointerType;
    }, { capture: true, passive: true });

    document.addEventListener('click', (event) => {
        const el = event.target;
        const target = el && typeof el.closest === 'function' ? el.closest('a, button') : null;
        if (!target) return;

        let x = event.clientX;
        let y = event.clientY;
        if (event.detail === 0) {
            // فعال‌سازی با کیبورد (Enter/Space) — وسط المان
            const rect = target.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }

        const host = document.createElement('span');
        host.className = 'click-burst';
        host.style.setProperty('--bx', x + 'px');
        host.style.setProperty('--by', y + 'px');

        const core = document.createElement('i');
        core.className = 'burst-core';
        host.appendChild(core);

        for (let i = 0; i < STARS; i++) {
            const star = document.createElement('i');
            star.className = 'burst-star';
            const angle = (i * 360) / STARS + (Math.random() * 16 - 8);
            star.style.setProperty('--a', angle.toFixed(1) + 'deg');
            star.style.setProperty('--r0', (12 + Math.random() * 6).toFixed(1) + 'px');
            star.style.setProperty('--r1', (34 + Math.random() * 26).toFixed(1) + 'px');
            star.style.animationDelay = (Math.random() * 90).toFixed(0) + 'ms';
            host.appendChild(star);
        }

        document.body.appendChild(host);
        window.setTimeout(() => host.remove(), 950);

        /* لینک‌های _blank با کلیک سادهٔ موس (یا کیبورد روی دسکتاپ):
           تا پایان انفجار هیچ تبی ساخته نمی‌شود تا هیچ‌چیز نتواند
           فوکوس را بدزدد و ستاره‌ها حتماً دیده شوند؛ بعد لینک باز
           می‌شود. window.open داخل بازهٔ فعال بودن کاربر (۵ ثانیه
           پس از کلیک) اجرا می‌شود؛ اگر مسدود شد، لینک در همان تب
           باز می‌شود تا هرگز نشکند. کلیک با Ctrl/Cmd/Shift و لمس،
           رفتار بومی خودشان را دارند تا باز شدن مستقیم اپلیکیشن‌ها
           حفظ شود. */
        const viaMouse = lastPointerType === 'mouse';
        const viaKeyboard = event.detail === 0 &&
            window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const isPlainBlank = target.tagName === 'A' && target.target === '_blank' &&
            !event.ctrlKey && !event.metaKey && !event.shiftKey &&
            (viaMouse || viaKeyboard);
        if (isPlainBlank) {
            event.preventDefault();
            const url = target.href;
            window.setTimeout(() => {
                let win = null;
                try {
                    win = window.open(url, '_blank');
                } catch (err) {
                    win = null;
                }
                if (win) {
                    try { win.opener = null; } catch (err) { /* noop */ }
                } else {
                    // مسدود شد — در همان تب باز شود تا لینک از دست نرود
                    window.location.href = url;
                }
            }, 760);
        }
    });
}

/* ==========================================================================
   ۱) سیستم ذرات کانالیزه (Constellation Particle System)
   - ذرات کرمی با خط اتصال به هم (رنگ لوگوی مووان)
   - دفع ذرات از موس/لمس
   - خطوط مسی از ذرات نزدیک به نشانگر
   ========================================================================== */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function initParticles() {
    const canvas = document.getElementById('canvas-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = 0;
    let running = false;

    // موقعیت فعلی موس یا انگشت
    const pointer = { x: null, y: null, active: false };

    const PARTICLE_COUNT = 70;   // تعداد ذرات
    const LINK_DISTANCE = 100;   // فاصله اتصال بین ذرات
    const REPEL_RADIUS = 150;    // شعاع دفع از نشانگر
    const POINTER_LINK = 150;    // فاصله خطوط مسی به نشانگر

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2); // کارایی روی رتینا
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // برخورد با لبه‌ها
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            // دفع ذرات از نشانگر (موس یا انگشت)
            if (pointer.active && pointer.x !== null) {
                const dx = pointer.x - this.x;
                const dy = pointer.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < REPEL_RADIUS && distance > 0.01) {
                    const force = (REPEL_RADIUS - distance) / REPEL_RADIUS;
                    this.x -= (dx / distance) * force * 5;
                    this.y -= (dy / distance) * force * 5;
                }
            }
        }

        draw() {
            ctx.fillStyle = 'rgba(242, 230, 211, 0.5)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function buildParticles() {
        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
    }

    function drawScene() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].draw();

            // خط اتصال بین ذرات نزدیک (کانالیزه)
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < LINK_DISTANCE) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(242, 230, 211, ${1 - distance / LINK_DISTANCE})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }

            // خطوط مسی از ذرات نزدیک به نشانگر
            if (pointer.active && pointer.x !== null) {
                const dx = particles[i].x - pointer.x;
                const dy = particles[i].y - pointer.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < POINTER_LINK) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(192, 133, 82, ${1 - distance / POINTER_LINK})`;
                    ctx.lineWidth = 0.8;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(pointer.x, pointer.y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        for (const p of particles) p.update();
        drawScene();
        rafId = requestAnimationFrame(animate);
    }

    function start() {
        if (running || prefersReducedMotion.matches) return;
        running = true;
        rafId = requestAnimationFrame(animate);
    }

    function stop() {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
    }

    function renderStatic() {
        // حالت بدون انیمیشن (تنظیمات کاهش حرکت): یک قاب ثابت
        drawScene();
    }

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            resize();
            buildParticles();
            if (prefersReducedMotion.matches) renderStatic();
        }, 150);
    });

    // توقف انیمیشن وقتی تب مخفی است (صرفه‌جویی در باتری)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
    });

    prefersReducedMotion.addEventListener('change', () => {
        if (prefersReducedMotion.matches) {
            stop();
            renderStatic();
        } else {
            start();
        }
    });

    resize();
    buildParticles();
    if (prefersReducedMotion.matches) renderStatic();
    else start();
}


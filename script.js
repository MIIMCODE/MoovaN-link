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

    initParticles();
    initGlow();
    initTilt();
    initMagneticButtons();
});

/* فقط لینک‌های معتبر http(s) اعمال می‌شوند تا غلط تایپی لینک خراب نسازد */
function applyLink(elementId, url) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (typeof url === 'string' && /^https?:\/\//i.test(url.trim())) {
        el.href = url.trim();
    }
}

/* ==========================================================================
   ۱) سیستم ذرات کانالیزه (Constellation Particle System)
   - ذرات فیروزه‌ای با خط اتصال به هم
   - دفع ذرات از موس/لمس
   - خطوط قرمز از ذرات نزدیک به نشانگر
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
    const POINTER_LINK = 150;    // فاصله خطوط قرمز به نشانگر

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
            ctx.fillStyle = 'rgba(0, 242, 234, 0.5)';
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
                    ctx.strokeStyle = `rgba(0, 242, 234, ${1 - distance / LINK_DISTANCE})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }

            // خطوط قرمز از ذرات نزدیک به نشانگر
            if (pointer.active && pointer.x !== null) {
                const dx = particles[i].x - pointer.x;
                const dy = particles[i].y - pointer.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < POINTER_LINK) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(255, 0, 80, ${1 - distance / POINTER_LINK})`;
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

/* ==========================================================================
   ۲) لایه نورانی که موس/انگشت را دنبال می‌کند
   ========================================================================== */
function initGlow() {
    const glow = document.getElementById('glow');
    if (!glow) return;

    window.addEventListener('mousemove', (e) => {
        glow.style.transform = `translate(${e.clientX - 150}px, ${e.clientY - 150}px)`;
    }, { passive: true });

    window.addEventListener('mouseout', (e) => {
        // خروج موس از پنجره → بازگشت نور به وسط صفحه (مقدار پیش‌فرض CSS)
        if (!e.relatedTarget) glow.style.transform = '';
    });

    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            glow.style.transform =
                `translate(${e.touches[0].clientX - 150}px, ${e.touches[0].clientY - 150}px)`;
        }
    }, { passive: true });

    window.addEventListener('touchend', () => {
        glow.style.transform = ''; // بازگشت به وسط صفحه
    });
}

/* ==========================================================================
   ۳) افکت سه‌بعدی تیلت کارت (فقط دسکتاپ با موس)
   ========================================================================== */
function initTilt() {
    const card = document.getElementById('tilt-card');
    if (!card) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = prefersReducedMotion.matches;

    if (!finePointer.matches || reduced) return;

    document.addEventListener('mousemove', (e) => {
        const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
        const yAxis = (window.innerHeight / 2 - e.pageY) / 25;
        card.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    });

    document.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
}

/* ==========================================================================
   ۴) دکمه‌های مغناطیسی + فیدبک لمسی
   ========================================================================== */
function initMagneticButtons() {
    const buttons = document.querySelectorAll('.magnetic-btn');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    if (finePointer.matches && !prefersReducedMotion.matches) {
        buttons.forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px) scale(1.05)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0, 0) scale(1)';
            });
        });
    }

    // لرزش گوشی هنگام کلیک + اسکوییز کوتاه
    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            if (navigator.vibrate) navigator.vibrate(15);
            if (finePointer.matches && !prefersReducedMotion.matches) {
                btn.style.transform = 'translate(0, 0) scale(0.95)';
                setTimeout(() => { btn.style.transform = 'translate(0, 0) scale(1)'; }, 150);
            }
        });
    });
}

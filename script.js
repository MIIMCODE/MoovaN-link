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

/* صدای کلیک دکمه‌ها — فایل ضبط‌شدهٔ اسم کانال (مووان.wav) به‌صورت
   برش‌خورده و نرمال‌شده به MP3 سبک (۰٫۶ ثانیه، ~۸ کیلوبایت) تبدیل
   شده تا هنگام کلیک روی هر دکمهٔ شبکه‌های اجتماعی فوراً پخش شود.
   برای تعویض صدا، فایل را با همین نام/مسیر جایگزین کنید. */
const MOOVAN_VOICE_SRC = "assets/audio/moovan-voice.mp3";
const SOUND_ENABLED_KEY = "moovan:sound-enabled"; // ← انتخاب روشن/خاموش کاربر

/* --------------------------------------------------------------------------
   اعمال لینک‌ها + شروع افکت‌ها وقتی DOM آماده است.
--------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    applyLink('btn-telegram', TELEGRAM_URL);
    applyLink('btn-instagram', INSTAGRAM_URL);
    applyLink('btn-rubika', RUBIKA_URL);

    initClickBurst();
    initSiteJokes();
    initButtonSound();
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

/* افکت کلیک — انفجار اشعه از محل کلیک (روی کل سایت):
   ۸ اشعهٔ سفیدِ مساوی (کپی دقیق رفرنس ویدیویی): فلش مرکزی در لحظهٔ
   کلیک، سپس بیرون‌رفت و کوتاه‌شدن اشعه‌ها و محو در ~۳۳۰ms.
   با prefers-reduced-motion اصلاً فعال نمی‌شود. */
function initClickBurst() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) return;

    const RAYS = 8;

    // نوع ورودیِ آخرین فشار — فقط کلیک موس تأخیر می‌خورد؛ لمس بومی می‌ماند
    let lastPointerType = null;
    document.addEventListener('pointerdown', (e) => {
        lastPointerType = e.pointerType;
    }, { capture: true, passive: true });

    document.addEventListener('click', (event) => {
        const el = event.target;
        const target = el && typeof el.closest === 'function' ? el.closest('a, button') : null;

        let x = event.clientX;
        let y = event.clientY;
        if (event.detail === 0) {
            // فعال‌سازی با کیبورد (Enter/Space) — وسط المان یا وسط صفحه
            if (target) {
                const rect = target.getBoundingClientRect();
                x = rect.left + rect.width / 2;
                y = rect.top + rect.height / 2;
            } else {
                x = window.innerWidth / 2;
                y = window.innerHeight / 2;
            }
        }

        // انفجار اشعه‌ها روی هر کلیکی در سایت
        const host = document.createElement('span');
        host.className = 'click-burst';
        host.setAttribute('aria-hidden', 'true');
        host.style.setProperty('--bx', x + 'px');
        host.style.setProperty('--by', y + 'px');

        for (let i = 0; i < RAYS; i++) {
            const ray = document.createElement('i');
            ray.className = 'burst-ray';
            // ۸ اشعهٔ مساوی، دقیقاً مثل رفرنس — بدون تصادفی‌بودن
            ray.style.setProperty('--a', (i * (360 / RAYS)).toFixed(1) + 'deg');
            host.appendChild(ray);
        }

        document.body.appendChild(host);
        window.setTimeout(() => host.remove(), 430);

        if (!target) return;

        /* لینک‌های _blank با کلیک سادهٔ موس (یا کیبورد روی دسکتاپ):
           تا پایان انفجار هیچ تبی ساخته نمی‌شود تا هیچ‌چیز نتواند
           فوکوس را بدزدد و افکت کلیک حتماً دیده شود؛ بعد لینک باز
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

/* دیالوگ‌های طنز — وقتی جز دکمه‌های اصلی روی سایت کلیک شود،
   یک جملهٔ فان تصادفی کنار همان نقطه نشان داده می‌شود.
   فقط transform/opacity؛ تک‌مثالی (کلیک بعدی قبلی را جایگزین می‌کند)؛
   با prefers-reduced-motion بدون انیمیشن نمایش داده می‌شود. */
function initSiteJokes() {
    const JOKES = [
        'اینجا چیزی نیست... فقط یه متن که میگه هیچی نیست!',
        'کلیکت خورد، ولی اینجا خبری نیست. دنبال چی می‌گشتی؟',
        'اینجا می‌تونست یه لینک باشه... ولی نبود!',
        'دکمه‌ها رو امتحان کن؛ اونا جواب میدن، ما نه!',
        'این نقطه از سایت هنوز شهرت پیدا نکرده!',
        'یه کلیک دیگه بزن، شاید سورپرایز باشه... نبود، نگفتم؟',
        'تو عاشق کلیک‌کردنه‌ای، ما عاشق دکمه‌ها. رابطه‌مون پیچیده‌ست!',
        'ببخشید، اینجا فقط دکمه‌ها کار می‌کنن؛ اونا مسئولیت‌پذیرن!',
        'شاید لینک بعدی... نه، باز همینجایی!',
        'خودت رو پیدا کن، اینجا که گم نشدی!',
        'این کلیک بابت هزینه‌های سایت بود، ممنون!',
        'صبر کن، دارم شوخیتو می‌فهمم... آفرین، فهمیدم!',
    ];

    let outTimer = null;
    let goneTimer = null;

    document.addEventListener('click', (event) => {
        const el = event.target;
        // روی دکمه/لینک‌ها دیالوگ نداریم — رفتار حرفه‌ای خودشان را دارند
        if (el && typeof el.closest === 'function' && el.closest('a, button')) return;

        const old = document.querySelector('.click-joke');
        if (old) old.remove();
        window.clearTimeout(outTimer);
        window.clearTimeout(goneTimer);

        const x = event.clientX || window.innerWidth / 2;
        const y = event.clientY || window.innerHeight / 2;

        const joke = document.createElement('span');
        joke.className = 'click-joke';
        joke.setAttribute('role', 'status');
        joke.textContent = JOKES[Math.floor(Math.random() * JOKES.length)];
        joke.style.setProperty('--jx', x + 'px');
        joke.style.setProperty('--jy', y + 'px');
        document.body.appendChild(joke);

        // جاگیری داخل دیدگاه (لبه‌ها را رعایت کن)
        const rect = joke.getBoundingClientRect();
        let left = x + 14;
        if (left + rect.width > window.innerWidth - 12) left = x - 14 - rect.width;
        if (left < 12) left = 12;
        let top = y + 18;
        if (top + rect.height > window.innerHeight - 12) top = y - 18 - rect.height;
        if (top < 12) top = 12;
        joke.style.setProperty('--jx', left + 'px');
        joke.style.setProperty('--jy', top + 'px');

        outTimer = window.setTimeout(() => {
            joke.classList.add('click-joke-out');
            goneTimer = window.setTimeout(() => joke.remove(), 300);
        }, 2600);
    });
}

/* صدای کلیک دکمه‌ها — کلیک روی هر دکمهٔ شبکه‌های اجتماعی، صدای
   اسم کانال را از همان لحظهٔ کلیک پخش می‌کند:
   - فقط داخل هندلر کلیک (فعّال‌سازی کاربر) — هرگز autoplay نمی‌شود.
   - کلیک دوباره از اول پخش می‌کند؛ هم‌زمانی دو پخش نداریم.
   - فایل از قبل preload شده، پس پخش بدون تأخیر شروع می‌شود.
   - خطای بارگذاری/پخش هرگز مانع باز شدن لینک نمی‌شود.
   - دکمهٔ شناور پایینِ صفحه صدا را خاموش/روشن می‌کند و انتخاب
     در localStorage می‌ماند. روی دکمهٔ در حال پخش، نشانگر موج
     (کلاس .is-playing) دیده می‌شود تا کاربر بفهمد صدا دارد می‌آید. */
function initButtonSound() {
    const audio = document.getElementById('moovan-voice');
    if (!audio) return;

    if (typeof MOOVAN_VOICE_SRC === 'string' && MOOVAN_VOICE_SRC &&
        audio.getAttribute('src') !== MOOVAN_VOICE_SRC) {
        audio.setAttribute('src', MOOVAN_VOICE_SRC);
    }
    audio.preload = 'auto';
    audio.volume = 1;

    let soundEnabled = true;
    try {
        soundEnabled = localStorage.getItem(SOUND_ENABLED_KEY) !== 'false';
    } catch (err) { /* حافظهٔ محلی در دسترس نیست — پیش‌فرض روشن */ }

    const toggle = document.getElementById('sound-toggle');
    const setSoundEnabled = (enabled, persist = true) => {
        soundEnabled = enabled;
        if (persist) {
            try { localStorage.setItem(SOUND_ENABLED_KEY, String(enabled)); } catch (err) { /* noop */ }
        }
        if (toggle) {
            toggle.classList.toggle('is-muted', !enabled);
            toggle.setAttribute('aria-pressed', String(enabled));
            toggle.setAttribute('aria-label', enabled
                ? 'صدای کلیک دکمه‌ها: روشن — برای خاموش کردن کلیک کنید'
                : 'صدای کلیک دکمه‌ها: خاموش — برای روشن کردن کلیک کنید');
        }
        if (!enabled) audio.pause();
    };
    if (toggle) {
        setSoundEnabled(soundEnabled, false); // فقط ظاهر دکمه، بدون نوشتن دوباره
        toggle.addEventListener('click', () => setSoundEnabled(!soundEnabled));
    }

    const buttons = Array.from(document.querySelectorAll('.social-btn'));
    const stopMarking = () => buttons.forEach((b) => b.classList.remove('is-playing'));
    audio.addEventListener('ended', stopMarking);
    audio.addEventListener('pause', stopMarking);
    audio.addEventListener('error', stopMarking);

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!soundEnabled) return;
            try {
                audio.currentTime = 0; // کلیک دوباره = از اول
                buttons.forEach((b) => b.classList.toggle('is-playing', b === btn));
                const playing = audio.play();
                if (playing && typeof playing.catch === 'function') {
                    playing.catch(stopMarking); // مسدود/ناموفق — فقط نشانگر را بردار
                }
            } catch (err) {
                stopMarking();
            }
        });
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


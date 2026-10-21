/* ============================================================
   SPICE GARDEN — MAIN JAVASCRIPT
   Handles all interactive functionality across all pages.
   ============================================================ */

'use strict';

/* ============================================================
   CONFIG
   ============================================================ */
const CONFIG = {
    headerScrollThreshold: 20,
    toastDuration: 3500,
    storageKeys: {
        favorites: 'sg_favorites',
        cart: 'sg_cart',
        newsletter: 'sg_newsletter'
    }
};

/* ============================================================
   UTILITIES
   ============================================================ */
const $  = (sel, parent = document) => parent.querySelector(sel);
const $$ = (sel, parent = document) => [...parent.querySelectorAll(sel)];

const storage = {
    get(key, fallback = null) {
        try {
            const v = localStorage.getItem(key);
            return v ? JSON.parse(v) : fallback;
        } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); }
        catch (e) { console.warn('Storage unavailable', e); }
    }
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(amount);

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
const Toast = (() => {
    let container = null;

    const ensure = () => {
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        return container;
    };

    const show = (message, type = 'success', duration = CONFIG.toastDuration) => {
        const el = document.createElement('div');
        el.className = `toast toast-${type}`;
        el.innerHTML = `
            <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close" aria-label="Close">×</button>
        `;
        ensure().appendChild(el);
        requestAnimationFrame(() => el.classList.add('toast-show'));

        const remove = () => {
            el.classList.remove('toast-show');
            setTimeout(() => el.remove(), 300);
        };
        el.querySelector('.toast-close').addEventListener('click', remove);
        setTimeout(remove, duration);
    };

    return {
        success: (m) => show(m, 'success'),
        error:   (m) => show(m, 'error'),
        info:    (m) => show(m, 'info')
    };
})();

/* ============================================================
   MOBILE MENU
   ============================================================ */
const MobileMenu = (() => {
    const init = () => {
        const toggle = $('#menuToggle');
        const nav    = $('#mainNav');
        if (!toggle || !nav) return;

        toggle.addEventListener('click', () => {
            const open = nav.classList.toggle('nav-open');
            toggle.classList.toggle('is-active', open);
            toggle.setAttribute('aria-expanded', String(open));
        });

        nav.addEventListener('click', (e) => {
            if (e.target.tagName === 'A') {
                nav.classList.remove('nav-open');
                toggle.classList.remove('is-active');
            }
        });

        document.addEventListener('click', (e) => {
            if (!nav.classList.contains('nav-open')) return;
            if (!nav.contains(e.target) && !toggle.contains(e.target)) {
                nav.classList.remove('nav-open');
                toggle.classList.remove('is-active');
            }
        });
    };
    return { init };
})();

/* ============================================================
   STICKY HEADER SHADOW
   ============================================================ */
const StickyHeader = (() => {
    const init = () => {
        const header = $('.header');
        if (!header) return;

        let ticking = false;
        const onScroll = () => {
            header.classList.toggle('scrolled', window.scrollY > CONFIG.headerScrollThreshold);
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => { onScroll(); ticking = false; });
                ticking = true;
            }
        }, { passive: true });

        onScroll();
    };
    return { init };
})();

/* ============================================================
   AUTO-ACTIVE NAV LINK
   ============================================================ */
const ActiveNav = (() => {
    const init = () => {
        const current = location.pathname.split('/').pop() || 'index.html';
        $$('.nav a').forEach(link => {
            const href = link.getAttribute('href');
            if (!href) return;
            const page = href.split('/').pop();
            link.classList.toggle('active', page === current);
        });
    };
    return { init };
})();

/* ============================================================
   MENU FILTER TABS (menu.html)
   ============================================================ */
const MenuFilter = (() => {
    const init = () => {
        const tabs   = $$('.menu-tabs button');
        const blocks = $$('.menu-block');
        if (!tabs.length || !blocks.length) return;

        const tabMap = {
            'all': 'all',
            'starters': 'starters',
            'main course': 'main-course',
            'from the oven': 'from-the-oven',
            'desserts': 'desserts',
            'beverages': 'desserts'
        };

        blocks.forEach(block => {
            const heading = block.querySelector('h3');
            if (!heading) return;
            const text = (heading.childNodes[0]?.textContent || '').trim().toLowerCase();
            let cat = 'all';
            if (text.includes('starter') || text.includes('appetiser')) cat = 'starters';
            else if (text.includes('main'))                              cat = 'main-course';
            else if (text.includes('oven'))                              cat = 'from-the-oven';
            else if (text.includes('dessert') || text.includes('beverage')) cat = 'desserts';
            block.dataset.category = cat;
        });

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                const label    = tab.textContent.trim().toLowerCase();
                const category = tabMap[label] || 'all';

                blocks.forEach(block => {
                    const show = category === 'all' || block.dataset.category === category;
                    block.style.display = show ? '' : 'none';
                    if (show) {
                        block.style.animation = 'fadeUp 0.5s ease both';
                        setTimeout(() => block.style.animation = '', 500);
                    }
                });
            });
        });
    };
    return { init };
})();

/* ============================================================
   FAQ ACCORDION
   ============================================================ */
const Faq = (() => {
    const init = () => {
        const items = $$('.faq-item');
        if (!items.length) return;

        items.forEach(item => {
            const btn = item.querySelector('.faq-q');
            if (!btn) return;

            btn.addEventListener('click', () => {
                const wasOpen = item.classList.contains('open');
                items.forEach(i => i.classList.remove('open'));
                if (!wasOpen) item.classList.add('open');
            });
        });
    };
    return { init };
})();

/* ============================================================
   FAVORITES (Heart buttons)
   ============================================================ */
const Favorites = (() => {
    const KEY = CONFIG.storageKeys.favorites;
    const list = () => storage.get(KEY, []);
    const save = (arr) => storage.set(KEY, arr);
    const has  = (name) => list().includes(name);

    const toggle = (name) => {
        const arr = list();
        const idx = arr.indexOf(name);
        if (idx > -1) { arr.splice(idx, 1); save(arr); return false; }
        arr.push(name); save(arr); return true;
    };

    const init = () => {
        $$('.dish-card').forEach(card => {
            const btn   = card.querySelector('.dish-fav');
            const title = card.querySelector('h3')?.textContent.trim();
            if (!btn || !title) return;

            if (has(title)) {
                btn.textContent = '♥';
                btn.classList.add('is-favorite');
            }

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const added = toggle(title);
                btn.textContent = added ? '♥' : '♡';
                btn.classList.toggle('is-favorite', added);
                Toast.success(added ? `Added "${title}" to favorites` : `Removed "${title}" from favorites`);
            });
        });
    };
    return { init };
})();

/* ============================================================
   ORDERS (Add to cart)
   ============================================================ */
const Orders = (() => {
    const KEY = CONFIG.storageKeys.cart;
    const getCart = () => storage.get(KEY, []);

    const addToCart = (name, price) => {
        const cart = getCart();
        const found = cart.find(i => i.name === name);
        if (found) found.qty += 1;
        else cart.push({ name, price, qty: 1 });
        storage.set(KEY, cart);
    };

    const init = () => {
        $$('.dish-card').forEach(card => {
            const btn = card.querySelector('.dish-order');
            if (!btn) return;

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const title = card.querySelector('h3')?.textContent.trim();
                const priceText = card.querySelector('.dish-price')?.textContent || '';
                const price = parseInt(priceText.replace(/[^\d]/g, ''), 10) || 0;
                if (!title) return;

                addToCart(title, price);
                Toast.success(`Added "${title}" to your order — ${formatCurrency(price)}`);
            });
        });
    };
    return { init };
})();

/* ============================================================
   NEWSLETTER
   ============================================================ */
const Newsletter = (() => {
    const init = () => {
        $$('.newsletter-form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = form.querySelector('input[type="email"]');
                const email = input?.value.trim();

                if (!email || !isValidEmail(email)) {
                    Toast.error('Please enter a valid email address.');
                    input?.focus();
                    return;
                }

                const subs = storage.get(CONFIG.storageKeys.newsletter, []);
                if (!subs.includes(email)) subs.push(email);
                storage.set(CONFIG.storageKeys.newsletter, subs);

                Toast.success('Thank you for subscribing! 🎉');
                form.reset();
            });
        });
    };
    return { init };
})();

/* ============================================================
   RESERVATION FORM
   ============================================================ */
const Reservation = (() => {
    const setMinDate = (input) => {
        const today = new Date();
        const iso = today.toISOString().split('T')[0];
        input.min = iso;
    };

    const init = () => {
        const form = $('.reservation-form form');
        if (!form) return;

        const dateInput = form.querySelector('#date');
        if (dateInput) setMinDate(dateInput);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(form).entries());

            if (!data.name || data.name.trim().length < 2) {
                Toast.error('Please enter your full name.');
                form.querySelector('#name')?.focus();
                return;
            }
            const digits = (data.phone || '').replace(/\D/g, '');
            if (digits.length < 10) {
                Toast.error('Please enter a valid 10-digit phone number.');
                form.querySelector('#phone')?.focus();
                return;
            }
            if (!data.date) { Toast.error('Please select a reservation date.'); return; }
            if (!data.time) { Toast.error('Please select a reservation time.'); return; }

            Toast.success(`Reservation confirmed for ${data.name} on ${data.date} at ${data.time}. We'll call to confirm shortly!`);
            form.reset();
            if (dateInput) setMinDate(dateInput);
        });
    };
    return { init };
})();

/* ============================================================
   CONTACT FORM
   ============================================================ */
const ContactForm = (() => {
    const init = () => {
        const form = $('.contact-form-card form');
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name    = form.querySelector('#cname')?.value.trim();
            const email   = form.querySelector('#cemail')?.value.trim();
            const message = form.querySelector('#message')?.value.trim();

            if (!name || name.length < 2) {
                Toast.error('Please enter your full name.');
                form.querySelector('#cname')?.focus();
                return;
            }
            if (!email || !isValidEmail(email)) {
                Toast.error('Please enter a valid email address.');
                form.querySelector('#cemail')?.focus();
                return;
            }
            if (!message || message.length < 10) {
                Toast.error('Please write a message (at least 10 characters).');
                form.querySelector('#message')?.focus();
                return;
            }

            Toast.success('Message sent! Our team will get back within 24 hours.');
            form.reset();
        });
    };
    return { init };
})();

/* ============================================================
   GALLERY LIGHTBOX
   ============================================================ */
const Lightbox = (() => {
    let overlay = null;
    let images  = [];
    let current = 0;

    const build = () => {
        overlay = document.createElement('div');
        overlay.className = 'lightbox';
        overlay.innerHTML = `
            <button class="lightbox-close" aria-label="Close">×</button>
            <button class="lightbox-prev" aria-label="Previous">‹</button>
            <img class="lightbox-img" src="" alt="Preview">
            <button class="lightbox-next" aria-label="Next">›</button>
            <div class="lightbox-counter"></div>
        `;
        document.body.appendChild(overlay);

        overlay.querySelector('.lightbox-close').addEventListener('click', close);
        overlay.querySelector('.lightbox-prev').addEventListener('click', () => nav(-1));
        overlay.querySelector('.lightbox-next').addEventListener('click', () => nav(1));
        overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

        document.addEventListener('keydown', (e) => {
            if (!overlay.classList.contains('lightbox-open')) return;
            if (e.key === 'Escape')     close();
            if (e.key === 'ArrowLeft')  nav(-1);
            if (e.key === 'ArrowRight') nav(1);
        });
    };

    const show = (i) => {
        current = (i + images.length) % images.length;
        const img = overlay.querySelector('.lightbox-img');
        img.src = images[current].src;
        img.alt = images[current].alt;
        overlay.querySelector('.lightbox-counter').textContent =
            `${current + 1} / ${images.length}`;
    };

    const nav   = (dir) => show(current + dir);
    const open  = (i) => { if (!overlay) build(); show(i); overlay.classList.add('lightbox-open'); document.body.style.overflow = 'hidden'; };
    const close = () => { if (!overlay) return; overlay.classList.remove('lightbox-open'); document.body.style.overflow = ''; };

    const init = () => {
        const items = $$('.gallery-item');
        if (!items.length) return;

        images = items.map(item => {
            const img = item.querySelector('img');
            return { src: img?.src || '', alt: img?.alt || '' };
        });

        items.forEach((item, i) => item.addEventListener('click', () => open(i)));
    };

    return { init };
})();

/* ============================================================
   SCROLL REVEAL ANIMATIONS
   ============================================================ */
const ScrollReveal = (() => {
    const init = () => {
        if (!('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

        const vh = window.innerHeight;
        const targets = $$('.dish-card, .testimonial-card, .team-card, .value-card, .gallery-item, .info-strip-card, .menu-block, .feature-item, .about-grid');

        targets.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top > vh * 0.88) {
                el.classList.add('reveal');
                observer.observe(el);
            }
        });
    };
    return { init };
})();

/* ============================================================
   BACK TO TOP
   ============================================================ */
const BackToTop = (() => {
    const init = () => {
        const btn = $('.back-top');
        if (!btn) return;

        let ticking = false;
        const onScroll = () => btn.classList.toggle('visible', window.scrollY > 400);

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => { onScroll(); ticking = false; });
                ticking = true;
            }
        }, { passive: true });

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        onScroll();
    };
    return { init };
})();

/* ============================================================
   PAGE TRANSITION — Gold Circle Expansion (Premium)
   Includes: sparkle burst, rotating taglines, progress counter,
             random palettes, pulsing rings.
   ============================================================ */
const PageTransition = (() => {
    const KEY         = 'sg_page_transition';
    const COVER_TIME  = 1400;   // must match CSS .pt-circle transition
    const REVEAL_TIME = 1200;   // must match CSS .revealing animation

    const PALETTES = [
        ['#f5dd82', '#e6c65c', '#c9a227', '#a8851b'], // classic gold
        ['#f9c6c9', '#e79ca1', '#c9636a', '#9c444b'], // rose gold
        ['#f8d4a3', '#e8b571', '#c98439', '#a36522'], // copper
        ['#fbe8a6', '#f0c95a', '#d4a017', '#a87d0f'], // honey
        ['#f4c9a8', '#e9a684', '#c97545', '#9a5228']  // terracotta
    ];

    const TAGLINES = [
        'Plating your experience...',
        'Warming up the tandoor...',
        'Sourcing fresh spices...',
        'Prepping the kitchen...',
        'Setting your table...',
        'Heating the stone oven...',
        'Garnishing the last dish...',
        'Chopping fresh herbs...'
    ];

    let overlay    = null;
    let circle     = null;
    let tagTimer   = null;
    let counterRAF = null;

    /* -------- Build overlay once -------- */
    const build = () => {
        if (overlay) return;
        overlay = document.createElement('div');
        overlay.className = 'page-transition';
        overlay.innerHTML = `
            <div class="pt-circle"></div>
            <div class="pt-content">
                <div class="pt-mark">SG</div>
                <span class="pt-name">Spice Garden</span>
                <span class="pt-tagline"></span>
                <div class="pt-bar"><span></span></div>
                <span class="pt-percent">0%</span>
            </div>
        `;
        document.body.appendChild(overlay);
        circle = overlay.querySelector('.pt-circle');
    };

    /* -------- Random color palette -------- */
    const setPalette = () => {
        const p = PALETTES[Math.floor(Math.random() * PALETTES.length)];
        circle.style.background = `radial-gradient(circle at 30% 30%,
            ${p[0]} 0%, ${p[1]} 30%, ${p[2]} 65%, ${p[3]} 100%)`;
    };

    /* -------- Sparkle burst from click point -------- */
    const burstSparks = (x, y) => {
        const count = 28;
        for (let i = 0; i < count; i++) {
            const spark = document.createElement('span');
            spark.className = 'pt-spark';
            const angle    = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
            const distance = 60 + Math.random() * 160;
            const size     = 4 + Math.random() * 7;
            spark.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
            spark.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
            spark.style.left = `${x}px`;
            spark.style.top  = `${y}px`;
            spark.style.width  = `${size}px`;
            spark.style.height = `${size}px`;
            spark.style.animationDelay = `${Math.random() * 0.12}s`;
            overlay.appendChild(spark);
            setTimeout(() => spark.remove(), 1500);
        }
    };

    /* -------- Progress counter 0% → 100% -------- */
    const startCounter = (el, duration) => {
        const start = performance.now();
        const tick = (now) => {
            const t = Math.min((now - start) / duration, 1);
            el.textContent = Math.round(t * 100) + '%';
            if (t < 1) counterRAF = requestAnimationFrame(tick);
        };
        counterRAF = requestAnimationFrame(tick);
    };

    /* -------- Rotating taglines -------- */
    const rotateTaglines = (el, totalTime) => {
        let i = Math.floor(Math.random() * TAGLINES.length);
        el.textContent   = TAGLINES[i];
        el.style.opacity = '1';

        tagTimer = setInterval(() => {
            el.style.opacity = '0';
            setTimeout(() => {
                i = (i + 1) % TAGLINES.length;
                el.textContent   = TAGLINES[i];
                el.style.opacity = '1';
            }, 180);
        }, 550);

        setTimeout(() => clearInterval(tagTimer), totalTime);
    };

    /* -------- EXIT: expand gold circle from click point -------- */
    const cover = (href, x, y) => {
        build();

        setPalette();
        burstSparks(x, y);

        circle.style.left = x + 'px';
        circle.style.top  = y + 'px';

        overlay.classList.remove('revealing');
        overlay.classList.add('active');
        void overlay.offsetWidth;
        overlay.classList.add('cover');

        const tagEl = overlay.querySelector('.pt-tagline');
        const pctEl = overlay.querySelector('.pt-percent');
        rotateTaglines(tagEl, COVER_TIME);
        startCounter(pctEl, COVER_TIME);

        sessionStorage.setItem(KEY, '1');

        setTimeout(() => {
            window.location.href = href;
        }, COVER_TIME + 50);
    };

    /* -------- ENTER: overlay fades out to reveal page -------- */
    const reveal = () => {
        build();

        overlay.classList.add('no-transition', 'active', 'cover');
        circle.style.left = '50%';
        circle.style.top  = '50%';

        const tagEl = overlay.querySelector('.pt-tagline');
        const pctEl = overlay.querySelector('.pt-percent');
        tagEl.textContent   = TAGLINES[Math.floor(Math.random() * TAGLINES.length)];
        tagEl.style.opacity = '1';
        pctEl.textContent   = '100%';

        document.documentElement.classList.remove('pre-transition');
        void overlay.offsetWidth;

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                overlay.classList.remove('no-transition');
                overlay.classList.add('revealing');

                setTimeout(() => {
                    overlay.classList.remove('active', 'cover', 'revealing');
                    circle.style.left = '';
                    circle.style.top  = '';
                    tagEl.textContent = '';
                }, REVEAL_TIME + 100);
            });
        });
    };

    /* -------- Eligibility check -------- */
    const isEligible = (link, event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return false;
        if (event.button !== undefined && event.button !== 0) return false;
        if (link.target === '_blank') return false;
        if (link.hasAttribute('download')) return false;

        const href = link.getAttribute('href');
        if (!href) return false;

        if (href.startsWith('#') || href.startsWith('mailto:') ||
            href.startsWith('tel:') || href.startsWith('javascript:')) return false;
        if (/^https?:\/\//.test(href) && !href.startsWith(location.origin)) return false;
        if (/^\/\//.test(href)) return false;

        const currentPage = location.pathname.split('/').pop() || 'index.html';
        const targetPage  = href.split('#')[0].split('?')[0].split('/').pop() || 'index.html';
        if (targetPage === currentPage && !href.includes('#')) return false;

        return true;
    };

    /* -------- Setup -------- */
    const setup = () => {
        const fromTransition = document.documentElement.classList.contains('pre-transition');
        sessionStorage.removeItem(KEY);

        if (fromTransition) reveal();

        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;
            if (!isEligible(link, e)) return;
            e.preventDefault();
            cover(link.getAttribute('href'), e.clientX, e.clientY);
        });

        window.addEventListener('pageshow', (e) => {
            if (e.persisted) {
                document.documentElement.classList.remove('pre-transition');
                sessionStorage.removeItem(KEY);
                if (overlay) {
                    overlay.classList.remove('active', 'cover', 'revealing', 'no-transition');
                }
            }
        });
    };

    const init = () => {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', setup);
        } else {
            setup();
        }
    };

    return { init };
})();

/* ============================================================
   BOOT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
    PageTransition.init();
    MobileMenu.init();
    StickyHeader.init();
    ActiveNav.init();
    MenuFilter.init();
    Faq.init();
    Favorites.init();
    Orders.init();
    Newsletter.init();
    Reservation.init();
    ContactForm.init();
    Lightbox.init();
    ScrollReveal.init();
    BackToTop.init();

    console.log(
        '%c Spice Garden ',
        'background:#c9a227;color:#fff;padding:4px 10px;border-radius:4px;font-weight:bold;',
        'JavaScript loaded ✓'
    );
});
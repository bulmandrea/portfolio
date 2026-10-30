(function () {
    var $ = function (s, r) { return (r || document).querySelector(s) }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* nav blur on scroll */
    var nav = $('#nav');
    function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 24) }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    /* smooth anchors + mobile menu */
    var burger = $('#burger'), mobile = $('#mobile');
    function setMenu(open) { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); mobile.classList.toggle('open', open) }
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true') });
    $$('[data-nav]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            var t = $(a.getAttribute('href'));
            if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) }
            setMenu(false);
        })
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false) });

    /* scroll spy */
    var links = $$('a.lk,.mobile a[data-nav]:not(.btn)');
    function setActive(id) { links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id) }) }
    if ('IntersectionObserver' in window) {
        var spy = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id) }) }, { rootMargin: '-45% 0px -50% 0px' });
        $$('[data-spy]').forEach(function (s) { spy.observe(s) });
    }
    setActive('inicio');

    /* accordion */
    $$('.row-btn').forEach(function (b) {
        b.addEventListener('click', function () {
            var row = b.parentElement, open = !row.classList.contains('open');
            row.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
        })
    });

    /* copy */
    $$('.copy').forEach(function (b) {
        b.addEventListener('click', function () {
            var txt = b.getAttribute('data-copy'), label = b.textContent;
            function done(ok) { b.textContent = ok ? 'Copiado' : 'Selecciona'; setTimeout(function () { b.textContent = label }, 1600) }
            function fallback() {
                var el = b.previousElementSibling;
                try { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r) } catch (e) { }
                done(false);
            }
            try { navigator.clipboard.writeText(txt).then(function () { done(true) }, fallback) } catch (e) { fallback() }
        })
    });

    /* theme switch */
    var themeToggle = $('#themeToggle');
    var root = document.documentElement;
    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        var light = theme === 'light';
        themeToggle.innerHTML = (light ? '☾ <span>Modo oscuro</span>' : '☀ <span>Modo claro</span>');
        themeToggle.setAttribute('aria-label', light ? 'Activar modo oscuro' : 'Activar modo claro');
        themeToggle.setAttribute('aria-pressed', light ? 'true' : 'false');
    }
    var savedTheme = null;
    try { savedTheme = localStorage.getItem('portfolio-theme'); } catch (e) { }
    applyTheme(savedTheme === 'light' ? 'light' : 'dark');
    themeToggle.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try { localStorage.setItem('portfolio-theme', next); } catch (e) { }
    });

    /* Canarias clock */
    var clock = $('#clock');
    function tick() { try { clock.textContent = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Atlantic/Canary' }).format(new Date()) } catch (e) { } }
    tick(); setInterval(tick, 30000);

    /* hero: drifting node network */
    var c = $('#net'), ctx = c.getContext('2d'), hero = c.parentElement;
    var w = 0, h = 0, dpr = 1, nodes = [], mx = -1e4, my = -1e4, raf = 0, visible = true;
    var LINK = 140, POINT = 190;
    function size() {
        dpr = Math.min(window.devicePixelRatio || 1, 2); w = hero.clientWidth; h = hero.clientHeight;
        c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.round(Math.min(72, Math.max(22, w * h / 20000)));
        nodes = []; for (var i = 0; i < n; i++)nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28, r: Math.random() * 1.3 + .7, hot: i % 9 === 0 });
        draw();
    }
    function draw() {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < nodes.length; i++) {
            var a = nodes[i];
            for (var j = i + 1; j < nodes.length; j++) {
                var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
                if (d < LINK) { ctx.strokeStyle = 'rgba(245,119,145,' + (0.22 * (1 - d / LINK)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke() }
            }
            var pdx = a.x - mx, pdy = a.y - my, pd = Math.sqrt(pdx * pdx + pdy * pdy);
            if (pd < POINT) { ctx.strokeStyle = 'rgba(245,119,145,' + (0.55 * (1 - pd / POINT)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke() }
        }
        for (var k = 0; k < nodes.length; k++) {
            var n = nodes[k];
            ctx.fillStyle = n.hot ? 'rgba(245,119,145,.95)' : 'rgba(245,119,145,.5)';
            ctx.beginPath(); ctx.arc(n.x, n.y, n.hot ? n.r + 1.2 : n.r, 0, 6.2832); ctx.fill();
            if (n.hot) { ctx.strokeStyle = 'rgba(245,119,145,.35)'; ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 6, 0, 6.2832); ctx.stroke() }
        }
    }
    function step() {
        for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i]; n.x += n.vx; n.y += n.vy;
            if (n.x < 0 || n.x > w) n.vx *= -1; if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        draw(); raf = visible ? requestAnimationFrame(step) : 0;
    }
    size();
    if ('ResizeObserver' in window) { new ResizeObserver(size).observe(hero) } else { window.addEventListener('resize', size) }
    if (!reduce) {
        hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top });
        hero.addEventListener('pointerleave', function () { mx = my = -1e4 });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(step) }).observe(hero);
        }
        raf = requestAnimationFrame(step);
    }
})();
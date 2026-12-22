/* =========================================
   CAFÉ MORI - Script
   ========================================= */
(() => {
  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const toTop = document.getElementById('toTop');
  const navLinks = document.querySelectorAll('.nav__link');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- スムーススクロール ---------- */
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const smoothScrollTo = (targetY, duration = 800) => {
    if (prefersReduced) {
      window.scrollTo(0, targetY);
      return;
    }
    const startY = window.scrollY;
    const diff = targetY - startY;
    let startTime = null;

    const step = (now) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      window.scrollTo(0, startY + diff * easeInOutCubic(progress));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      const target = id === '#' ? document.body : document.querySelector(id);
      if (!target) return;
      e.preventDefault();

      const offset = id === '#hero' ? 0 : header.offsetHeight;
      const y = target.getBoundingClientRect().top + window.scrollY - offset;
      smoothScrollTo(Math.max(y, 0));

      closeNav();
      history.pushState(null, '', id);
    });
  });

  /* ---------- モバイルナビ ---------- */
  const closeNav = () => {
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'メニューを開く');
  };

  navToggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  /* ---------- スクロール時のヘッダー / トップへ戻るボタン ---------- */
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 60);
    toTop.classList.toggle('is-visible', y > window.innerHeight * 0.6);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 現在のセクションをナビでハイライト ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-current', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- スクロールで要素をふわっと表示 ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  const observeReveal = (root = document) => {
    root.querySelectorAll('.reveal:not(.is-visible)').forEach((el, i) => {
      // 同じ親の中で少しずつ遅延させる
      el.style.transitionDelay = `${Math.min(i, 5) * 0.08}s`;
      revealObserver.observe(el);
    });
  };
  observeReveal();

  /* ---------- メニューのタブ切り替え ---------- */
  const tabs = document.querySelectorAll('.menu__tab');
  const panels = document.querySelectorAll('.menu__panel');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.tab;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panels.forEach((panel) => {
        const active = panel.id === `panel-${key}`;
        panel.classList.toggle('is-active', active);
        if (active) panel.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      });
    });
  });

  /* ---------- フッターの年 ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();

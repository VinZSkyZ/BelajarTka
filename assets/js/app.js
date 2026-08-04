// assets/js/app.js — interaksi & animasi untuk HOME (BelajarTKA)
// Dipakai: AOS, Typed.js, Swiper, VanillaTilt, GSAP (CDN di index.html)
// Pastikan file ini dilink di index.html seperti: <script src="assets/js/app.js"></script>

document.addEventListener('DOMContentLoaded', () => {
  // --- AOS init ---
  if (window.AOS) {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 120,
    });
  }

  // --- Typed.js headline ---
  try {
    const typedEl = document.getElementById('typed');
    if (typedEl && window.Typed) {
      const typed = new Typed('#typed', {
        strings: [
          'Siap untuk UTBK? Persiapkan dirimu dengan tenang.',
          'Belajar fokus, nyaman, dan terstruktur.',
          'Materi, quiz, dan tryout — semua ramah mata.'
        ],
        typeSpeed: 50,
        backSpeed: 28,
        backDelay: 2200,
        loop: true,
        smartBackspace: true,
      });
    }
  } catch (e) { console.warn(e); }

  // --- Dark mode toggle (persist via localStorage) ---
  const darkToggle = document.getElementById('darkToggle');
  const body = document.body;
  const THEME_KEY = 'bt_theme';

  function applyTheme(theme) {
    if (theme === 'dark') {
      body.classList.add('dark');
      darkToggle.textContent = '🌙';
    } else {
      body.classList.remove('dark');
      darkToggle.textContent = '🌗';
    }
  }

  // initial from localStorage or prefers-color-scheme
  let saved = localStorage.getItem(THEME_KEY);
  if (!saved) {
    saved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  applyTheme(saved);

  if (darkToggle) {
    darkToggle.addEventListener('click', () => {
      const next = body.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  // --- Navbar scroll behavior ---
  const navbar = document.getElementById('navbar');
  function onScrollNav() {
    if (window.scrollY > 40) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  // --- VanillaTilt init for elements with .tilt ---
  if (window.VanillaTilt) {
    const tilts = document.querySelectorAll('.tilt');
    VanillaTilt.init(tilts, {
      max: 6,
      speed: 350,
      glare: false,
      scale: 1.02,
      transition: true
    });
  }

  // --- Swiper (testimonials) ---
  try {
    if (window.Swiper) {
      // eslint-disable-next-line no-unused-vars
      const swiper = new Swiper('.swiper-container', {
        loop: true,
        autoplay: { delay: 3800, disableOnInteraction: false },
        slidesPerView: 1,
        spaceBetween: 18,
      });
    }
  } catch (e) { console.warn(e); }

  // --- Counters (animate when in viewport) ---
  const counters = document.querySelectorAll('.count');
  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target || el.textContent || '0', 10);
          countUp(el, target, 1200);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(c => counterObserver.observe(c));
  } else {
    // fallback: animate immediately
    counters.forEach(c => countUp(c, parseInt(c.dataset.target || '0', 10), 1200));
  }

  function countUp(el, target, duration) {
    const start = 0;
    const startTime = performance.now();
    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = easeOutCubic(progress);
      el.textContent = Math.floor(start + (target - start) * ease).toLocaleString('id-ID');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  // --- Flip countdown ---
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minsEl = document.getElementById('mins');
  const secsEl = document.getElementById('secs');

  // NOTE: ganti tanggal target sesuai jadwal UTBK/SNBP Anda (format ISO)
  let targetDate = new Date(localStorage.getItem('bt_utbk_target') || '2027-06-01T00:00:00');
  // jika stored value invalid, fallback ke +60 hari dari sekarang:
  if (isNaN(targetDate)) {
    targetDate = new Date(Date.now() + 60 * 24 * 3600 * 1000);
  }

  function updateCountdown() {
    const now = new Date();
    let diff = Math.max(0, targetDate - now);
    const days = Math.floor(diff / (24 * 3600 * 1000));
    diff -= days * 24 * 3600 * 1000;
    const hours = Math.floor(diff / (3600 * 1000));
    diff -= hours * 3600 * 1000;
    const mins = Math.floor(diff / (60 * 1000));
    diff -= mins * 60 * 1000;
    const secs = Math.floor(diff / 1000);

    flipTo(daysEl, pad(days));
    flipTo(hoursEl, pad(hours));
    flipTo(minsEl, pad(mins));
    flipTo(secsEl, pad(secs));
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function flipTo(el, value) {
    if (!el) return;
    if (el.textContent === value) return;
    el.textContent = value;
    const parent = el.closest('.flip');
    if (parent) {
      parent.classList.remove('flip-anim');
      // force reflow
      void parent.offsetWidth;
      parent.classList.add('flip-anim');
      setTimeout(() => parent.classList.remove('flip-anim'), 420);
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --- Parallax for hero background (subtle) ---
  const heroBg = document.querySelector('.hero-bg img');
  const heroSection = document.querySelector('.hero');
  if (heroBg && heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      // very subtle transform
      heroBg.style.transform = `translate3d(${px * 6}px, ${py * 6}px, 0) scale(1.05)`;
    });
    heroSection.addEventListener('mouseleave', () => {
      heroBg.style.transform = 'translate3d(0,0,0) scale(1.05)';
    });
  }

  // --- GSAP micro animations for floating particles (if GSAP available) ---
  try {
    if (window.gsap) {
      const leaves = document.querySelectorAll('.particles .leaf');
      leaves.forEach((leaf, i) => {
        gsap.to(leaf, {
          y: (i % 2 === 0 ? -8 : 10),
          rotation: (i % 2 === 0 ? -4 : 6),
          duration: 3 + i,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: i * 0.4
        });
      });
    }
  } catch (e) { console.warn(e); }

  // --- Button ripple microinteraction (simple) ---
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', (ev) => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const size = Math.max(rect.width, rect.height) * 1.2;
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${ev.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${ev.clientY - rect.top - size / 2}px`;
      ripple.style.background = 'rgba(135,169,107,0.12)';
      ripple.style.borderRadius = '50%';
      ripple.style.position = 'absolute';
      ripple.style.pointerEvents = 'none';
      ripple.style.transform = 'scale(0)';
      ripple.style.opacity = '0.9';
      ripple.style.transition = 'transform 550ms cubic-bezier(.2,.9,.2,1),opacity 550ms';
      btn.style.position = 'relative';
      btn.appendChild(ripple);
      requestAnimationFrame(() => ripple.style.transform = 'scale(1)');
      setTimeout(() => { ripple.style.opacity = '0'; }, 420);
      setTimeout(() => { ripple.remove(); }, 900);
    });
  });

  // --- Accessibility: simple focus outlines for keyboard users handled in CSS ---

  // END DOMContentLoaded
});

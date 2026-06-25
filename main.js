/**
 * Al Hijaz — Main JavaScript
 * Strict mode · No eval · No innerHTML · XSS-safe
 */

'use strict';

(function () {

  // ── CONSTANTS ──
  const SELECTORS = {
    header:    '.site-header',
    navToggle: '.nav-toggle',
    navMenu:   '.nav-menu',
    navLinks:  '.nav-link:not(.nav-link--cta)',
    reveals:   '.reveal',
    faqItems:  '.faq-question',
    footerYear: '#footer-year',
  };

  // ── HEADER SCROLL EFFECT ──
  function initScrollHeader() {
    const header = document.querySelector(SELECTORS.header);
    if (!header) return;

    const handler = () => {
      if (window.scrollY > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', handler, { passive: true });
    handler();
  }

  // ── MOBILE NAV TOGGLE ──
  function initMobileNav() {
    const toggle = document.querySelector(SELECTORS.navToggle);
    const menu   = document.querySelector(SELECTORS.navMenu);
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('is-open');
      menu.classList.toggle('is-open', !isOpen);
      toggle.setAttribute('aria-expanded', String(!isOpen));
      document.body.style.overflow = isOpen ? '' : 'hidden';
    });

    // Close on nav link click
    const links = menu.querySelectorAll('a');
    links.forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });
  }

  // ── SCROLL REVEAL ──
  function initScrollReveal() {
    const elements = document.querySelectorAll(SELECTORS.reveals);
    if (!elements.length) return;

    // Skip animation if user prefers reduced motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      elements.forEach((el) => el.classList.add('revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    // Stagger children within a parent
    elements.forEach((el, index) => {
      const delay = (index % 3) * 80;
      el.style.transitionDelay = `${delay}ms`;
      observer.observe(el);
    });
  }

  // ── FAQ ACCORDION ──
  function initFAQ() {
    const buttons = document.querySelectorAll(SELECTORS.faqItems);
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded   = btn.getAttribute('aria-expanded') === 'true';
        const targetId   = btn.getAttribute('aria-controls');
        const answer     = targetId ? document.getElementById(targetId) : null;
        if (!answer) return;

        // Collapse all others
        buttons.forEach((other) => {
          if (other !== btn) {
            const otherId = other.getAttribute('aria-controls');
            const otherPanel = otherId ? document.getElementById(otherId) : null;
            other.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        // Toggle current
        btn.setAttribute('aria-expanded', String(!expanded));
        answer.hidden = expanded;
      });
    });
  }

  // ── SMOOTH ANCHOR SCROLL ──
  function initSmoothScroll() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('a[href^="#"]');
      if (!target) return;

      const hash = target.getAttribute('href');
      if (!hash || hash === '#') return;

      const destination = document.querySelector(hash);
      if (!destination) return;

      e.preventDefault();

      const headerHeight = document.querySelector(SELECTORS.header)?.offsetHeight || 70;
      const top = destination.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({ top, behavior: 'smooth' });

      // Update URL without jump
      if (history.pushState) {
        history.pushState(null, '', hash);
      }
    });
  }

  // ── FOOTER YEAR ──
  function initFooterYear() {
    const el = document.getElementById('footer-year');
    if (el) {
      el.textContent = String(new Date().getFullYear());
    }
  }

  // ── ACTIVE NAV LINK ──
  function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const links    = document.querySelectorAll('.nav-link[href^="#"]');
    if (!sections.length || !links.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            links.forEach((link) => {
              const href = link.getAttribute('href');
              link.classList.toggle('nav-link--active', href === `#${id}`);
            });
          }
        });
      },
      { threshold: 0.4 }
    );

    sections.forEach((s) => observer.observe(s));
  }

  // ── INIT ALL ──
  function init() {
    initScrollHeader();
    initMobileNav();
    initScrollReveal();
    initFAQ();
    initSmoothScroll();
    initFooterYear();
    initActiveNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

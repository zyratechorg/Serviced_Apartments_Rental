/**
 * StayNest Signature Magnetic Word Navbar
 * - Airbnb-inspired clean layout with miniature custom SVG icons + plain-text labels
 * - Desktop popover for quick Theme, RTL/LTR, Home 1/2, and Guest Portal access
 * - GSAP cursor proximity magnetic attraction, neighbor micro-shift & preview image reveal
 * - Automatically disabled on touch devices, <= 1024px viewports, and reduced-motion.
 */

(function (window, document) {
  'use strict';

  function initMagneticNavbar() {
    const navbar = document.getElementById('snNavbar');
    const navList = document.getElementById('snMagNav');
    const links = Array.from(document.querySelectorAll('.mag-link'));
    const previewEl = document.getElementById('snMagPreview');
    const previewImg = document.getElementById('snMagPreviewImg');
    const previewLabel = document.getElementById('snMagPreviewLabel');
    const previewNum = document.getElementById('snMagPreviewNum');

    function onScroll() {
      if (!navbar) return;
      navbar.classList.toggle('is-scrolled', window.scrollY > 28);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Desktop right circular menu popover
    const desktopMenuBtn = document.getElementById('snDesktopMenuBtn');
    const desktopPopover = document.getElementById('snDesktopPopover');
    if (desktopMenuBtn && desktopPopover) {
      desktopMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = desktopPopover.classList.toggle('is-open');
        desktopMenuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!desktopPopover.contains(e.target) && !desktopMenuBtn.contains(e.target)) {
          desktopPopover.classList.remove('is-open');
          desktopMenuBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Mobile drawer controls (360px, 768px, 1024px)
    const hamburger = document.getElementById('snHamburger');
    const drawer = document.getElementById('snMobileDrawer');
    const drawerClose = document.getElementById('snDrawerClose');

    function toggleDrawer(open) {
      if (!drawer) return;
      const shouldOpen = typeof open === 'boolean' ? open : !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', shouldOpen);
      document.body.style.overflow = shouldOpen ? 'hidden' : '';
      if (hamburger) hamburger.setAttribute('aria-expanded', String(shouldOpen));
    }

    if (hamburger) hamburger.addEventListener('click', () => toggleDrawer(true));
    if (drawerClose) drawerClose.addEventListener('click', () => toggleDrawer(false));

    document.querySelectorAll('[data-drawer-submenu-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-drawer-submenu-btn');
        const submenu = document.getElementById(targetId);
        if (submenu) {
          const isOpen = submenu.classList.toggle('is-open');
          btn.setAttribute('aria-expanded', String(isOpen));
        }
      });
    });

    const homeWrap = document.querySelector('.sn-home-switch-wrap');
    if (homeWrap) {
      const homeTrigger = homeWrap.querySelector('.mag-link');
      if (homeTrigger) {
        homeTrigger.addEventListener('focus', () => homeWrap.classList.add('is-open'));
      }
      document.addEventListener('click', (e) => {
        if (!homeWrap.contains(e.target)) homeWrap.classList.remove('is-open');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        toggleDrawer(false);
        if (desktopPopover) desktopPopover.classList.remove('is-open');
      }
    });

    // GSAP Magnetic Word Interaction (Desktop non-touch only)
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchOrSmall = () =>
      window.innerWidth <= 1024 || window.matchMedia('(hover: none)').matches;

    if (!navList || !links.length || isReducedMotion || typeof window.gsap === 'undefined') {
      return;
    }

    const gsap = window.gsap;
    const DATA = window.StayNestData;

    function getPreviewImage(key) {
      if (!DATA || !DATA.MEDIA || !DATA.MEDIA.navPreviews) return '';
      return DATA.MEDIA.navPreviews[key] || DATA.MEDIA.navPreviews.home;
    }

    let activeHoverIndex = -1;

    navList.addEventListener('mousemove', (e) => {
      if (isTouchOrSmall()) return;

      const pointerX = e.clientX;
      const pointerY = e.clientY;

      if (previewEl && activeHoverIndex !== -1) {
        const clampedX = Math.min(Math.max(pointerX - 105, 16), window.innerWidth - 226);
        gsap.to(previewEl, {
          x: clampedX,
          y: 74,
          duration: 0.42,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      }

      links.forEach((link, idx) => {
        const rect = link.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = pointerX - centerX;
        const dy = pointerY - centerY;
        const dist = Math.hypot(dx, dy);
        const radius = 155;

        if (dist < radius) {
          const strength = 1 - dist / radius;
          const isPrimary = idx === activeHoverIndex;
          const maxShiftX = isPrimary ? 8 : 4;
          const maxShiftY = isPrimary ? 4 : 2;
          const moveX = (dx / radius) * maxShiftX * strength;
          const moveY = (dy / radius) * maxShiftY * strength;
          const targetScale = isPrimary ? 1.06 : 1 + 0.02 * strength;
          const targetOpacity = activeHoverIndex === -1 || isPrimary ? 1 : 0.72 + 0.28 * strength;

          gsap.to(link, {
            x: moveX,
            y: moveY,
            scale: targetScale,
            opacity: targetOpacity,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        } else {
          gsap.to(link, {
            x: 0,
            y: 0,
            scale: 1,
            opacity: activeHoverIndex === -1 ? 1 : 0.68,
            duration: 0.45,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        }
      });
    });

    links.forEach((link, idx) => {
      link.addEventListener('mouseenter', () => {
        if (isTouchOrSmall()) return;
        activeHoverIndex = idx;

        const key = link.getAttribute('data-nav-key') || 'home';
        const num = link.getAttribute('data-nav-num') || '01';
        const label = link.getAttribute('data-nav-title') || link.textContent.trim();

        if (previewEl && previewImg) {
          previewImg.src = getPreviewImage(key);
          previewImg.alt = label;
          if (previewLabel) previewLabel.textContent = label;
          if (previewNum) previewNum.textContent = num;

          const rect = link.getBoundingClientRect();
          const startX = Math.min(Math.max(rect.left + rect.width / 2 - 105, 16), window.innerWidth - 226);

          gsap.set(previewEl, { x: startX, y: 84, visibility: 'visible' });
          gsap.to(previewEl, {
            opacity: 1,
            scale: 1,
            y: 74,
            duration: 0.32,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        }
      });

      link.addEventListener('mouseleave', () => {
        if (isTouchOrSmall()) return;
        if (activeHoverIndex === idx) activeHoverIndex = -1;
      });
    });

    navList.addEventListener('mouseleave', () => {
      activeHoverIndex = -1;
      links.forEach((link) => {
        gsap.to(link, {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          ease: 'elastic.out(1, 0.55)',
          overwrite: 'auto'
        });
      });

      if (previewEl) {
        gsap.to(previewEl, {
          opacity: 0,
          scale: 0.88,
          y: 84,
          duration: 0.24,
          ease: 'power2.in',
          onComplete: () => {
            if (activeHoverIndex === -1) previewEl.style.visibility = 'hidden';
          }
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMagneticNavbar);
  } else {
    initMagneticNavbar();
  }
})(window, document);

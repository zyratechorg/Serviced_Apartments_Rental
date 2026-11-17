/**
 * StayNest Light/Dark Theme & LTR/RTL Direction Controller
 * Persists preferences in localStorage and supports full 4-way combinations:
 * 1. Light + LTR | 2. Dark + LTR | 3. Light + RTL | 4. Dark + RTL
 */

(function (window, document) {
  'use strict';

  const THEME_KEY = 'sn_theme_pref';
  const DIR_KEY = 'sn_dir_pref';

  // Arabic localization map for core navigation & key headings in RTL mode
  const RTL_MAP = {
    'nav.home': 'الرئيسية',
    'nav.home1': 'الرئيسية 1 — فخامة تحريرية',
    'nav.home2': 'الرئيسية 2 — ضيافة حضرية',
    'nav.about': 'من نحن',
    'nav.services': 'الخدمات',
    'nav.apartments': 'الشقق',
    'nav.pricing': 'الأسعار',
    'nav.contact': 'اتصل بنا',
    'nav.dashboard': 'لوحة التحكم',
    'nav.book': 'احجز إقامتك',
    'nav.login': 'تسجيل الدخول',
    'nav.portal': 'بوابة النزلاء',
    'dash.overview': 'نظرة عامة',
    'dash.reservations': 'حجوزاتي',
    'dash.book': 'حجز إقامة',
    'dash.services': 'طلبات الخدمة',
    'dash.payments': 'المدفوعات',
    'dash.profile': 'ملفي الشخصي',
    'dash.notifications': 'الإشعارات',
    'dash.logout': 'تسجيل الخروج'
  };

  function getSavedTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY) || 'light';
    } catch (e) {
      return 'light';
    }
  }

  function getSavedDir() {
    try {
      return window.localStorage.getItem(DIR_KEY) || 'ltr';
    } catch (e) {
      return 'ltr';
    }
  }

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try {
      window.localStorage.setItem(THEME_KEY, t);
    } catch (e) {}

    // Update toggle icons & labels
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const iconName = t === 'dark' ? 'sun' : 'moon';
      const labelEl = btn.querySelector('[data-theme-label]');
      const iconEl = btn.querySelector('i[data-lucide], svg');
      if (labelEl) {
        labelEl.textContent = t === 'dark' ? 'Light' : 'Dark';
      }
      if (iconEl) {
        const fresh = document.createElement('i');
        fresh.setAttribute('data-lucide', iconName);
        fresh.className = iconEl.className || '';
        iconEl.replaceWith(fresh);
      }
      btn.setAttribute('aria-label', t === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function applyDirection(dir) {
    const d = dir === 'rtl' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', d);
    document.documentElement.setAttribute('lang', d === 'rtl' ? 'ar' : 'en');
    try {
      window.localStorage.setItem(DIR_KEY, d);
    } catch (e) {}

    // Update Bootstrap RTL/LTR stylesheet if present
    const bsLink = document.getElementById('snBootstrapCss');
    if (bsLink) {
      const targetHref =
        d === 'rtl'
          ? 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css'
          : 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
      if (bsLink.getAttribute('href') !== targetHref) {
        bsLink.setAttribute('href', targetHref);
      }
    }

    // Update direction toggle buttons
    document.querySelectorAll('[data-dir-toggle]').forEach((btn) => {
      const labelEl = btn.querySelector('[data-dir-label]');
      if (labelEl) {
        labelEl.textContent = d === 'rtl' ? 'LTR' : 'RTL';
      }
      btn.setAttribute('aria-label', d === 'rtl' ? 'Switch to LTR' : 'Switch to RTL');
    });

    // Apply Arabic translations on tagged elements in RTL mode, restore English in LTR
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!el.dataset.i18nDefault) {
        el.dataset.i18nDefault = el.textContent.trim();
      }
      if (d === 'rtl' && RTL_MAP[key]) {
        el.textContent = RTL_MAP[key];
      } else {
        el.textContent = el.dataset.i18nDefault;
      }
    });
  }

  function initControls() {
    applyTheme(getSavedTheme());
    applyDirection(getSavedDir());

    document.addEventListener('click', (e) => {
      const themeBtn = e.target.closest('[data-theme-toggle]');
      if (themeBtn) {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(current === 'dark' ? 'light' : 'dark');
      }

      const dirBtn = e.target.closest('[data-dir-toggle]');
      if (dirBtn) {
        const currentDir = document.documentElement.getAttribute('dir') || 'ltr';
        applyDirection(currentDir === 'rtl' ? 'ltr' : 'rtl');
      }
    });
  }

  // Apply before paint where possible
  document.documentElement.setAttribute('data-theme', getSavedTheme());
  document.documentElement.setAttribute('dir', getSavedDir());

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initControls);
  } else {
    initControls();
  }

  window.StayNestTheme = {
    applyTheme,
    applyDirection,
    getSavedTheme,
    getSavedDir
  };
})(window, document);


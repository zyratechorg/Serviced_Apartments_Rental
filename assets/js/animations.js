/**
 * StayNest Animations Engine
 * - GSAP hero & scroll-triggered editorial text animations
 * - Three.js subtle architectural geometry accent
 * - AOS scroll reveal initialization
 * - Swiper.js testimonials & gallery sliders
 * Respects prefers-reduced-motion.
 */

(function (window, document) {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initThreeAccent(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof window.THREE === 'undefined' || reducedMotion) return;

    const THREE = window.THREE;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || 600;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 7;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch (e) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    // Subtle architectural wireframes in Champagne Gold
    const group = new THREE.Group();
    const mat = new THREE.LineBasicMaterial({
      color: 0xb99a67,
      transparent: true,
      opacity: 0.34
    });

    const box1 = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.8, 3.6, 2.2));
    const mesh1 = new THREE.LineSegments(box1, mat);
    mesh1.position.set(2.2, 0.2, 0);

    const box2 = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.8, 2.4, 1.8));
    const mesh2 = new THREE.LineSegments(box2, mat);
    mesh2.position.set(-2.4, -0.5, -1);

    group.add(mesh1, mesh2);
    scene.add(group);

    let rafId = null;
    function animate() {
      rafId = window.requestAnimationFrame(animate);
      mesh1.rotation.y += 0.0018;
      mesh1.rotation.x += 0.0007;
      mesh2.rotation.y -= 0.0014;
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      if (!canvas.parentElement) return;
      const w = canvas.parentElement.clientWidth;
      const h = canvas.parentElement.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });

    window.addEventListener('beforeunload', () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      renderer.dispose();
    });
  }

  function initGSAPAnimations() {
    if (typeof window.gsap === 'undefined' || reducedMotion) return;
    const gsap = window.gsap;

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero entrance sequence
    const heroItems = document.querySelectorAll('.sn-gsap-hero');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 28,
        opacity: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    // Scroll-triggered reveal headings
    if (typeof window.ScrollTrigger !== 'undefined') {
      document.querySelectorAll('.sn-gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });
    }
  }

  function initAOS() {
    if (typeof window.AOS !== 'undefined') {
      window.AOS.init({
        duration: reducedMotion ? 0 : 750,
        easing: 'ease-out-cubic',
        once: true,
        offset: 50,
        disable: reducedMotion
      });
    }
  }

  function initSwipers() {
    if (typeof window.Swiper === 'undefined') return;

    if (document.querySelector('.sn-testimonial-swiper')) {
      new window.Swiper('.sn-testimonial-swiper', {
        slidesPerView: 1,
        spaceBetween: 24,
        loop: true,
        autoplay: reducedMotion ? false : { delay: 5500, disableOnInteraction: false },
        pagination: { el: '.sn-testimonial-pagination', clickable: true },
        breakpoints: {
          768: { slidesPerView: 2 },
          1200: { slidesPerView: 3 }
        }
      });
    }

    if (document.querySelector('.sn-gallery-swiper')) {
      new window.Swiper('.sn-gallery-swiper', {
        slidesPerView: 1.15,
        spaceBetween: 18,
        loop: true,
        navigation: {
          nextEl: '.sn-gallery-next',
          prevEl: '.sn-gallery-prev'
        },
        breakpoints: {
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
          1440: { slidesPerView: 4 }
        }
      });
    }

    if (document.querySelector('.sn-signature-swiper')) {
      new window.Swiper('.sn-signature-swiper', {
        slidesPerView: 1.15,
        spaceBetween: 18,
        speed: 550,
        grabCursor: true,
        navigation: {
          nextEl: '.sn-signature-next',
          prevEl: '.sn-signature-prev'
        },
        pagination: {
          el: '.sn-signature-pagination',
          clickable: true
        },
        breakpoints: {
          480: {
            slidesPerView: 1.35,
            spaceBetween: 20
          },
          768: {
            slidesPerView: 2.15,
            spaceBetween: 22
          },
          1024: {
            slidesPerView: 3.1,
            spaceBetween: 24
          },
          1366: {
            slidesPerView: 4,
            spaceBetween: 24
          }
        }
      });
    }
  }

  function initBackToTop() {
    const btn = document.getElementById('snBackToTop');
    if (!btn) return;

    function checkScroll() {
      if (window.scrollY > 300) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }

    window.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function boot() {
    initAOS();
    initGSAPAnimations();
    initThreeAccent('heroThreeCanvas');
    initThreeAccent('hero2ThreeCanvas');
    initSwipers();
    initBackToTop();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window, document);


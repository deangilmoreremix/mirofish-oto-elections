// ============================================
// MiroFish Shared Interactions
// ============================================

(function() {
  'use strict';

  // --- Countdown timer ---
  // Each page can override this by setting window.MIROFISH_COUNTDOWN_END to a Date.
  // Default: 7 days from now.
  function initCountdown() {
    var end = window.MIROFISH_COUNTDOWN_END || (function() {
      var d = new Date();
      d.setDate(d.getDate() + 7);
      d.setHours(23, 59, 59, 999);
      return d;
    })();

    var el = document.getElementById('countdown');
    if (!el) return;
    function tick() {
      var diff = end - new Date();
      if (diff < 0) diff = 0;
      var d = Math.floor(diff / 86400000);
      var h = Math.floor(diff % 86400000 / 3600000);
      var m = Math.floor(diff % 3600000 / 60000);
      var s = Math.floor(diff % 60000 / 1000);
      var formatted = (window.MIROFISH_COUNTDOWN_FMT === 'long')
        ? d.toString().padStart(2, '0') + ' : ' + h.toString().padStart(2, '0') + ' : ' + m.toString().padStart(2, '0') + ' : ' + s.toString().padStart(2, '0')
        : h.toString().padStart(2, '0') + ' : ' + m.toString().padStart(2, '0') + ' : ' + s.toString().padStart(2, '0');
      el.textContent = formatted;
    }
    tick();
    setInterval(tick, 1000);
  }

  // --- FAQ accordion ---
  function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(function(q) {
      q.addEventListener('click', function() {
        q.parentElement.classList.toggle('active');
      });
    });
  }

  // --- Scroll reveal ---
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length || !('IntersectionObserver' in window)) {
      els.forEach(function(el) { el.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    els.forEach(function(el) { io.observe(el); });
  }

  // --- Probability bar fill on scroll ---
  function initProbBars() {
    var bars = document.querySelectorAll('.prob-fill');
    if (!bars.length) return;
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var w = el.getAttribute('data-width') || el.style.width || '0%';
          el.style.width = '0%';
          setTimeout(function() { el.style.width = w; }, 100);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.3 });
    bars.forEach(function(b) {
      var w = b.style.width;
      b.setAttribute('data-width', w);
      b.style.width = '0%';
      io.observe(b);
    });
  }

  // --- Nav scroll state ---
  function initNavScroll() {
    var nav = document.querySelector('nav');
    if (!nav) return;
    var onScroll = function() {
      if (window.scrollY > 40) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --- Sticky CTA visibility ---
  function initStickyCTA() {
    var cta = document.querySelector('.sticky-cta');
    if (!cta) return;
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) cta.classList.remove('visible');
        else cta.classList.add('visible');
      });
    }, { threshold: 0.1 });
    io.observe(hero);
  }

  // --- Animated stat counters ---
  function initCounters() {
    var counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.getAttribute('data-counter'));
        var suffix = el.getAttribute('data-suffix') || '';
        var prefix = el.getAttribute('data-prefix') || '';
        var dur = 1800;
        var start = performance.now();
        function step(t) {
          var p = Math.min(1, (t - start) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = target * eased;
          var display = (target % 1 === 0) ? Math.floor(val) : val.toFixed(1);
          el.textContent = prefix + display + suffix;
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = prefix + target + suffix;
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function(c) { io.observe(c); });
  }

  // --- Smooth scroll for in-page anchors ---
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function(a) {
      a.addEventListener('click', function(e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // --- Mobile menu toggle ---
  function initMobileMenu() {
    var btn = document.querySelector('.mobile-toggle');
    var links = document.querySelector('.nav-links');
    if (!btn || !links) return;
    btn.addEventListener('click', function() {
      var open = links.classList.toggle('open');
      btn.textContent = open ? '✕' : '☰';
      if (open) {
        links.style.cssText = 'display:flex;position:fixed;top:60px;left:0;right:0;background:rgba(5,5,8,.98);flex-direction:column;padding:1.5rem 4%;border-bottom:1px solid rgba(255,255,255,.1);gap:1rem;backdrop-filter:blur(20px);';
      } else {
        links.style.cssText = '';
      }
    });
  }

  // --- Terminal "typewriter" effect for hero demos ---
  function initTypewriter() {
    var lines = document.querySelectorAll('.terminal .tw');
    if (!lines.length) return;
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var text = el.textContent;
        el.textContent = '';
        el.classList.add('typing');
        var i = 0;
        function type() {
          if (i < text.length) {
            el.textContent += text.charAt(i);
            i++;
            setTimeout(type, 6);
          } else {
            el.classList.remove('typing');
          }
        }
        type();
        io.unobserve(el);
      });
    }, { threshold: 0.2 });
    lines.forEach(function(l) { io.observe(l); });
  }

  document.addEventListener('DOMContentLoaded', function() {
    initCountdown();
    initFAQ();
    initReveal();
    initProbBars();
    initNavScroll();
    initStickyCTA();
    initCounters();
    initSmoothScroll();
    initMobileMenu();
    initTypewriter();
  });
})();

(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouchOnly =
    window.matchMedia && window.matchMedia('(hover: none)').matches;

  /* ---------- Interactive 3D Tilt Helper ---------- */
  function bindTilt3D(el, maxDeg) {
    if (!el || prefersReducedMotion || isTouchOnly || el.dataset.tiltBound) return;
    el.dataset.tiltBound = '1';

    var limit = maxDeg || 7;
    var rafId = 0;

    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var rx = ((0.5 - py) * 2 * limit).toFixed(2);
      var ry = ((px - 0.5) * 2 * limit).toFixed(2);

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        el.classList.add('is-tilting');
        el.style.setProperty('--rx', rx + 'deg');
        el.style.setProperty('--ry', ry + 'deg');
      });
    });

    el.addEventListener('pointerleave', function () {
      if (rafId) cancelAnimationFrame(rafId);
      el.classList.remove('is-tilting');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  }

  function bindAllTiltCards(root) {
    if (prefersReducedMotion || isTouchOnly) return;
    var scope = root || document;
    var cards = scope.querySelectorAll('.cardh, .pcard');
    for (var i = 0; i < cards.length; i++) {
      var isLarge = cards[i].offsetHeight > 220;
      bindTilt3D(cards[i], isLarge ? 5.5 : 7);
    }
  }

  /* ---------- Hero 3D Stacked Preview Cards ---------- */
  function initHeroStack() {
    var stack = document.getElementById('hero-cards');
    if (!stack) return;

    var stage = stack.querySelector('.hero-stack-stage') || stack;
    var cards = Array.prototype.slice.call(stack.querySelectorAll('.bw'));
    var count = cards.length;
    if (!count) return;

    var active = 0;
    var timer = null;
    var offsetsX = [0, 38, 74, -32];
    var offsetsY = [0, -26, -50, 16];
    var offsetsZ = [36, -24, -84, 68];
    var rotY = [-5, -9, -13, 12];
    var rotX = [2, 3, 4, -4];
    var scales = [1, 0.95, 0.9, 0.94];
    var opacities = [1, 0.9, 0.55, 0];

    function applyTransforms() {
      for (var i = 0; i < count; i++) {
        var o = (i - active + count) % count;
        var card = cards[i];
        card.style.transform =
          'translate3d(' +
          offsetsX[o] +
          'px,' +
          offsetsY[o] +
          'px,' +
          offsetsZ[o] +
          'px) rotateY(' +
          rotY[o] +
          'deg) rotateX(' +
          rotX[o] +
          'deg) scale(' +
          scales[o] +
          ')';
        card.style.opacity = String(opacities[o]);
        card.style.zIndex = String(count - o);
        card.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
      }
    }

    function startTimer() {
      if (prefersReducedMotion) return;
      clearInterval(timer);
      timer = setInterval(function () {
        active = (active + 1) % count;
        applyTransforms();
      }, 3000);
    }

    stack.addEventListener('click', function () {
      active = (active + 1) % count;
      applyTransforms();
      startTimer();
    });

    if (!prefersReducedMotion && !isTouchOnly) {
      stack.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var rect = stack.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        var hrx = ((0.5 - py) * 12).toFixed(2);
        var hry = ((px - 0.5) * 14).toFixed(2);
        stage.style.setProperty('--hrx', hrx + 'deg');
        stage.style.setProperty('--hry', hry + 'deg');

        var front = cards[active];
        if (front) {
          front.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
          front.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        }
      });

      stack.addEventListener('pointerleave', function () {
        stage.style.setProperty('--hrx', '0deg');
        stage.style.setProperty('--hry', '0deg');
      });
    }

    applyTransforms();
    startTimer();
  }

  /* ---------- Work Filter & Project Cards ---------- */
  function initWorkFilter() {
    var chipsEl = document.getElementById('work-chips');
    var gridEl = document.getElementById('work-grid');
    var countEl = document.getElementById('work-count');
    if (!chipsEl || !gridEl || !countEl) return;

    var cats = [
      { id: 'all', label: 'All', bg: '#e6e1d4' },
      { id: 'admin', label: 'Admin Panels', bg: '#d8e1f0' },
      { id: 'erp', label: 'ERP & Management', bg: '#dfe9d0' },
      { id: 'webapp', label: 'Web Apps', bg: '#ffd9c9' },
      { id: 'ecommerce', label: 'E-commerce', bg: '#f3e3b5' },
      { id: 'website', label: 'Websites', bg: '#e6dcf5' },
      { id: 'mobile', label: 'Mobile Apps', bg: '#cfeae6' },
      { id: 'design', label: 'UI/UX & Frontend', bg: '#f5d5e3' }
    ];

    var bgOf = {};
    var labelOf = {};
    cats.forEach(function (c) {
      bgOf[c.id] = c.bg;
      labelOf[c.id] = c.label;
    });

    var projects = [
      ['Emp Handbook (Admin Panel)', 'admin'],
      ['Employee Management (Admin Panel)', 'admin'],
      ['Bonetech (App and Admin Panel)', 'mobile'],
      ['Web Frontend (Frontend Development)', 'design'],
      ['Inventory Management (Admin Panel with ERP)', 'erp'],
      ['Pagarbook (Employee/Admin - UI/UX)', 'design'],
      ['Paper Printing (Admin Panel - ERP)', 'erp'],
      ['Foodism Social (Admin Panel)', 'admin'],
      ['Foodism Recruiter (Admin Panel)', 'admin'],
      ['Foodism Connect (Admin Panel)', 'admin'],
      ['E-Sphere Ecommerce (Backend Development)', 'ecommerce'],
      ['Perfume Ecommerce (Backend Development)', 'ecommerce'],
      ['Well Captured (Website and Admin Panel)', 'website'],
      ['Invoice Management (ERP and Invoice Management)', 'erp'],
      ['IT Career Computer Class (Website and Admin Panel)', 'website'],
      ['Money Transfer Services (Web App)', 'webapp'],
      ['Anykart Ecommerce (WordPress Development)', 'ecommerce'],
      ['Service Portal (Admin Panel)', 'admin']
    ];

    var currentCat = 'all';

    function createDots() {
      var wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.gap = '6px';
      for (var i = 0; i < 3; i++) {
        var dot = document.createElement('i');
        dot.style.cssText =
          'width:9px;height:9px;border-radius:50%;background:#0e0e12;opacity:.25;display:block';
        wrap.appendChild(dot);
      }
      return wrap;
    }

    function renderChips() {
      chipsEl.innerHTML = '';
      cats.forEach(function (c) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip-btn' + (currentCat === c.id ? ' is-active' : '');
        btn.setAttribute('aria-pressed', currentCat === c.id ? 'true' : 'false');
        btn.textContent = c.label;
        btn.addEventListener('click', function () {
          if (currentCat === c.id) return;
          currentCat = c.id;
          renderChips();
          renderGrid();
        });
        chipsEl.appendChild(btn);
      });
    }

    function renderGrid() {
      var filtered = projects.filter(function (p) {
        return currentCat === 'all' || p[1] === currentCat;
      });

      countEl.textContent = String(filtered.length);
      gridEl.innerHTML = '';

      filtered.forEach(function (p) {
        var match = p[0].match(/^(.*?)\s*\((.*)\)\s*$/);
        var title = match ? match[1] : p[0];
        var detail = match ? match[2] : '';
        var initials = title
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map(function (w) {
            return w[0].toUpperCase();
          })
          .join('');

        var card = document.createElement('div');
        card.className = 'rv cardh';
        card.style.cssText =
          'flex:1 1 300px;max-width:100%;min-width:0;background:#ffffff;border:1px solid #e6e1d4;border-radius:24px;overflow:hidden;box-sizing:border-box';

        var top = document.createElement('div');
        top.style.cssText =
          'height:150px;padding:18px 22px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;background:' +
          bgOf[p[1]];
        top.appendChild(createDots());

        var initEl = document.createElement('div');
        initEl.style.cssText =
          "font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:54px;letter-spacing:-2px;line-height:1;color:#0e0e12";
        initEl.textContent = initials;
        top.appendChild(initEl);

        var body = document.createElement('div');
        body.style.padding = '18px 22px 22px';

        var titleEl = document.createElement('div');
        titleEl.style.cssText = 'font-weight:700;font-size:18px;line-height:1.3';
        titleEl.textContent = title;

        var detailEl = document.createElement('div');
        detailEl.style.cssText = 'color:#6a6a75;font-size:14px;margin-top:4px;line-height:1.4';
        detailEl.textContent = detail;

        var badge = document.createElement('div');
        badge.style.cssText =
          'margin-top:12px;display:inline-block;background:#f5f2ea;border:1px solid #e6e1d4;font-size:12px;font-weight:700;padding:4px 12px;border-radius:999px';
        badge.textContent = labelOf[p[1]];

        body.appendChild(titleEl);
        body.appendChild(detailEl);
        body.appendChild(badge);

        card.appendChild(top);
        card.appendChild(body);
        gridEl.appendChild(card);
      });

      bindAllTiltCards(gridEl);
    }

    renderChips();
    renderGrid();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeroStack();
    initWorkFilter();
    bindAllTiltCards(document);
  });
})();

/* 松针 Pinea 官网交互脚本 — 无依赖，纯静态 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 顶栏 ---------------- */
  var header = $('#site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = $('#nav-burger');
  if (burger && header) {
    burger.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('#nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('nav-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- 滚动出现 ---------------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealTargets = $$('.sec-head, .pain-card, .gc-panel, .sim-card, .mech-card, .video-card, .bench-switch, .bench-panel, .bench-notes, .bento-card, .boundary, .ai-shot, .dark-card, .roadmap, .privacy-card, .data-table, .fit-card, .faq, .dl-card, .dl-foot');
    revealTargets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 55 + 'ms';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- 30 标签演示 ---------------- */
  var sim = $('#sim');
  if (sim) {
    var PHASES = [
      { pinea: 706, chrome: 2307, live: 7, warm: 0, cold: 23, active: 0,
        note: '刚打开：7 个标签真正加载，23 个只留节点。硬上限默认 7，可调 2–24。' },
      { pinea: 352, chrome: 3288, live: 1, warm: 5, cold: 24, active: 0,
        note: '隐藏超过 3 分钟：其余 6 个加载标签进入温存（Windows 挂起冻结）；Chrome 最高档一个标签也没丢弃。' },
      { pinea: 810, chrome: 3288, live: 2, warm: 4, cold: 24, active: 6,
        note: '点开第 7 个冷存标签：骨架屏后恢复，冷恢复 p50 0.30 秒；恢复期峰值约 810 MB。' }
    ];
    var MAX_MB = 3400;
    var chipsWrap = $('#sim-chips');
    var phase = 0;
    var chips = [];
    var timer = null;
    var paused = false;

    for (var i = 0; i < 30; i++) {
      var c = document.createElement('span');
      c.className = 'chip';
      c.innerHTML = '<i>' + (i + 1) + '</i>';
      chipsWrap.appendChild(c);
      chips.push(c);
    }

    function stateOf(idx, ph) {
      if (idx === ph.active) return 'live';
      if (ph.live + ph.warm <= 7) {
        if (idx < ph.live) return 'live';
        if (idx < ph.live + ph.warm) return 'warm';
        return 'cold';
      }
      return idx < ph.live ? 'live' : (idx < ph.live + ph.warm ? 'warm' : 'cold');
    }

    function animateNumber(el, from, to) {
      if (!el) return;
      if (reduceMotion) { el.textContent = to.toLocaleString('en-US'); return; }
      var start = performance.now(), dur = 620;
      function step(now) {
        var t = Math.min(1, (now - start) / dur);
        var e = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(from + (to - from) * e).toLocaleString('en-US');
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    var prevPinea = 706, prevChrome = 2307;

    function render(ph, animate) {
      chips.forEach(function (ch, idx) {
        var s = stateOf(idx, ph);
        ch.className = 'chip ' + s + (idx === ph.active ? ' chip-active' : '');
      });
      var pv = $('#sim-pinea'), cv = $('#sim-chrome');
      animateNumber(pv, animate ? prevPinea : ph.pinea, ph.pinea);
      animateNumber(cv, animate ? prevChrome : ph.chrome, ph.chrome);
      prevPinea = ph.pinea; prevChrome = ph.chrome;
      $('#sim-pinea-bar').style.setProperty('--w', (ph.pinea / MAX_MB * 100).toFixed(1) + '%');
      $('#sim-chrome-bar').style.setProperty('--w', (ph.chrome / MAX_MB * 100).toFixed(1) + '%');
      $('#sim-pinea-sub').textContent = '已加载 ' + (ph.live + ph.warm) + ' / 30 · 活跃 ' + ph.live + ' · 温存 ' + ph.warm + ' · 冷存 ' + ph.cold;
      $('#sim-chrome-sub').textContent = '已加载 30 / 30 · 150 秒内未丢弃任何标签';
      $('#sim-note').textContent = ph.note;
      $$('.sim-tab', sim).forEach(function (b) {
        var on = Number(b.dataset.phase) === phase;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }

    function schedule() {
      clearInterval(timer);
      if (reduceMotion) return;
      timer = setInterval(function () {
        if (paused) return;
        phase = (phase + 1) % PHASES.length;
        render(PHASES[phase], true);
      }, 5200);
    }

    $$('.sim-tab', sim).forEach(function (b) {
      b.addEventListener('click', function () {
        phase = Number(b.dataset.phase) || 0;
        render(PHASES[phase], true);
        schedule();
      });
    });
    sim.addEventListener('mouseenter', function () { paused = true; });
    sim.addEventListener('mouseleave', function () { paused = false; });
    sim.addEventListener('focusin', function () { paused = true; });
    sim.addEventListener('focusout', function () { paused = false; });

    render(PHASES[phase], false);
    schedule();
  }

  /* ---------------- 实测平台切换 ---------------- */
  var benchOpts = $$('.bench-opt');
  if (benchOpts.length) {
    function selectPlatform(name) {
      benchOpts.forEach(function (b) {
        var on = b.dataset.platform === name;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      $$('.bench-panel').forEach(function (p) {
        p.hidden = p.dataset.platformPanel !== name;
      });
    }
    benchOpts.forEach(function (b) {
      b.addEventListener('click', function () { selectPlatform(b.dataset.platform); });
    });
  }

  /* ---------------- 下载：平台识别 + 读取最新 Release ---------------- */
  function detectOS() {
    var ua = '';
    if (navigator.userAgentData && navigator.userAgentData.platform) ua = navigator.userAgentData.platform;
    if (!ua) ua = navigator.platform || navigator.userAgent || '';
    if (/mac/i.test(ua)) return 'macos';
    if (/win/i.test(ua)) return 'windows';
    if (/linux|x11/i.test(ua)) return 'linux';
    return '';
  }
  var OS = detectOS();
  var OS_LABEL = { windows: 'Windows', macos: 'macOS', linux: 'Linux' };
  var cards = $$('.dl-card');
  if (OS) {
    var rec = $('.dl-card[data-os="' + OS + '"]');
    if (rec) rec.classList.add('is-rec');
    var heroBtn = $('#hero-download-label');
    if (heroBtn) heroBtn.textContent = '下载 ' + OS_LABEL[OS] + ' 版';
  } else {
    var winCard = $('.dl-card[data-os="windows"]');
    if (winCard) winCard.classList.add('is-rec');
  }

  var ASSETS = {
    windows: /-windows-x64\.exe$/i,
    macos: /-macos-arm64\.dmg$/i,
    linux: /-linux-x64\.tar\.gz$/i
  };
  var RELEASES_URL = 'https://github.com/zhangjh/pinea-site/releases';
  var updatedEl = $('#dl-updated');

  function fmtSize(bytes) {
    if (!bytes && bytes !== 0) return '';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  function applyRelease(rel) {
    if (!rel || !rel.tag_name) return;
    var assets = Array.isArray(rel.assets) ? rel.assets : [];
    cards.forEach(function (card) {
      var os = card.dataset.os;
      var re = ASSETS[os];
      var asset = assets.filter(function (a) { return re.test(a.name || ''); })[0];
      if (!asset) return;
      var link = $('.dl-link', card);
      if (link) link.href = asset.browser_download_url;
      var fn = $('[data-role="filename"]', card);
      var sz = $('[data-role="size"]', card);
      var ver = $('[data-role="version"]', card);
      if (fn) fn.textContent = asset.name;
      if (sz) sz.textContent = fmtSize(asset.size);
      if (ver) ver.textContent = rel.tag_name;
    });
    if (updatedEl) {
      var date = '';
      try {
        if (rel.published_at) {
          var d = new Date(rel.published_at);
          date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        }
      } catch (e) { /* ignore */ }
      updatedEl.innerHTML = '最新版本 <b>' + escapeHtml(rel.tag_name) + '</b>' + (date ? ' · 发布于 ' + date : '') +
        ' · <a href="' + RELEASES_URL + '" target="_blank" rel="noopener">查看全部版本<svg class="ico"><use href="#i-external"/></svg></a>';
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  if (window.fetch && cards.length) {
    fetch('https://api.github.com/repos/zhangjh/pinea-site/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(applyRelease).catch(function () {
      if (updatedEl) {
        updatedEl.innerHTML = '当前提供 <b>v1.2.0</b> 安装包 · <a href="' + RELEASES_URL + '" target="_blank" rel="noopener">查看全部版本<svg class="ico"><use href="#i-external"/></svg></a>';
      }
    });
  }
})();

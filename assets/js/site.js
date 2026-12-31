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

  /* ---------------- 下载：平台识别 + 网盘链接 + 最新 Release 更新日志 ---------------- */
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
  if (OS) {
    var rec = $('.dl-card[data-os="' + OS + '"]');
    if (rec) rec.classList.add('is-rec');
    var heroBtn = $('#hero-download-label');
    if (heroBtn) heroBtn.textContent = '下载 ' + OS_LABEL[OS] + ' 版';
  } else {
    var winCard = $('.dl-card[data-os="windows"]');
    if (winCard) winCard.classList.add('is-rec');
  }

  // 网盘下载链接：填入后对应按钮自动启用；留空时保留「准备中」占位。
  // 例：baidu: 'https://pan.baidu.com/s/xxxx?pwd=yyyy'
  var NETDISK = {
    baidu: '',
    quark: ''
  };
  var NETDISK_LABEL = { baidu: '百度网盘', quark: '夸克网盘' };

  (function applyNetdisk() {
    $$('.dl-nd').forEach(function (a) {
      var url = NETDISK[a.dataset.netdisk];
      if (!url) return;
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.removeAttribute('aria-disabled');
      a.title = '打开' + (NETDISK_LABEL[a.dataset.netdisk] || '网盘') + '下载';
    });
    var statusEl = $('#dl-status');
    var statusText = $('#dl-status-text');
    if (!statusEl || !statusText) return;
    var keys = Object.keys(NETDISK_LABEL);
    var pending = keys.filter(function (k) { return !NETDISK[k]; });
    if (!pending.length) {
      statusEl.hidden = true;
      return;
    }
    if (pending.length === keys.length) {
      statusText.textContent = '网盘链接准备中，当前可通过 GitHub Releases（备选）下载。';
      return;
    }
    var readyNames = keys.filter(function (k) { return !!NETDISK[k]; }).map(function (k) { return NETDISK_LABEL[k]; }).join('、');
    var pendingNames = pending.map(function (k) { return NETDISK_LABEL[k]; }).join('、');
    statusText.textContent = pendingNames + '链接准备中，可先使用 ' + readyNames + ' 或 GitHub Releases（备选）下载。';
  })();

  // 最新 Release 更新日志：由 scripts/sync-release.mjs 从 Releases Atom 源生成 assets/data/release.json。
  // 页面不再请求 GitHub API；读取失败时直接不展示更新日志，不使用默认兜底版本说明。
  var RELEASE_DATA = 'assets/data/release.json';
  var NOTES_TAGS = { P: 1, BR: 1, UL: 1, OL: 1, LI: 1, STRONG: 1, B: 1, EM: 1, I: 1, CODE: 1, PRE: 1, A: 1, H3: 1, H4: 1, BLOCKQUOTE: 1, HR: 1 };
  var NOTES_DROP = { SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, TEMPLATE: 1, NOSCRIPT: 1, SVG: 1, MATH: 1, FORM: 1, INPUT: 1, BUTTON: 1, TEXTAREA: 1, SELECT: 1 };

  function sanitizeNotes(html, target) {
    var parsed = new DOMParser().parseFromString('<div id="release-notes-root">' + html + '</div>', 'text/html');
    var root = parsed.getElementById('release-notes-root');
    if (!root) return;
    function clean(node) {
      var frag = document.createDocumentFragment();
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) { frag.appendChild(document.createTextNode(n.nodeValue)); return; }
        if (n.nodeType !== 1) return;
        var tag = n.tagName;
        if (NOTES_DROP[tag]) return;
        if (!NOTES_TAGS[tag]) { frag.appendChild(clean(n)); return; }
        var el = document.createElement(tag.toLowerCase());
        if (tag === 'A') {
          var href = n.getAttribute('href') || '';
          if (/^https?:\/\//i.test(href)) {
            el.setAttribute('href', href);
            el.setAttribute('target', '_blank');
            el.setAttribute('rel', 'noopener');
          }
        }
        el.appendChild(clean(n));
        frag.appendChild(el);
      });
      return frag;
    }
    target.appendChild(clean(root));
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function applyRelease(rel) {
    if (!rel || !rel.tag) return;
    var card = $('#release-card');
    if (!card) return;
    var tagEl = $('#release-tag');
    var dateEl = $('#release-date');
    var allEl = $('#release-all');
    var notesEl = $('#release-notes');
    if (tagEl) tagEl.textContent = rel.tag;
    if (dateEl) dateEl.textContent = rel.updated ? formatDate(rel.updated) : '';
    if (allEl && /^https?:\/\//i.test(rel.url || '')) allEl.href = rel.url;
    if (notesEl) {
      notesEl.textContent = '';
      if (rel.notesHtml) {
        sanitizeNotes(String(rel.notesHtml), notesEl);
        notesEl.hidden = !notesEl.childNodes.length;
      } else {
        notesEl.hidden = true;
      }
    }
    card.hidden = false;
  }

  if (window.fetch && window.DOMParser) {
    fetch(RELEASE_DATA, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(applyRelease)
      .catch(function () { /* 读取失败：不展示更新日志，也不显示兜底版本说明 */ });
  }
})();

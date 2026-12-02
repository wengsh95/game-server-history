/* ============================================================
   DDIA 全站导航（header + sidebar + 底部翻页条 + 页内目录）
   依赖：util.js（先加载，提供 window.GSH）
   ============================================================ */
(function () {
  'use strict';

  var D = window.GSH;
  if (!D) { console.error('[nav] util.js must be loaded first'); return; }

  var IDS = D.IDS;
  var BODY = D.BODY;
  var CHAPTERS = D.CHAPTERS;
  var PARTS = D.PARTS;
  var pad = D.pad;
  var esc = D.esc;
  var hrefRoot = D.hrefRoot;

  function currentCh() { return BODY.chapterNum(); }


  // ============================================================
  //  构建函数
  // ============================================================

  function buildHeader(ch) {
    var page = BODY.page();
    var ctx = D.chapterContext();
    var ctxHtml = ctx ? '<span class="header-context">' + esc(ctx) + '</span>' : '';
    var sidebarBtn = page !== 'home'
      ? '<button type="button" class="nav-drawer-btn" data-drawer-toggle="sidebar" aria-label="打开全书目录" aria-expanded="false">' +
          '<span aria-hidden="true">☰</span><span>目录</span>' +
        '</button>'
      : '';
    var tocBtn = (page === 'source' && ch > 0)
      ? '<button type="button" class="toc-drawer-btn" data-drawer-toggle="toc" aria-label="打开本章目录" aria-expanded="false">本章</button>'
      : '';
    var fontControls = page === 'source'
      ? '<div class="reader-font-controls" role="group" aria-label="正文字号">' +
          '<button type="button" data-font-action="decrease" aria-label="减小正文字号" title="减小正文字号">A−</button>' +
          '<button type="button" class="reader-font-reset" data-font-action="reset" aria-label="恢复默认正文字号" title="恢复默认正文字号">100%</button>' +
          '<button type="button" data-font-action="increase" aria-label="增大正文字号" title="增大正文字号">A+</button>' +
        '</div>'
      : '';

    return '' +
      '<header class="site-header">' +
        sidebarBtn +
        '<a href="' + hrefRoot() + 'index.html" class="brand">' +
          '<span class="brand-mark">G</span>' +
          '<span>游戏服务器发展史</span>' +
        '</a>' +
        ctxHtml +
        '<div class="header-spacer"></div>' +
        fontControls +
        tocBtn +
        '<a class="header-cta" href="' + hrefRoot() + 'index.html#' + IDS.HOME.CHAPTERS_ANCHOR + '">' +
          '<span>目录</span>' +
          '<span aria-hidden="true">↗</span>' +
        '</a>' +
      '</header>';
  }

  function initFontControls() {
    var controls = document.querySelector('.reader-font-controls');
    if (!controls) return;

    var sizes = ['0.9rem', '1.04rem', '1.18rem', '1.32rem', '1.46rem'];
    var labels = ['87%', '100%', '113%', '127%', '140%'];
    var defaultIndex = 1;
    var storageKey = 'gsh-reader-font-index';
    var index = defaultIndex;

    try {
      var saved = parseInt(window.localStorage.getItem(storageKey), 10);
      if (!isNaN(saved) && saved >= 0 && saved < sizes.length) index = saved;
    } catch (e) {
      // file:// 环境可能禁用本地存储；控件仍在当前页面有效。
    }

    var decrease = controls.querySelector('[data-font-action="decrease"]');
    var reset = controls.querySelector('[data-font-action="reset"]');
    var increase = controls.querySelector('[data-font-action="increase"]');

    function applyFontSize() {
      document.documentElement.style.setProperty('--reader-font-size', sizes[index]);
      reset.textContent = labels[index];
      decrease.disabled = index === 0;
      increase.disabled = index === sizes.length - 1;
      controls.setAttribute('aria-label', '正文字号，当前 ' + labels[index]);
      try { window.localStorage.setItem(storageKey, String(index)); } catch (e) {}
    }

    controls.addEventListener('click', function (event) {
      var button = event.target.closest('[data-font-action]');
      if (!button || button.disabled) return;
      var action = button.getAttribute('data-font-action');
      if (action === 'decrease' && index > 0) index--;
      if (action === 'increase' && index < sizes.length - 1) index++;
      if (action === 'reset') index = defaultIndex;
      applyFontSize();
    });

    applyFontSize();
  }

  function buildSidebar(ch) {
    var EXTRAS = D.EXTRAS || [];
    var currentSlug = document.body.getAttribute('data-ch') || '';
    var homeActive = BODY.page() === 'home';
    var html = '<aside class="sidebar" aria-label="章节导航">';
    html += '<div class="drawer-head"><span>全书目录</span><button type="button" class="drawer-close" data-drawer-close="sidebar" aria-label="关闭全书目录">×</button></div>';
    html += '<div class="sidebar-section">';
    html += '<ul class="sidebar-list">';
    html += '<li><a' + (homeActive ? ' class="is-active" aria-current="page"' : '') + ' href="' + hrefRoot() + 'index.html">首页</a></li>';
    html += '<li><a' + (currentSlug === 'preface' ? ' class="is-active" aria-current="page"' : '') + ' href="' + hrefRoot() + 'preface/source.html">序言</a></li>';
    html += '</ul></div>';

    PARTS.forEach(function (p) {
      var pSlug = D.PART_EXTRA_SLUG[p.num];
      var partActive = currentSlug === pSlug;
      html += '<div class="sidebar-section">';
      html += '<div class="sidebar-label"><a class="sidebar-part-link' + (partActive ? ' is-active' : '') + '" href="' + hrefRoot() + pSlug + '/source.html">' + esc(p.name) + '</a></div>';
      html += '<ul class="sidebar-list">';
      p.chapters.forEach(function (cn) {
        var active = (cn === ch);
        var href = hrefRoot() + 'ch' + pad(cn) + '/source.html';
        var aria = active ? ' aria-current="page"' : '';
        var cls = active ? ' class="is-active"' : '';
        html += '<li><a href="' + href + '"' + cls + aria + '>';
        var chap = CHAPTERS.filter(function (c) { return c.num === cn; })[0];
        html += '<span>' + cn + '. ' + esc(chap.name) + '</span>';
        html += '</a></li>';
      });
      html += '</ul></div>';
    });

    // 后记类辅助页（术语表/后记）
    var backExtras = EXTRAS.filter(function(e){ return e.group === 'back'; });
    if (backExtras.length) {
      html += '<div class="sidebar-section">';
      html += '<div class="sidebar-label">附录</div>';
      html += '<ul class="sidebar-list">';
      backExtras.forEach(function(e){
        var active = currentSlug === e.slug;
        var href = hrefRoot() + e.slug + '/source.html';
        var cls = active ? ' class="is-active"' : '';
        var aria = active ? ' aria-current="page"' : '';
        html += '<li><a href="' + href + '"' + cls + aria + '><span>' + esc(e.name) + '</span></a></li>';
      });
      html += '</ul></div>';
    }

    html += '</aside>';
    return html;
  }

  function cleanTitle(t) {
    // 去掉 emoji 前缀（📐 / 📜 等），与 buildHistoryRail 一致
    return (t || '').replace(/^[\u{1F300}-\u{1FAFF}]*\s*/u, '').replace(/^\s+|\s+$/g, '');
  }

  // 收集目录条目：h2/h3/h4 + 独立 sidebar（带 sidebar_ 锚点的 callout）
  // 每个 entry 带 _parentIdx（父 entry 索引，-1=根），buildTocHtml 据此建树
  function collectTocEntries(mainEl) {
    var entries = [];

    // 统一抓取标题元素 + sidebar 锚点，按 DOM 顺序排序
    var nodes = Array.prototype.slice.call(mainEl.querySelectorAll('h2, h3, h4, a[id^="sidebar_"]'));
    nodes.sort(function (a, b) {
      if (a === b) return 0;
      var pos = a.compareDocumentPosition(b);
      if (pos & 2) return 1;   // b 在 a 之前
      if (pos & 4) return -1;  // b 在 a 之后
      return 0;
    });

    // 维护各级最近标题的索引，用于计算 _parentIdx
    var lastH2 = -1, lastH3 = -1;

    nodes.forEach(function (n) {
      var tag = n.tagName.toLowerCase();
      var entry = null;

      if (tag === 'h2' || tag === 'h3' || tag === 'h4') {
        var level = parseInt(tag.charAt(1), 10);
        var text = cleanTitle(n.textContent);
        if (!text) return;
        var id = n.id;
        if (!id) return;
        var pIdx = -1;
        if (level === 2) { lastH2 = entries.length; lastH3 = -1; pIdx = -1; }
        else if (level === 3) { lastH3 = entries.length; pIdx = lastH2; }
        else if (level === 4) { pIdx = lastH3 >= 0 ? lastH3 : lastH2; }
        entry = { id: id, text: text, level: level, isSidebar: false, _parentIdx: pIdx };
      } else if (tag === 'a' && n.id && n.id.indexOf('sidebar_') === 0) {
        // 独立 sidebar：锚点在 <p><a id="sidebar_x"></a></p> 里，
        // callout 是该 <p> 之后紧邻的兄弟元素（中间可能有 <hr>）。
        var start = n.closest('p') || n;
        var walker = start.nextElementSibling;
        var callout = null;
        var steps = 0;
        while (walker && steps < 3) {
          if (walker.tagName === 'H2' || walker.tagName === 'H3' || walker.tagName === 'H4') break;
          if (walker.classList && walker.classList.contains('callout')) { callout = walker; break; }
          walker = walker.nextElementSibling;
          steps++;
        }
        if (!callout) return;
        var titleEl = callout.querySelector('.callout-title');
        var sbText = cleanTitle(titleEl ? titleEl.textContent : '');
        if (!sbText) return;
        // sidebar 与最近上级标题同级：level = 上级 level，父 = 上级的父
        var lastHeadingIdx = -1;
        for (var i = entries.length - 1; i >= 0; i--) {
          if (!entries[i].isSidebar) { lastHeadingIdx = i; break; }
        }
        var sbLevel, sbParent;
        if (lastHeadingIdx >= 0) {
          sbLevel = entries[lastHeadingIdx].level;
          sbParent = entries[lastHeadingIdx]._parentIdx;
        } else {
          sbLevel = 3; sbParent = -1;
        }
        entry = { id: n.id, text: sbText, level: sbLevel, isSidebar: true, _parentIdx: sbParent };
      }

      if (entry) entries.push(entry);
    });

    return entries;
  }

  function buildTocHtml(entries) {
    if (entries.length < 2) return '';

    // 用 _parentIdx 直接建树，避免 level 推断导致的挂载混乱
    var byIdx = entries.map(function (e) { return { e: e, children: [] }; });
    var roots = [];
    byIdx.forEach(function (node, idx) {
      var p = node.e._parentIdx;
      if (typeof p === 'number' && p >= 0 && byIdx[p]) {
        byIdx[p].children.push(node);
      } else {
        roots.push(node);
      }
    });

    function renderNode(node) {
      var e = node.e;
      var cls = 'toc-l' + e.level;
      if (e.isSidebar) cls += ' toc-sidebar';
      var html = '<li><a class="' + cls + '" href="#' + esc(e.id) + '" data-toc-target="' + esc(e.id) + '">' + esc(e.text) + '</a>';
      if (node.children.length) {
        html += '<ul class="toc-sub">';
        node.children.forEach(function (c) { html += renderNode(c); });
        html += '</ul>';
      }
      html += '</li>';
      return html;
    }

    // 只渲染 h2 根（level===2 的 roots）；非 h2 根（异常情况）也渲染避免遗漏
    var html = '<aside class="toc-right" aria-label="本章目录">';
    html += '<div class="drawer-head"><span>本章目录</span><button type="button" class="drawer-close" data-drawer-close="toc" aria-label="关闭本章目录">×</button></div>';
    html += '<div class="toc-right-label">本章目录</div>';
    html += '<ul>';
    roots.forEach(function (node) { html += renderNode(node); });
    html += '</ul></aside>';
    return html;
  }

  function buildTocRight(mainEl) {
    mainEl = mainEl || document.querySelector('main.main');
    if (!mainEl) return '';
    var entries = collectTocEntries(mainEl);
    return buildTocHtml(entries);
  }

  function buildChapterPager() {
    var ch = currentCh();
    if (BODY.page() !== 'source' || ch < 1) return '';

    // 翻页走 READING_ORDER（单一真相源），容忍章号不连续
    var prev = D.pageNeighbor(-1);
    var next = D.pageNeighbor(1);
    var prevHtml = prev
      ? '<a class="chapter-prev" href="' + esc(prev.href) + '" title="' + esc(prev.label) + '"><span>← 上一章</span><span class="pager-sub">' + esc(prev.label) + '</span></a>'
      : '<span></span>';
    var nextHtml = next
      ? '<a class="chapter-next" href="' + esc(next.href) + '" title="' + esc(next.label) + '"><span>下一章 →</span><span class="pager-sub">' + esc(next.label) + '</span></a>'
      : '<span></span>';

    return '<nav class="chapter-pager" aria-label="章节翻页">' + prevHtml + nextHtml + '</nav>';
  }

  // ============================================================
  //  共享：围绕 main 构建 layout
  // ============================================================
  function buildLayout(mainEl, ch) {
    var layout = document.createElement('div');
    layout.className = 'layout';
    layout.innerHTML = buildSidebar(ch);
    layout.appendChild(mainEl);
    // 右侧目录由 refreshToc() 单独构建，保证可重入
    return layout;
  }

  function collectMainFromBody() {
    // 首页（index.html）本身已有 <main class="main">，直接复用，
    // 否则会再包一层 main.main → 双倍 padding + 嵌套 landmark。
    var existing = document.querySelector('main.main');
    if (existing) return existing;

    // 内容散落在 body 的非标准页，需要新建 main.main 收纳。
    var headerEl = document.querySelector('.site-header');
    var mainEl = document.createElement('main');
    mainEl.className = 'main';
    var node = headerEl ? headerEl.nextSibling : document.body.firstChild;
    while (node) {
      var next = node.nextSibling;
      mainEl.appendChild(node);
      node = next;
    }
    return mainEl;
  }

  function collectMainFromNavMount(navMount) {
    var mainEl = document.createElement('main');
    mainEl.className = 'main';
    while (navMount.nextSibling) mainEl.appendChild(navMount.nextSibling);
    return mainEl;
  }

  // ============================================================
  //  右侧目录：可重入构建 + scrollspy
  //  右侧目录：可重入构建 + scrollspy
  // ============================================================
  var scrollSpyObserver = null;
  var scrollSpyLinks = null;

  function refreshToc() {
    var mainEl = document.querySelector('main.main');
    if (!mainEl) return;
    var layout = document.querySelector('.layout');
    if (!layout) return;

    var old = layout.querySelector('.toc-right');
    if (old) old.parentNode.removeChild(old);

    var tocHtml = buildTocRight(mainEl);
    if (!tocHtml) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = tocHtml;
    if (wrap.firstChild) layout.appendChild(wrap.firstChild);

    bindScrollSpy();
  }

  function bindScrollSpy() {
    var links = document.querySelectorAll('.toc-right a[data-toc-target]');
    if (!links.length) return;

    // 解绑旧观察者
    if (scrollSpyObserver) { scrollSpyObserver.disconnect(); scrollSpyObserver = null; }
    scrollSpyLinks = links;

    if (!('IntersectionObserver' in window)) return;

    var headerH = 58;
    var headerOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10);
    if (headerOffset) headerH = headerOffset;

    var byId = {};
    var targets = [];
    links.forEach(function (a) {
      var id = a.getAttribute('data-toc-target');
      var el = document.getElementById(id);
      if (!el) return;
      byId[id] = a;
      targets.push(el);
    });
    if (!targets.length) return;

    var currentId = null;
    function setActive(id) {
      if (id === currentId) return;
      currentId = id;
      Object.keys(byId).forEach(function (k) {
        if (k === id) byId[k].classList.add('is-active');
        else byId[k].classList.remove('is-active');
      });
    }

    scrollSpyObserver = new IntersectionObserver(function (records) {
      var best = null;
      var bestTop = Infinity;
      records.forEach(function (r) {
        if (r.isIntersecting) {
          var top = r.boundingClientRect.top;
          if (top >= 0 && top < bestTop) {
            bestTop = top;
            best = r.target;
          }
        }
      });
      if (best) setActive(best.id);
    }, {
      rootMargin: '-' + (headerH + 20) + 'px 0px -70% 0px',
      threshold: 0
    });

    targets.forEach(function (t) { scrollSpyObserver.observe(t); });

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('data-toc-target');
        var el = document.getElementById(id);
        if (!el) return;
        e.preventDefault();
        var top = window.scrollY + el.getBoundingClientRect().top - headerH - 12;
        window.scrollTo({ top: top, behavior: 'smooth' });
        history.replaceState(null, '', '#' + id);
      });
    });
  }

  // ============================================================
  //  入口
  // ============================================================
  function render() {
    var body = document.body;
    var ch = currentCh();
    var page = BODY.page();

    // 1. header
    var headerMount = document.getElementById(IDS.MOUNT.HEADER);
    if (headerMount) {
      var tmp = document.createElement('div');
      tmp.innerHTML = buildHeader(ch);
      headerMount.parentNode.replaceChild(tmp.firstChild, headerMount);
    } else if (!document.querySelector('.site-header')) {
      var h = document.createElement('div');
      h.innerHTML = buildHeader(ch);
      document.body.insertBefore(h.firstChild, document.body.firstChild);
    }

    initFontControls();

    // 2. layout
    var layoutExists = document.querySelector('.layout');

    if (!layoutExists) {
      var navMount = document.getElementById(IDS.MOUNT.NAV);
      var mainEl;

      if (navMount) {
        mainEl = collectMainFromNavMount(navMount);
        var layout = buildLayout(mainEl, ch);
        navMount.parentNode.replaceChild(layout, navMount);
      } else {
        mainEl = collectMainFromBody();
        var layout2 = buildLayout(mainEl, ch);
        document.body.appendChild(layout2);
      }
    }

    if (!document.querySelector('.chapter-pager')) {
      var sourceWrap = document.querySelector('.source-wrap');
      var pagerHtml = buildChapterPager();
      if (sourceWrap && pagerHtml) sourceWrap.insertAdjacentHTML('beforeend', pagerHtml);
    }

    refreshToc();
    initMobileDrawers();
  }


  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

  function syncTocButtonVisibility() {
    var tocBtn = document.querySelector('[data-drawer-toggle="toc"]');
    if (!tocBtn) return;
    tocBtn.hidden = !document.querySelector('.toc-right');
  }

  var drawersBound = false;
  function initMobileDrawers() {
    syncTocButtonVisibility();
    var backdrop = document.querySelector('.drawer-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'drawer-backdrop';
      backdrop.hidden = true;
      document.body.appendChild(backdrop);
    }

    function closeDrawers() {
      var sb = document.querySelector('.sidebar');
      var tr = document.querySelector('.toc-right');
      var sbBtn = document.querySelector('[data-drawer-toggle="sidebar"]');
      var tocBtn = document.querySelector('[data-drawer-toggle="toc"]');
      if (sb) sb.classList.remove('is-open');
      if (tr) tr.classList.remove('is-open');
      if (sbBtn) sbBtn.setAttribute('aria-expanded', 'false');
      if (tocBtn) tocBtn.setAttribute('aria-expanded', 'false');
      backdrop.hidden = true;
      document.body.classList.remove('drawer-open');
    }

    function openDrawer(kind) {
      var target = kind === 'toc' ? document.querySelector('.toc-right') : document.querySelector('.sidebar');
      if (!target) return;
      var willOpen = !target.classList.contains('is-open');
      closeDrawers();
      if (!willOpen) return;
      target.classList.add('is-open');
      var btn = document.querySelector('[data-drawer-toggle="' + kind + '"]');
      if (btn) btn.setAttribute('aria-expanded', 'true');
      backdrop.hidden = false;
      document.body.classList.add('drawer-open');
      if (kind === 'sidebar') {
        var activeLink = target.querySelector('.is-active');
        if (activeLink && activeLink.scrollIntoView) {
          activeLink.scrollIntoView({ block: 'center' });
        }
      } else if (kind === 'toc') {
        var headerH = 58;
        var links = target.querySelectorAll('a[data-toc-target]');
        if (links.length) {
          var activeTocLink = links[0];
          links.forEach(function (a) {
            a.classList.remove('is-active');
            var el = document.getElementById(a.getAttribute('data-toc-target'));
            if (el && el.getBoundingClientRect().top <= headerH + 36) {
              activeTocLink = a;
            }
          });
          activeTocLink.classList.add('is-active');
          if (activeTocLink.scrollIntoView) {
            activeTocLink.scrollIntoView({ block: 'center' });
          }
        }
      }
    }

    if (drawersBound) return;
    drawersBound = true;

    document.addEventListener('click', function (e) {
      var toggleBtn = e.target.closest('[data-drawer-toggle]');
      if (toggleBtn) {
        openDrawer(toggleBtn.getAttribute('data-drawer-toggle'));
        return;
      }
      var homeCta = BODY.page() === 'home' ? e.target.closest('a.header-cta') : null;
      if (homeCta) {
        var chaptersEl = document.getElementById(IDS.HOME.CHAPTERS_ANCHOR);
        if (chaptersEl) {
          e.preventDefault();
          var hH = 58;
          var hVal = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10);
          if (hVal) hH = hVal;
          var targetTop = window.scrollY + chaptersEl.getBoundingClientRect().top - hH - 12;
          window.scrollTo({ top: targetTop, behavior: 'smooth' });
          history.replaceState(null, '', '#' + IDS.HOME.CHAPTERS_ANCHOR);
        }
        return;
      }
      if (e.target.closest('[data-drawer-close]') || e.target === backdrop) {
        closeDrawers();
        return;
      }
      if (e.target.closest('.toc-right a[data-toc-target]') || e.target.closest('.sidebar a')) {
        closeDrawers();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) {
        closeDrawers();
      }
    });

    window.addEventListener('resize', function () {
      if (!document.body.classList.contains('drawer-open')) return;
      if (window.innerWidth >= 1280) {
        closeDrawers();
      } else if (window.innerWidth > 1024) {
        var sb = document.querySelector('.sidebar');
        if (sb && sb.classList.contains('is-open')) closeDrawers();
      }
    });
  }

  // 暴露目录刷新能力
  if (window.GSH) window.GSH.refreshToc = function () {
    refreshToc();
    syncTocButtonVisibility();
  };
})();

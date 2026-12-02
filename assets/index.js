/* ============================================================
   DDIA 首页 · 章节卡片渲染
   依赖：util.js（先加载，提供 window.GSH）
   ============================================================ */
(function () {
  'use strict';

  var D = window.GSH;
  if (!D) { console.error('[index] util.js must be loaded first'); return; }

  var IDS = D.IDS;
  var data = D.data;
  var CHAPTERS = D.CHAPTERS;
  var pad = D.pad;
  var esc = D.esc;

  function renderTimeline() {
    var mount = document.getElementById(IDS.MOUNT.TIMELINE_LIST);
    if (!mount) return;
    var overview = data.overview();
    var html = '';
    var timelineChapters = CHAPTERS.slice().sort(function (a, b) {
      var aData = overview['ch' + pad(a.num)] || {};
      var bData = overview['ch' + pad(b.num)] || {};
      var aYear = parseInt(aData.period, 10) || 9999;
      var bYear = parseInt(bData.period, 10) || 9999;
      return aYear === bYear ? a.num - b.num : aYear - bYear;
    });
    timelineChapters.forEach(function (c) {
      var padded = pad(c.num);
      var ov = overview['ch' + padded] || {};
      html += '<li><a href="ch' + padded + '/source.html">';
      html += '<span class="timeline-period">' + esc(ov.period || '') + '</span>';
      html += '<span class="timeline-event">' + esc(ov.milestone || c.short) + '</span>';
      html += '<span class="timeline-chapter">第 ' + c.num + ' 章</span>';
      html += '</a></li>';
    });
    mount.innerHTML = html;
  }

  function renderChapterCards() {
    var mount = document.getElementById(IDS.MOUNT.CHAPTERS_LIST);
    if (!mount) return;
    var overview = data.overview();

    var html = '';
    var currentPart = 0;
    CHAPTERS.forEach(function (c) {
      var part = D.partOf(c.num);
      if (part && part.num !== currentPart) {
        if (currentPart) html += '</ol></section>';
        currentPart = part.num;
        var partSlug = D.PART_EXTRA_SLUG[part.num];
        html += '<section class="chapter-group">';
        html += '<h3><a href="' + partSlug + '/source.html">第' + part.num + '部分 · ' + esc(part.name) + '</a><span>' + esc(part.range) + '</span></h3>';
        html += '<ol>';
      }
      var padded = pad(c.num);
      var ov = overview['ch' + padded] || {};
      html += '<li id="ch' + padded + '"><a class="chapter-row" href="ch' + padded + '/source.html">';
      html += '<span class="chapter-number">' + padded + '</span>';
      html += '<span class="chapter-name">' + esc(c.name) + '</span>';
      if (ov.period) html += '<span class="chapter-time">' + esc(ov.period) + '</span>';
      if (ov.milestone) html += '<span class="chapter-label">' + esc(ov.milestone) + '</span>';
      html += '<span class="chapter-arrow" aria-hidden="true">→</span>';
      html += '</a></li>';
    });
    if (currentPart) html += '</ol></section>';
    mount.innerHTML = html;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      renderTimeline();
      renderChapterCards();
    });
  } else {
    renderTimeline();
    renderChapterCards();
  }
})();

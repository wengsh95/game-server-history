/* ============================================================
   GSH 共享工具（唯一来源）
   - 章节/部分元数据（CHAPTERS, PARTS, EXTRAS, READING_ORDER）
   - DOM ID 注册表（IDS）-- HTML ↔ JS 的显式契约
   - Body 属性访问（BODY）
   - 数据源访问器（data.*）
   - 共享小工具：esc / pad / hrefRoot / partOf / pageNeighbor / chapterContext
   ============================================================ */
(function (global) {
  'use strict';

  var CHAPTERS = [
    { num: 1,  name: '为什么游戏需要服务器：从街机到联机', short: '起源·街机·联机' },
    { num: 2,  name: 'MUD 与文字世界：第一代在线服务器',   short: 'MUD·文字世界' },
    { num: 3,  name: '从对等同步到权威服务器：可信裁决',    short: '权威服务器·可信裁决' },
    { num: 4,  name: '同步路线的分野与选型：从《毁灭战士》《雷神之锤》到帝国时代', short: '同步路线·分野与选型' },
    { num: 5,  name: '与延迟共处：预测、插值与延迟补偿', short: '预测·插值·延迟补偿' },
    { num: 6,  name: '猫鼠三十年：反作弊攻防史', short: '反作弊·攻防史' },
    { num: 7,  name: '分区分服与单一宇宙：从《网络创世纪》《魔兽世界》到 EVE', short: '分区分服·单一宇宙' },
    { num: 8,  name: '从房间广播到兴趣管理：AOI 的演进', short: 'AOI·兴趣管理' },
    { num: 9,  name: '世界如何活过重启：持久化与存储的演化', short: '持久化·存储演化' },
    { num: 10, name: '大厅、目录与匹配：在线平台的形成', short: 'Battle.net·Steam' },
    { num: 11, name: '跨服与 Megaserver：重组被切碎的世界', short: '跨服·Megaserver' },
    { num: 12, name: '全球化联机：区域分层、中继网络与边缘节点', short: '全球网络·中继' },
    { num: 13, name: '百人战场：Battle Royale 的规模跃迁', short: '百人战场·Battle Royale' },
    { num: 14, name: '掌上世界：移动弱网、帧同步复兴与跨端同服', short: '移动同步·跨端同服' },
    { num: 15, name: '云游戏与服务器架构的现代化', short: '云游戏·架构现代化' },
    { num: 16, name: '无银弹的年代：现代框架与服务器编排', short: '现代框架·编排' }
  ];

  var PARTS = [
    { num: 1, name: '从单机到联机',     range: '第1-3章',   invest: '1958—2001', reason: '街机与实验室游戏 -> MUD 持续世界 -> C/S 权威服务器', chapters: [1, 2, 3] },
    { num: 2, name: '同步、延迟与作弊', range: '第4-6章',   invest: '1993—2024', reason: '帧同步/状态同步的分野与选型 -> 预测、补偿与回滚 -> 反作弊攻防', chapters: [4, 5, 6] },
    { num: 3, name: '持续世界与在线平台', range: '第7-11章', invest: '1978—2014', reason: '分服与单一宇宙 -> AOI -> 持久化 -> 大厅与匹配 -> 跨服和 Megaserver', chapters: [7, 8, 9, 10, 11] },
    { num: 4, name: '全球化、移动与云端', range: '第12-16章', invest: '2006—2024', reason: '全球中继与跨平台 -> 百人战场 -> 移动弱网与跨端同服 -> 云游戏 -> 服务器编排', chapters: [12, 13, 14, 15, 16] }
  ];

  var EXTRAS = [
    { slug: 'preface',  name: '序言',         group: 'front' },
    { slug: 'part-i',   name: '第一部分导语', group: 'front' },
    { slug: 'part-ii',  name: '第二部分导语', group: 'front' },
    { slug: 'part-iii', name: '第三部分导语', group: 'front' },
    { slug: 'part-iv',  name: '第四部分导语', group: 'front' },
    { slug: 'epilogue', name: '结语',         group: 'back' },
    { slug: 'glossary', name: '术语表',       group: 'back' },
    { slug: 'colophon', name: '后记',         group: 'back' }
  ];

  var PART_EXTRA_SLUG = { 1: 'part-i', 2: 'part-ii', 3: 'part-iii', 4: 'part-iv' };

  var READING_ORDER = (function () {
    var order = [];
    var frontExtras = EXTRAS.filter(function (e) { return e.group === 'front'; });
    var backExtras = EXTRAS.filter(function (e) { return e.group === 'back'; });
    frontExtras.forEach(function (e) {
      if (e.slug.indexOf('part-') !== 0) order.push({ slug: e.slug, label: e.name, kind: 'extra' });
    });
    PARTS.forEach(function (p) {
      var pSlug = PART_EXTRA_SLUG[p.num];
      var pExtra = EXTRAS.filter(function (e) { return e.slug === pSlug; })[0];
      if (pExtra) order.push({ slug: pExtra.slug, label: pExtra.name, kind: 'extra' });
      p.chapters.forEach(function (cn) {
        var ch = CHAPTERS.filter(function (c) { return c.num === cn; })[0];
        order.push({ slug: 'ch' + pad(cn), label: cn + '. ' + ch.short, kind: 'chapter' });
      });
    });
    backExtras.forEach(function (e) { order.push({ slug: e.slug, label: e.name, kind: 'extra' }); });
    return order;
  })();

  var IDS = {
    MOUNT: {
      HEADER:          'header-mount',
      NAV:             'nav-mount',
      CHAPTERS_LIST:   'chapters-list',
      TIMELINE_LIST:   'timeline-list'
    },
    DATA: {
      OVERVIEW: 'overview-data'
    },
    HOME: {
      CHAPTERS_ANCHOR: 'chapters-mount'
    }
  };

  var BODY = {
    page:      function () { return document.body.getAttribute('data-page') || ''; },
    chapterNum: function () { return parseInt(document.body.getAttribute('data-ch-num') || '0', 10); },
    nav:       function () { return document.body.getAttribute('data-nav') || ''; }
  };

  function readJSON(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  var data = {
    overview: function () { return readJSON(IDS.DATA.OVERVIEW) || {}; }
  };

  var ASSET_VERSION = '20261202-history19';

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/`/g, '&#96;');
  }

  function hrefRoot() {
    if (BODY.chapterNum() > 0) return '../';
    if (BODY.page() === 'extra') return '../';
    if (BODY.page() === 'source') return '../';
    return '';
  }

  function partOf(num) {
    for (var i = 0; i < PARTS.length; i++) {
      if (PARTS[i].chapters.indexOf(num) >= 0) return PARTS[i];
    }
    return null;
  }

  function currentSlug() {
    var page = BODY.page();
    if (page === 'home') return '';
    var ch = BODY.chapterNum();
    if (ch > 0) return 'ch' + pad(ch);
    return document.body.getAttribute('data-ch') || '';
  }

  function pageNeighbor(offset) {
    var slug = currentSlug();
    if (!slug) return null;
    var idx = -1;
    for (var i = 0; i < READING_ORDER.length; i++) {
      if (READING_ORDER[i].slug === slug) { idx = i; break; }
    }
    if (idx < 0) return null;
    var target = READING_ORDER[idx + offset];
    if (!target) return null;
    return { slug: target.slug, label: target.label, href: hrefRoot() + target.slug + '/source.html' };
  }

  function chapterContext() {
    var page = BODY.page();
    if (page === 'home') return '';
    var ch = BODY.chapterNum();
    if (ch > 0) {
      var part = partOf(ch);
      return (part ? part.name : '') + ' · Ch' + ch;
    }
    var slug = document.body.getAttribute('data-ch') || '';
    var extra = EXTRAS.filter(function (e) { return e.slug === slug; })[0];
    return extra ? extra.name : '';
  }

  global.GSH = {
    CHAPTERS: CHAPTERS,
    PARTS:    PARTS,
    EXTRAS:   EXTRAS,
    PART_EXTRA_SLUG: PART_EXTRA_SLUG,
    READING_ORDER: READING_ORDER,
    IDS:      IDS,
    BODY:     BODY,
    data:     data,
    pad:      pad,
    esc:      esc,
    hrefRoot: hrefRoot,
    partOf:   partOf,
    pageNeighbor:  pageNeighbor,
    chapterContext: chapterContext,
    ASSET_VERSION: ASSET_VERSION
  };
})(window);

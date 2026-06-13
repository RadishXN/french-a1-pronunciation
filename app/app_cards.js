/* app_cards.js — 单词卡 Tab */
(function () {
  "use strict";
  var A = window.__APP;
  var WORDS = A.WORDS, $ = A.$, speak = A.speak;

  // 构建单元筛选
  var unites = {};
  WORDS.forEach(function (w) { if (w.unite) unites[w.unite] = 1; });
  var uniteKeys = Object.keys(unites).sort();
  var sel = $("uniteSel");
  var optAll = document.createElement("option");
  optAll.value = ""; optAll.textContent = "全部单元 (" + WORDS.length + ")";
  sel.appendChild(optAll);
  uniteKeys.forEach(function (u) {
    var n = WORDS.filter(function (w) { return w.unite === u; }).length;
    var o = document.createElement("option");
    o.value = u; o.textContent = u + " (" + n + ")";
    sel.appendChild(o);
  });
  $("count").textContent = WORDS.length + " 词";

  var pool = WORDS.slice();
  var cur = null;
  var flipped = false;

  function filterPool() {
    var u = sel.value;
    pool = u ? WORDS.filter(function (w) { return w.unite === u; }) : WORDS.slice();
    if (!pool.length) pool = WORDS.slice();
  }
  function next() {
    flipped = false;
    cur = pool[Math.floor(Math.random() * pool.length)];
    render();
  }
  function render() {
    if (!cur) return;
    $("fcFront").classList.toggle("hidden", flipped);
    $("fcBack").classList.toggle("hidden", !flipped);
    $("fcWord").textContent = cur.fr;
    $("fcPos").textContent = cur.pos || "";
    // 分段
    var segBox = $("fcSeg");
    if ($("segToggle").checked) {
      segBox.classList.remove("hidden");
      A.renderSegments(segBox, cur.clean, false);
      segBox.style.textAlign = "center";
    } else {
      segBox.classList.add("hidden");
    }
    // 背面
    $("fcWord2").textContent = cur.fr;
    $("fcIpa").textContent = cur.ipa;
    $("fcZh").textContent = cur.zh;
    $("fcEn").textContent = cur.en;
    $("fcMeta").textContent = [cur.pos, cur.unite, cur.lecon].filter(Boolean).join(" · ");
  }

  $("flashcard").addEventListener("click", function () {
    flipped = !flipped;
    render();
  });
  sel.addEventListener("change", function () { filterPool(); next(); });
  $("segToggle").addEventListener("change", render);
  $("btnNext").addEventListener("click", function (e) { e.stopPropagation(); next(); });
  $("btnSpeak").addEventListener("click", function (e) { e.stopPropagation(); if (cur) speak(cur.clean); });

  // 滑动切换
  var sx = 0;
  var fc = $("flashcard");
  fc.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  fc.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 60) { next(); }
  }, { passive: true });

  filterPool();
  next();
})();

/* app.js — 主逻辑：Tab 切换、单词卡、发音、规则页、训练页 */
(function () {
  "use strict";
  var WORDS = window.WORDS || [];
  var RULES = window.RULES || [];
  var COLOR = window.RULE_COLOR || {};
  var seg = window.FR.segmentWord;
  var $ = function (id) { return document.getElementById(id); };
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#333";
  }
  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* ---------- 发音 (Web Speech API) ---------- */
  var frVoice = null;
  function pickVoice() {
    var vs = speechSynthesis.getVoices();
    frVoice = vs.filter(function (v) { return /^fr(-|_|$)/i.test(v.lang); })[0] ||
              vs.filter(function (v) { return /fr/i.test(v.lang); })[0] || null;
  }
  if ("speechSynthesis" in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) { return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR";
      if (frVoice) u.voice = frVoice;
      u.rate = 0.85;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- Tab 切换 ---------- */
  var tabs = document.querySelectorAll("nav.tabbar button");
  tabs.forEach(function (b) {
    b.addEventListener("click", function () {
      tabs.forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      ["cards", "rules", "train"].forEach(function (t) {
        $("tab-" + t).classList.toggle("hidden", t !== b.dataset.tab);
      });
    });
  });

  /* ---------- 着色分段渲染 ---------- */
  function renderSegments(container, word, clickable, onClick) {
    container.innerHTML = "";
    var info = seg(word);
    info.segments.forEach(function (s) {
      if (s.rule === "sep" && s.g === " ") {
        container.appendChild(document.createTextNode(" "));
        return;
      }
      var span = document.createElement("span");
      span.className = "seg" + (clickable ? " clk" : "");
      span.textContent = s.g;
      var col = cssVar(COLOR[s.rule] || "--ink");
      // 有声/规则段着底色，普通辅音元音只着字色
      if (["nasal", "vgroup", "soft", "hard", "final_cflr", "double", "tion", "digraph", "x", "h", "mute_e", "final_mute", "mute"].indexOf(s.rule) >= 0) {
        span.style.background = hexA(col, .18);
        span.style.color = col;
      }
      if (clickable) {
        span.addEventListener("click", function (ev) {
          ev.stopPropagation();
          onClick(s, info);
        });
      }
      container.appendChild(span);
    });
    return info;
  }
  function hexA(hex, a) {
    hex = hex.replace("#", "");
    if (hex.length === 3) hex = hex.split("").map(function (c) { return c + c; }).join("");
    var r = parseInt(hex.substr(0, 2), 16), g = parseInt(hex.substr(2, 2), 16), b = parseInt(hex.substr(4, 2), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }
  window.__APP = { WORDS: WORDS, RULES: RULES, seg: seg, $: $, speak: speak, rand: rand,
                   renderSegments: renderSegments, cssVar: cssVar };
})();

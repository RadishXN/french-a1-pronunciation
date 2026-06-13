/* app_train.js — 拼读训练 Tab：看词分段 + 小测验 */
(function () {
  "use strict";
  var A = window.__APP;
  var WORDS = A.WORDS, $ = A.$, speak = A.speak, seg = A.seg, rand = A.rand;

  /* 训练用词：取较短、规则清晰的纯字母词 */
  var TW = WORDS.filter(function (w) {
    return /^[a-zàâäéèêëîïôöùûüœç]+$/i.test(w.clean) && w.clean.length >= 3 && w.clean.length <= 11;
  });
  if (!TW.length) TW = WORDS.slice();

  /* ---- 模式切换 ---- */
  function showMode(m) {
    $("trainSeg").classList.toggle("hidden", m !== "seg");
    $("trainQuiz").classList.toggle("hidden", m !== "quiz");
    $("modeSeg").className = "btn big" + (m === "seg" ? "" : " ghost");
    $("modeQuiz").className = "btn big" + (m === "quiz" ? "" : " ghost");
    if (m === "quiz") newQuiz();
  }
  $("modeSeg").addEventListener("click", function () { showMode("seg"); });
  $("modeQuiz").addEventListener("click", function () { showMode("quiz"); });

  /* ---- 模式A：看词分段 ---- */
  var segCur = null;
  function legend() {
    var items = [
      ["--r-nasal", "鼻化元音"], ["--r-vgroup", "元音组合"], ["--r-soft", "c/g软音"],
      ["--r-hard", "c/g硬音"], ["--r-cflr", "词尾CFLR"], ["--r-mute", "哑音"],
      ["--r-double", "双写"], ["--r-tion", "tion/x"], ["--r-digraph", "ch/ph/gn"]
    ];
    return items.map(function (it) {
      return "<span style='color:" + A.cssVar(it[0]) + "'>■</span>" + it[1];
    }).join("  ");
  }
  function segNext() {
    segCur = rand(TW);
    A.renderSegments($("tsWord"), segCur.clean, true, function (s) {
      $("tsPanel").innerHTML = "<b>" + s.g + "</b> → " +
        (s.ipa ? "/" + s.ipa + "/" : "（不发音）") + "<br><span class='small'>" + s.note + "</span>";
    });
    $("tsPanel").innerHTML = "<b>" + segCur.fr + "</b> &nbsp;" + seg(segCur.clean).ipa +
      "<br><span class='small'>" + segCur.zh + " — 点击彩色字母段查看规则</span>";
    $("tsLegend").innerHTML = legend();
  }
  $("tsNext").addEventListener("click", segNext);
  $("tsSpeak").addEventListener("click", function () { if (segCur) speak(segCur.clean); });

  /* ---- 模式B：小测验 ---- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var streak = 0, best = +(lsGet("fr_best") || 0);
  var qCur = null, answered = false;

  // 题型生成器：返回 {prompt, word, options:[{t,ok}], explain}
  var GENS = [
    function (w) { // 词尾 e 是否发音
      var last = w.clean[w.clean.length - 1].toLowerCase();
      if (last !== "e") return null;
      return {
        prompt: "这个词结尾的 e 发音吗？", word: w,
        options: [{ t: "不发音（哑音 e）", ok: true }, { t: "发音", ok: false }],
        explain: "词尾 e 通常不发音。完整读音 " + seg(w.clean).ipa
      };
    },
    function (w) { // 词尾辅音是否发音
      var last = w.clean[w.clean.length - 1].toLowerCase();
      if ("aeiouyàâéèêëîïôûü".indexOf(last) >= 0) return null;
      var sound = "cflr".indexOf(last) >= 0;
      return {
        prompt: "词尾辅音「" + last + "」发音吗？", word: w,
        options: [{ t: "发音", ok: sound }, { t: "不发音", ok: !sound }],
        explain: sound ? ("「长发丽人」C·F·L·R 在词尾发音。" + seg(w.clean).ipa)
                       : ("词尾辅音一般不发音（非 CFLR）。" + seg(w.clean).ipa)
      };
    },
    function (w) { // 是否含鼻化元音
      var info = seg(w.clean);
      var hasNasal = info.segments.some(function (s) { return s.rule === "nasal"; });
      return {
        prompt: "这个词里有鼻化元音吗？", word: w,
        options: [{ t: "有鼻化元音", ok: hasNasal }, { t: "没有", ok: !hasNasal }],
        explain: (hasNasal ? "含鼻化元音。" : "不含鼻化元音（注意鼻音解体）。") + info.ipa
      };
    }
  ];

  function newQuiz() {
    answered = false;
    $("qFb").classList.add("hidden");
    // 随机选词 + 能出题的题型
    var q = null, tries = 0;
    while (!q && tries < 50) {
      var w = rand(TW);
      var g = rand(GENS);
      q = g(w);
      tries++;
    }
    if (!q) { q = GENS[2](rand(TW)); }
    qCur = q;
    $("qPrompt").textContent = q.prompt;
    $("qWord").textContent = q.word.fr;
    var box = $("qOpts");
    box.innerHTML = "";
    // 打乱选项
    var opts = q.options.slice().sort(function () { return Math.random() - 0.5; });
    opts.forEach(function (o) {
      var btn = document.createElement("button");
      btn.className = "opt";
      btn.textContent = o.t;
      btn.addEventListener("click", function () { answer(btn, o); });
      box.appendChild(btn);
    });
    updateScore();
  }
  function answer(btn, o) {
    if (answered) return;
    answered = true;
    var opts = $("qOpts").querySelectorAll(".opt");
    opts.forEach(function (b) {
      var t = b.textContent;
      var matched = qCur.options.filter(function (x) { return x.t === t; })[0];
      if (matched && matched.ok) b.classList.add("correct");
    });
    if (!o.ok) btn.classList.add("wrong");
    streak = o.ok ? streak + 1 : 0;
    if (streak > best) { best = streak; lsSet("fr_best", best); }
    var fb = $("qFb");
    fb.classList.remove("hidden");
    fb.innerHTML = (o.ok ? "✅ 正确！" : "❌ 再想想。") + "<br>" + qCur.explain;
    speak(qCur.word.clean);
    updateScore();
  }
  function updateScore() {
    $("qScore").textContent = "连续答对 " + streak + " · 最佳 " + best;
  }
  $("qNext").addEventListener("click", newQuiz);
  $("qSpeak").addEventListener("click", function () { if (qCur) speak(qCur.word.clean); });

  segNext();
})();

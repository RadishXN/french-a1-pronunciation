/* app_rules.js — 发音规则 Tab */
(function () {
  "use strict";
  var A = window.__APP;
  var RULES = A.RULES, $ = A.$, speak = A.speak, seg = A.seg;
  var list = $("rulesList");

  RULES.forEach(function (rule, idx) {
    var card = document.createElement("div");
    card.className = "rulecard";

    var head = document.createElement("div");
    head.className = "rulehead";
    head.style.color = rule.color;
    head.innerHTML = "<span>" + rule.title + "</span><span>" + (idx === 0 ? "▾" : "▸") + "</span>";
    card.appendChild(head);

    var body = document.createElement("div");
    body.className = "rulebody";
    if (idx !== 0) body.style.display = "none";

    var ul = document.createElement("div");
    rule.items.forEach(function (it) {
      var p = document.createElement("p");
      p.style.margin = "8px 0";
      p.innerHTML = "• " + it;
      ul.appendChild(p);
    });
    body.appendChild(ul);

    if (rule.warn) {
      var w = document.createElement("div");
      w.className = "warn";
      w.innerHTML = rule.warn;
      body.appendChild(w);
    }

    // 例词
    if (rule.ex && rule.ex.length) {
      var exWrap = document.createElement("div");
      exWrap.style.marginTop = "10px";
      rule.ex.forEach(function (word) {
        var info = seg(word);
        var chip = document.createElement("span");
        chip.className = "ex";
        chip.innerHTML = "🔊 " + word + " <span class='ipa'>" + info.ipa + "</span>";
        chip.addEventListener("click", function () { speak(word); });
        exWrap.appendChild(chip);
      });
      body.appendChild(exWrap);
    }
    card.appendChild(body);

    head.addEventListener("click", function () {
      var open = body.style.display !== "none";
      body.style.display = open ? "none" : "block";
      head.querySelector("span:last-child").textContent = open ? "▸" : "▾";
    });

    list.appendChild(card);
  });
})();

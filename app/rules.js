/* 法语拼读引擎 — 纯规则 G2P + 分段标注
 * segmentWord(word) -> { ipa, segments:[{g, ipa, rule, note}] }
 * g    : 这一段的字母
 * ipa  : 该段音标（'' = 哑音）
 * rule : 规则ID（用于上色 + 点开解释）
 * note : 简短中文说明
 * 规则与教学卡片一一对应。A1 教学用，覆盖绝大多数基础词。
 */
(function (global) {
  "use strict";

  var VOWELS = "aeiouyàâäéèêëîïôöùûüœ";
  var isV = function (c) { return c && VOWELS.indexOf(c.toLowerCase()) >= 0; };
  // 鼻化时算"元音字母"的范围（用于鼻音解体判断：n/m 后跟元音则解体）
  var isVowelLetter = function (c) { return c && "aeiouyàâäéèêëîïôöùûüœ".indexOf(c.toLowerCase()) >= 0; };

  // 鼻化元音组合 -> IPA（按长度降序匹配）
  var NASAL = [
    ["oin", "wɛ̃"], ["ien", "jɛ̃"],
    ["aim", "ɛ̃"], ["ain", "ɛ̃"], ["eim", "ɛ̃"], ["ein", "ɛ̃"],
    ["yn", "ɛ̃"], ["ym", "ɛ̃"],
    ["um", "œ̃"], ["un", "œ̃"],
    ["om", "ɔ̃"], ["on", "ɔ̃"],
    ["am", "ɑ̃"], ["an", "ɑ̃"], ["em", "ɑ̃"], ["en", "ɑ̃"],
    ["im", "ɛ̃"], ["in", "ɛ̃"]
  ];

  // 普通元音字母组合 -> IPA（按长度降序）
  var VGROUP = [
    ["eau", "o"], ["œu", "œ"], ["oeu", "œ"],
    ["au", "o"], ["eu", "ø"], ["ou", "u"], ["oi", "wa"],
    ["ai", "ɛ"], ["ei", "ɛ"], ["ay", "ɛ"]
  ];

  // 单元音字母 -> IPA
  var VSINGLE = {
    "a": "a", "à": "a", "â": "ɑ", "ä": "a",
    "e": "ə", "é": "e", "è": "ɛ", "ê": "ɛ", "ë": "ɛ",
    "i": "i", "î": "i", "ï": "i", "y": "i",
    "o": "ɔ", "ô": "o", "ö": "o",
    "u": "y", "ù": "y", "û": "y", "ü": "y",
    "œ": "œ"
  };

  // 是否在词尾（忽略已处理位置后面是否还有发音字母）
  function lower(w) { return w.toLowerCase(); }

  // 主函数
  function segmentWord(rawWord) {
    var word = (rawWord || "").trim();
    var w = lower(word);
    var n = w.length;
    var segs = [];
    var i = 0;

    function pushFromOriginal(start, len, ipa, rule, note) {
      segs.push({ g: word.substr(start, len), ipa: ipa, rule: rule, note: note });
    }

    while (i < n) {
      var c = w[i];
      var rest = w.slice(i);

      // 非字母（空格、撇号、连字符）直接原样输出
      if (!/[a-zàâäéèêëîïôöùûüœç]/.test(c)) {
        pushFromOriginal(i, 1, c === " " ? " " : "", "sep", "");
        i += 1;
        continue;
      }

      // --- 词尾 -er → /e/（动词/名词，r 不发音）；-ez → /e/ ---
      // 仅当 er/ez 在词尾，且词长>3（避免 mer/fer/cher 等短词，及 hier）
      if ((rest === "er") && n > 3 && w !== "hier" && w !== "amer" && w !== "fier" && w !== "cher" && w !== "hiver" && w !== "enfer" && w !== "super") {
        pushFromOriginal(i, 2, "e", "er_end", "词尾 -er 读 /e/，r 不发音");
        i += 2; continue;
      }
      if (rest === "ez" && n > 2) {
        pushFromOriginal(i, 2, "e", "er_end", "词尾 -ez 读 /e/，z 不发音");
        i += 2; continue;
      }
      // --- 词尾 -et → /ɛ/（t 不发音）：billet, ticket… ---
      if (rest === "et" && n > 2) {
        pushFromOriginal(i, 2, "ɛ", "er_end", "词尾 -et 读 /ɛ/，t 不发音");
        i += 2; continue;
      }

      // --- yod 半元音 /j/ ---
      // 先处理 元音+il(l) 整体：ail/eil/euil/ueil/ouil (+e)
      var YODV = [
        ["aill", "aj"], ["eill", "ɛj"], ["euill", "œj"], ["ueill", "œj"], ["ouill", "uj"],
        ["ail", "aj"], ["eil", "ɛj"], ["euil", "œj"], ["ueil", "œj"], ["ouil", "uj"]
      ];
      var yodHit = null;
      for (var yi = 0; yi < YODV.length; yi++) {
        if (rest.indexOf(YODV[yi][0]) === 0) { yodHit = YODV[yi]; break; }
      }
      if (yodHit) {
        pushFromOriginal(i, yodHit[0].length, yodHit[1], "yod", yodHit[0] + " 读 /" + yodHit[1] + "/");
        i += yodHit[0].length; continue;
      }
      // ill：辅音+ill → /ij/，元音+ill → /j/。例外 vill(e)/ village → /il/
      if (rest.indexOf("ill") === 0) {
        var before = w[i - 1];
        // 例外词：ville/village(vill)、mille/million/milliard(mill)、tranquille(quill)、bacille 等 → /il/
        var stem = w.slice(0, i + 3);
        var isIlExc = /(^|[^aeiouyàâéèêëîïôû])(vill|mill|quill|bacill|distill)$/.test(stem) ||
                      w === "il" || w.indexOf("tranquill") === 0;
        if (isIlExc) {
          pushFromOriginal(i, 3, "il", "double", "此词 ill 读 /il/（例外）");
        } else if (before && isV(before)) {
          pushFromOriginal(i, 3, "j", "yod", "元音+ill 读 /j/");
        } else {
          pushFromOriginal(i, 3, "ij", "yod", "辅音+ill 读 /ij/");
        }
        i += 3; continue;
      }
      // 词尾 il 前为辅音（如 il, avril）→ /il/，不在此特殊处理（走普通逻辑）

      // --- h 永远哑音 ---
      if (c === "h") {
        pushFromOriginal(i, 1, "", "h", "h 不发音");
        i += 1;
        continue;
      }

      // --- 固定辅音组合 ---
      if (rest.indexOf("ch") === 0) { pushFromOriginal(i, 2, "ʃ", "digraph", "ch 读 /ʃ/"); i += 2; continue; }
      if (rest.indexOf("ph") === 0) { pushFromOriginal(i, 2, "f", "digraph", "ph 读 /f/"); i += 2; continue; }
      if (rest.indexOf("gn") === 0) { pushFromOriginal(i, 2, "ɲ", "digraph", "gn 读 /ɲ/"); i += 2; continue; }
      if (rest.indexOf("th") === 0) { pushFromOriginal(i, 2, "t", "digraph", "th 读 /t/，h 不发音"); i += 2; continue; }
      // qu / gu + e,i,y -> /k/ /g/（u 不发音）
      if (rest.indexOf("qu") === 0) { pushFromOriginal(i, 2, "k", "qu", "qu 读 /k/，u 不发音"); i += 2; continue; }
      if (rest.indexOf("gu") === 0 && isV(w[i + 2]) && "eiyéèê".indexOf(w[i + 2]) >= 0) {
        pushFromOriginal(i, 2, "g", "gu", "gu 在 e/i 前读 /g/，u 不发音"); i += 2; continue;
      }

      // --- sion / ssion 后缀 -> /sjɔ̃/ ---
      if (rest.indexOf("ssion") === 0) {
        pushFromOriginal(i, 5, "sjɔ̃", "tion", "ssion 读 /sjɔ̃/");
        i += 5; continue;
      }
      if (rest.indexOf("sion") === 0 && i > 0) {
        pushFromOriginal(i, 4, "sjɔ̃", "tion", "sion 读 /sjɔ̃/");
        i += 4; continue;
      }

      // --- cc 双写：在 e/i/y 前 /ks/，否则 /k/ ---
      if (rest.indexOf("cc") === 0) {
        if ("eiyéèê".indexOf(w[i + 2]) >= 0) {
          pushFromOriginal(i, 2, "ks", "double", "cc 在 e/i 前读 /ks/");
        } else {
          pushFromOriginal(i, 2, "k", "double", "cc 读 /k/");
        }
        i += 2; continue;
      }

      // --- tion / stion ---
      if (rest.indexOf("tion") === 0) {
        if (i > 0 && w[i - 1] === "s") {
          // stion: t 恢复 /t/
          pushFromOriginal(i, 4, "tjɔ̃", "tion", "s 后的 tion，t 发本音 → /stjɔ̃/");
        } else {
          pushFromOriginal(i, 4, "sjɔ̃", "tion", "tion 读 /sjɔ̃/");
        }
        i += 4; continue;
      }

      global.__FRG2P_handleCore(w, word, i, segs, n, pushFromOriginal, function (adv) { i += adv; });
      // __FRG2P_handleCore 负责处理鼻化/元音组合/c/g/单字母/词尾，并通过回调推进 i
    }

    var ipa = "/" + segs.map(function (s) { return s.ipa; }).join("") + "/";
    return { ipa: ipa, segments: segs, word: word };
  }

  global.FR = global.FR || {};
  global.FR.segmentWord = segmentWord;
  global.FR._isV = isV;
  global.FR._isVowelLetter = isVowelLetter;
  global.FR._NASAL = NASAL;
  global.FR._VGROUP = VGROUP;
  global.FR._VSINGLE = VSINGLE;
})(typeof window !== "undefined" ? window : globalThis);

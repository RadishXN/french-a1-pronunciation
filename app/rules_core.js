/* rules_core.js — segmentWord 的核心字母处理逻辑
 * 处理：鼻化元音(含解体例外)、元音字母组合、c/g 软硬音、单元音、
 *       双写辅音合并、x、词尾哑音 e、词尾辅音长发丽人规则。
 */
(function (global) {
  "use strict";
  var FR = global.FR;
  var isV = FR._isV, isVowelLetter = FR._isVowelLetter;
  var NASAL = FR._NASAL, VGROUP = FR._VGROUP, VSINGLE = FR._VSINGLE;

  // 词尾辅音：默认哑音；C F L R 例外发音（"长发丽人"）
  var FINAL_SOUND = { "c": "k", "f": "f", "l": "l", "r": "ʁ" };
  // 普通辅音 -> IPA
  var CONS = {
    "b": "b", "c": "k", "d": "d", "f": "f", "g": "g", "j": "ʒ", "k": "k",
    "l": "l", "m": "m", "n": "n", "p": "p", "q": "k", "r": "ʁ", "s": "s",
    "t": "t", "v": "v", "w": "w", "x": "ks", "z": "z", "ç": "s"
  };

  global.__FRG2P_handleCore = function (w, word, i, segs, n, push, advance) {
    var c = w[i];
    var rest = w.slice(i);

    // ---------- 1. 鼻化元音（含解体例外）----------
    for (var k = 0; k < NASAL.length; k++) {
      var combo = NASAL[k][0];
      if (rest.indexOf(combo) === 0) {
        var after = w[i + combo.length];           // 组合后的字母
        var nasalLetter = combo[combo.length - 1];  // n 或 m
        // 解体例外1：后紧跟元音字母
        // 解体例外2：n/m 双写 (如 nn, mm)
        var dissolve = false;
        if (after && isVowelLetter(after)) dissolve = true;
        if (after === nasalLetter) dissolve = true; // 双写
        if (!dissolve) {
          push(i, combo.length, NASAL[k][1], "nasal", combo + " 鼻化元音 /" + NASAL[k][1] + "/");
          advance(combo.length);
          return;
        }
        // 解体：把元音部分按普通处理，n/m 留给后续作普通辅音 —— 跳出鼻化，继续走下面普通逻辑
        break;
      }
    }

    // ---------- 2. 元音字母组合 ----------
    for (var v = 0; v < VGROUP.length; v++) {
      if (rest.indexOf(VGROUP[v][0]) === 0) {
        push(i, VGROUP[v][0].length, VGROUP[v][1], "vgroup", VGROUP[v][0] + " 读 /" + VGROUP[v][1] + "/");
        advance(VGROUP[v][0].length);
        return;
      }
    }

    // ---------- 3. c / g 软硬音 ----------
    if (c === "c") {
      var nc = w[i + 1];
      if (nc && "eiyéèêë".indexOf(nc) >= 0) {
        push(i, 1, "s", "soft", "c 在 e/i/y 前软化 /s/");
      } else {
        push(i, 1, "k", "hard", "c 读 /k/");
      }
      advance(1); return;
    }
    if (c === "ç") { push(i, 1, "s", "soft", "ç 读 /s/"); advance(1); return; }
    if (c === "g") {
      var ng = w[i + 1];
      if (ng && "eiyéèê".indexOf(ng) >= 0) {
        push(i, 1, "ʒ", "soft", "g 在 e/i/y 前软化 /ʒ/");
      } else {
        push(i, 1, "g", "hard", "g 读 /g/");
      }
      advance(1); return;
    }

    // ---------- 4. x ----------
    if (c === "x") {
      // ex / inex + 元音 -> /gz/
      var pre = w.slice(0, i + 1);
      if ((/(^|.*?)(in)?ex$/.test(pre)) && isVowelLetter(w[i + 1])) {
        push(i, 1, "gz", "x", "ex+元音 浊化 /gz/");
      } else {
        push(i, 1, "ks", "x", "x 读 /ks/");
      }
      advance(1); return;
    }

    // ---------- 5. 双写辅音合并 ----------
    if (!isV(c) && c === w[i + 1] && CONS[c]) {
      push(i, 2, CONS[c], "double", "双写 " + c + c + " 只发一个音");
      advance(2); return;
    }

    // ---------- 6. 单元音字母 ----------
    if (VSINGLE[c]) {
      var isLast = (i === n - 1);
      // 词尾 e 哑音（但单字母词如 "le" 仍读，简单处理：词长>1 且为 e/而非 é）
      if (c === "e" && isLast && word.length > 1) {
        push(i, 1, "", "mute_e", "词尾 e 不发音");
        advance(1); return;
      }
      push(i, 1, VSINGLE[c], "vowel", "元音 " + c + " /" + VSINGLE[c] + "/");
      advance(1); return;
    }

    // ---------- 7. 辅音 ----------
    if (CONS[c]) {
      var last = (i === n - 1);
      if (last) {
        if (FINAL_SOUND[c]) {
          push(i, 1, FINAL_SOUND[c], "final_cflr", "词尾 " + c.toUpperCase() + " 发音（长发丽人）");
        } else if (c === "e") {
          push(i, 1, "", "mute", "词尾不发音");
        } else {
          push(i, 1, "", "final_mute", "词尾辅音 " + c + " 不发音");
        }
      } else {
        push(i, 1, CONS[c], "cons", "辅音 " + c + " /" + CONS[c] + "/");
      }
      advance(1); return;
    }

    // 兜底
    push(i, 1, "", "unknown", "");
    advance(1);
  };
})(typeof window !== "undefined" ? window : globalThis);

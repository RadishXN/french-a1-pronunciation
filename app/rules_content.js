/* rules_content.js — Tab2 发音规则的教学文案 + 规则配色映射 */
(function (global) {
  "use strict";

  // ruleId -> 颜色变量名（用于分段着色）
  global.RULE_COLOR = {
    nasal: "--r-nasal", vgroup: "--r-vgroup", soft: "--r-soft", hard: "--r-hard",
    mute_e: "--r-mute", mute: "--r-mute", final_mute: "--r-mute", h: "--r-h",
    final_cflr: "--r-cflr", double: "--r-double", tion: "--r-tion",
    digraph: "--r-digraph", qu: "--r-hard", gu: "--r-hard", x: "--r-tion",
    yod: "--r-soft", er_end: "--r-vgroup",
    cons: "--ink", vowel: "--ink", sep: "--ink", unknown: "--muted"
  };

  // 教学卡片。ex: 例词数组，渲染时实时算 IPA。
  global.RULES = [
    {
      title: "核心四原则", color: "#1d3557",
      items: [
        "<b>词尾元音 e：</b>单词结尾的 <b>e</b> 通常不发音（直接去掉）。结尾若是 a/i/o/u 则必须发音。",
        "<b>词尾辅音（长发丽人）：</b>大部分词尾辅音<b>不发音</b>，只有 <b>C·F·L·R</b> 在词尾时发音。口诀「长发丽人」。",
        "<b>H 隐身：</b>字母 <b>h</b> 永远不发音。",
        "<b>双写合并：</b>两个相同字母叠在一起（mm/nn/tt…）只发一个音。"
      ],
      ex: ["table", "ami", "sac", "actif", "journal", "bonjour", "homme", "bonne"]
    },
    {
      title: "一、单辅音特殊发音", color: "#577590",
      items: [
        "<b>H</b>：永远不发音 — héros, homme, thé。",
        "<b>R</b>：法语小舌音 /ʁ/，类似清嗓子的摩擦 — rare, radio, gare。",
        "<b>J</b>：固定 /ʒ/，类似英语 measure 的 s — je, bonjour, jade。",
        "<b>Z</b>：浊音 /z/ — zéro, zone。",
        "<b>C</b>：在 a/o/u/辅音/词尾前读 /k/（classe, sac）；在 e/i/y 前软化 /s/（ici, France, cycle）。",
        "<b>G</b>：在 a/o/u/辅音前读 /g/（glace）；在 e/i/y 前软化 /ʒ/（girafe, gym）。",
        "<b>X</b>：通常 /ks/（taxi, texte）；前缀 ex-/inex- 后接元音时浊化 /gz/（exercice, exiger）。"
      ],
      ex: ["rare", "je", "zéro", "classe", "ici", "girafe", "gym", "taxi", "exercice"]
    },
    {
      title: "二、常见元音组合", color: "#2a9d8f",
      items: [
        "<b>ai / ei</b> → /ɛ/，开口偏小的「哎」— faire, clair, seine。",
        "<b>eu / œu</b> → /ø/ 或 /œ/，嘴唇向前拢圆 — bleu, feu, leur, fleur。",
        "<b>au / eau</b> → /o/ — auto, aussi, eau。",
        "<b>ou</b> → /u/，圆唇「乌」— amour, doux, où。",
        "<b>oi</b> → /wa/，「哇」— moi, toi, voir。"
      ],
      ex: ["faire", "bleu", "eau", "amour", "moi"]
    },
    {
      title: "三、鼻化元音", color: "#e76f51",
      items: [
        "<b>am/an/em/en</b> → /ɑ̃/，嘴巴张大 — enfant, ensemble。",
        "<b>om/on</b> → /ɔ̃/，嘴唇拢圆 — bonbon, salon。",
        "<b>um/un</b> → /œ̃/ — un, lundi。",
        "<b>im/in/aim/ain/eim/ein/ym/yn</b> → /ɛ̃/，嘴角向两边扯开 — important, simple, faim。"
      ],
      ex: ["enfant", "bonbon", "un", "important", "faim"],
      warn: "🚨 鼻音解体：只要 n/m 后面<b>紧跟元音字母</b>，或 n/m <b>双写</b>，鼻化立即失效，n/m 当普通辅音读。例：Fanny, mamie, bonne, parfumerie。"
    },
    {
      title: "四、半元音鼻音 & 后缀", color: "#118ab2",
      items: [
        "<b>oin</b> → /wɛ̃/，类似「弯」— loin, soin, point。",
        "<b>ien</b> → /jɛ̃/，类似「央」— bien, canadien。",
        "<b>tion / sion</b> → /sjɔ̃/ — nation, mission, passion, organisation。"
      ],
      ex: ["loin", "bien", "nation", "passion"],
      warn: "唯一特例：tion 紧接在字母 s 后面时（question），t 恢复本音，读 /stjɔ̃/。"
    }
  ];
})(typeof window !== "undefined" ? window : globalThis);

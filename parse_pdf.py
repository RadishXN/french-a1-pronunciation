#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""解析法语 A1 词汇 PDF，输出 words.json。
每条目: { fr, pos, clean, zh, en, unite, lecon }
  fr    : 法语原词（含词性括号去除后的展示形，保留如 beau / belle）
  pos   : 词性 (v./n.m./n.f./adj./adv./n. 等)
  clean : 用于发音/规则分析的纯词形（取第一个词形，去掉代词式括号）
  zh    : 中文释义
  en    : 英文释义
  unite : 单元 U0-U9
  lecon : 课 L1.. / Pr
"""
import fitz, json, re, sys

SRC = "09038525_LEXIQUE_A1_TALENTS.pdf"
OUT = "words.json"

def split_pos(fr):
    """从法语词条拆出 (展示词, 词性)。"""
    fr = re.sub(r"\s+", " ", fr.strip())
    pos = ""
    m = re.search(r"\(([^)]*)\)\s*$", fr)
    # 词性标记: 含 . 的小写缩写 (v. n.m. n.f. adj. adv. n. n.f.pl. 等)
    if m and re.fullmatch(r"[a-z]\.?(?:\s*[a-z]+\.?)*(?:\s*pl\.)?", m.group(1).strip(), re.I) \
         and len(m.group(1)) <= 12 and '.' in m.group(1):
        pos = m.group(1).strip()
        fr = fr[:m.start()].strip()
    return fr, pos

def clean_form(disp):
    """得到用于发音/分析的纯词形。"""
    w = disp
    # beau / belle -> beau
    w = w.split("/")[0].strip()
    # aller (s') / appeler (s') -> 去掉尾部括号补充
    w = re.sub(r"\([^)]*\)", "", w).strip()
    # à l'heure 这类短语整体保留
    w = re.sub(r"\s+", " ", w).strip()
    return w

def main():
    doc = fitz.open(SRC)
    entries = []
    seen = set()
    for pg in doc:
        tabs = pg.find_tables()
        for t in tabs.tables:
            for row in t.extract():
                if not row or len(row) < 7:
                    continue
                fr_raw, en_raw, _es, _de, zh_raw, unite, lecon = row[:7]
                if not fr_raw or fr_raw.strip() == "Français":
                    continue
                fr_raw = re.sub(r"\s+", " ", str(fr_raw)).strip()
                disp, pos = split_pos(fr_raw)
                clean = clean_form(disp)
                if not clean:
                    continue
                key = (disp, (zh_raw or "").strip())
                if key in seen:
                    continue
                seen.add(key)
                zh = re.sub(r"\s+", " ", str(zh_raw or "")).strip()
                en = re.sub(r"\s+", " ", str(en_raw or "")).strip()
                # 英文也去掉词性括号
                en = re.sub(r"\s*\([^)]*\)\s*$", "", en).strip()
                entries.append({
                    "fr": disp, "pos": pos, "clean": clean,
                    "zh": zh, "en": en,
                    "unite": (str(unite).strip() if unite else ""),
                    "lecon": (str(lecon).strip() if lecon else ""),
                })
    entries.sort(key=lambda e: e["fr"].lower())
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(entries)} entries -> {OUT}")
    print("--- samples ---")
    for e in entries[:8]:
        print(e["fr"], "|", e["pos"], "|", e["clean"], "|", e["zh"], "|", e["unite"], e["lecon"])
    # 抽查带特殊形态的
    print("--- special ---")
    for e in entries:
        if "/" in e["fr"] or "'" in e["fr"] or "(" in e["fr"]:
            print(e["fr"], "->", e["clean"])

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 words.json + 所有 js 内联进 template.html，产出单文件 index.html。"""
import json, io, sys

def read(p):
    with io.open(p, "r", encoding="utf-8") as f:
        return f.read()

def main():
    tpl = read("app/template.html")
    words = json.load(io.open("words.json", "r", encoding="utf-8"))
    words_js = "window.WORDS=" + json.dumps(words, ensure_ascii=False) + ";"

    # 规则引擎合成一段
    core_js = "\n".join([
        read("app/rules.js"),
        read("app/rules_core.js"),
        read("app/rules_content.js"),
    ])
    # 应用逻辑合成一段
    app_js = "\n".join([
        read("app/app.js"),
        read("app/app_cards.js"),
        read("app/app_rules.js"),
        read("app/app_train.js"),
    ])

    out = (tpl
        .replace("/*__WORDS__*/", words_js)
        .replace("/*__RULES__*/", "")          # 规则文案已并入 core
        .replace("/*__COREJS__*/", core_js)
        .replace("/*__APP__*/", app_js))

    with io.open("index.html", "w", encoding="utf-8") as f:
        f.write(out)
    print("built index.html  size KB:", round(len(out.encode("utf-8")) / 1024))

if __name__ == "__main__":
    main()

# 法语 A1 拼读训练 App — 实施方案

## 1. 目标

做一个**手机可用**的法语发音/拼读训练网页，基于文件夹里的 `09038525_LEXIQUE_A1_TALENTS.pdf`（A1 单词合集）。核心功能：

1. **单词卡**：随机展示法语单词，点击后显示中文意思 + 音标(IPA)，可点发音。
2. **发音规则**：把用户提供的那套"最底层拼读逻辑"做成可交互的学习页（带真人发音示例）。
3. **拼读训练**：把规则套用到真实单词上——给单词的字母分段着色，标出哪段适用哪条规则（词尾哑音 e、长发丽人、鼻化元音、鼻音解体等），并出小测验，做到"看到词就能拼读"。

## 2. 数据来源与处理

### 2.1 PDF 结构
PyMuPDF 解析，每条目固定 7 列：`Français / Anglais / Espagnol / Allemand / Chinois / Unité / Leçon`。
我们只取 **法语原词、中文、英文、单元、课**。约 600+ 词条。

法语原词里带词性标注，如 `aborder (v.)`、`adresse (n.f.)`、`beau / belle (adj.)`。需要：
- 拆出**纯词形**（去掉 `(v.)/(n.f.)` 等）用于发音与规则分析；
- 保留**词性**单独显示；
- 处理 `beau / belle` 这类双词形、`appeler (s')` 这类代词式动词。

### 2.2 音标(IPA)生成
PDF 无音标。方案：
- 用 `espeak-ng -v fr --ipa` 离线批量生成（brew 安装）。
- espeak 对法语整体可用，但会有少量偏差；对高频/规则演示词做人工抽查校正，存一个 `overrides` 表覆盖。
- 生成结果连同词条一起写入 `words.json`。

### 2.3 规则标注（拼读分段）
不依赖 espeak，单独用 **JS 规则引擎** 在前端对纯词形做分段着色。规则优先级（长组合优先匹配）：
1. 鼻化元音组合：`oin / ien / aim / ain / ein / eim / ym / yn / im / in / um / un / om / on / am / an / em / en` —— 但触发**鼻音解体例外**：若其后紧跟元音字母、或 n/m 双写，则不算鼻化。
2. 元音字母组合：`eau / au / eu / œu / oeu / ou / oi / ai / ei`。
3. 软音规则：`c/g` 后接 `e/i/y` → 软化(/s/、/ʒ/)；后接 `a/o/u`/辅音/词尾 → 硬音(/k/、/g/)。
4. 词尾规则：结尾 `e` 哑音；其它结尾元音发音；词尾辅音哑音，**长发丽人 C/F/L/R** 例外发音。
5. 哑音 `h`；双写辅音合并；`tion/sion` → /sjɔ̃/（`stion` 例外 /stjɔ̃/）；`ex-+元音` → /gz/。

每段标记 `{text, ruleId, note}`，前端按 ruleId 上色并可点开解释。

## 3. 技术架构

**单文件优先**：产出一个自包含的 `index.html`（数据 JSON 内联进去），手机上 AirDrop / 浏览器直接打开即可用，无需联网、无需服务器。同时提供本地服务器方式备用。

- 纯静态：HTML + CSS + 原生 JS，无构建步骤、无框架，离线可用。
- **发音**：浏览器 `speechSynthesis` API，`lang='fr-FR'`，选法语嗓音。iOS Safari / Android Chrome 均支持，免音频文件。
- **PWA**：加 `manifest` + `service worker`，支持"添加到主屏幕"像 App 一样用。
- 响应式 CSS，大号点按区域，适配竖屏手机。

### 文件清单
```
French/
  09038525_LEXIQUE_A1_TALENTS.pdf   (原始)
  parse_pdf.py        解析PDF + 生成IPA → words.json
  words.json          词库（中间产物）
  build.py            把 words.json + 规则数据内联进模板 → index.html
  app/                源文件（开发用）
    template.html
    app.js
    style.css
    rules.js          规则引擎 + 规则文案
  index.html          最终单文件成品（手机用这个）
```

## 4. 界面（三个标签页，底部 Tab 栏）

### Tab 1 单词卡
- 顶部筛选：按单元 U0–U9 / 全部；随机 or 顺序。
- 中间大卡片：法语词（大字）。点一下 → 翻面显示 中文 + 词性 + IPA + 英文。
- 发音按钮 🔊；"下一个"按钮 / 左右滑动切换。
- 卡片正面下方可选开关："显示拼读分段着色"。

### Tab 2 发音规则
- 把用户给的四条核心规则 + 四大类详细规则做成折叠卡片。
- 每条规则下挂**示例词**，每个示例可点发音、并展示 IPA。
- 高亮"避坑"项（鼻音解体、tion 例外、长发丽人）。

### Tab 3 拼读训练
- **模式A 看词分段**：随机词，自动着色分段，点每段看它命中的规则。
- **模式B 小测验**：随机出题，如"该词结尾 e 发音吗？"/"该词是否含鼻化元音？"/"词尾辅音发音吗？"，选择作答，即时对错 + 解释 + 发音。
- 记简单的连续答对计数（localStorage）。

## 5. 实施步骤

1. brew 安装 espeak-ng。
2. 写 `parse_pdf.py`：解析 PDF → 清洗词形/词性 → 调 espeak 生成 IPA → 输出 `words.json`，并打印若干抽查样本供校对。
3. 写 `rules.js` 规则引擎 + 规则文案，本地 node/浏览器自测分段正确性（拿规则里的例词 enfant/bonne/question/exercice 等验证）。
4. 写 `app.js` + `style.css` + `template.html` 三个 Tab。
5. 写 `build.py` 内联打包成单文件 `index.html`。
6. 起 `python3 -m http.server`，给出手机访问地址自测；确认 speechSynthesis 出声、规则分段正确、移动端布局正常。

## 6. 已知风险
- espeak 法语 IPA 个别词不准 → 用 overrides 表 + 抽查兜底。
- iOS 语音合成首次需用户手势触发 → 发音按钮满足该条件。
- 部分安卓浏览器无内置法语嗓音 → 退化为只显示 IPA，并提示。

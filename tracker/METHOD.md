# 追踪中心每日更新方法（v1，2026-12-26）

页面：`/tracker/`。页面只读 `tracker/data/*.json`，不连任何第三方服务（地图底图、脚本都在本站）。

## 数据流
1. **私有底稿**（不公开，含完整原话和内部来源）：`/mnt/project-files/we-are-jackies/tracker/data/`
   - `rhetoric.json` 言论扩散、`map-events.json` 两军对垒地图、`sentiment.json` 舆情抽样、`liang.json` 梁案、`daily.json` 当期要点
   - 字段规范：`/mnt/project-files/we-are-jackies/tracker/SCHEMA.md`
2. **抓取分工**（每天美东晚上一次；1-11、1-12、2-08 等庭期和听证当天加一次）
   - Grok：X 实时（威胁话术、借案言论、舆情基线样本）
   - Muse：登录平台（Facebook、Instagram、TikTok、小红书、抖音、微信、Reddit 评论层）和本地截图存档
   - Gemini：YouTube、公开网页、学术和官方数据
   - Claude：法院、检方、议会官方页面；所有条目的核实、去重、定级；发布
3. **核实和定级**（全站标准 moderation/GRADES.md）：A 官方文件；B 两个独立可靠来源，或一家可靠媒体加能看到的原视频原帖；C 单一来源（不上网页，只计数）；D 不采用。
   AI 助手交来的条目一律先记 C，Claude 打开原始页面、找到第二个独立来源才升 B/A。
4. **发布**：`python3 -I tracker/tools/publish.py --src <私有底稿目录> --dst tracker/data`
   - 只发 A、B 级；C 级只出待核实条数；PH-18（对施害者族裔的整体辱骂）不公开原话；原话最长 80 字，常见辱骂词遮字；去掉 @账号。
   - 自动校验：等级只能是 A/B/C，日期格式，坐标两位小数。
   - **发布闸门**：任一数据集条数比上次少，或一次多出 30% 以上，脚本停止。核对后才能加 `--force`，并在 `data/CORRECTIONS.md` 写原因。
   - 生成 CSV 下载、`manifest.json`（版本、已核实和待核实条数）、`home.json`（给主站首页）、`duel.json`（棋盘数据）和 `duel-extra.json`（每一墩和对弈，在私有底稿里手加）。看板页就是 `tracker/index.html`，读这些数据，不再另外生成。
5. **当期要点** `daily.json`：每期先写「今天有什么变化」changes（3–5 条，普通读者看得懂）和英文 changes_en，再写 5 条今日要点，外加地图、言论、舆情、案件各 3–4 条。只写新变化，旧的删掉。期号加一。
6. **更正**：改错不悄悄改。写进 `tracker/CHANGELOG.md`，重大更正同时交给主站线程写进 `/corrections/`。

## 每日检查清单（Claude）
- [ ] 收 Grok、Muse、Gemini 当天交来的条目（他们交到 Drive「We_Are_Jackies_亚裔反歧视学院」对应文件夹，文件名带日期）
- [ ] 去重：同一事件多个来源合并到一条，sources 追加
- [ ] 新的线下言论和事件：打开原始报道定级，补城市坐标（只到城市）
- [ ] 案件：查布鲁克林检方新闻稿、nysenate.gov / nyassembly.gov 法案页、council.nyc.gov；更新 dates 的钟点和状态
- [ ] 升级信号：线上→线下、成年人→未成年人、新城市出现同类事件，有就写进 sentiment.signals
- [ ] 写 daily.json，跑发布脚本，推送，打开线上页面检查
- [ ] 未成年人只用代号；私人不写名字和账号；不给任何种族定罪；中国政府、中国政治、华人分开写

## 不做的事
- 不承诺分钟级更新；不把收录条数说成全网总量或发生率；不抢发未核实的指控。
- v1 不开评论、不收上传、不建账号。

## 官方记录和大案（2026-12-26 新增）
- `official.json`：FBI 仇恨犯罪数据里动机含“反亚裔”的事件，加纽约市警察局仇恨犯罪数据，由 `tools/official.py` 汇总。只有汇总数，不写单起事件，不写施害者族裔。两份数据有重叠，不能相加。每年 FBI 发布新数据后重跑一次。
- `landmarks.json`：2020 年以来的大案，人工核实，每条写官方结果和来源，只收 A、B 级。
- 这两层都不进 `publish.py`，也不计入 `map-events.json` 的条数。

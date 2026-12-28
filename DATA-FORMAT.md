# 上站数据格式（抓取交付硬要求，2026-12-26）

正式站 https://asiansstandup.org/ 只读结构化 JSON（`tracker/data/*.json`、`facts/facts.json`），由 Claude 核实后合并。抓取交付不是散文报告：**一条记录一行/一个对象，字段齐全，可机器校验**。叙事总结可以附，但不能替代数据表。

## 文件格式
- 首选：`.json`（UTF-8，顶层 `{"as_of":"YYYY-MM-DD","entries":[...]}` 或对应数据集键名）或 `.jsonl`（一行一条 JSON）。
- 次选：`.csv`（UTF-8，首行英文小写字段名，一行一条，无合并单元格、无多行表头、数字不带千分位逗号）。
- 不要：Word/PDF 里的表格、截图当数据、一个单元格塞多条、中文自由文本字段名。
- 文件名：`编号_平台_主题_YYYY-MM-DD.json`；同一批只交一个数据文件 + 一份简短说明。

## 通用字段（每条必填，缺了写 null 并在 notes 说明，不要编）
| 字段 | 格式 | 说明 |
|---|---|---|
| id | string | 稳定唯一，如 `RH-20261226-01`；同一事件多来源合并为一条，sources 追加，不重复建条 |
| date | `YYYY-MM-DD` | 事件/帖子日期（当地日期）；只有年月写 `YYYY-MM` |
| verification | `A`/`B`/`C`/`D` | A 官方文件；B 两独立可靠来源或媒体+原件；C 单一来源（不上站，只计数）；D 不采用。AI 抓取默认 C，Claude 复核后升 |
| sources | array | 每项 `{"title":string,"url":string或null,"date":"YYYY-MM-DD"}`；没找到链接写 null，不编 URL |
| checked_at | `YYYY-MM-DD` | 你查看来源的日期 |
| notes | string或null | 不确定性、口径、零结果说明 |

## 言论条目（rhetoric entries）
必填：`id,date,phrase_id,excerpt,platform,channel,speaker,evidence,city,region,country,verification,sources`
- `excerpt` 原话短引，公开版自动截 80 字、辱骂遮字、去 @账号；交付时不要写普通人账号名，未成年只用 `speaker_code` 的 MIN- 代号。
- `channel`：`online`/`offline`；`speaker`：`adult`/`minor`/`unknown`；`evidence`：`T1` 等证据层级原样保留。
- `engagement`：`{"likes":int或null,"comments":int或null,"shares":int或null,"as_of":"YYYY-MM-DD"}`，抓不到写 null，不估。
- 坐标 `lat/lon` 只到城市、保留两位小数；不知道写 null。

## 事件条目（map events）
必填：`id,date,side,type,title_zh,city,region,country,lat,lon,verification,sources`
- `side`：`hate`/`action`；`region` 州/省代码如 `NY`；`country`：`US`/`CA`。
- 社区定性与法律状态分开：标题不写未证实动机；法律状态写「截至 YYYY-MM-DD 未按仇恨犯罪起诉」式。

## 舆情样本（sentiment）
- 样本行：`sample_id,week(YYYY-Www),start,platform,n,support,hostile,neutral,other,volume_note`，四类之和须等于 n（多码另交 aggregates 并注明可重叠）。
- 声音条目：`name,actor_type,side,platform,date,summary_zh,url,verification,sources`；普通人不具名，`name` 只用于机构/公众人物。

## 事实表（facts）
`id,jurisdiction,zh,en,source,url,checked,next_check,risk`；法律期限/电话/金额必须有官方 url、checked 与 next_check，过期自动隐藏。

## 红线校验（任一不过，不上站）
1. 未成年姓名/账号/头像/学校/住址零出现（含链接参数与元数据），只用 MIN- 代号。
2. 普通评论者不具名、不写 @账号。
3. 日期格式、等级取值、坐标两位小数、来源可打开。
4. 数字口径：记录行≠件数；不同来源不相加不互除；样本量 n 必填，不把收录数说成全网总量。
5. 零结果也要交一行说明（查了什么、范围、日期、结果 0），不要静默缺项。

## 本地校验
`python3 tools/validate-intake.py <文件.json|jsonl|csv>`，报错逐条列出；全过再交 Drive。

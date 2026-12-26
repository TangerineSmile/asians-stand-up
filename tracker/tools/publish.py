#!/usr/bin/env python3
"""追踪中心发布脚本：私有底稿 -> 公开数据（脱敏、校验、发布闸门、CSV）。

用法：
  python3 -I tracker/tools/publish.py --src /mnt/project-files/we-are-jackies/tracker/data --dst tracker/data [--force]

规则（和 tracker/METHOD.md 一致）：
- 核实等级 C 的言论条目不公开原话，只计入统计。
- 反向非人化（PH-18）不公开原话。
- 原话最多 80 个字符，常见辱骂词遮字。
- 发布闸门：任一数据集条数比上次公开版减少，或一次增加超过 30%，停止发布，除非加 --force 并在 CORRECTIONS 里写明原因。
- 校验：核实等级只能是 A/B/C；日期 YYYY-MM-DD 或 YYYY-MM；坐标最多 2 位小数；不得出现 @账号。
"""
import argparse, csv, json, os, re, sys, datetime

SLURS = [r"ch[i1]nk", r"g[o0]{2}k", r"n[i1]gg(?:er|a)", r"f[a@]gg?ot", r"monkey", r"\bape\b", r"retard"]
HANDLE = re.compile(r"(?<![\w/.])@[A-Za-z0-9_]{3,}")
DATE = re.compile(r"^\d{4}-\d{2}(-\d{2})?$")
HIDE_PHRASES = {"PH-18"}
MAX_EX = 80


def mask(s):
    if not s:
        return s
    for p in SLURS:
        s = re.sub(p, lambda m: m.group(0)[0] + "*" * (len(m.group(0)) - 2) + m.group(0)[-1], s, flags=re.I)
    s = HANDLE.sub("@***", s)
    if len(s) > MAX_EX:
        s = s[:MAX_EX].rstrip() + "…"
    return s


def check_common(name, items, errs):
    for it in items:
        i = it.get("id", "?")
        v = it.get("verification")
        if v is not None and v not in ("A", "B", "C"):
            errs.append(f"{name} {i}: verification={v}")
        d = it.get("date")
        if d and not DATE.match(d):
            errs.append(f"{name} {i}: date={d}")
        for k in ("lat", "lon"):
            x = it.get(k)
            if isinstance(x, float) and len(repr(x).split(".")[-1]) > 2:
                it[k] = round(x, 2)


def pub_rhetoric(d, errs):
    out = []
    for e in d["entries"]:
        e = dict(e)
        hide = e.get("verification") == "C" or e.get("phrase_id") in HIDE_PHRASES
        e["excerpt"] = None if hide else mask(e.get("excerpt"))
        e["excerpt_hidden"] = hide
        e["notes"] = mask(e.get("notes")) if e.get("notes") else e.get("notes")
        out.append(e)
    check_common("rhetoric", out, errs)
    d = dict(d)
    d["entries"] = out
    return d


def scan(name, obj, errs):
    s = json.dumps(obj, ensure_ascii=False)
    for h in set(HANDLE.findall(s)):
        if h != "@***":
            errs.append(f"{name}: handle {h}")


def rows_csv(path, rows, cols):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(cols)
        for r in rows:
            w.writerow([("; ".join(f"{s.get('title','')} {s.get('url') or ''}".strip() for s in r[c]) if c == "sources" and isinstance(r.get(c), list) else r.get(c)) for c in cols])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--dst", required=True)
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    errs = []
    load = lambda n: json.load(open(os.path.join(a.src, n + ".json"), encoding="utf-8"))
    rh = pub_rhetoric(load("rhetoric"), errs)
    mp = load("map-events"); check_common("map", mp["events"], errs)
    se = load("sentiment")
    lg = load("liang"); check_common("liang", lg["timeline"], errs)
    daily_p = os.path.join(a.src, "daily.json")
    daily = json.load(open(daily_p, encoding="utf-8")) if os.path.exists(daily_p) else None
    for n, o in (("rhetoric", rh), ("map", mp), ("sentiment", se), ("liang", lg)):
        scan(n, o, errs)
    counts = {"rhetoric": len(rh["entries"]), "map": len(mp["events"]), "voices": len(se["voices"]),
              "timeline": len(lg["timeline"])}
    prev_p = os.path.join(a.dst, "manifest.json")
    if os.path.exists(prev_p) and not a.force:
        prev = json.load(open(prev_p, encoding="utf-8")).get("counts", {})
        for k, v in counts.items():
            p = prev.get(k)
            if p and (v < p or v > p * 1.3):
                errs.append(f"发布闸门：{k} 从 {p} 变为 {v}（减少或增加超过 30%），核对后用 --force 并写更正记录")
    if errs:
        print("停止发布：\n  " + "\n  ".join(errs[:50]))
        sys.exit(1)
    os.makedirs(os.path.join(a.dst, "csv"), exist_ok=True)
    w = lambda n, o: json.dump(o, open(os.path.join(a.dst, n + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    w("rhetoric", rh); w("map-events", mp); w("sentiment", se); w("liang", lg)
    if daily:
        w("daily", daily)
    c = os.path.join(a.dst, "csv")
    rows_csv(os.path.join(c, "rhetoric.csv"), rh["entries"], ["id", "date", "phrase_id", "excerpt", "platform", "channel", "speaker", "speaker_code", "evidence", "city", "region", "country", "linked_act", "act_level", "verification", "sources"])
    rows_csv(os.path.join(c, "map-events.csv"), mp["events"], ["id", "date", "side", "type", "title_zh", "city", "region", "country", "lat", "lon", "scale", "verification", "baseline", "sources"])
    rows_csv(os.path.join(c, "liang-timeline.csv"), lg["timeline"], ["date", "time", "event_zh", "type", "verification", "sources"])
    rows_csv(os.path.join(c, "liang-dates.csv"), lg["dates"], ["id", "date", "time", "tz", "title_zh", "who", "status", "sources"])
    rows_csv(os.path.join(c, "sentiment-series.csv"), se["series"], ["sample_id", "week", "start", "platform", "n", "support", "hostile", "neutral", "other"])
    man = {"published_at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
           "as_of": max(rh["as_of"], mp["as_of"], se["as_of"], lg["as_of"]), "counts": counts,
           "versions": {"rhetoric": rh["as_of"], "map": mp["as_of"], "sentiment": se["as_of"], "liang": lg["as_of"]}}
    w("manifest", man)
    print("已发布", json.dumps(man, ensure_ascii=False))


if __name__ == "__main__":
    main()

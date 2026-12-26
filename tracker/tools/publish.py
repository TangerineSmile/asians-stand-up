#!/usr/bin/env python3
"""追踪中心发布脚本 v2（2026-12-26）：私有底稿 -> 公开数据。

用法：
  python3 -I tracker/tools/publish.py --src /mnt/project-files/we-are-jackies/tracker/data --dst tracker/data [--force]

规则（和 tracker/METHOD.md、全站 moderation/GRADES.md 一致）：
- 公开页面只放 A、B 级。C 级只以「待核实」条数出现（不放原话、标题、来源）。D 级不采用。
- 反向非人化（PH-18）不公开原话。原话最多 80 字，常见辱骂词遮字，去掉 @账号。
- 发布闸门：任一公开数据集条数比上次少，或一次多出 30% 以上，停止发布；核对后加 --force，并在 tracker/CHANGELOG.md 写原因。
- 同时生成：CSV 下载、manifest.json、home.json（给主站首页的小块）、duel.json 和对局看板页 tracker/duel/index.html。
"""
import argparse, csv, json, os, re, sys, datetime
from collections import Counter, defaultdict

SLURS = [r"ch[i1]nk", r"g[o0]{2}k", r"n[i1]gg(?:er|a)", r"f[a@]gg?ot", r"monkey", r"\bape\b", r"retard"]
HANDLE = re.compile(r"(?<![\w/.])@[A-Za-z0-9_]{3,}")
DATE = re.compile(r"^\d{4}-\d{2}(-\d{2})?$")
AB = ("A", "B")
START = "2026-11-25"
GROUPS = {"威胁": ["PH-01", "PH-03", "PH-11", "PH-12", "PH-14"], "受害者指责": ["PH-09", "PH-10", "PH-13"],
          "污名否定": ["PH-07", "PH-08", "PH-16", "PH-17", "PH-20", "PH-21", "PH-25"],
          "辱骂驱逐": ["PH-04", "PH-05", "PH-06", "PH-15", "PH-19", "PH-22", "PH-23", "PH-24"]}
PH2G = {p: g for g, ps in GROUPS.items() for p in ps}


def mask(s, n=80):
    if not s:
        return s
    for p in SLURS:
        s = re.sub(p, lambda m: m.group(0)[0] + "*" * (len(m.group(0)) - 2) + m.group(0)[-1], s, flags=re.I)
    s = HANDLE.sub("@***", s)
    return s[:n].rstrip() + "…" if len(s) > n else s


def week_start(d):
    t = datetime.date.fromisoformat(d if len(d) == 10 else d + "-01")
    return (t - datetime.timedelta(days=t.weekday())).isoformat()


def errs_common(name, items, errs):
    for it in items:
        v = it.get("verification")
        if v not in ("A", "B", "C", "D"):
            errs.append(f"{name} {it.get('id', it.get('name', '?'))}: verification={v}")
        d = it.get("date")
        if d and not DATE.match(d):
            errs.append(f"{name} {it.get('id', '?')}: date={d}")
        for k in ("lat", "lon"):
            if isinstance(it.get(k), float):
                it[k] = round(it[k], 2)


def rows_csv(path, rows, cols):
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(cols)
        for r in rows:
            w.writerow([("; ".join(f"{s.get('title','')} {s.get('url') or ''}".strip() for s in r[c]) if c in ("sources", "evidence") and isinstance(r.get(c), list) else r.get(c)) for c in cols])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--dst", required=True)
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    errs = []
    load = lambda n: json.load(open(os.path.join(a.src, n + ".json"), encoding="utf-8"))
    rh, mp, se, lg = load("rhetoric"), load("map-events"), load("sentiment"), load("liang")
    daily = load("daily") if os.path.exists(os.path.join(a.src, "daily.json")) else {}
    for n, items in (("rhetoric", rh["entries"]), ("map", mp["events"]), ("timeline", lg["timeline"]), ("bills", lg["bills"]), ("voices", se["voices"]), ("signals", se["signals"])):
        errs_common(n, items, errs)

    pending = {}
    pub = []
    for e in rh["entries"]:
        if e["verification"] not in AB:
            continue
        e = dict(e)
        e["excerpt"] = None if e.get("phrase_id") == "PH-18" else mask(e.get("excerpt"))
        e["notes"] = mask(e.get("notes"), 400) if e.get("notes") else e.get("notes")
        e.pop("grade_v1", None)
        pub.append(e)
    pc = defaultdict(lambda: defaultdict(int))
    for e in rh["entries"]:
        if e["verification"] == "C" and e["date"] >= START:
            pc[e["phrase_id"]][week_start(e["date"])] += 1
    pending["rhetoric"] = sum(1 for e in rh["entries"] if e["verification"] == "C")
    rh_pub = dict(rh, entries=pub, pending_by_phrase_week={k: dict(v) for k, v in pc.items()})
    rh_pub["phrases"] = [dict(p) for p in rh["phrases"]]
    for ph in rh_pub["phrases"]:
        ph["entry_count"] = sum(1 for e in rh["entries"] if e["phrase_id"] == ph["id"] and e["verification"] != "D")
        ph["entry_count_ab"] = sum(1 for e in pub if e["phrase_id"] == ph["id"])
    mp_pub = dict(mp, events=[dict(e) for e in mp["events"] if e["verification"] in AB])
    pend_map = [e for e in mp["events"] if e["verification"] == "C" and not e.get("baseline")]
    pending["map_hate"] = sum(1 for e in pend_map if e["side"] == "hate")
    pending["map_action"] = sum(1 for e in pend_map if e["side"] == "action")
    pending["map_action_announced"] = sum(1 for e in pend_map if e["side"] == "action" and e.get("announced_only"))
    se_pub = dict(se, voices=[v for v in se["voices"] if v["verification"] in AB], signals=[s for s in se["signals"] if s["verification"] in AB])
    pending["voices"] = sum(1 for v in se["voices"] if v["verification"] == "C")
    pending["signals"] = sum(1 for s in se["signals"] if s["verification"] == "C")
    lg_pub = dict(lg, timeline=[t for t in lg["timeline"] if t["verification"] in AB], bills=[b for b in lg["bills"] if b["verification"] in AB])
    pending["timeline"] = sum(1 for t in lg["timeline"] if t["verification"] == "C")
    pending["bills"] = sum(1 for b in lg["bills"] if b["verification"] == "C")

    for n, o in (("rhetoric", rh_pub), ("map", mp_pub), ("sentiment", se_pub), ("liang", lg_pub)):
        s = json.dumps(o, ensure_ascii=False)
        for h in set(HANDLE.findall(s)):
            if h != "@***":
                errs.append(f"{n}: handle {h}")

    counts = {"rhetoric": len(pub), "map": len(mp_pub["events"]), "voices": len(se_pub["voices"]), "timeline": len(lg_pub["timeline"])}
    prev_p = os.path.join(a.dst, "manifest.json")
    if os.path.exists(prev_p) and not a.force:
        prev = json.load(open(prev_p, encoding="utf-8")).get("counts", {})
        for k, v in counts.items():
            p = prev.get(k)
            if p and (v < p or v > p * 1.3):
                errs.append(f"发布闸门：{k} 从 {p} 变为 {v}（减少或增加超过 30%），核对后用 --force，并写 tracker/CHANGELOG.md")
    if errs:
        print("停止发布：\n  " + "\n  ".join(errs[:50]))
        sys.exit(1)

    os.makedirs(os.path.join(a.dst, "csv"), exist_ok=True)
    w = lambda n, o: json.dump(o, open(os.path.join(a.dst, n + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    w("rhetoric", rh_pub); w("map-events", mp_pub); w("sentiment", se_pub); w("liang", lg_pub)
    if daily:
        w("daily", daily)
    c = os.path.join(a.dst, "csv")
    rows_csv(os.path.join(c, "rhetoric.csv"), pub, ["id", "date", "phrase_id", "excerpt", "platform", "channel", "speaker", "speaker_code", "evidence", "city", "region", "country", "linked_act", "act_level", "verification", "sources"])
    rows_csv(os.path.join(c, "map-events.csv"), mp_pub["events"], ["id", "date", "side", "type", "title_zh", "city", "region", "country", "lat", "lon", "scale", "verification", "baseline", "sources"])
    rows_csv(os.path.join(c, "liang-timeline.csv"), lg_pub["timeline"], ["date", "time", "event_zh", "type", "verification", "sources"])
    rows_csv(os.path.join(c, "liang-dates.csv"), lg_pub["dates"], ["id", "date", "time", "tz", "title_zh", "who", "status", "sources"])
    rows_csv(os.path.join(c, "sentiment-series.csv"), se_pub["series"], ["sample_id", "week", "start", "platform", "n", "support", "hostile", "neutral", "other"])

    as_of = max(rh["as_of"], mp["as_of"], se["as_of"], lg["as_of"], daily.get("as_of", ""))
    man = {"published_at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "as_of": as_of, "counts": counts, "pending": pending,
           "grades": "A 官方文件；B 两个独立可靠来源，或一家可靠媒体加原视频原帖；C 单一来源（不公开，只计数）；D 不采用",
           "license": daily.get("license")}
    w("manifest", man)

    nxt = sorted([d for d in lg_pub["dates"] if d["date"] >= as_of], key=lambda d: (d["date"], d.get("time") or ""))
    court = sorted([d for d in nxt if d["id"].startswith("CRT")], key=lambda d: (d["date"], d.get("status") != "scheduled", not d.get("time")))[:1]
    rest = [x for x in nxt if x not in court][:2]
    home = {"as_of": as_of, "edition": daily.get("edition"), "link": "https://tangerinesmile.github.io/asians-stand-up/tracker/",
            "changes": (daily.get("changes") or [])[:3], "headline": (daily.get("headline") or [])[:3], "changes_en": (daily.get("changes_en") or [])[:3], "dates_en": daily.get("dates_en") or [], "headline_en": (daily.get("headline_en") or [])[:3],
            "next": [{"date": d["date"], "time": d.get("time"), "tz": d.get("tz"), "title_zh": d["title_zh"]} for d in court + rest],
            "counts": {"verified_hate": sum(1 for e in mp_pub["events"] if e["side"] == "hate" and not e.get("baseline")),
                       "verified_action": sum(1 for e in mp_pub["events"] if e["side"] == "action" and not e.get("baseline")),
                       "verified_rhetoric": len(pub), "pending_rhetoric": pending["rhetoric"]}}
    w("home", home)

    ev = []
    for e in mp["events"]:
        if e.get("baseline") or e["verification"] == "D":
            continue
        x = {"d": e["date"], "s": "h" if e["side"] == "hate" else "a", "t": e["type"], "g": e["verification"], "r": e.get("region"), "c": e.get("country")}
        if e["verification"] in AB:
            u = (e.get("sources") or [{}])[0]
            x.update({"city": e.get("city"), "ti": e["title_zh"], "u": u.get("url"), "un": u.get("title")})
        elif x["s"] == "a":
            x.update({"city": e.get("city"), "ti": "待核实：" + ("主办方预告，还没见到举行的报道" if e.get("announced_only") else "目前只有一个来源")})
        ev.append(x)
    cur = [e for e in rh["entries"] if e["date"] >= START and len(e["date"]) == 10 and e["phrase_id"] not in ("PH-02", "PH-18") and e["verification"] != "D"]
    duel = {"asof": as_of, "events": ev, "rh_daily": dict(Counter(e["date"] for e in cur)),
            "rh_grp": {g: sum(1 for e in cur if PH2G.get(e["phrase_id"]) == g) for g in GROUPS},
            "rh_grp_ab": {g: sum(1 for e in cur if PH2G.get(e["phrase_id"]) == g and e["verification"] in AB) for g in GROUPS},
            "rh_total": len(cur), "rh_ab": sum(1 for e in cur if e["verification"] in AB), "ph_count": len(rh["phrases"]),
            "disc": sum(1 for e in rh["entries"] if e["phrase_id"] == "PH-18"),
            "offline": sum(1 for e in cur if e["channel"] == "offline" and e["verification"] in AB)}
    w("duel", duel)
    extra_p = os.path.join(a.src, "duel-extra.json")
    tpl_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "duel.tpl.html")
    if os.path.exists(extra_p) and os.path.exists(tpl_p):
        extra = json.load(open(extra_p, encoding="utf-8"))
        cnt = Counter(e["phrase_id"] for e in cur)
        for d in extra.get("debate", []):
            if d.get("ph") in cnt:
                d["n"] = cnt[d["ph"]]
        dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
        html = open(tpl_p, encoding="utf-8").read().replace("__DATA__", dump(duel)).replace("__EXTRA__", dump(extra))
        out = os.path.join(a.dst, "..", "duel", "index.html")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, "w", encoding="utf-8").write(html)
    print("已发布", json.dumps(man, ensure_ascii=False))


if __name__ == "__main__":
    main()

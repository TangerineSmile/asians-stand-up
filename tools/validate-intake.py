#!/usr/bin/env python3
"""抓取交付格式校验：python3 tools/validate-intake.py <file.json|jsonl|csv>"""
import csv, json, re, sys
DATE=re.compile(r"^\d{4}-\d{2}(-\d{2})?$"); HANDLE=re.compile(r"(?<![\w/.])@[A-Za-z0-9_]{3,}")
def load(p):
    if p.endswith(".csv"): return list(csv.DictReader(open(p,encoding="utf-8-sig")))
    if p.endswith(".jsonl"): return [json.loads(x) for x in open(p,encoding="utf-8") if x.strip()]
    d=json.load(open(p,encoding="utf-8"))
    if isinstance(d,list): return d
    for k in ("entries","events","voices","series","facts","records"):
        if isinstance(d.get(k),list): return d[k]
    raise SystemExit("JSON 顶层须为数组，或含 entries/events/voices/series/facts 数组")
def main():
    rows=load(sys.argv[1]); errs=[]; seen=set()
    for i,r in enumerate(rows,1):
        rid=r.get("id") or r.get("sample_id") or f"行{i}"
        if r.get("id"):
            if r["id"] in seen: errs.append(f"{rid}: id 重复")
            seen.add(r["id"])
        v=r.get("verification")
        if v is not None and v not in ("A","B","C","D"): errs.append(f"{rid}: verification={v} 须 A/B/C/D")
        for f in ("date","checked_at","checked","next_check","start"):
            if r.get(f) and not DATE.match(str(r[f])): errs.append(f"{rid}: {f}={r[f]} 须 YYYY-MM-DD")
        if "sources" in r:
            if not isinstance(r["sources"],list): errs.append(f"{rid}: sources 须数组")
            else:
                for s in r["sources"]:
                    if not isinstance(s,dict) or "title" not in s or "url" not in s: errs.append(f"{rid}: sources 每项须 title/url/date")
                    elif s.get("url") and not str(s["url"]).startswith("http"): errs.append(f"{rid}: source url 非 http: {s['url']}")
        for k in ("lat","lon"):
            if isinstance(r.get(k),float) and round(r[k],2)!=r[k]: errs.append(f"{rid}: {k} 须两位小数")
        blob=json.dumps(r,ensure_ascii=False)
        for h in set(HANDLE.findall(blob)): errs.append(f"{rid}: 含账号 {h}，普通人不具名")
        if r.get("speaker")=="minor" and not str(r.get("speaker_code") or "").startswith("MIN-"):
            errs.append(f"{rid}: 未成年须 speaker_code=MIN- 代号")
        if all(k in r for k in ("n","support","hostile","neutral","other")):
            try:
                if sum(int(r[k]) for k in ("support","hostile","neutral","other"))!=int(r["n"]): errs.append(f"{rid}: 四类之和≠n")
            except (TypeError,ValueError): errs.append(f"{rid}: n/四类须整数")
    if errs:
        print(f"不通过 {len(errs)} 项："); [print(" -",e) for e in errs[:80]]; sys.exit(1)
    print(f"通过：{len(rows)} 条")
if __name__=="__main__": main()

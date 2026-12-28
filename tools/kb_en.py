#!/usr/bin/env python3
"""知识库英文译文工具。在仓库根目录运行。
  python3 tools/kb_en.py work N   把第 N 份要翻的中文打印成 JSON（N 是 x 或 0 到 11）
  python3 tools/kb_en.py stamp N  翻好以后，给每条写上中文原文的指纹
  python3 tools/kb_en.py check N  检查第 N 份：漏翻、漏条、数字、指纹
"""
import json, re, sys, hashlib
from collections import Counter
KEYS = ['locator', 'scope', 'falsifier', 'context', 'src_private']
CJK = re.compile('[\u3400-\u9fff]')
load = lambda p: json.load(open(p, encoding='utf8'))

def source(n):
    det = {} if n == 'x' else load(f'kb/kb-detail-{n}.json'); out = {}
    for i in load('kb/kb-index.json')['items']:
        if str(i.get('c', 'x')) != n: continue
        d = i if n == 'x' else det.get(i['id'], {}); e = {'title': i['title']}
        if i.get('desc'): e['desc'] = i['desc']
        for k in KEYS:
            if d.get(k): e[k] = d[k]
        if d.get('quote'): e['quote'] = d['quote']
        if d.get('sources'): e['sources'] = [s.get('title') or '' for s in d['sources']]; e['urls'] = [s.get('url') or '' for s in d['sources']]
        out[i['id']] = e
    return out

mark = lambda e: hashlib.md5(json.dumps({k: v for k, v in e.items() if k != 'urls'}, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:8]
MON = 'January|February|March|April|May|June|July|August|September|October|November|December'.split('|')
WORD = dict(zip('one two three four five six seven eight nine ten eleven twelve'.split(), range(1, 13)))
fmt = lambda x: '%g' % round(float(x), 4) if float(x) < 1e6 else str(round(float(x)))

def nums(t, en):
    t = re.sub(r'(?<=\d),(?=\d{3})', '', t)
    if en:
        t = re.sub(r'([\d.]+)[ -](thousand|million|billion|trillion)', lambda m: fmt(float(m[1]) * {'thousand': 1e3, 'million': 1e6, 'billion': 1e9, 'trillion': 1e12}[m[2]]), t)
        for k, m in enumerate(MON, 1): t = re.sub(rf'\b({m}|{m[:3]})\b\.?', f' {k} ', t)
        t = re.sub(r'\b(' + '|'.join(WORD) + r')\b', lambda m: f' {WORD[m[1].lower()]} ', t, flags=re.I)
    else:
        for u, k in (('万亿', 1e12), ('亿', 1e8), ('万', 1e4)): t = re.sub(r'([\d.]+)\s*多?\s*' + u, lambda m: f' {fmt(float(m[1]) * k)} ', t)
    return {fmt(x) for x in re.findall(r'\d+(?:\.\d+)?', t)}

def check(n):
    src, T = source(n), load(f'kb/en/t-{n}.json'); D = load(f'kb/en/d-{n}.json'); err, warn = [], []
    for i in T.keys() - src.keys(): err.append(f'{i} 中文里没有这一条')
    for i, e in src.items():
        if i not in T: err.append(f'{i} 漏翻标题'); continue
        t = T[i] if isinstance(T[i], list) else [T[i]]; d = D.get(i, {}); en = {'title': t[0]}
        if e.get('desc'): en['desc'] = t[1] if len(t) > 1 else ''
        for k in KEYS:
            if e.get(k): en[k] = d.get(k, '')
        if e.get('sources'):
            en['sources'] = d.get('sources', [])
            if len(en['sources']) != len(e['sources']): err.append(f'{i} 来源数量不对')
        if CJK.search(e.get('quote', '')): en['quote_en'] = d.get('quote_en', '')
        for k, v in en.items():
            if not v: err.append(f'{i} 漏了 {k}')
            for x in v if isinstance(v, list) else [v]:
                if CJK.search(x): err.append(f'{i} {k} 还有中文：{x[:60]}')
            if k in e or k == 'quote_en':
                a = e['quote' if k == 'quote_en' else k]; j = lambda x: ' '.join(x) if isinstance(x, list) else x
                miss, more = nums(j(a), False) - nums(j(v), True), {x for x in nums(j(v), True) - nums(j(a), False) if float(x) > 12}
                if miss or more: warn.append(f'{i} {k} 数字要看：中文多 {sorted(miss)} 英文多 {sorted(more)}')
        if d.get('h') != mark(e): err.append(f'{i} 指纹不对：中文改过，或还没 stamp')
    print(f'第 {n} 份：{len(src)} 条，错误 {len(err)}，数字要看 {len(warn)}'); print('\n'.join(err[:80] + warn)); return not err

if __name__ == '__main__':
    cmd, n = sys.argv[1:3]
    if cmd == 'work': print(json.dumps(source(n), ensure_ascii=False, indent=1))
    elif cmd == 'stamp':
        p = f'kb/en/d-{n}.json'; D = load(p); s = source(n)
        for i in s: D.setdefault(i, {})['h'] = mark(s[i])
        open(p, 'w', encoding='utf8').write(json.dumps(D, ensure_ascii=False, separators=(',', ':')))
    else: sys.exit(0 if check(n) else 1)

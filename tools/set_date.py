#!/usr/bin/env python3
"""每日更新用：把全站的“更新日期”和数据版本换成同一天。在仓库根目录运行。
  python3 tools/set_date.py 2026-12-31      当天第 1 版
  python3 tools/set_date.py 2026-12-31 2    当天第 2 版
只换“更新到、数据版本、最近更新、as_of”。事情发生的日期不会动。先把当天的内容核对完，再跑这个。
"""
import datetime, json, re, sys
if len(sys.argv) < 2: sys.exit(__doc__)
D = datetime.date.fromisoformat(sys.argv[1]); N = sys.argv[2] if len(sys.argv) > 2 else '1'
V = f'{D}.{N}'; MON = 'January February March April May June July August September October November December'.split()
rd = lambda p: open(p, encoding='utf8').read()
def wr(p, s): open(p, 'w', encoding='utf8').write(s)
def sub(p, pairs):
    s = rd(p)
    for pat, new in pairs:
        s, n = re.subn(pat, new, s)
        if not n: sys.exit(f'{p} 里没找到：{pat}')
    wr(p, s)
day = r'\d{4}-\d\d-\d\d'
sub('index.html', [(rf'数据版本 {day}\.\d+', f'数据版本 {V}'), (rf'更新于 {day}', f'更新于 {D}')])
sub('en/index.html', [(rf'Data version {day}\.\d+', f'Data version {V}'), (rf'updated {day}', f'updated {D}')])
sub('corrections/index.html', [(rf'数据版本 {day}\.\d+', f'数据版本 {V}'), (r'最近更新 \d{4} 年 \d+ 月 \d+ 日', f'最近更新 {D.year} 年 {D.month} 月 {D.day} 日')])
sub('en/corrections/index.html', [(rf'Data version {day}\.\d+', f'Data version {V}'), (r'Last updated [A-Z][a-z]+ \d+, \d{4}', f'Last updated {MON[D.month-1]} {D.day}, {D.year}')])
for f in ('daily', 'home', 'liang', 'map-events', 'manifest'):
    sub(f'tracker/data/{f}.json', [(rf'^(\{{(?:(?!"as_of").)*?"as_of":")({day})', rf'\g<1>{D}')])
m = json.loads(rd('tracker/data/manifest.json'))
m['published_at'] = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
m['counts']['timeline'] = len(json.loads(rd('tracker/data/liang.json'))['timeline'])
m['counts']['map'] = len(json.loads(rd('tracker/data/map-events.json'))['events'])
n_cor = len(set(re.findall(r'<td>(COR-\d{8}-\d+)', rd('corrections/index.html'))))
c = m['counts']
sub('index.html', [(r'数据更新到 [\d-]+：地图事件 \d+ 条、梁案时间线 \d+ 条、言论记录 \d+ 条、更正记录 \d+ 条', f"数据更新到 {D}：地图事件 {c['map']} 条、梁案时间线 {c['timeline']} 条、言论记录 {c['rhetoric']} 条、更正记录 {n_cor} 条")])
sub('en/index.html', [(r'Data updated through [\d-]+: \d+ map events, \d+ Liang case timeline entries, \d+ rhetoric entries, and \d+ corrections', f"Data updated through {D}: {c['map']} map events, {c['timeline']} Liang case timeline entries, {c['rhetoric']} rhetoric entries, and {n_cor} corrections")])
wr('tracker/data/manifest.json', json.dumps(m, ensure_ascii=False, separators=(',', ':')))
print('已换成', V)

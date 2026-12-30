#!/usr/bin/env python3
"""上线前检查。在仓库根目录运行。
  python3 tools/site_check.py          只查主要页面和这次改过的页面
  python3 tools/site_check.py --all    全站，约 4 分钟
查：JSON 能不能读、中英文条数、内部用语、站内死链；页面在 390 和 1280 宽有没有报错、横向滑动、缺图。
需要 playwright 和 Chrome。有问题时退出码是 1。
"""
import asyncio, functools, glob, http.server, json, os, re, subprocess, sys, threading
bad = []
git = lambda *a: subprocess.run(['git', '-c', 'core.quotepath=off', *a], capture_output=True, text=True).stdout.split('\n')
html = [f for f in git('ls-files', '*.html') if f and '/tools/' not in f and os.path.exists(f)]
# 1. 数据
for f in glob.glob('**/*.json', recursive=True):
    try: json.load(open(f, encoding='utf8'))
    except Exception as e: bad.append(f'{f} 读不了：{e}')
d = json.load(open('tracker/data/daily.json', encoding='utf8'))
for a, b in (('changes', 'changes_en'), ('headline', 'headline_en'), ('cards', 'cards_en')):
    if len(d[a]) != len(d[b]): bad.append(f'daily.json {a} 中文 {len(d[a])} 条，英文 {len(d[b])} 条')
WORDS = re.compile(r'June [\d-]* ?定|定级待|站内记|壮壮|啼魂|憨憨|转载核对|截图待补')
for f in html + glob.glob('tracker/data/*.json') + glob.glob('tracker/data/csv/*.csv'):
    m = WORDS.search(open(f, encoding='utf8').read())
    if m: bad.append(f'{f} 有内部用语：{m[0]}')
# 2. 站内死链
for f in html:
    for u in set(re.findall(r'(?:href|src)="([^"#?]+)', open(f, encoding='utf8').read())):
        if '$' in u or re.match(r'[a-z]+:|//', u): continue
        p = os.path.normpath(u.lstrip('/') if u[0] == '/' else os.path.join(os.path.dirname(f), u))
        if not (os.path.isfile(p) or os.path.isfile(os.path.join(p, 'index.html'))): bad.append(f'{f} 死链：{u}')
# 3. 页面
base = ['', 'tracker/', 'academy/m09/', 'corrections/', 'law/', 'kb/', 'ask/', 'facts/']
pages = [p + 'index.html' for b in base for p in (b, 'en/' + b)]
pages = html if '--all' in sys.argv else sorted({p for p in pages if p in html} | ({f for f in git('diff', '--name-only', 'origin/main')} & set(html)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        chrome = next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(c)), None)
        b = await p.chromium.launch(executable_path=chrome, args=['--no-sandbox']); sem = asyncio.Semaphore(8)
        async def one(f, w):
            async with sem:
                c = await b.new_context(viewport={'width': w, 'height': 844}, reduced_motion='reduce'); g = await c.new_page(); er = []
                g.on('pageerror', lambda e: er.append(str(e)[:140]))
                g.on('response', lambda r: er.append(f'{r.status} {r.url}') if r.status >= 400 and f':{port}/' in r.url and '/api/' not in r.url else None)
                try:
                    await g.goto(f'http://127.0.0.1:{port}/{f}', wait_until='load', timeout=30000); await g.wait_for_timeout(900)
                    if await g.evaluate('document.documentElement.scrollWidth>innerWidth+1'): er.append('横向滑动')
                    k = await g.evaluate('[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.src.startsWith(location.origin)).map(i=>i.src)')
                    if k: er.append(f'缺图 {k[:3]}')
                except Exception as e: er.append(str(e)[:120])
                if er: bad.append(f'{f} {w} 宽：{er[:3]}')
                await c.close()
        await asyncio.gather(*[one(f, w) for f in pages for w in (390, 1280)]); await b.close()
asyncio.run(main())
print(f'查了 {len(pages)} 页，各两种宽度。', '没有问题。' if not bad else f'{len(bad)} 个问题：'); print('\n'.join(bad[:60])); sys.exit(bool(bad))

/* 设计两版（KC-12）共用脚本。V 由生成脚本填：1 综合版，2 完全照总图。
   只重排现有内容：课程、法律、事件都从本站页面和数据里读，不另写事实。 */
(() => {
  "use strict";
  const V = 1, me = document.querySelector('script[src*="assets/design.js"]').getAttribute('src').replace(/assets\/design\.js.*/, '') || './';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const page = document.body.dataset.sec, phone = matchMedia('(max-width:720px)');
  const pat = (box, cls) => { if (!box) return; box.classList.add('patbox'); box.prepend(el(`<div class="pat ${cls}" aria-hidden="true"></div>`)); };
  const read = async u => new DOMParser().parseFromString(await (await fetch(u)).text(), 'text/html');

  /* ---------- 紧急面板：不跳转，盖在当前页上 ---------- */
  const SAY = [['I need help. Please call 911.', '我需要帮助，请打 911。'], ['This man is following me. Call 911.', '这个男人在跟踪我，打 911。'], ['Stop. Back off.', '停下，退后。'], ['Please save the security video. I need it for a police report.', '请保存监控录像，我报警要用。']];
  const box = el(`<dialog class="now" aria-label="我现在不安全"><div class="now-h"><b>我现在不安全</b><button type="button" class="now-x">关上</button></div>
    <div class="now-b"><p>先说你在哪里，再说发生了什么。不方便出声，也先拨通，别挂。</p>
    <div class="now-t"><a class="now-911" href="tel:911"><b>911</b><span>正在危险中</span></a><a class="now-988" href="tel:988"><b>988</b><span>想不开，24 小时</span></a></div>
    <h2>英文说不出口，点一下，手机替你念</h2><ul class="now-s">${SAY.map(([e, z], i) => `<li><p lang="en">${e}</p><small>${z}</small><button type="button" data-say="${i}">念给他听</button><button type="button" data-big="${i}">放大给他看</button></li>`).join('')}</ul>
    <h2>安全以后，先留证据</h2><p>照片、聊天记录、衣物都留着，不要删，不要洗。记下时间、地点、对方原话、谁看见了。</p>
    <a class="btn gold" href="${me}index.html#help">完整的求助页：八种情况、各地电话</a></div><div class="now-big" hidden></div></dialog>`);
  document.body.append(box);
  const big = $('.now-big', box), open = e => { e.preventDefault(); big.hidden = true; box.showModal(); };
  box.addEventListener('click', e => {
    const b = e.target.closest('button,a,.now-big'); if (e.target === box || (b && (b.matches('.now-x') || b.matches('.btn')))) return box.close(); if (!b) return;
    if (b.dataset.say) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(SAY[b.dataset.say][0]); u.lang = 'en-US'; u.rate = .9; speechSynthesis.speak(u); } catch { } }
    if (b.dataset.big) { big.textContent = SAY[b.dataset.big][0]; big.hidden = false; }
    if (b === big) big.hidden = true;
  });
  $$('.top .sos').forEach(a => { if (V === 2) a.textContent = '我现在不安全'; a.addEventListener('click', open); });
  if (V === 2) { const s = el('<button type="button" class="nowbar">需要立刻帮助？<span aria-hidden="true">→</span></button>'); s.addEventListener('click', open); document.body.append(s); }

  /* ---------- 首页 ---------- */
  const home = $('#v-home');
  if (home) {
    const fs = $('.fs', home);
    if (document.querySelector('.ghost,.fs-v2')) { } else if (V === 1) { $('.fsay', fs).prepend(el('<p class="motto">有人动手，我们记录。<br>有人受欺，我们教你怎么保护自己。</p>')); pat(fs, 'pat-bg pat-hero'); fs.append(el('<div class="pat pat-edge" aria-hidden="true"></div>')); }
    else {
      const h = el(`<div class="band h2v"><div class="wrap"><div class="h2l"><h1>有人动手，我们记录。<br>有人受欺，我们教你怎么还手。</h1><i class="drop" aria-hidden="true"></i></div>
        <div class="doors"><a class="door now1" href="#help"><b>我现在不安全</b><span>刚发生了什么</span></a><a class="door" href="#support" data-learn><b><span class="m0">我想学，我想帮，我想查</span><span class="m1">我想先了解</span></b><span>课程、行动、出处</span></a></div>
        <p class="anchor"><a href="${me}verify/index.html">每一条都能查到出处</a></p></div></div>`);
      $('.now1', h).addEventListener('click', open); $('[data-learn]', h).href = '#paths'; pat(h, 'pat-bg pat-hero'); h.append(el('<div class="pat pat-edge" aria-hidden="true"></div>'));
      fs.before(h); $('h1', fs).replaceWith(el('<h2 class="fsh" id="paths">有人站出来，我们就落下一子</h2>')); 
    }
  }

  /* ---------- 追踪 ---------- */
  const map = $('#map');
  if (map) {
    pat(map, 'pat-bg pat-board'); const ctl = $('.ctl', map); ctl.before(el('<div class="pat pat-edge" aria-hidden="true"></div>'));
    if (V === 2) (async () => {
      const ev = (await (await fetch(me + 'tracker/data/map-events.json')).json()).events.filter(e => e.date >= '2026-11-25').sort((a, b) => a.date < b.date ? 1 : -1), K = {hate: '仇恨事件', action: '有人站出来'};
      const side = e => e.side === 'hate' ? 'hate' : 'action', src = e => (e.sources || []).slice(0, 2).map(s => s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : `<span>${esc(s.title)}</span>`).join('');
      const row = e => `<article class="ev"><span class="g${e.verification}">${e.verification}</span><div><small>${esc(e.date)}，${esc(e.city)}，${K[side(e)]}</small><p>${esc(e.title_zh)}</p><nav>${src(e)}</nav></div></article>`;
      const sec = el(`<div class="band evb"><div class="wrap"><p class="evs"><b>${ev.length}</b> 件收录<b>${ev.filter(e => e.verification === 'A').length}</b> 件 A 级<b>${esc((ev.find(e => e.date <= new Date().toISOString().slice(0, 10)) || ev[0]).date.slice(5))}</b> 最近更新</p>
        <div class="evg"><div class="go19" role="group" aria-label="事件棋盘，点一子看详情"></div><div class="evd" aria-live="polite"></div></div><p class="note">A = 多源交叉核实。朱砂小印是 A 级，墨点是 B 级。</p>
        <button type="button" class="btn evf">筛选</button><div class="evl"></div><button type="button" class="btn evm">再看 10 件</button></div></div>`);
      const g = $('.go19', sec), d = $('.evd', sec), old = ev.slice().reverse();
      g.innerHTML = old.map((e, i) => `<button type="button" data-i="${i}" class="s${e.verification}" aria-label="${esc(e.date + ' ' + e.city + ' ' + e.verification + ' 级')}"></button>`).join('');
      const pick = i => { $$('button', g).forEach((b, j) => b.setAttribute('aria-pressed', j === +i)); d.innerHTML = row(old[i]); };
      g.addEventListener('click', e => e.target.dataset.i && pick(e.target.dataset.i)); g.addEventListener('pointerover', e => e.target.dataset.i && pick(e.target.dataset.i)); pick(0);
      const f = {side: '', g: ''}; let n = 10; const L = $('.evl', sec), more = $('.evm', sec);
      const list = () => { const a = ev.filter(e => (!f.side || side(e) === f.side) && (!f.g || e.verification === f.g)); L.innerHTML = a.slice(0, n).map(row).join('') || '<p>没有符合的事件。</p>'; more.hidden = a.length <= n; };
      const dr = el(`<dialog class="drawer" aria-label="筛选事件"><b>看哪一种</b><div data-k="side"><button type="button" data-v="" aria-pressed="true">全部</button><button type="button" data-v="hate">仇恨事件</button><button type="button" data-v="action">有人站出来</button></div><b>来源等级</b><div data-k="g"><button type="button" data-v="" aria-pressed="true">全部</button><button type="button" data-v="A">A 级</button><button type="button" data-v="B">B 级</button></div><button type="button" class="btn gold">看结果</button></dialog>`);
      dr.addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === dr || b?.matches('.btn')) return dr.close(); if (!b) return; const k = b.parentNode.dataset.k; f[k] = b.dataset.v; n = 10; $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); list(); });
      document.body.append(dr); $('.evf', sec).onclick = () => dr.showModal(); more.onclick = () => { n += 10; list(); }; list();
      $('.thead').before(sec);
    })().catch(() => { });
  }

  /* 版本二棋子是白的，说明里的颜色跟着改 */
  if (V === 2 && map) { const fix = () => { const w = document.createTreeWalker(map.parentNode, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) if (/金子|金色|空心金圈/.test(n.data)) n.data = n.data.replace(/金子/g, '白子').replace(/金色/g, '白色').replace(/空心金圈/g, '灰子'); }; fix(); new MutationObserver(fix).observe(map.parentNode, {childList: true, subtree: true}); }

  /* ---------- 学院 ---------- */
  if ($('#abacus')) {
    const st = $('#stages');
    if (V === 2) {
      $('h1').textContent = '学，然后知不足'; $('.abbox').hidden = true; $('.acad').classList.add('one');
      const lk = [['m03', '先保命'], ['m04', '会取证'], ['m09', '能帮人']];
      $('.acad>div').append(el(`<ol class="path3">${lk.map(([m, t]) => `<li><a href="./${m}/index.html">${t}</a></li>`).join('')}</ol>`));
    }
    $$('.stages', st).forEach(s => s.after(el('<div class="pat pat-divider" aria-hidden="true"></div>')));
  }

  /* ---------- 法律：三句话、人话和法条、误区对照、期限条 ---------- */
  const law = $('#lawps');
  const zh = document.documentElement.lang.startsWith('zh');
  if (law && $('.lawtop')) (async () => {
    $$('.lawp', law).forEach(p => { const st = p.dataset.p; if (st === 'xx') return; p.dataset.ready = '';
      const tri = el(zh
        ? '<div class="tri3 patbox"><div class="pat pat-corner" aria-hidden="true"></div><h3>三句话，先给你答案</h3><dl><div><dt>适用情形</dt><dd></dd></div><div class="lim"><dt>期限总表里最急的一项</dt><dd>正在读取……</dd></div><div><dt>下一步</dt><dd></dd></div></dl></div>'
        : '<div class="tri3 patbox"><div class="pat pat-corner" aria-hidden="true"></div><h3>Three Quick Answers</h3><dl><div><dt>What’s Covered</dt><dd></dd></div><div class="lim"><dt>Shortest Deadline</dt><dd>Loading…</dd></div><div><dt>Next Step</dt><dd></dd></div></dl></div>');
      const dd = $$('dd', tri), q = $$('.qs a', p); dd[0].textContent = $('.note', p).textContent; const own = q.find(a => /还能走|paths can I take/i.test(a.textContent)); if (own) dd[2].append(Object.assign(own.cloneNode(true), {className: 'nx'}));
      $('.note', p).hidden = true; $('.qs', p).before(tri);
      const two = el(zh
        ? `<div class="two2"><div class="sw" role="group" aria-label="看哪一版"><button type="button" aria-pressed="true">人话版</button><button type="button" aria-pressed="false">法条版</button></div><div class="tk"></div><div class="tk src"><h3>法条原文</h3><ul></ul></div></div>`
        : `<div class="two2"><div class="sw" role="group" aria-label="Choose view"><button type="button" aria-pressed="true">Plain Language</button><button type="button" aria-pressed="false">Statute Links</button></div><div class="tk"></div><div class="tk src"><h3>Primary Statutory Links</h3><ul></ul></div></div>`);
      const [a, b] = $$('.tk', two), [x, y] = $$('.sw button', two); $('.qs', p).before(two); a.append($('.qs', p)); const sw = n => { two.dataset.on = n; x.setAttribute('aria-pressed', !n); y.setAttribute('aria-pressed', !!n); }; x.onclick = () => sw(0); y.onclick = () => sw(1); sw(0);
      read(`${me}${zh ? '' : 'en/'}law/${st}/index.html`).then(doc => {
        const h = $$('h2', doc).find(h => /期限总表|Deadlines Summary/i.test(h.textContent)); let t = h; while (t && !t.querySelector?.('table')) t = t.nextElementSibling;
        const rows = $$('tbody tr', t).map(r => [...r.children].map(c => c.textContent.trim()));
        const days = s => { const m = zh ? s.match(/(\d+)\s*(天|个月|年)/) : s.match(/(\d+)\s*(days?|months?|years?)/i); if (!m) return 1e9; const u = m[2].toLowerCase(); return m[1] * ({天: 1, 个月: 30, 年: 365, day: 1, days: 1, month: 30, months: 30, year: 365, years: 365}[u] || 1); };
        const s = rows.slice().sort((a, b) => days(a[1]) - days(b[1]))[0];
        dd[1].innerHTML = zh
          ? `<b>${esc(s[1])}</b><small>${esc(s[0])}。告政府机构或公立学校，期限可能更短，今天就问律师。</small>`
          : `<b>${esc(s[1])}</b><small>${esc(s[0])}. Claims against government agencies or public schools may be shorter—confirm with a lawyer today.</small>`;
        p.dataset.lim = s[0] + (zh ? '：' : ': ') + s[1]; bar();
        const seen = new Set(); $('ul', b).innerHTML = $$('main a[href^="http"]', doc).filter(a => !seen.has(a.href) && seen.add(a.href) && /law|legis|senate|statute|courts?|\.gov/i.test(a.href)).slice(0, 8).map(a => { const li = a.closest('li'), tx = li && li.textContent.length < 90 ? li.textContent : a.textContent; return `<li><a href="${esc(a.href)}" target="_blank" rel="noopener">${esc(tx.trim())}</a></li>`; }).join('');
      }).catch(() => { dd[1].textContent = zh ? '请看期限总表。' : 'See the Deadlines Summary.'; });
    });
    const strip = el('<div class="limbar"><div class="pat pat-edge" aria-hidden="true"></div><span></span></div>'); document.body.append(strip);
    function bar() { const p = $('.lawp:not([hidden])', law); $('span', strip).textContent = p?.dataset.lim ? (zh ? '期限总表里最急的一项，' + p.dataset.lim + '。告政府机构或公立学校可能更短。' : 'Shortest deadline in the table: ' + p.dataset.lim + '. Claims against government agencies or public schools may be shorter.') : ''; strip.hidden = !p?.dataset.lim; }
    new MutationObserver(bar).observe(law, {attributes: true, subtree: true, attributeFilter: ['hidden']});
    if (zh) {
      const m = await read(me + 'academy/m01/index.html'), h = $$('h2', m).find(h => /误区/.test(h.textContent)), items = []; let n = h?.nextElementSibling;
      while (n && n.tagName !== 'H2') { $$('li', n).forEach(li => { const b = li.querySelector('strong,b'); if (b) { const w = b.textContent.trim(); b.remove(); items.push([w, li.textContent.trim()]); } }); n = n.nextElementSibling; }
      if (items.length) law.closest('.band').after(el(`<div class="band myth"><div class="wrap"><h2>常见误区</h2><div class="mh"><b>有人这样说</b><b>实际上</b></div>${items.map(([a, b]) => `<div class="mr"><p>${esc(a)}</p><p>${esc(b)}</p></div>`).join('')}</div></div>`));
    } else {
      const items = [
        ['“If someone yelled a slur at me, that’s a hate crime.”', 'Most insults without a threat are not crimes; they are bias incidents. Report them anyway: the report counts in the statistics and may become evidence in a later prosecution.'],
        ['“It wasn’t charged as a hate crime, so it wasn’t about race.”', 'Not so. What can be proven in court is often less than what the community sees. Jacky Liang’s case is an example: as of December 26, 2026, no hate crime charge had been filed, but the community has strong reason to see it as anti-Asian violence.'],
        ['“A hate crime always means a longer sentence.”', 'Not always. The most serious crimes, such as murder, already carry the maximum penalty, so a hate crime charge may not raise the ceiling. It does change how the crime is defined and counted.']
      ];
      law.closest('.band').after(el(`<div class="band myth"><div class="wrap"><h2>Common Myths</h2><div class="mh"><b>What people say</b><b>What’s true</b></div>${items.map(([a, b]) => `<div class="mr"><p>${esc(a)}</p><p>${esc(b)}</p></div>`).join('')}</div></div>`));
    }
  })().catch(() => { });

  /* ---------- 问助手 ---------- */
  const ask = $('.askwrap'); if (ask) { pat(ask.closest('.band'), 'pat-bg pat-water'); if (V === 2) $('h1').textContent = '不懂就问，这里不评判。'; }

  /* ---------- 支持 ---------- */
  const sup = $('#v-support');
  if (sup) {
    const money = $('.money, .donate-strip', sup), done = el('<p class="done" role="status" hidden><i class="seal2" aria-hidden="true">落子</i>谢谢，这一步也算一子。</p>');
    if (V === 2) {
      $('h1', sup).textContent = '这件事，不是一群人能做完的'; const L = $('.lede', sup), s = k => $(`.seat[href*="role=${k}"]`, sup), card = (t, a, w) => `<div class="way"><h2>${t}</h2><p>${esc($('p', a).textContent)}</p><small>${esc($('small', a).textContent)}</small><a class="btn" href="${esc(a.getAttribute('href'))}">${w}</a></div>`;
      const w = el(`<div class="ways">${card('技术支援', s('tech'), '我来修一处')}<div class="way"><h2>财力支持</h2><p>用来付网站和核实的开销。</p><small>会打开 Stripe 的付款页面</small><a class="btn gold" href="#money">选一个金额</a></div>${card('文化传播', s('lang'), '我来改一页')}</div>`);
      L.after(w); money.id = 'money'; $('[href="#money"]', w).addEventListener('click', e => { e.preventDefault(); money.scrollIntoView({block: 'center'}); });
      money.before(el('<h2>钱去哪了</h2>')); 
    }
    if (money) { money.after(done); sup.addEventListener('click', e => { if (e.target.closest('[data-share],.money a,.donate-strip a,.five a')) done.hidden = false; }); }
  }
})();

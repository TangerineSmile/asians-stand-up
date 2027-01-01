/* 旧网址会跳到不加密的 http，这里换成 https，问助手才能用 */
if (location.protocol === 'http:' && /(^|\.)asiansstandup\.org$/.test(location.hostname)) location.replace('https:' + location.href.slice(5));
/* 全站共用：电话点一下就能拨；长页面自动加目录；键盘用户可以跳到正文。 */
/* 网址还不是 https 时，浏览器不给复制功能，这里补上旧办法，“复制”按钮照样能用。 */
if (!navigator.clipboard) Object.defineProperty(navigator, 'clipboard', {value: {writeText: x => new Promise((ok, no) => {
  const a = document.createElement('textarea'), was = document.activeElement; a.value = x; a.style.cssText = 'position:fixed;top:0;opacity:0'; (document.querySelector('dialog[open]') || document.body).append(a); a.select();
  const y = document.execCommand('copy'); a.remove(); was?.focus?.({preventScroll: true}); y ? ok() : no(new Error('copy'));
})}});
(() => {
  const zh = document.documentElement.lang.startsWith('zh'), main = document.querySelector('main');
  if (!main) return;
  // 跳到正文
  const skip = document.createElement('a');
  skip.className = 'skip'; skip.href = '#main'; skip.textContent = zh ? '跳到正文' : 'Skip to content';
  skip.onclick = e => { e.preventDefault(); main.tabIndex = -1; main.focus(); main.scrollIntoView(); };
  document.body.prepend(skip);

  // 每一页最下面：发给一个人；写给我们
  const foot = document.querySelector('footer'), me = document.querySelector('script[src*="assets/ui.js"]').getAttribute('src').replace(/assets\/ui\.js.*/, '');
  if (foot && !document.querySelector('.pass')) foot.insertAdjacentHTML('beforebegin', zh
    ? `<section class="band pass"><div class="wrap"><div><h2>觉得有用，就发给一个人</h2><p>家人、同事、家长群都行。图片带二维码，一扫就打开这一页。</p><button class="btn gold" type="button" data-share>分享这一页</button></div><div class="w"><h2>你遇到过吗？写下来</h2><p>你的经历、看到的新闻、想补的资料，都可以。不用写真名。</p><a class="btn" href="${me}contribute/">写给我们</a></div></div></section>`
    : `<section class="band pass"><div class="wrap"><div><h2>Useful? Send it to one person</h2><p>A friend, a cousin, your group chat. The picture has a QR code that opens this page.</p><button class="btn gold" type="button" data-share>Share this page</button></div><div class="w"><h2>Has this happened to you?</h2><p>Tell us what happened, or send a news link or a resource. You don't need to use your real name.</p><a class="btn" href="${me}en/contribute/">Write to us</a></div></div></section>`);


  /* ---------- 手机版：顶栏一行，底栏五个按钮，长内容先收起来 ---------- */
  const phone = matchMedia('(max-width:720px)'), sec = () => document.body.dataset.sec || '';
  const I = {track: '<path d="M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/><circle cx="12" cy="12" r="2.1" fill="currentColor"/>', learn: '<path d="M12 6.5C9.500 4.700 6.500 4.300 3.500 4.800v13.400c3-.5 6-.1 8.500 1.700 2.500-1.800 5.500-2.200 8.500-1.700V4.800c-3-.5-6-.1-8.500 1.700zM12 6.500v13.400"/>', ask: '<path d="M4 5h16v11.500H11L6.500 20v-3.500H4z"/><path d="M8 9h8M8 12.500h5"/>', write: '<path d="M5 20l1-4.500L16.500 5 19 7.500 8.500 18z"/><path d="M12 20h8"/>', more: '<path d="M4 7h16M4 12h16M4 17h16"/>', home: '<path d="M4 11.500 12 4.500l8 7M6.500 10v9.500h11V10"/>'};
  const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[k]}</svg>`;
  const bar = document.createElement('nav'), sheet = document.createElement('dialog');
  bar.className = 'tabbar'; bar.setAttribute('aria-label', zh ? '底部菜单' : 'Bottom menu'); sheet.className = 'sheet'; sheet.setAttribute('aria-label', zh ? '更多栏目' : 'More');
  const tabs = zh ? [['track', me + 'tracker/', '追踪'], ['learn', me + 'academy/', '学院'], ['ask', me + 'ask/', '问助手'], ['write', me + 'contribute/', '投稿']]
    : [['track', me + 'en/tracker/', 'Tracker'], ['learn', me + 'en/academy/', 'Academy'], ['ask', me + 'en/ask/', 'Ask AI'], ['write', me + 'en/contribute/', 'Write']];
  bar.innerHTML = tabs.map(([k, u, s]) => `<a href="${u}" data-k="${k}">${svg(k)}<span>${s}</span></a>`).join('') + `<button type="button" data-k="more" aria-haspopup="dialog">${svg('more')}<span>${zh ? '更多' : 'More'}</span></button>`;
  const G = zh ? [['学着用', [['#playbook', '应对话术'], ['scenarios/', '情景话术库'], ['academy/practice/', '情境小练习'], ['videos/', '视频库'], ['research/', '研究'], ['#resources', '资源目录']]],
    ['法律', [['law/', '各州法律'], ['facts/', '期限和电话'], ['#reform', '修法追踪']]], ['大家', [['events/', '活动汇总'], ['book/', '平安回家'], ['stories/', '亲历案例'], ['discuss/', '大家讨论'], ['weekly/', '周报']]], ['我们', [['#support', '支持'], ['#about', '关于'], ['en/', 'English']]]]
    : [['Learn & Practice', [['en/', 'Home'], ['en/academy/', 'Academy'], ['en/scenarios/', 'What to Say'], ['en/academy/practice/', 'Practice Scenarios'], ['en/videos/', 'Videos'], ['en/research/', 'Research'], ['en/kb/', 'Knowledge Base'], ['en/#resources', 'Resource Directory']]],
      ['Law', [['en/law/', 'State Laws'], ['en/facts/', 'Deadlines & Hotlines'], ['en/#reform', 'Law Reform Tracker']]],
      ['Community', [['en/tracker/', 'Tracker'], ['en/events/', 'Events'], ['en/book/', 'The Book'], ['en/stories/', 'Real Stories'], ['en/discuss/', 'Discussion'], ['en/weekly/', 'Weekly Briefing']]],
      ['About', [['en/#support', 'Support'], ['en/#about', 'About'], ['', '中文网站']]]];
  sheet.innerHTML = `<div class="shh"><b>${zh ? '更多栏目' : 'More'}</b><button type="button" class="shx">${zh ? '关上' : 'Close'}</button></div>` + G.map(([h, a]) => `<h2>${h}</h2><div class="shg">${a.map(([u, s]) => `<a href="${me || './'}${u}"${s === 'English' ? ' lang="en"' : s === '中文网站' ? ' lang="zh-Hans"' : ''}>${s}</a>`).join('')}</div>`).join('');
  document.body.append(bar, sheet);
  const mark = () => bar.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k, s = sec(), on = k === s || (k === 'more' && ['law', 'give', 'about'].includes(s)); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  mark(); new MutationObserver(mark).observe(document.body, {attributes: true, attributeFilter: ['data-sec']});
  bar.querySelector('button').onclick = () => sheet.showModal();
  sheet.onclick = e => { if (e.target === sheet || e.target.closest('.shx,a')) sheet.close(); };
  const en = document.querySelector('.top a.lang-btn, .private a[lang]'), sh = document.querySelector('.top .shr');
  if (sh) { const a = document.createElement('a'); a.className = 'langs'; a.href = en ? en.getAttribute('href') : zh ? me + 'en/' : me || './'; a.lang = zh ? 'en' : 'zh-Hans'; a.textContent = zh ? 'EN' : '中文'; a.setAttribute('aria-label', zh ? 'English' : '中文'); sh.before(a); }

  // 收起：只在手机上。data-pf 写在哪一块，哪一块就先只留标题
  const fold = (box, note, open) => {
    const h = box.querySelector(':scope>h2,:scope>h3'); if (!h || h.querySelector('.pfb')) return;
    const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.className = 'pfb'; s.append(...h.childNodes); b.append(s);
    if (note) { const m = document.createElement('small'); m.textContent = note; b.append(m); }
    h.append(b); h.classList.add('pfh'); box.classList.add('pf'); b.setAttribute('aria-expanded', !!open); box.classList.toggle('open', !!open);
    b.onclick = () => { if (!phone.matches) return; const y = box.classList.toggle('open'); b.setAttribute('aria-expanded', y); };
  };
  const reveal = () => { let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch { } const t = id && document.getElementById(id), box = t && t.closest('.pf:not(.open)'); if (!box) return; box.classList.add('open'); box.querySelector('.pfb').setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => t.scrollIntoView()); };
  if (phone.matches) {
    main.querySelectorAll('[data-pf]').forEach(b => fold(b.querySelector(':scope>.wrap') || b, b.dataset.pf, b.hasAttribute('data-open')));
    // data-pfs：长纸上每个二级标题自成一段
    main.querySelectorAll('[data-pfs]').forEach(root => { const k = root.dataset.pfs === 'h3' ? 'h3' : 'h2'; [...root.querySelectorAll(':scope>' + k)].filter(h => root.dataset.pfs !== 'id' || h.id).forEach((h, i) => { const s = document.createElement('section'); h.before(s); let n = h.nextSibling; s.append(h); while (n && !(n.nodeType === 1 && n.matches('h2,section,nav,.fin,' + k))) { const x = n.nextSibling; s.append(n); n = x; } fold(s, '', i === 0 && root.hasAttribute('data-open')); }); });
    // data-more="4"：先看前几个，点一下看全部
    main.querySelectorAll('[data-more]').forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn moreb'; b.textContent = zh ? '看全部' : 'Show all'; b.onclick = () => { x.classList.add('all'); b.remove(); }; x.after(b); });
    addEventListener('hashchange', reveal); reveal();
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) reveal(); });
  }

  // 长页面的目录
  const box = main.querySelector('.lesson');
  const hs = box ? [...box.querySelectorAll('h2')].filter(h => !h.closest('details')) : [];
  if (hs.length > 5 && !box.querySelector('.jump') && !(phone.matches && box.dataset.pfs !== undefined)) {
    const nav = document.createElement('nav');
    nav.className = 'jump toc'; nav.setAttribute('aria-label', zh ? '本页目录' : 'On this page');
    hs.forEach((h, i) => {
      if (!h.id) h.id = 'part-' + (i + 1);
      const a = document.createElement('a');
      a.href = '#' + h.id; a.textContent = h.textContent.trim(); nav.append(a);
    });
    const after = box.querySelector('.tldr');
    let put = nav; if (phone.matches) { put = document.createElement('details'); put.className = 'tocf'; const s = document.createElement('summary'); s.textContent = zh ? `目录，${hs.length} 节` : `Contents, ${hs.length} parts`; put.append(s, nav); nav.onclick = e => { if (e.target.closest('a')) put.open = false; }; }
    after && after.parentNode === hs[0].parentNode ? after.after(put) : hs[0].before(put);
    const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) t.scrollIntoView();
  }

  // 电话
  const PHONE = /(^|[^\d-])((?:1-)?(?:\(\d{3}\) ?|\d{3}-)\d{3}-\d{4}|1-800-CALL-FBI)(?![\d-])/g;
  const SHORT = /(^|[^\d\-.,$/])(911|988|211|311)(?![\d\-.,/%]*\d|%)/g;
  const URGENT = '#v-help .steps,#v-help .warn,#help,.asu-hot,#asu-chat header,.warn,.steps';
  const link = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) if (/\d{3}/.test(w.currentNode.data) || w.currentNode.data.includes('CALL-FBI')) nodes.push(w.currentNode);
    for (const n of nodes) {
      const p = n.parentElement;
      if (!p || p.closest('a,button,script,style,textarea,input,select,option,code,svg')) continue;
      const hits = [];
      for (const re of p.closest(URGENT) ? [PHONE, SHORT] : [PHONE])
        for (const m of n.data.matchAll(re)) hits.push([m.index + m[1].length, m[2]]);
      if (!hits.length) continue;
      hits.sort((a, b) => a[0] - b[0]);
      const f = document.createDocumentFragment(); let at = 0;
      for (const [i, s] of hits) {
        const a = document.createElement('a'), d = s === '1-800-CALL-FBI' ? '18002255324' : s.replace(/\D/g, '');
        a.className = 'tel'; a.textContent = s;
        a.href = 'tel:' + (d.length === 3 ? d : '+' + (d.length === 10 ? '1' + d : d));
        f.append(n.data.slice(at, i), a); at = i + s.length;
      }
      f.append(n.data.slice(at)); n.replaceWith(f);
    }
  };
  link(document.body);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.matches('.tel')) link(n); })
    .observe(document.body, {childList: true, subtree: true});
})();

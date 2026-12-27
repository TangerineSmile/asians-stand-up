/* 全站共用：电话点一下就能拨；长页面自动加目录；键盘用户可以跳到正文。 */
(() => {
  const zh = document.documentElement.lang.startsWith('zh'), main = document.querySelector('main');
  if (!main) return;
  // 跳到正文
  const skip = document.createElement('a');
  skip.className = 'skip'; skip.href = '#main'; skip.textContent = zh ? '跳到正文' : 'Skip to content';
  skip.onclick = e => { e.preventDefault(); main.tabIndex = -1; main.focus(); main.scrollIntoView(); };
  document.body.prepend(skip);

  // 长页面的目录
  const box = main.querySelector('.lesson');
  const hs = box ? [...box.querySelectorAll('h2')].filter(h => !h.closest('details')) : [];
  if (hs.length > 5 && !box.querySelector('.jump')) {
    const nav = document.createElement('nav');
    nav.className = 'jump toc'; nav.setAttribute('aria-label', zh ? '本页目录' : 'On this page');
    hs.forEach((h, i) => {
      if (!h.id) h.id = 'part-' + (i + 1);
      const a = document.createElement('a');
      a.href = '#' + h.id; a.textContent = h.textContent.trim(); nav.append(a);
    });
    const after = box.querySelector('.tldr');
    after && after.parentNode === hs[0].parentNode ? after.after(nav) : hs[0].before(nav);
    const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) t.scrollIntoView();
  }

  // 电话
  const PHONE = /(^|[^\d-])((?:1-)?(?:\(\d{3}\) ?|\d{3}-)\d{3}-\d{4}|1-800-CALL-FBI)(?![\d-])/g;
  const SHORT = /(^|[^\d\-.,$/])(911|988|211|311)(?![\d\-.,/%]*\d|%)/g;
  const URGENT = '#v-help,#help,.asu-hot,#asu-chat header,.warn,.steps';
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

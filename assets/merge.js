/* 合并版的花纹：每个栏目一种，放在栏目第一屏的右边；页尾一条回纹。 */
(() => {
  const sec = document.body.dataset.sec, el = c => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); return d; };
  const put = (box, k, color, o) => { if (!box) return; box.classList.add('gdbox'); const g = el('gd gd-' + k); if (color) g.style.setProperty('--gc', color); if (o) g.style.setProperty('--go', o); box.prepend(g); };
  const first = document.querySelector('main .band:not(.fs)');
  if (document.getElementById('v-home')) {  }
  else put(first, {learn: 'yunqi', law: 'yunlei', ask: 'shuibo', track: 'hui'}[sec] || 'hui', {track: '#d4ac5a', law: '#2b3132'}[sec] || '', sec === 'track' ? '.16' : '');
  const f = document.querySelector('footer'); if (f) f.prepend(el('rib'));
})();

/* 要账进度：数据在 tracker/data/asks.json，追踪页和请愿页共用。收到答复、法案有动静，只改那一个文件。
   state：wait 等答复，draft 还没发，push 在推，got 拿到了，no 被拒。 */
(() => {
  const box = document.querySelectorAll("[data-asks]"); if (!box.length) return;
  const zh = document.documentElement.lang.startsWith("zh"), ROOT = new URL("../", document.currentScript.src).href;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const day = s => { const [y, m, d] = s.split("-").map(Number); return zh ? `${m} 月 ${d} 日` : `${"Jan. Feb. March April May June July Aug. Sept. Oct. Nov. Dec.".split(" ")[m - 1]} ${d}`; };
  fetch(ROOT + "tracker/data/asks.json").then(r => r.json()).then(j => {
    const li = j.rows.map(r => { const [who, what, st] = r[zh ? "zh" : "en"]; return `<li data-s="${esc(r.state)}"><div class="ak-t"><b>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(who)}</a>` : esc(who)}</b><em>${r.date && /^(wait|got|no)$/.test(r.state) ? esc(day(r.date)) + (zh ? " " : ": ") : ""}${esc(st)}</em></div><p>${esc(what)}</p></li>`; }).join("");
    window.Signs?.ready.then(c => { if (c && c.total > 9) for (const e of document.querySelectorAll("[data-asks] li[data-s=push] .ak-t em")) e.textContent += zh ? `，已有 ${c.total.toLocaleString("en-US")} 人签名` : ` (${c.total.toLocaleString("en-US")} signatures so far)`; });
    for (const b of box) b.innerHTML = `<ol class="asks">${li}</ol><p class="note">${zh ? `进度核对到 ${j.checked}。一收到答复，我们第一时间更新到网站上。被拒绝，也会写明理由。` : `Checked ${j.checked}. We will post any answer here as soon as it arrives. If we are refused, we will post the reason.`}</p>`;
  }).catch(() => {});
})();

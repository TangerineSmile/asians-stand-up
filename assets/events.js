/* 活动汇总：读 tracker/data/gatherings.json。结束时间过了，自动从“接下来”移到“已经办过的”。 */
(() => {
  "use strict";
  const box = document.getElementById("ev"); if (!box) return;
  const zh = document.documentElement.lang.startsWith("zh"), L = (a, b) => zh ? a : b, ROOT = new URL("../", document.currentScript.src).href;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c])), k = zh ? "_zh" : "_en";
  const row = x => `<li><p class="ev-w">${x["when" + k].split("|").map(t => `<span>${esc(t)}</span>`).join(" ")}</p><div><h3>${esc(x["title" + k])}</h3>${x["place" + k] ? `<p>${esc(x["place" + k])}</p>` : ""}</div><a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener nofollow" aria-label="${esc(L("看原帖：", "See the post: ") + x["title" + k])}">${L("看原帖", "See the Post")}</a></li>`;
  const part = (h, a, none) => a.length || none ? `<section><h2>${h}</h2>${a.length ? `<ul class="ev-l">${a.map(row).join("")}</ul>` : `<p>${none}</p>`}</section>` : "";
  fetch(ROOT + "tracker/data/gatherings.json").then(r => r.json()).then(({items}) => {
    const now = Date.now(), ev = items.filter(x => x.kind === "event" && /^https:\/\//.test(x.url)), t = x => Date.parse(x.end) || 0;
    const next = ev.filter(x => t(x) > now).sort((a, b) => t(a) - t(b)), done = ev.filter(x => t(x) <= now).sort((a, b) => t(b) - t(a));
    box.innerHTML = part(L("今天和接下来", "Today and Coming Up"), next, L("现在没有新的预告。", "Nothing new has been announced.")) + part(L("已经办过的", "Already Held"), done) + part(L("视频和留言", "Videos and Messages"), items.filter(x => x.kind === "media"));
  }).catch(() => { box.innerHTML = `<p>${L("活动没有加载出来，请刷新再试。", "The list did not load. Please refresh the page.")}</p>`; });
})();

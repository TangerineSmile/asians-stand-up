/* 活动汇总：读 tracker/data/gatherings.json。结束时间过了，自动从“接下来”移到“已经办过的”。 */
(() => {
  "use strict";
  const box = document.getElementById("ev"); if (!box) return;
  const zh = document.documentElement.lang.startsWith("zh"), L = (a, b) => zh ? a : b, ROOT = new URL("../", document.currentScript.src).href;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c])), k = zh ? "_zh" : "_en";
  const row = x => `<li><p class="ev-w">${x["when" + k].split("|").map(t => `<span>${esc(t)}</span>`).join(" ")}</p><div><h3>${esc(x["title" + k])}</h3>${x["place" + k] ? `<p>${esc(x["place" + k])}</p>` : ""}</div><a class="btn" href="${esc(!zh && x.url_en || x.url)}" target="_blank" rel="noopener nofollow" aria-label="${esc((x.kind === "world" ? L("看详情：", "Read more: ") : L("看原帖：", "See the post: ")) + x["title" + k])}">${x.kind === "world" ? L("看详情", "Read More") : L("看原帖", "See the Post")}</a></li>`;
  const part = (h, a, none, id, say) => a.length || none ? `<section${id ? ` id="${id}"` : ""}><h2>${h}</h2>${say ? `<p class="ev-s">${say}</p>` : ""}${a.length ? `<ul class="ev-l">${a.map(row).join("")}</ul>` : `<p>${none}</p>`}</section>` : "";
  fetch(ROOT + "tracker/data/gatherings.json").then(r => r.json()).then(({items}) => {
    const now = Date.now(), ev = items.filter(x => x.kind === "event" && /^https:\/\//.test(x.url)), t = x => Date.parse(x.end) || 0;
    const next = ev.filter(x => t(x) > now).sort((a, b) => t(a) - t(b)), done = ev.filter(x => t(x) <= now).sort((a, b) => t(b) - t(a));
    box.innerHTML = part(L("今天和接下来", "Today and Coming Up"), next, L("现在没有新的预告。", "Nothing new has been announced.")) + part(L("世界各地的声援", "Support Around the World"), items.filter(x => x.kind === "world" && /^https:\/\//.test(x.url)), "", "world", L("事情发生在美国，声援来自很多国家。他们那里的亚裔，也在遇到歧视。这里放当地的报道和主办方的公告。", "It happened in the United States, and support came from many countries, where Asians face discrimination too. Here are local reports and organizers’ notices.")) + part(L("已经办过的", "Already Held"), done) + part(L("视频和留言", "Videos and Messages"), items.filter(x => x.kind === "media"));
    if (location.hash === "#world") document.getElementById("world")?.scrollIntoView();
  }).catch(() => { box.innerHTML = `<p>${L("活动没有加载出来，请刷新再试。", "The list did not load. Please refresh the page.")}</p>`; });
})();

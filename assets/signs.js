/* 请愿签名册：人数和签名都走 worker/petition 那个后台，只改 API 这一行。
   后台没开或者连不上，页面自动退回“只寄信”，不会假装签上了。
   [data-signs] 放人数，[data-so="1"] 签名册开着才显示，[data-so="0"] 关着才显示。 */
window.Signs = (() => {
  "use strict";
  const API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "http://localhost:8787" : "https://asu-petition.zhouzongju.workers.dev";
  const zh = document.documentElement.lang.startsWith("zh"), num = n => n.toLocaleString("en-US");
  const NAME = {nyc: ["纽约市", "New York City"], ny: ["纽约州其他地方", "elsewhere in New York"], ca: ["加州", "California"], us: ["别的州", "other states"], intl: ["美国以外", "outside the U.S."]};
  const call = async (path, body) => {
    const r = await fetch(API + path, body ? {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)} : {signal: AbortSignal.timeout?.(8000)});
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || "http"), {code: j.error}); return j;
  };
  function show(c) {
    for (const e of document.querySelectorAll("[data-so]")) e.hidden = (e.dataset.so === "1") !== !!c;
    if (!c) return;
    for (const e of document.querySelectorAll("[data-signs]")) {
      if (c.total < Number(e.dataset.signs || 1)) { e.hidden = true; continue; }
      const by = Object.entries(c.by).filter(x => x[1]).map(([k, n]) => zh ? `${NAME[k][0]} ${num(n)}` : `${NAME[k][1]} ${num(n)}`), more = [c.paper && (zh ? `纸质签名表 ${num(c.paper)}` : `paper sheets ${num(c.paper)}`)].filter(Boolean);
      e.innerHTML = `<b>${num(c.total)}</b><span>${zh ? "人已经签名" : c.total === 1 ? "person has signed" : "people have signed"}</span>${e.hasAttribute("data-by") ? `<small>${[...by, ...more].join(zh ? "，" : " · ")}${c.orgs ? (zh ? `。其中 ${num(c.orgs)} 个是团体` : ` · including ${num(c.orgs)} ${c.orgs === 1 ? "group" : "groups"}`) : ""}</small>` : ""}`; e.hidden = false;
    }
  }
  const ready = call("/count").then(c => { show(c); return c; }).catch(() => { show(null); return null; });
  return {ready, sign: async d => { const c = await call("/sign", d); show(c); return c; }};
})();

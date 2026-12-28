/* 全站和后台打交道的唯一入口。上线后台时只改 SITE_API 这一行。
   空字符串 = 后台还没接上，页面会明说，不会假装发出去了。本机预览自动用 /api。 */
window.Site = (() => {
  "use strict";
  const SITE_API = "";
  const ROOT = new URL("../", document.currentScript.src), zh = document.documentElement.lang.startsWith("zh");
  const base = SITE_API || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? ROOT.href + "api" : "");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const L = (a, b) => zh ? a : b;
  // 还没有英文页的栏目，先去中文页
  const page = p => new URL(p, zh || /^(discuss\/|research\/|stories\/|videos\/|weekly\/|verify\/|corrections\/|kb\/)/.test(p) ? ROOT : new URL("en/", ROOT)).href;
  const store = {get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }};
  async function call(path, body) {
    const r = await fetch(base + path, body ? {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)} : {});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "http " + r.status), {code: j.error, status: r.status});
    return j;
  }
  const status = base ? call("/status").catch(() => ({})) : Promise.resolve({});
  return {ROOT, zh, esc, L, page, store, call, status};
})();

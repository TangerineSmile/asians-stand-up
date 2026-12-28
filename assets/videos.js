/* 视频库：按主题、中文、没看过筛选；点了才载入视频；看过的记在自己的浏览器里。 */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), box = $("#vids"); if (!box) return;
  const zh = !/^en/i.test(document.documentElement.lang);
  const li = [...box.querySelectorAll("li[data-code]")], KEY = "videos-v1"; let seen; try { seen = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { seen = new Set(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...seen])); } catch { } };
  // 手机上一次只看一个主题，看完一个，下面有按钮去下一个
  const phone = matchMedia("(max-width:720px)").matches; let f = phone ? "s0" : "all", q = "";
  const ok = e => (f === "all" || (f === "zh" ? e.dataset.zh : f === "new" ? !seen.has(e.dataset.v) : e.dataset.t === f)) && (!q || (e.dataset.code + " " + e.textContent).toLowerCase().includes(q));
  let paint = () => {
    let n = 0; li.forEach(e => { const y = ok(e), s = seen.has(e.dataset.v); e.hidden = !y; n += y; e.classList.toggle("seen", s); const b = e.querySelector(".sn"); b.textContent = zh ? (s ? "看过了" : "标成看过") : (s ? "Watched" : "Mark watched"); b.setAttribute("aria-pressed", String(s)); });
    box.querySelectorAll("section").forEach(s => { s.hidden = !s.querySelector("li:not([hidden])"); });
    document.querySelectorAll("#vf button").forEach(b => { const k = b.dataset.f, a = li.filter(e => k === "all" || (k === "zh" ? e.dataset.zh : k === "new" ? !seen.has(e.dataset.v) : e.dataset.t === k)), w = a.filter(e => seen.has(e.dataset.v)).length; b.setAttribute("aria-pressed", String(k === f)); b.querySelector("small").textContent = k === "new" || !w ? a.length : `${w}/${a.length}`; });
    $("#vn").textContent = n ? (zh ? `这里有 ${n} 段。你看过 ${seen.size} 段，一共 ${li.length} 段。` : `Showing ${n}. You have watched ${seen.size} of ${li.length}.`) : (zh ? "没有找到，换个词，或者点“全部”。" : "No matches. Try another word or click “All.”"); $("#vbar").style.width = seen.size / li.length * 100 + "%";
  };
  const top = () => { const y = (phone ? $("#vids") : $("#vf").parentElement).getBoundingClientRect().top + scrollY - 70; if (scrollY > y || phone) scrollTo({top: y}); };
  $("#vf").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; f = b.dataset.f; q = $("#vq").value = ""; paint(); top(); history.replaceState(null, "", f === "all" ? location.pathname : "#" + f); });
  $("#vq").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); f = q || !phone ? "all" : "s0"; paint(); });
  box.addEventListener("click", e => {
    const l = e.target.closest("li[data-code]"); if (!l) return; const v = l.dataset.v;
    if (e.target.closest(".vp")) { const y = document.createElement("div"); y.className = "yt"; y.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0&autoplay=1" title="${l.querySelector("h3").textContent.replace(/"/g, "&quot;")}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; e.target.closest(".vp").replaceWith(y); l.classList.add("play"); seen.add(v); save(); paint(); l.hidden = false; }
    if (e.target.closest(".sn")) { seen.has(v) ? seen.delete(v) : seen.add(v); save(); paint(); if (f === "new") l.hidden = false; }
  });
  const go = () => { const h = decodeURIComponent(location.hash.slice(1)); if (/^(s\d|zh|new)$/.test(h)) { f = h; paint(); } else if (h.startsWith("v-")) { f = "all"; paint(); document.getElementById(h)?.scrollIntoView({block: "center"}); } };
  if (phone) {
    const S = [...document.querySelectorAll('#vf button[data-f^="s"]')], b = document.createElement("button"); b.type = "button"; b.className = "btn gold vnext"; $("#vids>.wrap").append(b);
    const next = () => { const i = S.findIndex(x => x.dataset.f === f); b.hidden = i < 0; if (i >= 0) { const n = S[(i + 1) % S.length]; b.textContent = (zh ? "下一个主题：" : "Next topic: ") + [...n.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join("").trim(); b.onclick = () => n.click(); } };
    const p0 = paint; paint = () => { p0(); next(); };
  }
  paint(); go(); addEventListener("hashchange", go);
})();

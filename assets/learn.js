/* 学习进度：只记在读者自己的浏览器里。课程目录、每节课、视频库共用。 */
(() => {
  "use strict";
  const A = [["m03", "当场怎么办", 7], ["m04", "取证和报警", 12], ["m04q", "先要律师", 6], ["m06", "心里过不去", 7], ["m07", "孩子被欺负", 10], ["m01", "认清歧视", 8], ["m02", "法律常识", 7], ["m05", "维权的路", 11], ["m08", "识破谣言", 8], ["m10", "历史脉络", 10], ["m09", "组织倡导", 11]];
  const KEY = "learn-v1", $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { } };
  const st = s => get()[s] || {}, put = (s, o) => { const d = get(); d[s] = {...d[s], ...o, at: Date.now()}; set(d); };
  const root = new URL("../", document.currentScript.src).href, url = s => root + "academy/" + s + "/";
  const doneN = () => A.filter(([s]) => st(s).done).length;
  const next = from => { const i = A.findIndex(([s]) => s === from); return [...A.slice(i + 1), ...A.slice(0, Math.max(i, 0))].find(([s]) => !st(s).done); };

  /* 算盘：一课一档。下面四颗珠是读到几成，上面一颗落下来，就是学完了 */
  function abacus(box) {
    box.innerHTML = `<div class="ab">${A.map(([s, t], i) => { const x = st(s), up = x.done ? 4 : Math.min(4, Math.floor((x.p || 0) / 25)); return `<a class="rod${x.done ? " done" : x.p ? " on" : ""}" href="${url(s)}" aria-label="第 ${i + 1} 课 ${t}：${x.done ? "学完了" : x.p ? "读到 " + x.p + "%" : "还没开始"}"><span class="hv"><i class="bd${x.done ? " dn" : ""}"></i></span><span class="lo">${[0, 1, 2, 3].map(k => `<i class="bd${k < up ? " up" : ""}"></i>`).join("")}</span><b>${i + 1}</b></a>`; }).join("")}</div>`;
  }
  const home = $("#abacus");
  if (home) {
    const paint = () => {
      abacus(home); const n = doneN(), d = get(), last = A.filter(([s]) => d[s]?.p && !d[s].done).sort((a, b) => d[b[0]].at - d[a[0]].at)[0], nx = last || next("") || A[0], i = A.indexOf(nx), go = $("#goon");
      $("#howfar").textContent = n === 11 ? "十一课都学完了。现在可以去教别人。" : n || last ? `学完 ${n} 课，还有 ${11 - n} 课。` : "还没开始。从第 1 课起，七分钟。";
      go.href = url(nx[0]) + (last && d[nx[0]].h ? "#" + encodeURIComponent(d[nx[0]].h) : ""); go.textContent = last ? `接着学第 ${i + 1} 课：${d[nx[0]].t || nx[1]}` : n === 11 ? "再看一遍第 1 课" : `从第 ${i + 1} 课开始`;
      all("[data-lesson]").forEach(e => { const x = st(e.dataset.lesson); e.classList.toggle("done", !!x.done); const s = e.querySelector(".st0"); if (s) s.textContent = x.done ? "学完了" : x.p ? `读到 ${x.p}%` : ""; });
      $("#wipe").hidden = !Object.keys(d).length;
    };
    $("#wipe").addEventListener("click", () => { if (confirm("把这台设备上的学习进度清掉？")) { set({}); paint(); } });
    paint(); addEventListener("pageshow", paint);
  }

  /* 每节课：顶上一条告诉你在哪，最下面一枚“读毕”章 */
  const slug = (location.pathname.match(/academy\/(m\d+q?)\//) || [])[1], me = A.findIndex(([s]) => s === slug), box = $(".lesson");
  if (me >= 0 && box) {
    const top = $(".top"), bar = document.createElement("div"); bar.className = "where"; bar.innerHTML = `<div><a href="${root}academy/">第 ${me + 1} 课，共 11 课</a><span id="nowh"></span><b id="pct"></b></div><i></i>`;
    document.querySelector("main").prepend(bar);
    const hs = [...box.querySelectorAll("h2")].filter(h => !h.closest("details")), nowh = $("#nowh"), line = bar.querySelector("i"), pct = $("#pct");
    const back = st(slug); if (back.h && !back.done && back.p > 5 && !location.hash) { const b = document.createElement("p"); b.className = "back"; b.innerHTML = `上次读到“<b></b>”。<a class="btn" href="#${encodeURIComponent(back.h)}">接着读</a>`; b.querySelector("b").textContent = back.t; (box.querySelector(".lede") || box.firstElementChild).after(b); }
    const end = document.createElement("section"), nx = next(slug); end.className = "fin"; const pager = box.querySelector(".pager"); pager ? pager.before(end) : box.append(end);
    const fin = () => { const d = st(slug).done, n = doneN(); end.innerHTML = d ? `<span class="seal" aria-hidden="true">读毕</span><div><h3>这一课学完了，算盘上落了 ${n} 颗珠</h3><p>${nx ? `下一课：第 ${A.indexOf(nx) + 1} 课，${nx[1]}，约 ${nx[2]} 分钟。` : "十一课都学完了。现在可以去教别人。"}</p><p class="cta">${nx ? `<a class="btn gold" href="${url(nx[0])}">去下一课</a>` : ""}<button class="btn" type="button" data-share>教给一个人</button><button class="btn" type="button" id="undo">还没学完</button></p></div>` : `<div><h3>读到这里，会做了吗？</h3><p>能说出第一句话、知道第一步去哪，就算学完。</p><p class="cta"><button class="btn gold" type="button" id="fin">我学完了这一课</button><a class="btn" href="${root}academy/practice/">先去练两道题</a></p></div>`; };
    end.addEventListener("click", e => { if (e.target.id === "fin") { put(slug, {done: true, p: 100}); fin(); mark(); } if (e.target.id === "undo") { put(slug, {done: false}); fin(); mark(); } }); fin();
    let tick = 0;
    const mark = () => {
      tick = 0; const r = box.getBoundingClientRect(), y = top.getBoundingClientRect().bottom + 90, p = Math.max(0, Math.min(100, Math.round((innerHeight * .8 - r.top) / (end.getBoundingClientRect().top - r.top) * 100)));
      let cur = null; for (const h of hs) if (h.getBoundingClientRect().top < y) cur = h; const x = st(slug);
      nowh.textContent = cur ? cur.textContent.trim() : "开头"; const best = x.done ? 100 : Math.max(x.p || 0, scrollY > 60 ? p : 0); line.style.width = (x.done ? 100 : p) + "%"; pct.textContent = x.done ? "学完了" : p + "%";
      if (!x.done && scrollY > 60 && (best !== x.p || cur?.id !== x.h)) put(slug, {p: Math.min(best, 99), h: cur?.id || "", t: cur ? cur.textContent.trim().slice(0, 24) : ""});
    };
    const on = () => { tick ||= requestAnimationFrame(mark); }; addEventListener("scroll", on, {passive: true}); addEventListener("resize", on); mark();
  }
})();

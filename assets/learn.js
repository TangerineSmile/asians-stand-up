/* 学习进度：只记在读者自己的浏览器里。课程目录、每节课、视频库共用。 */
(() => {
  "use strict";
  const zh = document.documentElement.lang.startsWith("zh");
  // 已经有英文页的课和页面。每做完一页英文，把代号加进来，链接就会指到英文页
  const EN_READY = ["m03", "m04", "m04q", "m06", "m07", "m01", "m02", "m05", "m08", "m10", "m09", "practice"], cn = s => EN_READY.includes(s) ? "" : " (in Chinese)", L = (a, b) => zh ? a : b;
  const A = [
    ["m03", zh ? "当场怎么办" : "First Seconds", 7],
    ["m04", zh ? "取证和报警" : "Evidence & Police", 12],
    ["m04q", zh ? "先要律师" : "Ask for a Lawyer", 6],
    ["m06", zh ? "心里过不去" : "Trauma Support", 7],
    ["m07", zh ? "孩子被欺负" : "Help Your Child", 10],
    ["m01", zh ? "认清歧视" : "Know What Counts", 8],
    ["m02", zh ? "法律常识" : "Legal Basics", 7],
    ["m05", zh ? "维权的路" : "Your Legal Options", 11],
    ["m08", zh ? "识破谣言" : "Spot Rumors", 8],
    ["m10", zh ? "历史脉络" : "History & Context", 10],
    ["m09", zh ? "组织倡导" : "Organize & Act", 11]
  ];
  const KEY = "learn-v1", $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { } };
  const st = s => get()[s] || {}, put = (s, o) => { const d = get(); d[s] = {...d[s], ...o, at: Date.now()}; set(d); };
  const root = new URL("../", document.currentScript.src).href, url = s => root + (zh || !EN_READY.includes(s) ? "academy/" : "en/academy/") + s + "/";
  const doneN = () => A.filter(([s]) => st(s).done).length;
  const next = from => { const i = A.findIndex(([s]) => s === from); return [...A.slice(i + 1), ...A.slice(0, Math.max(i, 0))].find(([s]) => !st(s).done); };

  /* 图案：学完一课点亮一只，读到几成，釉色填到几成 */
  const pct0 = s => { const x = st(s); return x.done ? 100 : Math.min(95, x.p || 0); }, no = s => A.findIndex(([k]) => k === s);
  const withBeasts = cb => { if (window.BST) return cb(); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = root + "assets/beasts.css"; document.head.append(l); const s = document.createElement("script"); s.src = root + "assets/beasts.js"; s.onload = cb; document.head.append(s); };
  const isHome = document.body.dataset.sec === "home";
  const seat = i => { const [s, t] = A[i], x = st(s); return `<a class="bst${x.done ? " got" : ""}" href="${url(s)}" aria-label="${zh ? `第 ${i + 1} 课 ${t}，${BST.name(i)}：${x.done ? "点亮了" : x.p ? "读到 " + x.p + "%" : "还没点亮"}` : `Lesson ${i + 1}: ${t}${cn(s)}, ${BST.name(i)}: ${x.done ? "lit" : x.p ? x.p + "% read" : "not lit yet"}`}">${BST.coin(i, isHome ? 100 : pct0(s))}<b${i < 4 ? ' class="plate"' : ""}>${BST.name(i)}</b><small>${zh ? `第 ${i + 1} 课` : `Lesson ${i + 1}`}</small><small>${t}</small></a>`; };
  const herd = () => { const g = $("#gods"), r = $("#ridge"); if (!g) return; g.innerHTML = [0, 1, 2, 3].map(seat).join(""); r.innerHTML = [4, 5, 6, 7, 8, 9, 10].map(seat).join(""); };
  if ($("#gods") && !$("#goon")) withBeasts(() => { herd(); addEventListener("pageshow", herd); });
  const home = $("#goon");
  if (home) {
    const paint = () => {
      herd(); const n = doneN(), d = get(), last = A.filter(([s]) => d[s]?.p && !d[s].done).sort((a, b) => d[b[0]].at - d[a[0]].at)[0], nx = last || next("") || A[0], i = A.indexOf(nx), go = $("#goon");
      $("#howfar").textContent = n === 11 ? L("十一只都点亮了。现在可以去教别人。", "All eleven are lit. Now go teach someone else.") : n || last ? L(`已经点亮 ${n} 只，还有 ${11 - n} 只在等你。`, `${n} lit, ${11 - n} still waiting for you.`) : L("还没点亮。学完第 1 课，先点亮青龙。", "None lit yet. Finish Lesson 1 to light up Qinglong, the Azure Dragon.");
      const pz = $("#prize");
      if (pz) pz.innerHTML = BST.coin(i) + `<figcaption><b>${BST.name(i)}</b><span>${BST.say(i)}</span><span>${L(`学完第${"一二三四五六七八九十"[i] || "十一"}课，点亮它`, `Finish Lesson ${i + 1} to light it up`)}</span></figcaption>`;
      const pm = $("#prize-mini");
      if (pm) pm.innerHTML = `<span class="pm-ic" aria-hidden="true">${BST.coin(i)}</span><span>${L(`学完一课点亮一只：下一只是<b>${BST.name(i)}</b>（第 ${i + 1} 课）`, `Each lesson lights up one guardian. Next: <b>${BST.name(i)}</b> (Lesson ${i + 1})`)}</span>`;
      go.href = url(nx[0]) + (last && d[nx[0]].h && (d[nx[0]].l ?? true) === zh ? "#" + encodeURIComponent(d[nx[0]].h) : ""); go.textContent = last ? L(`接着学第 ${i + 1} 课：${(d[nx[0]].l ?? true) && d[nx[0]].t || nx[1]}`, `Continue Lesson ${i + 1}: ${nx[1]}${cn(nx[0])}`) : n === 11 ? L("再看一遍第 1 课", "Review Lesson 1") : L(`从第 ${i + 1} 课开始`, `Start with Lesson ${i + 1}${cn(nx[0])}`);
      all("[data-lesson]").forEach(e => { const x = st(e.dataset.lesson); e.classList.toggle("done", !!x.done); const s = e.querySelector(".st0"); if (s) s.textContent = x.done ? L("学完了", "Done") : x.p ? L(`读到 ${x.p}%`, `${x.p}% read`) : ""; });
      $("#wipe").hidden = !Object.keys(d).length;
    };
    $("#wipe").addEventListener("click", () => { if (confirm(L("把这台设备上的学习进度清掉？", "Clear your progress on this device?"))) { set({}); paint(); } });
    withBeasts(() => { paint(); addEventListener("pageshow", paint); });
  }

  /* 每节课：顶上一条告诉你在哪，最下面一枚“读毕”章 */
  const slug = (location.pathname.match(/academy\/(m\d+q?)\//) || [])[1], me = A.findIndex(([s]) => s === slug), box = $(".lesson");
  if (me >= 0 && box) {
    const top = $(".top"), bar = document.createElement("div"); bar.className = "where"; bar.innerHTML = `<div><span class="wb" id="wb"></span><a href="${root}${L("", "en/")}academy/">${L(`第 ${me + 1} 课，共 11 课`, `Lesson ${me + 1} of 11`)}</a><span id="nowh"></span><b id="pct"></b></div><i></i>`;
    document.querySelector("main").prepend(bar);
    const hs = [...box.querySelectorAll("h2")].filter(h => !h.closest("details")), nowh = $("#nowh"), line = bar.querySelector("i"), pct = $("#pct");
    const back = st(slug); if (back.h && (back.l ?? true) === zh && !back.done && back.p > 5 && !location.hash) { const b = document.createElement("p"); b.className = "back"; b.innerHTML = `${L("上次读到“<b></b>”。", "You left off at “<b></b>.” ")}<a class="btn" href="#${encodeURIComponent(back.h)}">${L("接着读", "Keep reading")}</a>`; b.querySelector("b").textContent = back.t; (box.querySelector(".lede") || box.firstElementChild).after(b); }
    const end = document.createElement("section"), nx = next(slug); end.className = "fin"; const pager = box.querySelector(".pager"); pager ? pager.before(end) : box.append(end);
    let fresh = false; const fin = () => { const d = st(slug).done, n = doneN(); end.innerHTML = zh ? (d ? `${window.BST ? BST.coin(me, 100, fresh ? "wake" : "") : ""}<div><h3>这一课学完了，${window.BST ? BST.name(me) : "这一只"}点亮了</h3><p>${nx ? `已经点亮 ${n} 只，还有 ${11 - n} 只。下一课：第 ${A.indexOf(nx) + 1} 课，${nx[1]}，约 ${nx[2]} 分钟。` : "十一课都学完了。现在可以去教别人。"}</p><p class="cta">${nx ? `<a class="btn gold" href="${url(nx[0])}">去下一课</a>` : ""}<button class="btn" type="button" data-share>教给一个人</button><button class="btn" type="button" id="undo">还没学完</button></p></div>` : `${window.BST ? BST.coin(me, pct0(slug) || 1) : ""}<div><h3>读到这里，会做了吗？</h3><p>能说出第一句话、知道第一步去哪，就算学完。学完就点亮${window.BST ? BST.name(me) : "这一只"}。</p><p class="cta"><button class="btn gold" type="button" id="fin">我学完了这一课</button><a class="btn" href="${root}academy/practice/">先去练两道题</a></p></div>`) : (d ? `${window.BST ? BST.coin(me, 100, fresh ? "wake" : "") : ""}<div><h3>Lesson complete. ${window.BST ? BST.name(me) : "Your guardian"} is lit.</h3><p>${nx ? `${n} lit, ${11 - n} to go. Next: Lesson ${A.indexOf(nx) + 1}, ${nx[1]}${cn(nx[0])}, about ${nx[2]} minutes.` : "You have finished all eleven. Now go teach someone else."}</p><p class="cta">${nx ? `<a class="btn gold" href="${url(nx[0])}">Next Lesson</a>` : ""}<button class="btn" type="button" data-share>Teach One Person</button><button class="btn" type="button" id="undo">Not Finished Yet</button></p></div>` : `${window.BST ? BST.coin(me, pct0(slug) || 1) : ""}<div><h3>Could you do it now?</h3><p>If you know how you would open and what your first step is, you have finished this lesson. Mark it done to light up ${window.BST ? BST.name(me) : "your guardian"}.</p><p class="cta"><button class="btn gold" type="button" id="fin">I Finished This Lesson</button><a class="btn" href="${EN_READY.includes("practice") ? root + "en/academy/practice/" : root + "academy/practice/"}">Try Two Practice Questions${cn("practice")}</a></p></div>`); };
    end.addEventListener("click", e => { if (e.target.id === "fin") { put(slug, {done: true, p: 100}); fresh = true; fin(); fresh = false; mark(); } if (e.target.id === "undo") { put(slug, {done: false}); fin(); mark(); } }); fin();
    let tick = 0;
    const mark = () => {
      tick = 0; const r = box.getBoundingClientRect(), y = top.getBoundingClientRect().bottom + 90, p = Math.max(0, Math.min(100, Math.round((innerHeight * .8 - r.top) / (end.getBoundingClientRect().top - r.top) * 100)));
      let cur = null; for (const h of hs) if (h.getBoundingClientRect().top < y) cur = h; const x = st(slug);
      nowh.textContent = cur ? cur.textContent.trim() : L("开头", "Start"); const best = x.done ? 100 : Math.max(x.p || 0, scrollY > 60 ? p : 0); line.style.width = (x.done ? 100 : p) + "%"; pct.textContent = x.done ? L("学完了", "Done") : p + "%"; window.BST && BST.fill($("#wb"), x.done ? 100 : p);
      if (!x.done && scrollY > 60 && (best !== x.p || cur?.id !== x.h)) put(slug, {p: Math.min(best, 99), h: cur?.id || "", t: cur ? cur.textContent.trim().slice(0, 40) : "", l: zh});
    };
    const on = () => { tick ||= requestAnimationFrame(mark); }; addEventListener("scroll", on, {passive: true}); addEventListener("resize", on); mark(); withBeasts(() => { $("#wb").innerHTML = BST.coin(me, 1); fin(); mark(); });
  }
})();

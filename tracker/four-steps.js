(() => {
  const $ = id => document.getElementById(id);
  const zh = document.documentElement.lang.startsWith("zh");
  const esc = s => s == null ? "" : String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const siteRoot = document.body.dataset.siteRoot || (zh ? "../" : "../");

  // 1. 梁杰财案时间线：按当天日期自动判断「已发生 / 下一步 / 等待」
  const LIANG_EVENTS = zh ? [
    { date: "2026-11-25", text: "梁杰财下班回家，在布鲁克林地铁被三名未成年人袭击" },
    { date: "2026-12-04", text: "梁杰财去世，法医认定他杀" },
    { date: "2026-12-14", text: "17 岁被告按成人被控谋杀等罪，不认罪，羁押" },
    { date: "2026-12-23", text: "州参议院 S9938A 法案发回委员会，并删除施行条款" },
    { date: "2026-12-31", text: "2025–26 会期结束，S9938A 随会期作废，要换新编号重新提出" },
    { date: "2027-01-06", text: "纽约州议会新会期开幕，看新法案有没有编号" },
    { date: "2027-01-11", text: "案发时 12 岁的男孩在家事法庭到庭" },
    { date: "2027-01-12", text: "上午 10 点，纽约市议会地铁安全听证，公众可以发言" },
    { date: "2027-02-08", text: "17 岁被告下次出庭" }
  ] : [
    { date: "2026-11-25", text: "Jacky Liang is attacked by three minors on a Brooklyn subway while heading home from work" },
    { date: "2026-12-04", text: "Jacky Liang dies; the medical examiner rules his death a homicide" },
    { date: "2026-12-14", text: "The 17-year-old defendant is charged as an adult with murder and other offenses, pleads not guilty, and is held without bail" },
    { date: "2026-12-23", text: "New York Senate bill S9938A is recommitted to committee with its enacting clause stricken" },
    { date: "2026-12-31", text: "The 2025–26 session ends and S9938A expires with it; it must be reintroduced under a new number" },
    { date: "2027-01-06", text: "New York’s 2027 legislative session opens; watch whether a new bill gets a number" },
    { date: "2027-01-11", text: "The boy who was 12 at the time of the attack appears in Brooklyn Family Court" },
    { date: "2027-01-12", text: "10 a.m., NYC Council hearing on subway safety at City Hall; the public can testify" },
    { date: "2027-02-08", text: "Next court date for the 17-year-old defendant" }
  ];

  const now = new Date();
  const todayStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const attackDate = new Date("2026-11-25T12:00:00Z");
  const todayUtc = new Date(todayStr + "T12:00:00Z");
  const daysSince = Math.max(0, Math.round((todayUtc - attackDate) / 86400000));

  const nextIdx = LIANG_EVENTS.findIndex(e => e.date >= todayStr);
  const tlEl = $("liang-tl");
  if (tlEl) {
    tlEl.innerHTML = LIANG_EVENTS.map((e, i) => {
      const cls = i === nextIdx ? "is-next" : (nextIdx === -1 || i < nextIdx ? "is-past" : "is-wait");
      const badge = i === nextIdx ? `<span class="tag-next">${zh ? "下一步" : "Next"}</span>` : "";
      return `<li class="${cls}"><span class="td">${e.date}</span>${badge}<p>${e.text}</p></li>`;
    }).join("");
  }

  const metaEl = $("liang-meta");
  if (metaEl) {
    const nxt = nextIdx >= 0 ? LIANG_EVENTS[nextIdx] : null;
    metaEl.innerHTML = zh
      ? `<span>今天是案发后第 <b>${daysSince}</b> 天</span>` + (nxt ? `<span>下一个日子：<b>${nxt.date}</b>（${nxt.text}）</span>` : `<span>已列节点均已过，等待法院与议会新公告</span>`)
      : `<span>Day <b>${daysSince}</b> since the attack</span>` + (nxt ? `<span>Next key date: <b>${nxt.date}</b> (${nxt.text})</span>` : `<span>All listed dates have passed; awaiting new court and legislative notices</span>`);
  }

  const dataBase = document.body.dataset.dataBase || "./data/";

  // 2. 从 data/fbi-anti-asian.json 读取数据并画两张内联 SVG 图
  if ($("fbi-incidents-svg") || $("fbi-minor-svg")) {
    fetch(dataBase + "fbi-anti-asian.json").then(r => r.json()).then(data => {
      const rows = data.years || [];
      if (!rows.length) return;
      window.FBI_YEARS = rows;

      // 图 1：反亚裔案件数柱状图（2019-2025 + 2026 敞口渐隐空柱）
      const c1 = $("fbi-incidents-svg");
      if (c1) {
        const W = 560, H = 240, padL = 32, padR = 20, padT = 32, padB = 36;
        const plotW = W - padL - padR, plotH = H - padT - padB;
        const maxV = Math.max(...rows.map(r => r.incidents), 800);
        const totalCols = rows.length + 1; // +1 for 2026 ?
        const step = plotW / totalCols, bw = Math.min(40, step * 0.58);
        const baseY = padT + plotH;
        const bars = rows.map((r, i) => {
          const cx = padL + step * i + step / 2;
          const bh = (r.incidents / maxV) * plotH;
          const y = baseY - bh;
          const isFocus = r.year === 2025;
          const fill = isFocus ? "#a4372c" : "#2F6B5B";
          return `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${fill}"/>` +
            `<text x="${cx.toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="${isFocus ? 700 : 600}" fill="${isFocus ? "#a4372c" : "#1E2A26"}">${r.incidents}</text>` +
            `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="12.5" fill="#55645c">${r.year}</text>`;
        }).join("");

        // 2026 虚线敞口渐隐柱：上端敞开、不画具体高度预测
        const cx26 = padL + step * rows.length + step / 2;
        const x26 = cx26 - bw / 2, x26r = cx26 + bw / 2;
        const top26 = padT + 14;
        const bar26 =
          `<defs>` +
            `<linearGradient id="g26fill" x1="0" y1="1" x2="0" y2="0">` +
              `<stop offset="0%" stop-color="#a4372c" stop-opacity=".14"/>` +
              `<stop offset="70%" stop-color="#a4372c" stop-opacity=".05"/>` +
              `<stop offset="100%" stop-color="#a4372c" stop-opacity="0"/>` +
            `</linearGradient>` +
            `<linearGradient id="g26stroke" x1="0" y1="1" x2="0" y2="0">` +
              `<stop offset="0%" stop-color="#a4372c" stop-opacity=".85"/>` +
              `<stop offset="75%" stop-color="#a4372c" stop-opacity=".45"/>` +
              `<stop offset="100%" stop-color="#a4372c" stop-opacity="0"/>` +
            `</linearGradient>` +
          `</defs>` +
          `<rect x="${x26.toFixed(1)}" y="${top26}" width="${bw.toFixed(1)}" height="${(baseY - top26).toFixed(1)}" fill="url(#g26fill)"/>` +
          `<path d="M${x26.toFixed(1)},${top26} L${x26.toFixed(1)},${baseY} M${x26r.toFixed(1)},${top26} L${x26r.toFixed(1)},${baseY}" stroke="url(#g26stroke)" stroke-width="2" stroke-dasharray="5 4" fill="none"/>` +
          `<text x="${cx26.toFixed(1)}" y="${(baseY - 48).toFixed(1)}" text-anchor="middle" font-family="Georgia,serif" font-size="38" font-weight="700" fill="#a4372c">?</text>` +
          `<text x="${cx26.toFixed(1)}" y="${(top26 - 6).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8e2f37">${zh ? "还没交齐" : "Incomplete"}</text>` +
          `<text x="${cx26.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#a4372c">2026</text>`;

        c1.setAttribute("viewBox", `0 0 ${W} ${H}`);
        c1.innerHTML = `<line x1="${padL}" y1="${baseY}" x2="${W - padR}" y2="${baseY}" stroke="#d4ccb8" stroke-width="1.2"/>${bars}${bar26}`;
      }

      // 图 2：未成年加害者占比双折线图（缩小放在两张高对比大牌下方）
      const c2 = $("fbi-minor-svg");
      if (c2) {
        const W = 520, H = 165, padL = 38, padR = 18, padT = 22, padB = 28;
        const plotW = W - padL - padR, plotH = H - padT - padB;
        const maxP = 28;
        const xOf = i => padL + (plotW / (rows.length - 1)) * i;
        const yOf = v => padT + plotH - (v / maxP) * plotH;
        const grid = [0, 10, 20].map(v => {
          const y = yOf(v).toFixed(1);
          return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#ebe4d3" stroke-width="1"/>` +
            `<text x="${padL - 6}" y="${(+y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#55645c">${v}%</text>`;
        }).join("");
        const pathA = rows.map((r, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(r.minor_anti_asian_pct).toFixed(1)}`).join(" ");
        const pathAll = rows.map((r, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(r.minor_all_hate_pct).toFixed(1)}`).join(" ");
        const ptsA = rows.map((r, i) => {
          const x = xOf(i).toFixed(1), y = yOf(r.minor_anti_asian_pct).toFixed(1);
          const dy = r.minor_anti_asian_pct >= r.minor_all_hate_pct ? -8 : 15;
          return `<circle cx="${x}" cy="${y}" r="3.8" fill="#a4372c"/>` +
            `<text x="${x}" y="${(+y + dy).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#a4372c">${r.minor_anti_asian_pct}%</text>` +
            `<text x="${x}" y="${H - 8}" text-anchor="middle" font-size="11.5" fill="#55645c">${r.year}</text>`;
        }).join("");
        const ptsAll = rows.map((r, i) => `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(r.minor_all_hate_pct).toFixed(1)}" r="3.2" fill="#A8812F"/>`).join("");
        c2.setAttribute("viewBox", `0 0 ${W} ${H}`);
        c2.innerHTML = `${grid}<path d="${pathAll}" fill="none" stroke="#A8812F" stroke-width="2" stroke-dasharray="4 3"/>` +
          `<path d="${pathA}" fill="none" stroke="#a4372c" stroke-width="2.5"/>${ptsAll}${ptsA}`;
      }
    }).catch(() => {});
  }

  // 3. 网上怎么说：读取 voices.json（追踪页完整版 + 首页精简版）
  const vFull = $("voices-mount"), vHome = $("home-voices-mount");
  if (vFull || vHome) {
    const resolveLink = rel => {
      if (!rel) return "#";
      if (rel.startsWith("#")) return (vHome ? "" : siteRoot) + rel;
      return siteRoot + rel;
    };
    fetch(dataBase + "voices.json", { cache: "no-cache" }).then(r => r.json()).then(V => {
      const headline = zh ? V.headline_zh : V.headline_en;
      const lead = zh ? V.lead_zh : V.lead_en;
      const inPersonLine = zh
        ? `其中 <b>${V.in_person}</b> 条是当面说的或在现场录下的`
        : `<b>${V.in_person}</b> were said in person or recorded on the scene`;

      if (vFull) {
        const cardsHtml = (V.cards || []).map(c => {
          const href = resolveLink(c.link);
          const countTxt = zh ? `收录 ${c.count} 条` : `${c.count} logged`;
          const note = zh ? c.note_zh : c.note_en;
          const ans = zh ? c.answer_zh : c.answer_en;
          const btnTxt = zh ? c.link_zh : c.link_en;
          return `<article class="vcard">` +
            `<div class="vc-top"><span class="vc-cnt">${esc(countTxt)}</span></div>` +
            `<blockquote class="vc-quote" lang="en">“${esc(c.quote)}”</blockquote>` +
            (zh ? `<p class="vc-zh">${esc(c.label_zh)}</p>` : "") +
            `<p class="vc-note">${esc(note)}</p>` +
            `<div class="vc-act">` +
              `<p class="vc-ans"><b>${zh ? "怎么办：" : "What to do: "}</b>${esc(ans)}</p>` +
              `<a class="btn gold vc-btn" href="${esc(href)}">${esc(btnTxt)} →</a>` +
            `</div>` +
          `</article>`;
        }).join("");

        const sup = V.support || {};
        vFull.innerHTML =
          `<div class="v-head">` +
            `<div class="v-num-box"><b class="v-big">${esc(V.total)}</b><span>${zh ? "条核实攻击言论" : "logged hostile remarks"}</span></div>` +
            `<div class="v-titles">` +
              `<span class="tstep-kicker">${zh ? "网上怎么说 · 一手记录" : "What Is Being Said · First-Hand Log"}</span>` +
              `<h2>${esc(headline)}</h2>` +
              `<p class="tstep-lead">${esc(lead)}</p>` +
              `<p class="v-inperson">${inPersonLine}</p>` +
            `</div>` +
          `</div>` +
          `<div class="vcards" role="list">${cardsHtml}</div>` +
          `<div class="v-support">` +
            `<p class="v-sup-main">${esc(zh ? sup.zh : sup.en)}</p>` +
            `<p class="v-sup-note">${esc(zh ? sup.note_zh : sup.note_en)}</p>` +
          `</div>` +
          `<p style="margin:14px 0 0"><button type="button" class="btn gold bell-btn" data-bell="la" data-share>${zh ? "分享这些一线记录" : "Share these first-hand records"}</button></p>` +
          `<p class="v-method">${esc(zh ? V.method_zh : V.method_en)}</p>`;
      }

      if (vHome) {
        const top3 = (V.cards || []).slice(0, 3).map(c => {
          const countTxt = zh ? `${c.count} 条` : `${c.count} logged`;
          return `<article class="hv-card">` +
            `<span class="vc-cnt">${esc(countTxt)}</span>` +
            `<blockquote lang="en">“${esc(c.quote)}”</blockquote>` +
            (zh ? `<p class="hv-zh">${esc(c.label_zh)}</p>` : "") +
            `<p class="hv-ans">${esc(zh ? c.answer_zh : c.answer_en)}</p>` +
          `</article>`;
        }).join("");
        const trackUrl = "./tracker/#voices";
        vHome.innerHTML =
          `<div class="hv-head">` +
            `<div class="v-num-box"><b class="v-big">${esc(V.total)}</b><span>${zh ? "条攻击言论" : "hostile remarks"}</span></div>` +
            `<div><h2>${esc(headline)}</h2><p class="hv-lead">${esc(lead)}</p></div>` +
          `</div>` +
          `<div class="hv-grid">${top3}</div>` +
          `<div class="cta"><a class="btn gold" href="${trackUrl}">${zh ? "看我们记下的每一句" : "See what we recorded"} →</a></div>`;
      }
    }).catch(() => {});
  }
})();
// 手机上：次要内容先收起，点一下再展开。电脑上照常全部显示；没有脚本时也全部显示。
(() => {
  if (document.body.dataset.sec !== "track") return;
  const zh = document.documentElement.lang.startsWith("zh"), L = (a, b) => zh ? a : b;
  const add = (els, open, close, where) => {
    els = [].concat(els).filter(Boolean); if (!els.length) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "mf"; b.textContent = open; b.setAttribute("aria-expanded", "false");
    els.forEach(e => e.classList.add("mf-b"));
    b.onclick = () => { const on = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", on); b.textContent = on ? close : open; els.forEach(e => e.classList.toggle("open", on)); };
    where === "after" ? els[els.length - 1].after(b) : els[0].before(b);
    return b;
  };
  const q = s => document.querySelector(s), shut = L("收起", "Show less");
  const tl = q("#liang-tl"); if (tl) add(tl, L("看案子的每一步", "See every step of the case"), shut, "after");
  add(q(".liang-note>p+p"), L("为什么还没有以仇恨罪起诉", "Why no hate crime charge yet"), shut);
  const g = [...document.querySelectorAll("#chart-2026 .sig-group")];
  if (g.length) {
    const r = document.createElement("div"); r.className = "m3";
    r.innerHTML = [["81%", L("警察机构报的是零起", "of agencies reported zero")], ["51.9%", L("受害没有报警（各族裔合计）", "not reported to police (all groups)")], ["77%", L("遇到仇恨的亚太裔没有正式报告", "of AAPI who faced hate made no formal report")]].map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
    g[0].before(r); add(g, L("看年份、来源和今年已有的信号", "Years, sources, and this year’s signals"), shut);
  }
  add(q("#chart-minors .minor-line-wrap"), L("看七年的变化", "See the seven-year trend"), shut);
  add(q("#step2 .hist-hero ul"), L("看三件事：1882、1942、1982", "Three moments: 1882, 1942, 1982"), shut);
  add(q("#step4 .resist-tl"), L("看每一次做成了什么", "See what each one won"), shut, "after");
  add(q("#share"), L("把我落的子发给朋友", "Share my move with friends"), shut);
  // 从别处跳到收起来的地方时，自动展开
  const go = () => { let t = null; try { t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); } catch (e) {} const f = t && t.closest(".mf-b:not(.open)"); if (f) { const b = f.previousElementSibling; b && b.classList.contains("mf") ? b.click() : f.nextElementSibling && f.nextElementSibling.click(); } };
  addEventListener("hashchange", go); go();
})();

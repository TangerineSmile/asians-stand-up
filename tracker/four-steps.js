(() => {
  const $ = id => document.getElementById(id);
  const zh = document.documentElement.lang.startsWith("zh");

  // 1. 梁杰财案时间线：按当天日期自动判断「已发生 / 下一步 / 等待」
  const LIANG_EVENTS = zh ? [
    { date: "2026-11-25", text: "梁杰财下班回家，在布鲁克林地铁被三名未成年人袭击" },
    { date: "2026-12-04", text: "梁杰财去世，法医认定他杀" },
    { date: "2026-12-14", text: "17 岁被告按成人被控谋杀等罪，不认罪，羁押" },
    { date: "2026-12-23", text: "州参议院 S9938A 法案发回委员会，并删除施行条款" },
    { date: "2027-01-06", text: "纽约州议会新会期开幕，看新法案有没有编号" },
    { date: "2027-01-11", text: "案发时 12 岁的男孩在家事法庭到庭" },
    { date: "2027-01-12", text: "纽约市议会听证，公众可以发言" },
    { date: "2027-02-08", text: "17 岁被告下次出庭" }
  ] : [
    { date: "2026-11-25", text: "Jacky Liang is attacked by three minors on a Brooklyn subway while heading home from work" },
    { date: "2026-12-04", text: "Jacky Liang dies; the medical examiner rules his death a homicide" },
    { date: "2026-12-14", text: "The 17-year-old defendant is charged as an adult with murder and other offenses, pleads not guilty, and is held without bail" },
    { date: "2026-12-23", text: "New York Senate bill S9938A is recommitted to committee with its enacting clause stricken" },
    { date: "2027-01-06", text: "New York’s 2027 legislative session opens; watch whether a new bill gets a number" },
    { date: "2027-01-11", text: "The boy who was 12 at the time of the attack appears in Brooklyn Family Court" },
    { date: "2027-01-12", text: "NYC Council hearing on subway safety; open for public input" },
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

  // 2. 从 data/fbi-anti-asian.json 读取数据并画两张内联 SVG 图
  const dataBase = document.body.dataset.dataBase || "./data/";
  fetch(dataBase + "fbi-anti-asian.json").then(r => r.json()).then(data => {
    const rows = data.years || [];
    if (!rows.length) return;
    window.FBI_YEARS = rows; // 分享图用同一份数据

    // 图 1：反亚裔案件数柱状图（2019-2025）
    const c1 = $("fbi-incidents-svg");
    if (c1) {
      const W = 520, H = 220, padL = 36, padR = 16, padT = 24, padB = 34;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const maxV = Math.max(...rows.map(r => r.incidents), 800);
      const step = plotW / rows.length, bw = Math.min(38, step * 0.56);
      const bars = rows.map((r, i) => {
        const cx = padL + step * i + step / 2;
        const bh = (r.incidents / maxV) * plotH;
        const y = padT + plotH - bh;
        const isFocus = r.year === 2025;
        const fill = isFocus ? "#a4372c" : "#2F6B5B";
        return `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${fill}"/>` +
          `<text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="${isFocus ? 700 : 600}" fill="${isFocus ? "#a4372c" : "#1E2A26"}">${r.incidents}</text>` +
          `<text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#55645c">${r.year}</text>`;
      }).join("");
      const baseY = padT + plotH;
      c1.innerHTML = `<line x1="${padL}" y1="${baseY}" x2="${W - padR}" y2="${baseY}" stroke="#ddd6c4" stroke-width="1"/>${bars}`;
    }

    // 图 2：未成年加害者占比双折线图（2019-2025）
    const c2 = $("fbi-minor-svg");
    if (c2) {
      const W = 520, H = 220, padL = 40, padR = 18, padT = 24, padB = 34;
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
        const dy = r.minor_anti_asian_pct >= r.minor_all_hate_pct ? -9 : 16;
        return `<circle cx="${x}" cy="${y}" r="4" fill="#a4372c"/>` +
          `<text x="${x}" y="${(+y + dy).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#a4372c">${r.minor_anti_asian_pct}%</text>` +
          `<text x="${x}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#55645c">${r.year}</text>`;
      }).join("");
      const ptsAll = rows.map((r, i) => {
        const x = xOf(i).toFixed(1), y = yOf(r.minor_all_hate_pct).toFixed(1);
        return `<circle cx="${x}" cy="${y}" r="3.5" fill="#A8812F"/>`;
      }).join("");
      c2.innerHTML = `${grid}<path d="${pathAll}" fill="none" stroke="#A8812F" stroke-width="2" stroke-dasharray="4 3"/>` +
        `<path d="${pathA}" fill="none" stroke="#a4372c" stroke-width="2.5"/>${ptsAll}${ptsA}`;
    }
  }).catch(() => {});
})();

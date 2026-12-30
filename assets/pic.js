/* 每件事一张图：左边是发生的地方或做的事，右边的小棋盘标出在哪个州省。全部自己画，不用新闻照片。 */
window.Pic = (() => {
  "use strict";
  const I = {
    subway: "M14 9h20a4 4 0 0 1 4 4v17a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V13a4 4 0 0 1 4-4zM10 24h28M24 9v15M17 30h.02M31 30h.02M17 35l-5 6M31 35l5 6",
    street: "M24 6v36M13 9h19l5 5-5 5H13zM35 23H17l-5 5 5 5h18zM16 42h16",
    shop: "M8 18l4-9h24l4 9M8 18a5.3 5.3 0 0 0 10.7 0 5.3 5.3 0 0 0 10.6 0A5.3 5.3 0 0 0 40 18M11 23v17h26V23M20 40V30h8v10",
    home: "M7 23L24 9l17 14M12 20v20h24V20M20 40V29h8v11",
    school: "M24 9L5 17l19 8 19-8zM13 21v10c0 3 5 6 11 6s11-3 11-6V21M43 17v12",
    work: "M7 16h34v23H7zM18 16v-6h12v6M7 26h34M24 24v5",
    online: "M8 9h32v22H25l-9 8v-8H8zM16 17h16M16 23h10",
    crowd: "M24 18a5 5 0 1 0-.02 0M10 22a4 4 0 1 0-.02 0M38 22a4 4 0 1 0-.02 0M14 41v-8a10 10 0 0 1 20 0v8M4 39v-6a6 6 0 0 1 8-6M44 39v-6a6 6 0 0 0-8-6",
    sign: "M8 7h32v18H8zM24 25v17M15 13h18M15 19h11",
    candle: "M18 23h12v17H18zM24 23v-4M24 5c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9zM11 40h26",
    bill: "M12 6h17l8 8v28H12zM29 6v8h8M18 21h13M18 27h13M18 33h8",
    scale: "M24 7v34M14 41h20M10 13h28M10 13L5 26a5.5 5.5 0 0 0 10.6 0zM38 13l-5.4 13A5.5 5.5 0 0 0 43 26z",
    court: "M6 18L24 7l18 11zM10 22v14M19 22v14M29 22v14M38 22v14M6 41h36",
    mic: "M24 6a6 6 0 0 1 6 6v10a6 6 0 0 1-12 0V12a6 6 0 0 1 6-6zM12 21a12 12 0 0 0 24 0M24 33v8M16 41h16",
    pen: "M30 8l10 10-21 21-12 2 2-12zM25 13l10 10",
    heart: "M24 41S6 30 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 12-18 23-18 23z",
    shield: "M24 5l15 6v11c0 10-6 16-15 21C15 38 9 32 9 22V11zM16 23l6 6 10-11",
    book: "M24 13c-4-4-10-5-17-4v27c7-1 13 0 17 4 4-4 10-5 17-4V9c-7-1-13 0-17 4zM24 13v27",
    follow: "M16 13a4 4 0 1 0-.02 0M8 38v-9a8 8 0 0 1 16 0v9M35 17a3.5 3.5 0 1 0-.02 0M29 38v-7a6 6 0 0 1 12 0v7",
    hurt: "M8 15h32v25H8zM18 15v-5h12v5M24 21v13M17.500 27.500h13",
    day: "M8 11h32v30H8zM8 20h32M16 6v9M32 6v9M17 28h4M27 28h4M17 34h4"
  };
  const ACT = {rally: "crowd", vigil: "candle", protest: "sign", legislation: "bill", fundraiser: "heart", petition: "pen", town_hall: "mic", hearing: "mic", safety_patrol: "shield", education: "book"};
  const zh = document.documentElement.lang.startsWith("zh"), NAME = {subway: ["地铁公交", "Transit"], street: ["街头", "Street"], shop: ["店里", "Shop"], home: ["住处", "Home"], school: ["学校", "School"], work: ["职场", "Work"], online: ["网上", "Online"], crowd: ["集会", "Rally"], sign: ["抗议", "Protest"], candle: ["悼念", "Vigil"], bill: ["法案", "Bill"], scale: ["案件", "Case"], court: ["法庭", "Court"], mic: ["听证", "Hearing"], pen: ["联名", "Petition"], heart: ["捐款", "Fund"], shield: ["守望", "Patrol"], book: ["课程", "Class"], day: ["日期", "Date"]};
  const where = s => /地铁|公交|Caltrain|MBTA|D 线|车站|站台|列车|车厢|subway|transit|\bbus\b|station|platform|train\b/i.test(s) ? "subway" : /学校|校园|同学|school|campus|student/i.test(s) ? "school" : /超市|餐馆|餐厅|美甲|商店|商场|购物|店主|便利店|水疗|按摩|store|market|restaurant|salon|mall|spa/i.test(s) ? "shop" : /家中|家里|住宅|公寓|家门|入室|\bhome\b|apartment|house/i.test(s) ? "home" : /网上|发帖|帖子|online|post(ed|s)\b/i.test(s) ? "online" : /办公|公司|工作|office|work/i.test(s) ? "work" : "street";
  const soon = s => /法庭|庭期|法院|出庭|到庭|court/i.test(s) ? "court" : /听证|hearing/i.test(s) ? "mic" : /基金|捐|fund|grant/i.test(s) ? "heart" : /法案|会期|议会|国会|州法|行政令|作废|session|bill|law|congress/i.test(s) ? "bill" : /集会|游行|rally|march/i.test(s) ? "crowd" : /悼念|vigil/i.test(s) ? "candle" : "day";
  const icon = (k, c = "") => `<svg class="ic ${c}" viewBox="0 0 48 48" aria-hidden="true"><path d="${I[k] || I.day}"/></svg>`;
  /* 小棋盘 */
  let P;
  const mini = r => { P = P || window.Tiles.pos(); let s = ""; for (const k in P) { const [c, w] = P[k]; if (k !== r) s += `<circle cx="${c * 10 - 5}" cy="${w * 10 - 5}" r="2.6"/>`; } const m = P[r]; if (m) s += `<circle class="hal" cx="${m[0] * 10 - 5}" cy="${m[1] * 10 - 5}" r="11"/><circle class="me" cx="${m[0] * 10 - 5}" cy="${m[1] * 10 - 5}" r="6"/>`; return `<svg class="mini" viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`; };
  const pic = (k, side, r) => `<div class="pic ${side}">${icon(k)}<span class="pn">${(NAME[k] || NAME.day)[zh ? 0 : 1]}</span>${r && window.Tiles ? mini(r) : ""}</div>`;
  /* 今天要知道的：图里直接画出那个数、那个日期、那条路 */
  const MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), WK = zh ? "周日 周一 周二 周三 周四 周五 周六".split(" ") : "Sun Mon Tue Wed Thu Fri Sat".split(" ");
  const stone = (x, y, r, on, side) => on ? `<circle cx="${x}" cy="${y + 3}" r="${r}" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pf${side})"/>` : `<circle cx="${x}" cy="${y}" r="${r - 1.5}" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5" opacity=".75"/>`;
  const defs = `<defs><radialGradient id="pfa" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#f0d48d"/><stop offset=".55" stop-color="#d4ac5a"/><stop offset="1" stop-color="#9c7630"/></radialGradient><radialGradient id="pfh" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#dc7f86"/><stop offset=".55" stop-color="#b23a45"/><stop offset="1" stop-color="#6d1f28"/></radialGradient></defs>`;
  const fig = c => {
    const wrap = s => `<div class="pic fig2 ${c.side || "n"}"><span class="pn">${c.nm || (NAME[c.ic] || NAME.day)[zh ? 0 : 1]}</span>${s}</div>`;
    if (c.cal) {
      const d = new Date(c.cal + "T12:00:00Z"), m = d.getUTCMonth(), day = d.getUTCDate();
      return wrap(`<div class="cal"><b>${zh ? m + 1 + " 月" : MON[m]}</b><i>${day}</i><small>${WK[d.getUTCDay()]}</small></div>${icon(c.ic)}`);
    }
    if (c.of) { const [n, all] = c.of, r = 26, gap = 74; return wrap(`${icon(c.ic)}<svg class="st2" viewBox="0 0 ${gap * all} 76" aria-hidden="true">${defs}${[...Array(all)].map((_, i) => stone(gap * i + gap / 2, 36, r, i < n, c.side === "a" ? "a" : "h")).join("")}</svg>`); }
    if (c.path) { const P = c.path, at = c.at, fr = c.from, w = 96, x = i => w * i + w / 2; return wrap(`<svg class="st2 way" viewBox="0 0 ${w * P.length} 104" aria-hidden="true">${defs}<line x1="${x(0)}" x2="${x(P.length - 1)}" y1="60" y2="60" stroke="currentColor" stroke-width="3" opacity=".45"/>${P.map((_, i) => i === at ? "" : `<circle cx="${x(i)}" cy="60" r="9" fill="var(--pbg)" stroke="currentColor" stroke-width="3"/>`).join("")}${fr !== undefined ? `<path d="M${x(fr)} 46C${x(fr) - 6} 14 ${x(at) + 12} 10 ${x(at) + 4} 36" fill="none" stroke="#efb9b4" stroke-width="3.5" stroke-linecap="round"/><path d="M${x(at) - 6} 26l9 12 11-10" fill="none" stroke="#efb9b4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` : ""}${stone(x(at), 60, 15, true, "a")}${P.map((t, i) => `<text x="${x(i)}" y="98" text-anchor="middle" fill="currentColor" font-size="15" font-weight="${i === at ? 700 : 400}">${t}</text>`).join("")}</svg>`); }
    return wrap(icon(c.ic));
  };
  return {icon, pic, fig, mini, where, soon, ACT, NAME, has: k => k in I};
})();

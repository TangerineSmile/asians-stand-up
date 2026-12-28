/* 看板：棋盘和地图是同一份数据的两种看法。棋盘按州省，地图按城市。 */
window.Board = function (D, h) {
  "use strict";
  const zh = document.documentElement.lang.startsWith("zh"), say = (z, e) => zh ? z : e, pl = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`, CM = say("，", ", "), CL = say("：", ": "), END = say("。", ".");
  const $ = id => document.getElementById(id), esc = h.esc, T = window.Tiles, NAMES = T.NAMES;
  const url = u => /^https:\/\//.test(u || "") ? u : null;
  const AB = g => g === "A" || g === "B";
  const MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const short = s => zh ? (+s.slice(5, 7)) + "-" + (+s.slice(8, 10)) : MON[+s.slice(5, 7) - 1] + " " + (+s.slice(8, 10));
  const START = "2026-11-25", day0 = Date.UTC(2026, 10, 25) / 864e5;
  const dayStr = i => new Date((day0 + i) * 864e5).toISOString().slice(0, 10);
  const DU = D.duel, OF = D.official, LM = (D.landmarks?.events || []).slice().sort((a, b) => a.d.localeCompare(b.d)), EX = D["duel-extra"] || {next: [], rounds: [], debate: []};
  const EV = DU.events.slice().sort((a, b) => a.d.localeCompare(b.d));
  const ME = D["map-events"].events.filter(e => !e.baseline).sort((a, b) => a.date.localeCompare(b.date));
  const DN = D["day-notes"] || {days: {}, counts: {}, labels: {}, default: {remind: []}};
  const VC = D.voices || null;
  const DAYS = Math.max(1, Math.round(Date.parse(DU.asof + "T00:00:00Z") / 864e5 - day0));
  const Y = OF.years, ALLY = Y.length;
  const S = {mode: "map", layer: "now", sel: "NY", city: null, ev: null, day: DAYS, year: ALLY, zoom: "all"};
  const val = a => S.year === ALLY ? a.reduce((x, y) => x + y, 0) : a[S.year];
  const srcs = a => (a || []).map(s => { const u = url(s.url); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc((!zh && s.title_en) || s.title || say("来源", "Source"))}</a>` : ""; }).filter(Boolean).join(CM);

  /* 记分卡 */
  const act = EV.filter(e => e.s === "a"), hate = EV.filter(e => e.s === "h"), aV = act.filter(e => AB(e.g)), hV = hate.filter(e => AB(e.g));
  const cities = a => new Set(a.map(e => e.city + "|" + e.r)).size, lit = a => new Set(a.map(e => e.r)).size;
  const stat = (n, l, s) => `<div class="st"><div class="num">${n}</div><small>${l}${s ? `<br><em>${s}</em>` : ""}</small></div>`;
  if ($("days")) $("days").textContent = DAYS;
  if ($("headline")) $("headline").textContent = say(`梁杰财遇害后，北美已有 ${lit(aV)} 个州省落子`, `Since Jacky Liang was killed, people in ${lit(aV)} states and provinces have placed a stone`);
  if ($("lede")) $("lede").insertAdjacentHTML("afterbegin", say(`已核实的 ${lit(aV)} 个之外，还有 ${lit(act) - lit(aV)} 个州省有主办方预告的活动，加起来 ${lit(act)} 个。`, `Beyond the ${lit(aV)} we have verified, organizers announced events in ${lit(act) - lit(aV)} more, ${lit(act)} in all. `));
  if ($("sb")) $("sb").innerHTML = stat(aV.length, say("场已核实的行动", "verified actions"), say(`另有 ${act.length - aV.length} 场预告待核实`, `${act.length - aV.length} more announced, not yet verified`)) + stat(lit(act), say("个州省有人站出来", "states and provinces where people stood up"), say(`其中 ${lit(aV)} 个已核实`, `${lit(aV)} verified`)) + stat(cities(act), say("座城市", "cities"), say(`其中 ${cities(aV)} 座已核实`, `${cities(aV)} verified`)) + stat(say("14.3万+", "143,000+"), say("笔捐款（12-10）", "donations (Dec 10)"), say("超过 1,000 万美元", "more than US$10 million"));
  if ($("sr")) $("sr").innerHTML = stat(hV.length, say("起已核实的仇恨事件", "verified hate incidents"), hate.length > hV.length ? say(`另有 ${hate.length - hV.length} 起待核实`, `${hate.length - hV.length} more not yet verified`) : say(`在 ${cities(hV)} 座城市`, `in ${cities(hV)} cities`)) + stat(OF.total.toLocaleString("en-US"), say("起反亚裔仇恨犯罪", "anti-Asian hate crimes"), say("FBI，2019 至 2025 年", "FBI, 2019 to 2025")) + stat(DU.rh_ab, say("条已核实的仇恨话术", "verified hateful remarks"), say(`另有 ${DU.rh_total - DU.rh_ab} 条待核实线索；当面说出的已核实 ${DU.offline} 条`, `${DU.rh_total - DU.rh_ab} more leads not yet verified; ${DU.offline} verified as said in person`)) + stat(DU.rh_grp_ab["威胁"], say("条已核实的威胁或叫好", "verified threats or cheers for the attack"), say(`另有 ${DU.rh_grp["威胁"] - DU.rh_grp_ab["威胁"]} 条待核实`, `${DU.rh_grp["威胁"] - DU.rh_grp_ab["威胁"]} more not yet verified`));

  /* 今天 */
  const Pc = window.Pic;
  if ($("news") && D.daily) {
    const cards = (zh ? D.daily.cards : D.daily.cards_en) || (D.daily.headline || []).map(x => ({ic: Pc.soon(x), side: "n", big: "", ti: x, tx: ""}));
    $("news").innerHTML = cards.map(c => `<article class="tc">${Pc.fig(c)}<div class="tb">${c.big ? `<div class="num">${esc(c.big)}</div>` : ""}<h3>${esc(c.ti)}</h3>${c.tx ? `<p>${esc(c.tx)}</p>` : ""}${c.go ? `<a href="${esc(c.go)}">${esc(c.gt)}</a>` : ""}</div></article>`).join("");
  }
  if ($("changes") && D.daily) $("changes").innerHTML = (D.daily.changes || []).map(x => `<li>${esc(x)}</li>`).join("");
  if ($("newsday") && D.daily) $("newsday").textContent = D.daily.as_of;
  const CAN = Object.fromEntries((EX.next || []).map(x => [x.d, (!zh && x.can_en) || x.can]));
  if ($("soon") && h.upcoming) $("soon").innerHTML = h.upcoming().slice(0, 8).map(d => { const n = h.daysUntil(d.date), k = Pc.soon(d.title_zh), f = Math.max(.04, 1 - Math.min(n, 60) / 60); return `<article class="rs1"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="f" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="${(f * 100).toFixed(0)} 100"/></svg>${Pc.icon(k)}</div><div class="num">${n === 0 ? say("今天", "Today") : say(n + " 天后", "in " + pl(n, "day"))}</div><b class="dt">${short(d.date)}${d.time ? " " + esc(d.time) + say(" 美东", " ET") : ""}${d.status === "tentative" ? say("（待定）", " (not confirmed)") : ""}</b><p>${esc((!zh && d.title_en) || d.title_zh)}</p>${CAN[d.date] ? `<p class="can"><b>${say("你能做：", "What you can do: ")}</b>${esc(CAN[d.date])}</p>` : ""}</article>`; }).join("");

  /* 棋盘 */
  const tiles = $("tiles"); T.build(tiles, "button");
  function drawTiles() {
    const st = {}, upto = dayStr(S.day);
    if (S.layer === "now") for (const e of EV) { if (e.d > upto) break; const s = st[e.r] || (st[e.r] = {v: 0, p: 0, h: 0}); if (e.s === "a") AB(e.g) ? s.v++ : s.p++; else if (AB(e.g)) s.h++; }
    const mx = Math.sqrt(S.year === ALLY ? OF.states.CA.n : Math.max(...Object.values(OF.states).map(x => val(x.y))));
    let nv = 0, np = 0, nh = 0;
    tiles.querySelectorAll("button").forEach(t => {
      const c = t.dataset.c, base = "t " + t.dataset.sq + (c === S.sel ? " sel" : "");
      if (S.layer === "now") {
        const s = st[c]; t.className = base + (s?.v ? " v" : s?.p ? " p" : ""); if (s?.v) nv++; else if (s?.p) np++;
        t.innerHTML = `<span>${c}</span>${s?.h ? `<b>${s.h}</b>` : ""}`;
        t.setAttribute("aria-label", NAMES[c] + (s ? say(`：已核实行动 ${s.v}，预告 ${s.p}，仇恨事件 ${s.h}`, `: ${s.v} verified actions, ${s.p} announced, ${s.h} hate incidents`) : say("：还没有记录", ": nothing recorded yet")));
      } else {
        const n = OF.states[c] ? val(OF.states[c].y) : 0; if (n) nh++;
        t.className = base + (n ? " h" : ""); t.style.setProperty("--k", (.66 + .46 * Math.sqrt(n) / mx).toFixed(2));
        t.innerHTML = `<span>${c}</span>${n ? `<em>${n}</em>` : ""}`;
        t.setAttribute("aria-label", NAMES[c] + (T.CANADA.has(c) ? say("：加拿大不在 FBI 数据里", ": Canada is not in the FBI data") : CL + say(n + " 起", n + " reported")));
      }
    });
    return {nv, np, nh};
  }
  tiles.addEventListener("click", e => { const t = e.target.closest("button"); if (!t) return; S.sel = t.dataset.c; S.city = S.ev = null; paint(); });

  /* 地图 */
  const bm = D.basemap, svg = $("mapsvg"), NS = "http://www.w3.org/2000/svg";
  const proj = d3.geoConicEqualArea().parallels(bm.parallels).rotate(bm.rotate).center([0, 0]).scale(bm.scale).translate(bm.translate);
  const inside = xy => xy && xy[0] > 0 && xy[0] < bm.w && xy[1] > 0 && xy[1] < bm.h;
  const ZOOM = {all: null, ny: [40.52, -74.3, 17], bay: [37.62, -122.05, 14], la: [33.9, -118.0, 14], sea: [47.62, -122.25, 13]};
  svg.innerHTML = `<defs><radialGradient id="gv" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#f0d48d"/><stop offset=".55" stop-color="#d4ac5a"/><stop offset="1" stop-color="#9c7630"/></radialGradient><radialGradient id="gh" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#c4626a"/><stop offset=".55" stop-color="#8e2f37"/><stop offset="1" stop-color="#5d1b22"/></radialGradient></defs><g>${bm.land.map(l => `<path class="land" d="${l.d}"/>`).join("")}<path class="states" d="${bm.states}"/></g><g id="pts"></g><g id="labs"></g>`;
  const MID = {AL:[32.8,-86.8],AZ:[34.6,-111.6],AR:[34.8,-92.4],CA:[36.6,-119.6],CO:[38.6,-106.3],CT:[41.6,-72.7],DE:[39,-75.5],FL:[28.4,-81.7],GA:[32.6,-83.4],ID:[44,-114.3],IL:[39.9,-89.2],IN:[39.9,-86.3],IA:[42,-93.5],KS:[38.5,-98.4],KY:[37.5,-85.3],LA:[30.9,-92.4],ME:[45.3,-69.2],MD:[39.2,-76.9],MA:[42.3,-72.2],MI:[43.6,-84.7],MN:[46.1,-94.5],MS:[32.7,-89.7],MO:[38.4,-92.5],MT:[47,-109.6],NE:[41.5,-99.8],NV:[39.3,-116.8],NH:[43.7,-71.6],NJ:[40,-74.6],NM:[34.4,-106.1],NY:[43,-75.6],NC:[35.4,-79.4],ND:[47.4,-100.5],OH:[40.3,-82.8],OK:[35.5,-97.5],OR:[43.9,-120.6],PA:[40.9,-77.8],RI:[41.7,-71.6],SC:[33.9,-80.9],SD:[44.4,-100.2],TN:[35.8,-86.4],TX:[31.4,-99.2],UT:[39.3,-111.7],VT:[44.1,-72.7],VA:[37.5,-78.6],WA:[47.4,-120.4],WV:[38.6,-80.6],WI:[44.6,-89.9],WY:[43,-107.5],AK:[64,-152],HI:[20.8,-156.5]};
  const pts = $("pts"), labs = $("labs");
  const box = () => { const z = ZOOM[S.zoom]; if (!z) return [118, 108, 786, 492, 1]; const c = proj([z[1], z[0]]), w = bm.w / z[2], hh = bm.h / z[2]; return [c[0] - w / 2, c[1] - hh / 2, w, hh, z[2]]; };
  function drawMap() {
    const [bx, by, bw, bh, z] = box(); svg.setAttribute("viewBox", [bx, by, bw, bh].join(" ")); svg.style.setProperty("--w", bw / (svg.clientWidth || 690) * .8);
    let out = "", lab = [], off = [];
    if (S.layer === "now") {
      const upto = dayStr(S.day), slot = {};
      const v = ME.filter(e => e.date <= upto).sort((a, b) => (a.side === "hate") - (b.side === "hate"));
      const cnt = {};
      v.forEach(e => {
        const city = (!zh && e.city_en) || e.city, title = (!zh && e.title_en) || e.title_zh;
        const xy = proj([e.lon, e.lat]); if (!inside(xy)) { off.push(`${short(e.date)} ${city}`); return; }
        const k = e.lat + "," + e.lon, i = slot[k] = (slot[k] ?? -1) + 1, r = 5.4 * Math.sqrt(i) / Math.sqrt(z), a = i * 2.39996;
        const x = xy[0] + r * Math.cos(a), y = xy[1] + r * Math.sin(a);
        cnt[k] = cnt[k] || {x: xy[0], y: xy[1], n: 0, t: city}; cnt[k].n++;
        out += `<circle class="pc${S.ev === e.id ? " on" : ""}" data-e="${esc(e.id)}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${((e.side === "hate" ? 6.4 : 5.2) / Math.sqrt(z)).toFixed(2)}" fill="url(#${e.side === "hate" ? "gh" : "gv"})"><title>${esc(short(e.date) + " " + city + CL + title)}</title></circle>`;
      });
      lab = Object.values(cnt).map(c => ({x: c.x, y: c.y, r: (5.4 * Math.sqrt(c.n) + 5) / Math.sqrt(z), t: c.t, n: c.n}));
      $("offmap").textContent = off.length ? say("地图范围外：", "Outside the map: ") + off.join(CM) + END : "";
    } else {
      OF.cities.forEach(c => {
        const n = val(c.y); if (!n) return; const xy = proj([c.lon, c.lat]); const cn = zh ? c.zh : (c.en || c.zh); if (!inside(xy)) { off.push(say(`${cn} ${n} 起`, `${cn} ${n}`)); return; }
        const r = (1.6 + 1.35 * Math.sqrt(n)) / Math.pow(z, .74);
        out += `<circle class="of${S.city === c.en + c.r ? " on" : ""}" data-c="${esc(c.en + c.r)}" cx="${xy[0].toFixed(2)}" cy="${xy[1].toFixed(2)}" r="${r.toFixed(2)}"><title>${esc(cn)}${CL}${say(n + " 起", n + " reported")}</title></circle>`;
        lab.push({x: xy[0], y: xy[1], r, t: cn + " " + n, n});
      });
      /* 名单里没有坐标的地方，合成一个空心圈放在州的中间 */
      if (z === 1) Object.entries(OF.states).forEach(([c, s]) => {
        const p = MID[c]; if (!p) return; const n = val(s.y) - OF.cities.filter(v => v.r === c).reduce((a, v) => a + val(v.y), 0); if (n < 1) return;
        const xy = proj([p[1], p[0]]); if (!inside(xy)) { off.push(say(`${NAMES[c]}其余 ${n} 起`, `rest of ${NAMES[c]} ${n}`)); return; }
        out = `<circle class="rs" data-s="${c}" cx="${xy[0].toFixed(1)}" cy="${xy[1].toFixed(1)}" r="${(3 + 1.35 * Math.sqrt(n)).toFixed(1)}"><title>${esc(say(`${NAMES[c]}其余地方：${n} 起。圈画在州的中间，不代表具体位置`, `Rest of ${NAMES[c]}: ${n} reported. The circle sits in the middle of the state, not at a real location`))}</title></circle>` + out;
        lab.push({x: xy[0], y: xy[1], r: 0, t: String(n), n: n / 50, mid: 1});
      });
      const slot = {};
      LM.filter(e => S.year === ALLY || e.d.slice(0, 4) === Y[S.year]).forEach(e => {
        const xy = proj([e.lon, e.lat]); if (!inside(xy)) return; const k = e.lat + "," + e.lon, i = slot[k] = (slot[k] ?? -1) + 1, q = 4.6 / Math.pow(z, .68), r = 8 * Math.sqrt(i) / Math.pow(z, .68), a = i * 2.39996 - 1;
        const x = xy[0] + r * Math.cos(a), y = xy[1] + r * Math.sin(a);
        out += `<path class="lm${S.ev === e.id ? " on" : ""}" data-l="${esc(e.id)}" d="M${x.toFixed(2)} ${(y - q).toFixed(2)}l${q.toFixed(2)} ${q.toFixed(2)}l${-q.toFixed(2)} ${q.toFixed(2)}l${-q.toFixed(2)} ${-q.toFixed(2)}z"><title>${esc(e.d + " " + ((!zh && e.city_en) || e.city) + CL + ((!zh && e.ti_en) || e.ti))}</title></path>`;
      });
      $("offmap").textContent = off.length ? say("地图范围外：", "Outside the map: ") + off.join(CM) + END : "";
    }
    pts.innerHTML = out;
    /* 名字只放得下的才写；字号按屏幕像素算，手机上也看得清 */
    const px = bw / (svg.clientWidth || 690), fs = 12.5 * px, used = lab.filter(l => l.r > 7 * px).map(l => [l.x - l.r * .8, l.y - l.r * .8, l.r * 1.6, l.r * 1.6]); const rings = used.length; let lt = "";
    const tw = s => [...s].reduce((a, c) => a + (c > "\u2e80" ? 1 : .56), 0) * fs;
    const put = l => {
      if (l.x < bx || l.x > bx + bw || l.y < by || l.y > by + bh) return;
      const w = tw(l.t), hg = fs * 1.15, g = 3 * px;
      let ok = false;
      for (const pass of l.n >= 80 ? [0, 1] : [0]) { if (ok) break;
      for (const [dx, dy, an] of [[l.r + g, fs * .36, "start"], [-l.r - g, fs * .36, "end"], [0, -l.r - g, "middle"], [0, l.r + fs, "middle"]]) {
        const x0 = l.x + dx - (an === "end" ? w : an === "middle" ? w / 2 : 0), y0 = l.y + dy - fs * .9;
        if (x0 < bx + g || x0 + w > bx + bw - g || used.some((u, k) => !(pass && k < rings) && x0 < u[0] + u[2] && x0 + w > u[0] && y0 < u[1] + u[3] && y0 + hg > u[1])) continue;
        used.push([x0, y0, w, hg]); lt += `<text x="${(l.x + dx).toFixed(2)}" y="${(l.y + dy).toFixed(2)}" text-anchor="${an}" font-size="${fs.toFixed(2)}">${esc(l.t)}</text>`; ok = true; break;
      }
      }
    };
    const byN = lab.filter(l => !l.mid).sort((a, b) => b.n - a.n).slice(0, 60);
    /* 先写最大的城市，再写各州其余的数，最后写小城市 */
    byN.filter(l => l.n >= 80).forEach(put);
    lab.filter(l => l.mid).sort((a, b) => b.n - a.n).forEach(l => { const a = l.x - fs * .7, b = l.y - fs * .6; if (used.some(u => a < u[0] + u[2] && a + fs * 1.4 > u[0] && b < u[1] + u[3] && b + fs * 1.2 > u[1])) return; used.push([l.x - fs * .8, l.y - fs * .6, fs * 1.6, fs * 1.2]); lt += `<text x="${l.x.toFixed(2)}" y="${(l.y + fs * .36).toFixed(2)}" text-anchor="middle" font-size="${fs.toFixed(2)}">${l.t}</text>`; });
    byN.filter(l => !(l.n >= 80)).forEach(put);
    labs.innerHTML = lt;
  }
  svg.addEventListener("click", e => {
    const d = e.target.dataset || {};
    if (d.e) { const x = ME.find(v => v.id === d.e); S.ev = d.e; S.city = null; S.sel = x.region; }
    else if (d.l) { const x = LM.find(v => v.id === d.l); S.ev = d.l; S.city = null; S.sel = x.r; }
    else if (d.c) { const x = OF.cities.find(v => v.en + v.r === d.c); S.city = d.c; S.ev = null; S.sel = x.r; }
    else if (d.s) { S.sel = d.s; S.city = S.ev = null; }
    else return;
    paint();
  });
  $("zooms").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; S.zoom = b.dataset.z; press("zooms", "z", S.zoom); drawMap(); });

  /* 右边的纸：点什么看什么 */
  const evRow = (e, on) => `<div class="ev${on ? " on" : ""}"><div class="k"><span><i class="dot ${e.side}"></i>${e.who}</span><span>${esc(e.day)}</span><span>${esc(e.city)}</span><span class="g">${say(esc(e.g) + " 级", "Grade " + esc(e.g))}</span></div>${esc(e.ti)}${e.st ? `<div class="stt">${esc(e.st)}</div>` : ""}${e.src ? `<div class="k">${say("来源：", "Source: ")}${e.src}</div>` : ""}</div>`;
  const lmRow = e => evRow({side: "h", who: say("大案", "Major case"), day: e.d, city: (!zh && e.city_en) || e.city, g: e.g, ti: (!zh && e.ti_en) || e.ti, st: (!zh && e.st_en) || e.st, src: srcs(e.src)}, S.ev === e.id);
  const bars = (ys, lab) => { const m = Math.max(...ys, 1); return `<div class="yb" role="img" aria-label="${lab.map((l, i) => say(l + " 年 " + ys[i] + " 起", l + ": " + ys[i])).join(CM)}">${ys.map((v, i) => `<div class="${S.year === i ? "on" : ""}"><b>${v}</b><i style="height:${(v / m * 64).toFixed(0)}px"></i><span>${lab[i].slice(2)}</span></div>`).join("")}</div>`; };
  const span = () => say(" 起", " reported") + (S.year === ALLY ? say("，2019 至 2025 年", ", 2019 to 2025") : say("，" + Y[S.year] + " 年", " in " + Y[S.year]));
  const US = say("我方", "Our side"), THEM = say("对方", "Other side");
  const onPhone = () => matchMedia("(max-width:720px)").matches;
  // 手机上的详情：右上角能收起，先列四条，点一下看全部
  const dress = el => {
    const btn = (c, s, f) => Object.assign(document.createElement("button"), {type: "button", className: c, textContent: s, onclick: f}), n = el.querySelectorAll(".ev").length;
    el.prepend(btn("dx", say("收起", "Close"), () => { el.classList.remove("open"); $("boardbox").hidden ? $("mapbox").scrollIntoView({block: "center"}) : $("boardbox").scrollIntoView({block: "center"}); }));
    if (n > 4) el.append(btn("btn dmore", say(`看全部 ${n} 条`, `Show all ${n}`), () => el.classList.add("all")));
  };
  function detail() {
    const el = $("detail"), nm = NAMES[S.sel] || S.sel;
    if (S.layer === "now") {
      const upto = dayStr(S.day), evs = EV.filter(e => e.r === S.sel && e.d <= upto).sort((a, b) => b.d.localeCompare(a.d));
      const one = S.ev && ME.find(e => e.id === S.ev);
      const hc = evs.filter(e => e.s === "h" && !AB(e.g)).length;
      el.innerHTML = `<h3>${esc(nm)}</h3>` + (one ? evRow({side: one.side === "hate" ? "h" : "a", who: one.side === "hate" ? THEM : US, day: short(one.date), city: (!zh && one.city_en) || one.city, g: one.verification, ti: (!zh && one.title_en) || one.title_zh, src: srcs(one.sources)}, true) + `<p class="note" style="margin-top:16px">${say("同一个州省的其他记录", "Other records from the same state or province")}</p>` : "") +
        `<p class="note">${evs.length ? say(`截至 ${short(upto)}：${evs.filter(e => e.s === "a").length} 场挺身，${evs.filter(e => e.s === "h").length} 起仇恨事件`, `As of ${short(upto)}: people stood up ${pl(evs.filter(e => e.s === "a").length, "time")}, ${pl(evs.filter(e => e.s === "h").length, "hate incident")}`) : say("这里还没有记录。你所在的城市有活动，可以告诉我们。", "Nothing recorded here yet. If something is happening in your city, tell us.")}</p>` +
        evs.filter(e => e.ti && !(one && e.ti === one.title_zh)).map(e => evRow({side: e.s === "h" ? "h" : AB(e.g) ? "a" : "p", who: e.s === "h" ? THEM : AB(e.g) ? US : US + say("（待核实）", " (not yet verified)"), day: short(e.d), city: (!zh && e.city_en) || e.city, g: e.g, ti: (!zh && e.ti_en) || e.ti, src: url(e.u) ? `<a href="${esc(e.u)}" target="_blank" rel="noopener">${esc((!zh && e.un_en) || e.un || say("打开", "Open"))}</a>` : ""})).join("") +
        (hc ? `<div class="ev">${say(`另有 ${hc} 起仇恨事件只有单一来源，正在核实，暂不展示。`, `${pl(hc, "more hate incident")} with a single source, still being checked and not shown.`)}</div>` : "");
    } else {
      const KIND_EN = {"动手打人": "Simple assault", "毁坏财物、纵火": "Vandalism / arson", "恐吓威胁": "Intimidation", "持械或重伤害": "Aggravated assault", "入室或盗窃": "Burglary / theft", "抢劫": "Robbery", "其他": "Other", "致死": "Homicide", "性侵": "Sexual assault"};
      const s = OF.states[S.sel], lm = LM.filter(e => e.r === S.sel && (S.year === ALLY || e.d.slice(0, 4) === Y[S.year])).reverse(), c = S.city && OF.cities.find(v => v.en + v.r === S.city);
      const big = LM.find(e => e.id === S.ev);
      let t = c ? `<h3>${esc(zh ? c.zh : (c.en || c.zh))}</h3><p class="note">${zh ? esc(c.en) + CM : ""}${esc(nm)}</p><p class="sum"><b class="num">${val(c.y)}</b>${span()}</p>${bars(c.y, Y)}` : `<h3>${esc(nm)}</h3>`;
      if (big) t += lmRow(big);
      if (s) {
        t += (c ? `<h4>${esc(say(nm + "全州", "All of " + nm))}</h4>` : "") + `<p class="sum"><b class="num">${val(s.y).toLocaleString("en-US")}</b>${span()}</p>` + (c ? "" : bars(s.y, Y)) +
          `<p class="kinds">${say("七年合计：", "Seven years together: ")}${s.k.map(([k, n]) => `${esc(zh ? k : (KIND_EN[k] || k))} ${n}`).join(CM)}${END}${s.juv ? say(`有未成年受害者的 ${s.juv} 起。`, ` With a victim under 18: ${s.juv}.`) : ""}${s.school ? say(`发生在学校的 ${s.school} 起。`, ` At a school: ${s.school}.`) : ""}</p>`;
        if (S.sel === "NY") t += `<p class="kinds">${say("纽约市警察局另有一份更新到 2026 年 9 月的数据：", "The NYPD keeps its own data, updated to September 2026: ")}${OF.nypd.by_year.filter(x => +x[0] > 2019).map(([y, n]) => say(`${y} 年 ${n} 起`, `${n} in ${y}`)).join(CM)}${say("。两份数据有重叠，不能相加。", ". The two sets overlap, so do not add them together. ")}<a href="${esc(OF.nypd.source.url)}" target="_blank" rel="noopener">${say("来源", "Source")}</a></p>`;
        const cs = OF.cities.filter(v => v.r === S.sel);
        t += `<details><summary>${say(`哪些地方报过（${s.agencies} 个警察机构）`, `Which places reported (${pl(s.agencies, "police agency", "police agencies")})`)}</summary><p class="kinds">${cs.map(v => `${esc(zh ? v.zh : (v.en || v.zh))} ${v.n}`).concat(s.rest.map(([n, k]) => `${esc(n)} ${k}`)).join(CM)}</p></details>`;
      } else t += `<p>${T.CANADA.has(S.sel) ? say("加拿大的官方统计是另一套（加拿大统计局），还没有收进来。", "Canada’s official count is a separate one (Statistics Canada). We have not added it yet.") : say("FBI 数据里没有这里的反亚裔记录。很多警察机构不上报，不等于没有发生。", "The FBI data has no anti-Asian record here. Many police agencies do not report, so that does not mean nothing happened.")}</p>`;
      const rest = lm.filter(e => e !== big); if (rest.length) t += `<h4>${say("这里的大案", "Major cases here")}</h4>` + rest.map(lmRow).join("");
      el.innerHTML = t + `<p class="note" style="margin-top:14px">${say("来源：", "Source: ")}<a href="${esc(OF.source.url)}" target="_blank" rel="noopener">${esc((!zh && OF.source.title_en) || OF.source.title)}</a></p>`;
    }
    el.scrollTop = 0; if (onPhone()) dress(el);
  }

  /* 总控 */
  const homeMode = !!h.homeMode;
  const siteRoot = h.siteRoot || (homeMode ? "./" : "../");
  const mediaBase = h.mediaBase || (homeMode ? (zh ? "./assets/media/" : "../assets/media/") : (zh ? "../assets/media/" : "../../assets/media/"));
  const resolveLink = rel => {
    if (!rel) return "#";
    if (rel.startsWith("#")) return (homeMode ? "" : siteRoot) + rel;
    return siteRoot + rel;
  };
  const syncShareBtn = now => {
    const ys = $("yrshare");
    if (!ys) return;
    ys.hidden = false;
    const langTag = zh ? "zh" : "en";
    if (now) {
      ys.dataset.chart = "days";
      ys.dataset.video = mediaBase + "map-days-" + langTag;
      ys.dataset.url = "https://asiansstandup.org/" + (zh ? "" : "en/") + "share/days/";
      ys.dataset.title = say("梁杰财遇害以后，谁站了出来", "After Jacky Liang, Who Stood Up?");
      ys.dataset.lead = say(
        `${DAYS} 天，北美 ${aV.length} 场有人站出来，${hV.length} 起仇恨事件。看它一天一天发生。`,
        `In ${DAYS} days, people across North America stood up ${aV.length} times, against ${hV.length} hate incidents. Watch it unfold day by day.`
      );
    } else {
      ys.dataset.chart = "years";
      ys.dataset.video = mediaBase + "map-years-" + langTag;
      ys.dataset.url = "https://asiansstandup.org/" + (zh ? "" : "en/") + "share/years/";
      ys.dataset.title = say("美国反亚裔仇恨犯罪，一年一年看", "Anti-Asian Hate Crimes, Year by Year");
      ys.dataset.lead = say(
        "2019 年 199 起，2021 年 781 起，2025 年 357 起。七年里，警方上报了 3,071 起。",
        "199 incidents in 2019, 781 in 2021, 357 in 2025. In seven years, police reported 3,071."
      );
    }
  };
  const press = (id, k, v) => $(id).querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset[k] === v)));
  const sl = $("slider");
  function paint() {
    const now = S.layer === "now", r = drawTiles(), N = T.ALL.length;
    $("boardbox").hidden = S.mode !== "tiles"; $("mapbox").hidden = S.mode !== "map"; $("zooms").hidden = S.mode !== "map";
    press("modes", "m", S.mode); press("layers", "l", S.layer);
    if (S.mode === "map") drawMap(); else $("offmap").textContent = "";
    sl.max = now ? DAYS : ALLY; sl.value = now ? S.day : S.year;
    $("dlab").textContent = now ? say("截至 ", "As of ") + short(dayStr(S.day)) : S.year === ALLY ? say("七年合计", "All seven years") : Y[S.year] + say(" 年", "");
    if (!timer) $("play").textContent = now ? say(`复盘 ${DAYS} 天`, `Replay ${DAYS} days`) : say("一年一年看", "Year by year");
    if (homeMode && now) {
      $("boardh").textContent = say("梁杰财遇害以后，谁站了出来", "After Jacky Liang, Who Stood Up?");
      $("boardp").textContent = say(
        `${DAYS} 天，${aV.length} 场有人站出来，${hV.length} 起仇恨事件。点一颗子，看那里发生了什么。`,
        `In ${DAYS} days, people stood up ${aV.length} times, against ${hV.length} hate incidents. Tap a marker to see what happened there.`
      );
    } else {
      $("boardh").textContent = now ? S.mode === "map" ? say(`梁杰财遇害以后，${r.nv} 个州省有人站出来`, `Since Jacky Liang was killed, people have stood up in ${r.nv} states and provinces`) : say(`棋盘：${N} 格，每有人站出来就落一子`, `The board: ${N} squares, one stone wherever people stand up`) : say(`七年里，美国警方上报了 ${OF.total.toLocaleString("en-US")} 起反亚裔仇恨犯罪`, `In seven years, U.S. police reported ${OF.total.toLocaleString("en-US")} anti-Asian hate crimes`);
      $("boardp").textContent = now ? S.mode === "map" ? say("金色是有人站出来的地方，暗红是已核实的仇恨事件。点一颗子，看那里发生了什么。", "Gold marks where people stood up. Dark red marks verified hate incidents. Tap any marker to see what happened there.") : say("金子是我方，暗红是对方。只有主办方预告、还没核实举行的，画成空心金圈，不上地图。", "Gold is our side, dark red is the other side. Events that organizers announced but we have not confirmed are hollow gold rings, and are left off the map.") : (zh ? OF.note : (OF.note_en || "FBI hate crime incidents involving anti-Asian bias, including multiple-bias incidents (so the total is slightly higher than single-bias counts: 357 vs. 339 in 2025). Reporting by police agencies is voluntary, so low numbers do not mean an area is safe. Each incident is classified by its most serious offense."));
    }
    $("boardh").classList.toggle("wide", now);
    $("meter").innerHTML = now ? `<i style="width:${r.nv / N * 100}%;background:var(--gold)"></i><i style="width:${r.np / N * 100}%;background:var(--gold2)"></i>` : OF.by_year.map((n, i) => `<i style="width:${n / OF.total * 100}%;background:${S.year === ALLY || S.year === i ? "#a63f48" : "rgba(166,63,72,.3)"};border-right:1px solid var(--deep)"></i>`).join("");
    $("meterlab").innerHTML = now ? `<span>${S.mode === "map" ? say(`已核实 ${r.nv} 个州省`, `${r.nv} states and provinces verified`) : say(`已核实落子 ${r.nv} 格`, `${r.nv} squares verified`)}</span><span>${say(`加上预告共 ${r.nv + r.np} / ${N} ${S.mode === "map" ? "个" : "格"}`, `${r.nv + r.np} of ${N} counting announced events`)}</span>` : OF.by_year.map((n, i) => `<span>${say(Y[i] + " 年 " + n, Y[i] + ": " + n)}</span>`).join("");
    $("legend").innerHTML = now ? `<span><i class="dot a"></i>${say("已核实有人站出来", "People stood up, verified")}</span>${S.mode === "tiles" ? `<span><i class="dot p"></i>${say("只有预告", "Announced only")}</span>` : ""}<span><i class="dot h"></i>${S.mode === "tiles" ? say("角标：已核实的仇恨事件数", "Corner number: verified hate incidents") : say("已核实的仇恨事件", "Verified hate incidents")}</span>` : `<span><i class="dot h"></i>${say("越大，上报越多", "Bigger means more reported")}</span>${S.mode === "map" ? `<span><i class="dot o"></i>${say("空心圈：本州其余地方合计", "Hollow circle: the rest of the state together")}</span><span><i class="dot l"></i>${say("大案，点开看官方结果", "Major case, open it for the official outcome")}</span>` : `<span>${say("点一个州，看年份、类型、城市和大案", "Pick a state to see years, types, cities and major cases")}</span>`}`;
    syncShareBtn(now);
    detail(); follow();
  }
  let timer = null;
  const stop = () => { clearInterval(timer); timer = null; };
  $("modes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { S.mode = b.dataset.m; paint(); } });
  $("layers").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { stop(); S.layer = b.dataset.l; S.ev = S.city = null; if (S.layer === "past" && !OF.states[S.sel]) S.sel = "CA"; paint(); } });
  sl.addEventListener("input", () => { stop(); touched = true; if (S.layer === "now") S.day = +sl.value; else S.year = +sl.value; paint(); });
  const run = () => {
    if (timer) { stop(); paint(); return; }
    const now = S.layer === "now", k = now ? "day" : "year", end = now ? DAYS : ALLY;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { S[k] = end; paint(); return; }
    const ys = $("yrshare"); if (ys) ys.classList.remove("done");
    S[k] = 0; timer = setInterval(() => { S[k]++; if (S[k] >= end) { stop(); if (ys) { ys.classList.remove("done"); void ys.offsetWidth; ys.classList.add("done"); } } paint(); }, now ? 600 : 1300); $("play").textContent = say("暂停", "Pause"); paint();
  };
  $("play").addEventListener("click", run);
  // 分享链接自动播放：?play=years 或 ?play=days
  const playParam = new URLSearchParams(location.search).get("play");
  if (playParam === "years") {
    S.mode = "map"; S.layer = "past"; S.sel = "CA";
    const io = new IntersectionObserver(a => { if (a.some(x => x.isIntersecting)) { io.disconnect(); setTimeout(() => { if (!timer && S.layer === "past") run(); }, 700); } }, {threshold: .35}); io.observe($("mapbox"));
  } else if (playParam === "days") {
    S.mode = "map"; S.layer = "now";
    const io = new IntersectionObserver(a => { if (a.some(x => x.isIntersecting)) { io.disconnect(); setTimeout(() => { if (!timer && S.layer === "now") run(); }, 600); } }, {threshold: .35}); io.observe($("mapbox"));
  } else if (homeMode && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let autoPlayed = false;
    const io = new IntersectionObserver(a => { if (!autoPlayed && a.some(x => x.isIntersecting)) { autoPlayed = true; io.disconnect(); setTimeout(() => { if (!timer && S.layer === "now") run(); }, 450); } }, {threshold: .3});
    io.observe($("mapbox"));
  }
  document.querySelectorAll("[data-play-years]").forEach(btn => btn.addEventListener("click", () => {
    stop(); S.mode = "map"; S.layer = "past"; S.ev = S.city = null; S.sel = "CA"; paint();
    const m = $("map"); if (m) m.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
    setTimeout(() => { if (!timer && S.layer === "past") run(); }, 380);
  }));

  /* 事件档案：一张表 */
  const tr = /地铁|公交|Caltrain|MBTA|D 线|车站|站台|列车|subway|transit|\bbus\b|station|platform|train\b/i;
  const LIST = LM.map(e => ({d: e.d, city: (!zh && e.city_en) || e.city, ti: (!zh && e.ti_en) || e.ti, st: (!zh && e.st_en) || e.st, g: e.g, r: e.r, k: Pc.where(e.ti), src: srcs(e.src), side: "h", f: ["big", ...e.tags]}))
    .concat(ME.map(e => ({d: e.date, city: (!zh && e.city_en) || e.city, ti: (!zh && e.title_en) || e.title_zh, st: e.id === "MAP-H-20261125-01" ? say("17 岁被告被控谋杀，按成人起诉；另两名在家事法庭；没有仇恨罪指控", "The 17-year-old is charged with murder and prosecuted as an adult. The other two are in Family Court. No hate crime charge.") : "", g: e.verification, r: e.region, k: e.side === "hate" ? Pc.where(e.title_zh) : Pc.ACT[e.type] || "crowd", src: srcs((e.sources || []).slice(0, 2)), side: e.side === "hate" ? "h" : "a", f: e.side === "hate" ? ["new", ...(tr.test(e.title_zh) ? ["transit"] : []), ...(e.id === "MAP-H-20261125-01" ? ["big", "fatal", "minor"] : [])] : ["act"]}))).sort((a, b) => b.d.localeCompare(a.d));
  const FL = [["big", say("大案", "Major cases")], ["new", say("11-25 以来的仇恨事件", "Hate incidents since Nov 25")], ["hate", say("按仇恨罪处理", "Handled as a hate crime")], ["fatal", say("致死", "Fatal")], ["child", say("受害者有孩子", "Children among the victims")], ["minor", say("施暴者未成年", "Attacker under 18")], ["transit", say("地铁公交", "Subway and buses")], ["act", say("社区行动", "Community action")]];
  let ff = "big", more = false;
  if ($("fl")) {
    $("fl").innerHTML = FL.map(([k, t]) => `<button type="button" data-f="${k}">${t} ${LIST.filter(e => e.f.includes(k)).length}</button>`).join("");
    function list() {
      press("fl", "f", ff); const q = $("q").value.trim().toLowerCase(), r = LIST.filter(e => (q ? (e.ti + e.city + e.st).toLowerCase().includes(q) : e.f.includes(ff)));
      const TG = {fatal: say("致死", "Fatal"), child: say("受害者有孩子", "Child victim"), minor: say("施暴者未成年", "Attacker under 18"), hate: say("按仇恨罪处理", "Hate crime case")};
      $("lst").innerHTML = (more || q ? r : r.slice(0, 6)).map(e => `<article class="fc">${Pc.pic(e.k, e.side, e.r)}<div class="tb"><p class="fd"><b>${esc(e.d)}</b><span>${esc(e.city)}</span></p><h3>${esc(e.ti)}</h3>${e.f.some(x => TG[x]) ? `<p class="tgs">${e.f.filter(x => TG[x]).map(x => `<span>${TG[x]}</span>`).join("")}</p>` : ""}${e.st ? `<p>${esc(e.st)}</p>` : ""}<p class="note">${say(esc(e.g) + " 级，来源：", "Grade " + esc(e.g) + ". Source: ")}${e.src}</p></div></article>`).join("") || `<p class="note">${say("没有找到。换个城市名或关键词试试。", "Nothing found. Try another city or keyword.")}</p>`;
      $("more").hidden = more || q || r.length <= 6; $("more").textContent = say(`看全部 ${r.length} 条`, `Show all ${r.length}`);
    }
    $("fl").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { ff = b.dataset.f; more = false; $("q").value = ""; list(); } });
    $("q").addEventListener("input", list); $("more").addEventListener("click", () => { more = true; list(); }); list();
  }

  /* 局势：上面是我方每天落子，下面是对方每天的话术。点一天看那天的六格面板 */
  const ch = $("chart"), dayb = $("dayb");
  const countVoicesDay = d => (DN.counts && DN.counts[d]) ? DN.counts[d].n : (DU.rh_daily[d] || 0);
  const per = [...Array(DAYS + 1)].map((_, i) => { const d = dayStr(i), a = act.filter(e => e.d === d); return {d, v: a.filter(e => AB(e.g)).length, p: a.filter(e => !AB(e.g)).length, h: hV.filter(e => e.d === d).length, r: countVoicesDay(d)}; });
  const best = per.reduce((m, x, i) => x.v + x.p > per[m].v + per[m].p ? i : m, 0), worst = per.reduce((m, x, i) => x.r > per[m].r ? i : m, 0);
  const dec12 = per.findIndex(x => x.d === "2026-12-12");
  let pick = dec12 >= 0 ? dec12 : best, touched = false;
  if ($("day-summary")) {
    const vTot = VC ? VC.total : Object.values(DN.counts || {}).reduce((a, x) => a + (x.n || 0), 0);
    $("day-summary").innerHTML = zh
      ? `<span><b>${aV.length}</b> 场有人站出来</span><i>·</i><span><b>${hV.length}</b> 起仇恨事件</span><i>·</i><span><b>${vTot}</b> 条攻击言论</span>`
      : `<span><b>${aV.length}</b> times people stood up</span><i>·</i><span><b>${hV.length}</b> hate incidents</span><i>·</i><span><b>${vTot}</b> hostile remarks</span>`;
  }
  function draw() {
    if (!ch) return;
    const W = ch.clientWidth; if (!W) return; const wide = W > 640, H = wide ? 360 : 290, lft = 4, pr = 4, top = 34, mid = Math.round(H * .54), bot = H - 34, fs = wide ? 15 : 13;
    const mA = Math.max(...per.map(x => x.v + x.p), 1), mR = Math.max(...per.map(x => x.r), 1), bw = (W - lft - pr) / per.length, ya = v => (mid - top - 8) * Math.sqrt(v / mA), yr = v => (bot - mid - 26) * v / mR;
    let s = "";
    per.forEach((x, i) => {
      const X = lft + i * bw, w = Math.max(bw - (wide ? 4 : 2), 1), x0 = X + (bw - w) / 2, hh = ya(x.v + x.p), hv = hh * (x.v / (x.v + x.p || 1));
      if (i === pick) s += `<rect x="${X}" y="${top - 20}" width="${bw}" height="${bot - top + 26}" fill="rgba(244,236,216,.13)"/>`;
      if (hv) s += `<rect x="${x0}" y="${mid - hv}" width="${w}" height="${hv}" fill="var(--gold)"/>`;
      if (hh - hv) s += `<rect x="${x0}" y="${mid - hh}" width="${w}" height="${hh - hv}" fill="var(--gold2)"/>`;
      if (x.r) s += `<rect x="${x0}" y="${mid + 1}" width="${w}" height="${yr(x.r)}" fill="#25272b" stroke="#a63f48" stroke-width=".8"/>`;
      for (let k = 0; k < x.h; k++) s += `<circle cx="${X + bw / 2}" cy="${mid + 9 + k * 11}" r="${wide ? 5 : 4}" fill="#b23a45" stroke="#f4ecd8" stroke-width="1"/>`;
      if (i % 7 === 0) s += `<text x="${Math.max(16, X + bw / 2)}" y="${H - 8}" text-anchor="middle" font-size="${fs}">${short(x.d)}</text>`;
    });
    s += `<line x1="0" x2="${W}" y1="${mid}" y2="${mid}" stroke="#f4ecd8" stroke-width="1.5"/>`;
    const lab = (i, y, t, c) => { const X = lft + i * bw + bw / 2, e = X > W * .62 ? "end" : X < W * .2 ? "start" : "middle"; s += `<text class="pk" x="${e === "end" ? X + bw / 2 : e === "start" ? X - bw / 2 : X}" y="${y}" text-anchor="${e}" fill="${c}" font-size="${fs + 2}">${t}</text>`; };
    lab(best, mid - ya(per[best].v + per[best].p) - 9, say(`${short(per[best].d)} 站出来最多：${per[best].v + per[best].p} 场`, `${short(per[best].d)}: ${per[best].v + per[best].p} actions`), "#ecca80");
    lab(worst, mid + yr(per[worst].r) + 20, say(`${short(per[worst].d)} 攻击言论最多：${per[worst].r} 条`, `${short(per[worst].d)}: ${per[worst].r} remarks`), "#eeb4b4");
    ch.style.height = H + "px"; ch.setAttribute("viewBox", `0 0 ${W} ${H}`);
    ch.innerHTML = s + `<text class="sd" x="4" y="18" fill="#ecca80" font-size="${fs + 2}">${say("我方，站出来", "Our side")}</text><text class="sd" x="4" y="${mid + 46}" fill="#eeb4b4" font-size="${fs + 2}">${say("对方，攻击言论", "Hostile remarks")}</text>` + per.map((x, i) => `<rect class="hit" data-i="${i}" x="${lft + i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"><title>${short(x.d)}</title></rect>`).join("");
  }
  function dayCard() {
    if (!dayb) return;
    const x = per[pick], d = x.d;
    const ev = EV.filter(e => e.d === d && AB(e.g)).sort((a, b) => (b.s === "h") - (a.s === "h"));
    const evAct = ev.filter(e => e.s === "a"), evHate = ev.filter(e => e.s === "h");
    const dn = (DN.days && DN.days[d]) || null;
    const dc = (DN.counts && DN.counts[d]) || {n: x.r, top: []};
    const vCount = dc.n || 0;
    const topArr = dc.top && dc.top[0];
    const topLabel = topArr && DN.labels && DN.labels[topArr[0]] ? (zh ? DN.labels[topArr[0]].zh : DN.labels[topArr[0]].en) : "";
    const autoTitle = zh
      ? `${x.v} 场有人站出来，${x.h} 起仇恨事件，${vCount} 条攻击言论`
      : `Stood up: ${x.v}. Hate incidents: ${x.h}. Hostile remarks: ${vCount}.`;
    const title = dn ? (zh ? dn.title_zh : dn.title_en) : autoTitle;
    const sum = dn ? (zh ? dn.sum_zh : dn.sum_en) : "";
    const defRem = (DN.default && DN.default.remind) || [];
    const pickRem = () => {
      if (dn && (dn.remind_zh || dn.remind_en)) return {text: zh ? dn.remind_zh : dn.remind_en, link: dn.link, ltxt: zh ? dn.link_zh : dn.link_en};
      const want = x.h > 0 ? "hate" : x.v > 0 ? "action" : vCount > 0 ? "voices" : "quiet";
      const f = defRem.find(r => r.when === want) || defRem[defRem.length - 1] || {};
      return {text: zh ? f.zh : f.en, link: f.link, ltxt: zh ? f.link_zh : f.link_en};
    };
    const rem = pickRem();
    const actCities = [...new Set(evAct.map(e => (!zh && e.city_en) || e.city).filter(Boolean))];
    const hateLine = evHate.length ? evHate.slice(0, 2).map(e => `${(!zh && e.city_en) || e.city}${CL}${(!zh && e.ti_en) || e.ti}`).join(say("；", "; ")) : say("没有新的核实记录", "No new verified incidents");
    const renderEvItem = e => {
      const city = (!zh && e.city_en) || e.city, ti = (!zh && e.ti_en) || e.ti;
      const src = url(e.u) ? ` <a href="${esc(e.u)}" target="_blank" rel="noopener">${esc((!zh && e.un_en) || e.un || say("来源", "Source"))}</a>` : "";
      return `<li><i class="dot ${e.s === "h" ? "h" : "a"}"></i><b>${esc(city)}</b><span>${esc(ti)}${src}</span></li>`;
    };
    const evListHtml = ev.length
      ? `<ul class="d6-list">${ev.slice(0, 2).map(renderEvItem).join("")}</ul>` +
        (ev.length > 2 ? `<ul class="d6-list d6-more-list" hidden>${ev.slice(2).map(renderEvItem).join("")}</ul><button type="button" class="d6-more-btn" data-dmore>${say(`再看 ${ev.length - 2} 条`, `Show ${ev.length - 2} more`)}</button>` : "")
      : `<p class="d6-empty">${say("这一天没有已核实的线下事件。", "No verified in-person events logged this day.")}</p>`;

    dayb.innerHTML =
      `<div class="day6">` +
        `<div class="d6 d6-main">` +
          `<div class="d6-nav"><button type="button" class="d6-step" data-go="-1" aria-label="${say("前一天", "Previous day")}">‹ ${say("前一天", "Prev")}</button><b class="num">${short(d)}</b><button type="button" class="d6-step" data-go="1" aria-label="${say("后一天", "Next day")}">${say("后一天", "Next")} ›</button></div>` +
          `<span class="d6-tag">${say("这一天", "This Day")}</span>` +
          `<h3>${esc(title)}</h3>` +
          (sum ? `<p class="d6-sum">${esc(sum)}</p>` : "") +
        `</div>` +
        `<div class="d6-nums">` +
          `<div class="d6 d6-act"><span class="d6-tag">${say("站出来", "Stood Up")}</span><b class="num">${x.v}</b><p>${actCities.length ? esc(actCities.slice(0, 6).join(CM)) + (actCities.length > 6 ? say(` 等 ${actCities.length} 城`, ` +${actCities.length - 6} more`) : "") : say("无新核实行动", "No verified actions")}</p></div>` +
          `<div class="d6 d6-hate"><span class="d6-tag">${say("仇恨事件", "Hate Incidents")}</span><b class="num">${x.h}</b><p>${esc(hateLine)}</p></div>` +
          `<div class="d6 d6-voice"><span class="d6-tag">${say("网上的话", "Online Remarks")}</span><b class="num">${vCount}</b><p>${topArr ? esc(say(`最多：${topLabel}（${topArr[1]} 条）`, `Top: ${topLabel} (${topArr[1]})`)) : say("当日无收录", "None logged")}</p></div>` +
        `</div>` +
        `<div class="d6 d6-ev">` +
          `<details class="d6-ev-fold" open><summary><span class="d6-tag">${say(`当天的事件（${ev.length}）`, `Events This Day (${ev.length})`)}</span></summary>${evListHtml}</details>` +
        `</div>` +
        `<div class="d6 d6-todo">` +
          `<span class="d6-tag">${say("该怎么做", "What To Do")}</span>` +
          `<p>${esc(rem.text || "")}</p>` +
          (rem.link ? `<a class="btn gold" href="${esc(resolveLink(rem.link))}">${esc(rem.ltxt || say("去看看", "Take action"))} →</a>` : "") +
        `</div>` +
      `</div>`;
    if (onPhone()) { const fd = dayb.querySelector(".d6-ev-fold"); if (fd) fd.open = false; }
  }
  const choose = i => { stop(); S.layer = "now"; S.day = Math.max(0, Math.min(DAYS, i)); S.city = S.ev = null; paint(); };
  const follow = () => { if (ch && S.layer === "now" && S.day !== pick && (touched || timer)) { pick = S.day; draw(); dayCard(); } };
  if (ch) {
    ch.addEventListener("click", e => { const i = e.target.dataset?.i; if (i !== undefined) { touched = true; choose(+i); } });
    new ResizeObserver(draw).observe(ch);
  }
  if (dayb) {
    dayb.addEventListener("click", e => {
      const b = e.target.closest("[data-go]");
      if (b) { touched = true; choose(pick + +b.dataset.go); return; }
      const m = e.target.closest("[data-dmore]");
      if (m) { const ml = dayb.querySelector(".d6-more-list"); if (ml) ml.hidden = false; m.remove(); }
    });
    dayCard();
  }

  /* 手机：点了一格，详情才在棋盘下面打开 */
  const openDetail = e => { if (!onPhone() || !e.target.closest("#tiles button,#mapsvg [data-e],#mapsvg [data-l],#mapsvg [data-c],#mapsvg [data-s]")) return; const d = $("detail"); d.classList.add("open"); d.classList.remove("all"); d.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); };
  ["tiles", "mapsvg"].forEach(i => $(i).addEventListener("click", openDetail));

  /* 五步：看过一步，亮一颗子 */
  const lp = $("loop"), seen = new Set(); if (lp && "IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(e => { const a = lp.querySelector(`[data-s="${e.target.id}"]`); if (e.isIntersecting && a) { a.classList.add("ok"); seen.add(e.target.id); } }), {threshold: .15, rootMargin: "0px 0px -25% 0px"}); lp.querySelectorAll("a").forEach(a => { const t = $(a.dataset.s); t && io.observe(t); a.addEventListener("click", ev => { ev.preventDefault(); t.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); }); }); }

  /* 每一墩 */
  let go = () => {};
  if ($("rlist")) {
    const R = EX.rounds.filter(r => !r.skip), until = d => h.daysUntil(d), nx = Math.max(0, EX.next.findIndex(n => until(n.d) >= 0));
    const RES = zh ? {} : {"推进": "Moved forward", "受挫": "Set back"}, nR = k => R.filter(r => r.res === k).length;
    if ($("roundh")) $("roundh").textContent = say(`每一墩：诉求推进 ${nR("推进")} 墩，受挫 ${nR("受挫")} 墩，下一墩在 ${short(EX.next[nx].d)}`, `Round by round: ${nR("推进")} moved our demands forward, ${nR("受挫")} set us back, next one ${short(EX.next[nx].d)}`);
    $("rlist").innerHTML = R.map((r, i) => `<article class="rd"><div class="k"><span class="idx">${i + 1}</span><span>${short(r.d)}</span><span class="res ${r.res === "受挫" ? "lo" : ""}">${esc(RES[r.res] || r.res)}</span></div><h3>${esc((!zh && r.ti_en) || r.ti)}</h3><div class="ask">${say("诉求：", "Demand: ")}${esc((!zh && r.ask_en) || r.ask)}${say(`（${esc(r.g)} 级）`, ` (grade ${esc(r.g)})`)}</div>${url(r.u) ? `<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc((!zh && r.un_en) || r.un)}</a>` : ""}</article>`).join("") +
      EX.next.map((n, i) => { const dd = until(n.d); return `<article class="rd next" id="nx${i}"><div class="k"><span class="idx">${R.length + i + 1}</span><span>${short(n.d)}</span><span class="res up">${dd > 0 ? say("还没出", "Still to come") : dd === 0 ? say("今天出", "Today") : say("已过", "Past")}</span></div><div class="num cd">${dd > 0 ? say(dd + " 天后", "in " + pl(dd, "day")) : dd === 0 ? say("今天", "Today") : ""}</div><h3>${esc((!zh && n.ti_en) || n.ti)}</h3><div class="ask">${say("你能做：", "What you can do: ")}${esc((!zh && n.can_en) || n.can)}</div>${url(n.u) ? `<a href="${esc(n.u)}" target="_blank" rel="noopener">${say("出处", "Source")}</a>` : ""}</article>`; }).join("");
    if ($("piles")) {
      const last = k => R.map(r => r.res).lastIndexOf(k), up = EX.next.filter(n => until(n.d) >= 0).length;
      $("piles").innerHTML = [["w", nR("推进"), say("推进", "Moved forward"), last("推进")], ["l", nR("受挫"), say("受挫", "Set back"), last("受挫")], ["n", up, say("还没出", "Still to come"), R.length + nx]].map(([c, n, t, to]) => `<button type="button" class="pile ${c}" data-to="${to}"><span class="stk" style="--n:${n}" aria-hidden="true">${Array.from({length: n}, (_, i) => `<i style="--i:${i}"></i>`).join("")}</span><span class="pl"><b>${n}</b> ${say("墩", n === 1 ? "round" : "rounds")}<em>${t}</em></span></button>`).join("");
      $("piles").onclick = e => { const b = e.target.closest(".pile"), c = b && $("rlist").children[b.dataset.to]; if (c) $("rlist").scrollTo({left: c.offsetLeft - $("rlist").offsetLeft - 8, behavior: "smooth"}); };
    }
    const rl = $("rlist"), by = d => rl.scrollBy({left: d * rl.clientWidth * .8, behavior: "smooth"});
    go = sm => { const e = $("nx" + nx); if (e) rl.scrollTo({left: e.offsetLeft - rl.offsetLeft - rl.clientWidth * .5, behavior: sm ? "smooth" : "auto"}); };
    if ($("rp")) $("rp").onclick = () => by(-1); if ($("rn")) $("rn").onclick = () => by(1); if ($("rnext")) $("rnext").onclick = () => go(true);
    rl.addEventListener("keydown", e => { if (e.key === "ArrowRight") by(1); if (e.key === "ArrowLeft") by(-1); });
  }

  /* 对弈和落子只存在读者自己的浏览器里 */
  const store = {get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }};
  if ($("deb")) {
    const votes = store.get("duel-votes", {});
    $("deb").innerHTML = EX.debate.slice().sort((a, b) => b.n - a.n).map(x => `<div class="dr"><div class="c"><span class="mv">${say("对方这一手", "Their move")}</span><q>${esc((!zh && x.claim_en) || x.claim)}</q><small>${say(`收录 ${x.n} 条，多数待核实`, `${x.n} logged, most not yet verified`)}</small></div><div class="a"><span class="mv">${say("我们的应手", "Our answer")}</span>${esc((!zh && x.reb_en) || x.reb)}<small>${say("出处：", "Source: ")}${url(x.u) ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc((!zh && x.un_en) || x.un)}</a>` : esc((!zh && x.un_en) || x.un)}${say(`（${esc(x.g)} 级）`, ` (grade ${esc(x.g)})`)}</small></div><div class="v" role="group" aria-label="${say("哪边更有说服力", "Which side is more convincing")}"><button type="button" class="vt" data-p="${x.ph}" data-v="us" aria-pressed="${votes[x.ph] === "us"}">${say("这一手应得好", "Good answer")}</button><button type="button" class="vt r" data-p="${x.ph}" data-v="them" aria-pressed="${votes[x.ph] === "them"}">${say("我还没被说服", "Not convinced yet")}</button></div></div>`).join("");
    $("deb").addEventListener("click", e => { const b = e.target.closest(".vt"); if (!b) return; votes[b.dataset.p] = votes[b.dataset.p] === b.dataset.v ? null : b.dataset.v; store.set("duel-votes", votes); $("deb").querySelectorAll(`[data-p="${b.dataset.p}"]`).forEach(x => x.setAttribute("aria-pressed", String(votes[b.dataset.p] === x.dataset.v))); });
  }
  if ($("discn")) $("discn").textContent = DU.disc;
  paint();
  return {show(mode, layer) { if (mode) S.mode = mode; if (layer) S.layer = layer; paint(); draw(); go(false); }};
};

/* 亚裔挺身学院 · 追踪中心。页面只读 data/ 下的 JSON，不连任何第三方服务。 */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return s == null ? "" : String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var safeUrl = function (u) { return u && /^https?:\/\//i.test(u) ? u : null; };
  var vb = function (v) { return v ? '<b class="vb ' + esc(v) + '" title="核实等级 ' + esc(v) + '">' + esc(v) + "</b>" : ""; };
  var srcList = function (arr, max) {
    if (!arr || !arr.length) return "";
    return arr.slice(0, max || 8).map(function (s) {
      var u = safeUrl(s.url), t = esc(s.title || "来源") + (s.date ? "（" + esc(s.date) + "）" : "");
      return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + t + "</a>" : t + "（本站内部资料）";
    }).join("；");
  };
  var TYPE = { assault: "攻击", harassment: "骚扰", threat: "威胁", vandalism: "破坏", copycat_rhetoric: "借案言论", vigil: "悼念", protest: "抗议", rally: "集会", hearing: "听证", petition: "请愿", town_hall: "社区会议", legislation: "立法", safety_patrol: "护送巡逻", fundraiser: "筹款", education: "教育" };
  var TLTYPE = { incident: "案发", police: "警方", court: "法院", official: "官方", community: "社区", media: "媒体", legislation: "立法" };
  var SPK = { adult: "成年人", minor: "未成年人", unknown: "不明" };
  var CH = { online: "线上", offline: "线下" };
  var START = "2026-11-25";

  function dayNum(d) { var p = d.split("-"); return Date.UTC(+p[0], +p[1] - 1, +(p[2] || 1)) / 864e5; }
  function numDay(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function isoWeek(d) {
    var t = new Date(dayNum(d) * 864e5); var day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day + 3);
    var y = t.getUTCFullYear(), first = new Date(Date.UTC(y, 0, 4));
    var w = 1 + Math.round(((t - first) / 864e5 - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
    return y + "-W" + (w < 10 ? "0" : "") + w;
  }
  function weekStart(d) { var n = dayNum(d), day = (new Date(n * 864e5).getUTCDay() + 6) % 7; return numDay(n - day); }
  function todayNY() { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date()); }
  function daysUntil(d) { return dayNum(d) - dayNum(todayNY()); }
  function md(d) { return d ? d.replace(/^\d{4}-/, "").replace("-", "-") : ""; }

  var D = {};
  var files = ["daily", "liang", "map-events", "rhetoric", "sentiment", "basemap", "manifest"];
  Promise.all(files.map(function (f) { return fetch("data/" + f + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); }))
    .then(function (a) { files.forEach(function (f, i) { D[f] = a[i]; }); init(); })
    .catch(function (e) { $("#statusbar").textContent = "数据载入失败（" + e.message + "），请稍后刷新。"; });

  function init() {
    status(); today(); mapView(); rhetoric(); opinion(); caseView(); dataView();
    window.addEventListener("hashchange", route); route();
  }

  function route() {
    var h = (location.hash || "#today").slice(1).split("/")[0];
    var views = ["today", "map", "rhetoric", "opinion", "case", "data"];
    if (views.indexOf(h) < 0) h = "today";
    document.querySelectorAll(".view").forEach(function (v) { v.hidden = v.dataset.view !== h; });
    document.querySelectorAll(".nav a").forEach(function (a) { if (a.getAttribute("href") === "#" + h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    window.scrollTo(0, 0);
  }

  function upcoming() {
    var t = todayNY();
    return (D.liang.dates || []).filter(function (d) { return d.date >= t; }).sort(function (a, b) { return (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")); });
  }

  function status() {
    var m = D.manifest, up = upcoming(), next = up.filter(function (d) { return /CRT|庭/.test(d.id + d.title_zh); })[0] || up[0];
    var asOf = m.as_of, wk = numDay(dayNum(asOf) - 6);
    var nR = D.rhetoric.entries.filter(function (e) { return e.date >= wk; }).length;
    var nM = D["map-events"].events.filter(function (e) { return e.date >= wk && !e.baseline; }).length;
    var P = m.pending || {};
    var parts = ["数据截至 " + asOf + "（" + esc(D.daily.edition || "") + "）", "已核实：言论 " + m.counts.rhetoric + " 条，地图 " + m.counts.map + " 点", "待核实线索 " + ((P.rhetoric || 0) + (P.map_hate || 0) + (P.map_action || 0)) + " 条（只计数）"];
    if (next) parts.push("下一个庭期：" + next.date + (next.time ? " " + next.time + " 美东" : "") + "，还有 " + daysUntil(next.date) + " 天");
    $("#statusbar").innerHTML = parts.map(function (p) { return "<span>" + p + "</span>"; }).join("");
    $("#footStamp").textContent = "数据发布时间 " + m.published_at + "（UTC）。已核实条数：言论 " + m.counts.rhetoric + "、地图 " + m.counts.map + "、案件时间线 " + m.counts.timeline + "、公众表态 " + m.counts.voices + "。";
    $("#edition").textContent = (D.daily.edition || "") + " · " + D.daily.as_of;
  }

  function kpi(n, label) { return '<div class="kpi"><b>' + esc(n) + "</b><span>" + esc(label) + "</span></div>"; }

  function today() {
    var ev = D["map-events"].events.filter(function (e) { return !e.baseline; });
    var hate = ev.filter(function (e) { return e.side === "hate"; }).length;
    var cities = {}; ev.forEach(function (e) { cities[e.city + e.region] = 1; });
    var P = D.manifest.pending || {};
    var off = D.rhetoric.entries.filter(function (e) { return e.channel === "offline" && e.date >= START && e.phrase_id !== "PH-02" && e.phrase_id !== "PH-18"; }).length;
    $("#kpis").innerHTML = kpi(hate, "起已核实的仇恨事件（11-25 后）") + kpi(ev.length - hate, "场已核实的社区行动") + kpi(Object.keys(cities).length, "个城市") + kpi(off, "起已核实的当面仇恨言论") + kpi(P.rhetoric || 0, "条借案言论线索（待核实，只计数）") + kpi(D.sentiment.voices.length, "位公众人物和机构表态（已核实）");
    $("#changes").innerHTML = (D.daily.changes || []).map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("");
    $("#headline").innerHTML = D.daily.headline.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("");
    $("#countdown").innerHTML = upcoming().slice(0, 6).map(function (d) {
      var n = daysUntil(d.date);
      return '<div class="cd"><div class="n">' + (n === 0 ? "今天" : n) + "<small>" + (n === 0 ? "" : "天后") + '</small></div><div class="t"><b>' + esc(d.date) + (d.time ? " " + esc(d.time) + " 美东" : "") + (d.status === "tentative" ? "（待定）" : "") + "</b>" + esc(d.title_zh) + "</div></div>";
    }).join("");
    var order = { alert: 0, warning: 1, watch: 2 };
    var sig = (D.sentiment.signals || []).slice().sort(function (a, b) { return (order[a.level] - order[b.level]) || b.date.localeCompare(a.date); });
    var LV = { alert: "警报", warning: "警告", watch: "观察" };
    $("#signals").innerHTML = sig.map(function (s) {
      return '<div class="sig ' + esc(s.level) + '"><div class="lv">' + esc(LV[s.level] || s.level) + " · " + esc(s.date) + "</div><p>" + esc(s.signal_zh) + '</p><div class="small mute">' + srcList(s.evidence, 3) + "</div></div>";
    }).join("");
  }

  /* ---------------- map ---------------- */
  function mapView() {
    var bm = D.basemap, svg = $("#mapsvg");
    var proj = d3.geoConicEqualArea().parallels(bm.parallels).rotate(bm.rotate).center([0, 0]).scale(bm.scale).translate(bm.translate);
    var ns = "http://www.w3.org/2000/svg";
    var g0 = document.createElementNS(ns, "g");
    bm.land.forEach(function (l) { var p = document.createElementNS(ns, "path"); p.setAttribute("d", l.d); p.setAttribute("class", "land"); g0.appendChild(p); });
    var st = document.createElementNS(ns, "path"); st.setAttribute("d", bm.states); st.setAttribute("class", "states"); g0.appendChild(st);
    svg.appendChild(g0);
    var gp = document.createElementNS(ns, "g"); svg.appendChild(gp);
    var all = D["map-events"].events.slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    var off = [];
    // 同城多点用向日葵排布散开
    var slot = {};
    all.forEach(function (e) {
      e._ann = !!e.announced_only;
      var xy = proj([e.lon, e.lat]);
      if (!xy || xy[0] < 0 || xy[0] > bm.w || xy[1] < 0 || xy[1] > bm.h) { off.push(e); e._xy = null; return; }
      var k = e.lat + "," + e.lon; var i = slot[k] = (slot[k] || 0) + 1; i -= 1;
      var r = 3.6 * Math.sqrt(i), a = i * 2.39996;
      e._xy = [xy[0] + r * Math.cos(a), xy[1] + r * Math.sin(a)];
    });
    $("#offmap").textContent = off.length ? "地图范围外 " + off.length + " 个：" + off.map(function (e) { return e.date + " " + e.city + "（" + (TYPE[e.type] || e.type) + "）"; }).join("；") + "。" : "";
    $("#mapNotes").innerHTML = (D.daily.map || []).map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("");
    var PM = D.manifest.pending || {};
    $("#offmap").insertAdjacentHTML("beforebegin", '<p class="pend">另有待核实：行动 ' + (PM.map_action || 0) + " 场（其中 " + (PM.map_action_announced || 0) + " 场只有主办方预告），仇恨事件 " + (PM.map_hate || 0) + " 起。核实后上图。</p>");

    var last = D["map-events"].as_of, d0 = dayNum(START), d1 = dayNum(last);
    var r = $("#fDay"); r.max = d1 - d0; r.value = d1 - d0;
    var sel = null;
    function info(e) {
      sel = e;
      $("#mapInfo").innerHTML = "<h4>" + esc(e.title_zh) + '</h4><p class="small">' + vb(e.verification) + " " + esc(e.date) + " · " + esc(e.city) + (e.region ? "，" + esc(e.region) : "") + ' · <span class="tag ' + (e.side === "hate" ? "hate" : "act") + '">' + esc(TYPE[e.type] || e.type) + "</span>" + (e._ann ? ' <span class="tag">主办方预告</span>' : "") + (e.baseline ? ' <span class="tag">基线</span>' : "") + "</p>" + (e.scale ? "<p>规模：" + esc(e.scale) + "</p>" : "") + (e.notes ? '<p class="small">' + esc(e.notes) + "</p>" : "") + '<p class="small">来源：' + srcList(e.sources) + "</p>";
      draw();
    }
    function visible() {
      var day = d0 + (+r.value), mode = $("#fMode").value;
      return all.filter(function (e) {
        if (e.side === "hate" && !$("#fHate").checked) return false;
        if (e.side === "action" && !$("#fAct").checked) return false;
        if ($("#fVer").checked && e.verification !== "A") return false;
        if (e.baseline) return $("#fBase").checked;
        var n = dayNum(e.date);
        if (mode === "cum") return n <= day;
        if (mode === "day") return n === day;
        return n <= day && n > day - 7;
      });
    }
    function draw() {
      var v = visible(), html = "";
      $("#fDayOut").textContent = numDay(d0 + (+r.value));
      v.forEach(function (e) {
        if (!e._xy) return;
        var c = e.side === "hate" ? "hate" : (e._ann ? "action ann" : "action");
        if (e.baseline) c += " base";
        if (sel === e) c += " sel";
        html += '<circle data-id="' + esc(e.id) + '" class="' + c + '" cx="' + e._xy[0].toFixed(1) + '" cy="' + e._xy[1].toFixed(1) + '" r="' + (e.side === "hate" ? 5.5 : 4.2) + '"><title>' + esc(e.date + " " + e.city + " " + e.title_zh) + "</title></circle>";
      });
      gp.innerHTML = html;
      var h = v.filter(function (e) { return e.side === "hate"; }).length;
      $("#mapCount").innerHTML = '<span class="dot hate"></span> ' + h + ' &nbsp; <span class="dot act"></span> ' + (v.length - h);
    }
    var byId = {}; all.forEach(function (e) { byId[e.id] = e; });
    gp.addEventListener("click", function (ev) { var id = ev.target.getAttribute && ev.target.getAttribute("data-id"); if (id) info(byId[id]); });
    ["#fHate", "#fAct", "#fBase", "#fVer", "#fMode"].forEach(function (s) { $(s).addEventListener("change", draw); });
    r.addEventListener("input", draw);
    var timer = null;
    $("#play").addEventListener("click", function () {
      if (timer) { clearInterval(timer); timer = null; this.textContent = "播放"; return; }
      this.textContent = "暂停"; if (+r.value >= +r.max) r.value = 0;
      var b = this;
      timer = setInterval(function () { r.value = +r.value + 1; draw(); if (+r.value >= +r.max) { clearInterval(timer); timer = null; b.textContent = "播放"; } }, 450);
    });
    draw();

    // weekly chart
    var cur = all.filter(function (e) { return !e.baseline; }), weeks = {};
    cur.forEach(function (e) { var w = weekStart(e.date); weeks[w] = weeks[w] || { h: 0, a: 0 }; weeks[w][e.side === "hate" ? "h" : "a"]++; });
    var wk = Object.keys(weeks).sort(), mx = Math.max.apply(null, wk.map(function (w) { return Math.max(weeks[w].h, weeks[w].a); }).concat([1]));
    var W = 520, H = 220, bw = (W - 40) / wk.length, s = "";
    wk.forEach(function (w, i) {
      var x = 30 + i * bw, hh = weeks[w].h / mx * (H - 50), ah = weeks[w].a / mx * (H - 50);
      s += '<rect x="' + (x + 4) + '" y="' + (H - 30 - hh) + '" width="' + (bw / 2 - 6) + '" height="' + hh + '" fill="var(--red)"/>';
      s += '<rect x="' + (x + bw / 2) + '" y="' + (H - 30 - ah) + '" width="' + (bw / 2 - 6) + '" height="' + ah + '" fill="var(--blue)"/>';
      s += '<text x="' + (x + 4) + '" y="' + (H - 32 - hh) + '">' + weeks[w].h + '</text><text x="' + (x + bw / 2) + '" y="' + (H - 32 - ah) + '">' + weeks[w].a + "</text>";
      s += '<text x="' + (x + 4) + '" y="' + (H - 12) + '">' + md(w) + " 起</text>";
    });
    $("#weekChart").innerHTML = '<div class="chart"><svg viewBox="0 0 ' + W + " " + H + '">' + s + '</svg></div><p class="small mute">红：已核实的仇恨事件；蓝：已核实的社区行动。按周一起算。</p>';
    var cities = {};
    cur.forEach(function (e) { var k = e.city + (e.region ? "，" + e.region : ""); cities[k] = cities[k] || { h: 0, a: 0 }; cities[k][e.side === "hate" ? "h" : "a"]++; });
    var ck = Object.keys(cities).sort(function (a, b) { return (cities[b].h * 3 + cities[b].a) - (cities[a].h * 3 + cities[a].a); }).slice(0, 15);
    $("#cityTable").innerHTML = '<tr><th>城市</th><th class="num">仇恨</th><th class="num">行动</th></tr>' + ck.map(function (k) { return "<tr><td>" + esc(k) + '</td><td class="num">' + cities[k].h + '</td><td class="num">' + cities[k].a + "</td></tr>"; }).join("");
    // table
    function table() {
      var q = $("#mapQ").value.trim().toLowerCase();
      var rows = all.slice().reverse().filter(function (e) { return !q || (e.title_zh + e.city + (TYPE[e.type] || "") + e.region + (e.notes || "")).toLowerCase().indexOf(q) >= 0; });
      $("#mapListCount").textContent = rows.length + " 条";
      $("#mapTable").innerHTML = "<tr><th>日期</th><th>一方</th><th>类型</th><th>城市</th><th>事件</th><th>等级</th><th>来源</th></tr>" + rows.map(function (e) {
        return "<tr><td>" + esc(e.date) + '</td><td><span class="tag ' + (e.side === "hate" ? "hate" : "act") + '">' + (e.side === "hate" ? "仇恨" : "行动") + "</span></td><td>" + esc(TYPE[e.type] || e.type) + (e.baseline ? "（基线）" : "") + "</td><td>" + esc(e.city) + "</td><td>" + esc(e.title_zh) + (e._ann ? "（主办方预告）" : "") + "</td><td>" + vb(e.verification) + '</td><td class="small">' + srcList(e.sources, 2) + "</td></tr>";
      }).join("");
    }
    $("#mapQ").addEventListener("input", table); table();
  }

  /* ---------------- rhetoric ---------------- */
  function spark(vals, w, h) {
    var mx = Math.max.apply(null, vals.concat([1])), bw = w / vals.length, s = "";
    vals.forEach(function (v, i) { var bh = v / mx * (h - 2); s += '<rect x="' + (i * bw + 1) + '" y="' + (h - bh) + '" width="' + (bw - 2) + '" height="' + bh + '" fill="var(--red)"/>'; });
    return '<svg class="spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' + s + "</svg>";
  }
  function rhetoric() {
    var R = D.rhetoric, E = R.entries, P = R.phrases, pmap = {};
    P.forEach(function (p) { pmap[p.id] = p; });
    $("#rhNotes").innerHTML = (D.daily.rhetoric || []).map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("");
    var cur = E.filter(function (e) { return e.date >= START; });
    var cnt = function (f) { return cur.filter(f).length; };
    var PEND = R.pending_by_phrase_week || {}, ptot = function (id) { var t = 0; for (var k in PEND[id] || {}) t += PEND[id][k]; return t; };
    var pall = 0; P.forEach(function (p) { pall += ptot(p.id); });
    $("#rhKpis").innerHTML = kpi(cur.length, "条已核实（11-25 之后）") + kpi(pall, "条待核实线索（只计数）") + kpi(P.length, "种说法") + kpi(cnt(function (e) { return e.channel === "offline"; }), "条已核实的线下当面") + kpi(cnt(function (e) { return e.act_level >= 2; }), "条伴随动手") + kpi(cnt(function (e) { return e.speaker === "adult"; }), "条确认是成年人") + kpi(cnt(function (e) { return e.speaker === "minor"; }), "条确认是未成年人");
    var weeks = {}; cur.forEach(function (e) { weeks[weekStart(e.date.length === 7 ? e.date + "-01" : e.date)] = 1; });
    var wk = Object.keys(weeks).sort();
    var grid = {}; cur.forEach(function (e) { var w = weekStart(e.date.length === 7 ? e.date + "-01" : e.date); grid[e.phrase_id] = grid[e.phrase_id] || {}; grid[e.phrase_id][w] = (grid[e.phrase_id][w] || 0) + 1; });
    var base = E.filter(function (e) { return e.date < START; });
    var pids = P.map(function (p) { return p.id; }).sort(function (a, b) { var s = function (id) { var t = 0; for (var k in grid[id] || {}) t += grid[id][k]; return t * 1000 + ptot(id); }; return s(b) - s(a); });
    var maxc = 1; pids.forEach(function (id) { wk.forEach(function (w) { maxc = Math.max(maxc, (grid[id] || {})[w] || 0); }); });
    $("#rhHeat").innerHTML = "<tr><th>说法</th>" + wk.map(function (w) { return '<th class="num">' + md(w) + " 周</th>"; }).join("") + '<th class="num">已核实合计</th><th class="num">待核实线索</th><th class="num">梁案前基线</th></tr>' + pids.map(function (id) {
      var tot = 0, cells = wk.map(function (w) { var v = (grid[id] || {})[w] || 0; tot += v; var a = v / maxc; return '<td class="num' + (v ? "" : " c0") + '" style="background:rgba(200,35,26,' + (a * 0.55).toFixed(2) + ')">' + v + "</td>"; }).join("");
      var b = base.filter(function (e) { return e.phrase_id === id; }).length;
      return "<tr><td>" + esc(id) + " " + esc(pmap[id].phrase) + "</td>" + cells + '<td class="num"><b>' + tot + '</b></td><td class="num mute">' + (ptot(id) || "") + '</td><td class="num">' + (b || "") + "</td></tr>";
    }).join("");
    $("#rhPhrases").innerHTML = pids.map(function (id) {
      var p = pmap[id], vals = wk.map(function (w) { return (grid[id] || {})[w] || 0; });
      return '<div class="card"><h4>' + esc(p.phrase) + '</h4><div class="meta">' + esc(id) + " · 首见 " + esc(p.first_seen || "不详") + " · " + vb(p.verification) + " · 已核实 " + vals.reduce(function (a, b) { return a + b; }, 0) + " 条 · 待核实线索 " + ptot(id) + " 条</div>" + spark(vals, 180, 30) + "<p><b>意思：</b>" + esc(p.meaning_zh) + "</p>" + (p.origin_zh ? "<p><b>来源：</b>" + esc(p.origin_zh) + "</p>" : "") + (p.risk_zh ? "<p><b>为什么危险：</b>" + esc(p.risk_zh) + "</p>" : "") + (p.variants && p.variants.length ? '<p class="meta">变体：' + esc(p.variants.slice(0, 8).join(" / ")) + "</p>" : "") + "</div>";
    }).join("");
    var THREAT = { "PH-01": 1, "PH-03": 1, "PH-04": 1, "PH-05": 1, "PH-06": 1, "PH-13": 1, "PH-15": 1, "PH-19": 1, "PH-11": 1, "PH-12": 1 };
    var offE = E.filter(function (e) { return e.channel === "offline" && (THREAT[e.phrase_id] || e.act_level >= 1) && e.phrase_id !== "PH-02" && e.phrase_id !== "PH-18"; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    $("#rhOffline").innerHTML = offE.map(function (e) {
      return '<li><span class="d">' + esc(e.date) + "</span> " + vb(e.verification) + ' <span class="lvbadge l' + (e.act_level || 0) + '">行为 ' + (e.act_level || 0) + "</span> " + esc(e.city || "") + (e.date < START ? "（梁案前基线）" : "") + "<br>" + (e.excerpt ? "「" + esc(e.excerpt) + "」" : '<span class="mute">（原话不公开）</span>') + " · " + esc(pmap[e.phrase_id] ? pmap[e.phrase_id].phrase : e.phrase_id) + " · 说话人：" + esc(SPK[e.speaker] || e.speaker) + (e.speaker_code ? "（" + esc(e.speaker_code) + "）" : "") + (e.linked_act ? "<br>伴随行为：" + esc(e.linked_act) : "") + '<div class="src">' + srcList(e.sources, 3) + "</div></li>";
    }).join("");
    var plats = {}; E.forEach(function (e) { plats[e.platform] = 1; });
    $("#rhPlat").innerHTML += Object.keys(plats).sort().map(function (p) { return '<option value="' + esc(p) + '">' + esc(p) + "</option>"; }).join("");
    $("#rhP").innerHTML += pids.map(function (id) { return '<option value="' + esc(id) + '">' + esc(id + " " + pmap[id].phrase) + "</option>"; }).join("");
    var page = 0, PER = 50;
    function tbl() {
      var fp = $("#rhP").value, fl = $("#rhPlat").value, fc = $("#rhCh").value, fs = $("#rhSp").value, fv = $("#rhV").value, q = $("#rhQ").value.trim().toLowerCase();
      var rows = E.filter(function (e) {
        if (fp && e.phrase_id !== fp) return false; if (fl && e.platform !== fl) return false; if (fc && e.channel !== fc) return false; if (fs && e.speaker !== fs) return false;
        if (fv && e.verification !== fv) return false;
        if (q && ((e.excerpt || "") + (e.city || "") + (e.linked_act || "") + (e.notes || "")).toLowerCase().indexOf(q) < 0) return false;
        return true;
      }).sort(function (a, b) { return b.date.localeCompare(a.date); });
      var pages = Math.ceil(rows.length / PER); if (page >= pages) page = 0;
      $("#rhCount").textContent = rows.length + " 条";
      $("#rhTable").innerHTML = "<tr><th>日期</th><th>说法</th><th>原话（脱敏）</th><th>平台</th><th>线上/线下</th><th>说话人</th><th>证据</th><th>伴随行为</th><th>等级</th><th>来源</th></tr>" + rows.slice(page * PER, page * PER + PER).map(function (e) {
        return "<tr><td>" + esc(e.date) + "</td><td>" + esc(e.phrase_id) + "</td><td>" + (e.excerpt ? esc(e.excerpt) : '<span class="mute">不公开</span>') + "</td><td>" + esc(e.platform) + "</td><td>" + esc(CH[e.channel] || e.channel) + (e.city ? "，" + esc(e.city) : "") + "</td><td>" + esc(SPK[e.speaker] || e.speaker) + (e.speaker_code ? " " + esc(e.speaker_code) : "") + "</td><td>" + esc(e.evidence) + "</td><td>" + esc(e.linked_act || "") + "</td><td>" + vb(e.verification) + '</td><td class="small">' + srcList(e.sources, 2) + "</td></tr>";
      }).join("");
      var pg = ""; for (var i = 0; i < pages; i++) pg += '<button type="button" data-p="' + i + '"' + (i === page ? ' aria-current="page"' : "") + ">" + (i + 1) + "</button>";
      $("#rhPager").innerHTML = pages > 1 ? pg : "";
    }
    $("#rhPager").addEventListener("click", function (e) { var p = e.target.getAttribute("data-p"); if (p != null) { page = +p; tbl(); } });
    ["#rhP", "#rhPlat", "#rhCh", "#rhSp", "#rhV"].forEach(function (s) { $(s).addEventListener("change", function () { page = 0; tbl(); }); });
    $("#rhQ").addEventListener("input", function () { page = 0; tbl(); });
    tbl();
  }

  /* ---------------- opinion ---------------- */
  function stack(o, n) {
    n = n || (o.support + o.hostile + o.neutral + (o.other || 0)) || 1;
    var seg = function (v, c) { return v ? '<i class="' + c + '" style="width:' + (v / n * 100).toFixed(1) + '%" title="' + v + '"></i>' : ""; };
    return '<div class="stack">' + seg(o.support, "sup") + seg(o.hostile, "hos") + seg(o.neutral, "neu") + seg(o.other || 0, "oth") + "</div>";
  }
  function opinion() {
    var S = D.sentiment, A = S.assessment_zh || {};
    $("#opAssess").innerHTML = (A.severity_zh ? "<p><b>" + esc(A.severity_zh) + "</b></p>" : "") + (A.now_vs_week1 ? "<p>" + esc(A.now_vs_week1) + "</p>" : "") + (A.next_triggers ? '<p class="small">接下来可能再次升温：' + esc(A.next_triggers.join("；")) + "</p>" : "");
    $("#opNotes").innerHTML = (D.daily.opinion || []).map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("");
    var zh = S.volume.filter(function (v) { return v.metric === "x_posts_query_zh"; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    if (zh.length) {
      $("#volNote").textContent = zh[0].notes || "";
      var W = 760, H = 200, mx = Math.max.apply(null, zh.map(function (v) { return v.value; })), a0 = dayNum(zh[0].date), a1 = dayNum(zh[zh.length - 1].date) || a0 + 1;
      var X = function (d) { return 40 + (dayNum(d) - a0) / Math.max(1, a1 - a0) * (W - 60); }, Y = function (v) { return H - 30 - v / mx * (H - 50); };
      var path = zh.map(function (v, i) { return (i ? "L" : "M") + X(v.date).toFixed(1) + " " + Y(v.value).toFixed(1); }).join("");
      var s = '<path d="' + path + '" fill="none" stroke="var(--red)" stroke-width="2.5"/>';
      zh.forEach(function (v) { s += '<circle cx="' + X(v.date) + '" cy="' + Y(v.value) + '" r="3" fill="var(--red)"/><text x="' + (X(v.date) - 8) + '" y="' + (Y(v.value) - 7) + '">' + v.value + '</text><text x="' + (X(v.date) - 10) + '" y="' + (H - 10) + '">' + md(v.date) + "</text>"; });
      $("#volChart").innerHTML = '<div class="chart"><svg viewBox="0 0 ' + W + " " + H + '">' + s + "</svg></div>";
    }
    var MET = { x_posts_query_video: "X 视频相关查询条数", x_posts_query_meme: "X 梗图相关查询条数", x_posts_query_zh: "X 中文查询条数", xhs_hot_notes: "小红书高赞笔记数", news_articles_found: "本站读到的新闻篇数（每周）", views: "单条浏览量", cn_platform_topics: "中文平台话题数", fundraising_usd: "善款（美元）", reddit_comments_pool: "Reddit 评论池", tiktok_comments_pool: "TikTok 评论池", instagram_comments_pool: "Instagram 评论池", threads_comments_pool: "Threads 评论池" };
    var other = S.volume.filter(function (v) { return v.metric !== "x_posts_query_zh"; }).sort(function (a, b) { return (a.metric + a.date).localeCompare(b.metric + b.date); });
    $("#volTable").innerHTML = "<tr><th>日期</th><th>指标</th><th class=num>数值</th><th>说明</th><th>等级</th></tr>" + other.map(function (v) { return "<tr><td>" + esc(v.date) + "</td><td>" + esc(MET[v.metric] || v.metric) + '</td><td class="num">' + esc(Number(v.value).toLocaleString("zh-CN")) + '</td><td class="small">' + esc(v.notes || "") + "</td><td>" + vb(v.verification) + "</td></tr>"; }).join("");
    var ser = S.series.slice().sort(function (a, b) { return (a.platform + a.week).localeCompare(b.platform + b.week); });
    $("#opSeries").innerHTML = "<tr><th>平台</th><th>周</th><th>样本</th><th class=num>条数</th><th>立场分布</th><th class=num>支持</th><th class=num>敌意</th><th class=num>中性</th><th class=num>其他</th><th>说明</th></tr>" + ser.map(function (r) { return "<tr><td>" + esc(r.platform) + "</td><td>" + esc(md(r.start)) + " 起</td><td>" + esc(r.sample_id) + '</td><td class="num">' + r.n + "</td><td>" + stack(r) + '</td><td class="num">' + r.support + '</td><td class="num">' + r.hostile + '</td><td class="num">' + r.neutral + '</td><td class="num">' + (r.other || 0) + '</td><td class="small">' + esc(r.volume_note || "") + "</td></tr>"; }).join("");
    $("#opAgg").innerHTML = "<tr><th>样本</th><th>平台</th><th class=num>条数</th><th>立场分布</th><th>说明</th></tr>" + (S.aggregates || []).map(function (a) { var s = a.stance_rollup || {}; return "<tr><td>" + esc(a.sample_id) + "</td><td>" + esc(a.platform) + '</td><td class="num">' + a.n + "</td><td>" + stack({ support: s.support || 0, hostile: s.hostile || 0, neutral: s.neutral || 0, other: s.other || 0 }) + '<div class="small mute">支持 ' + (s.support || 0) + "，敌意 " + (s.hostile || 0) + "，中性 " + (s.neutral || 0) + "，其他 " + (s.other || 0) + (s.unclassified ? "，未归类 " + s.unclassified : "") + '</div></td><td class="small">' + esc(a.note || "") + "</td></tr>"; }).join("");
    var SIDE = { support: "支持受害者、要求追责", hostile: "敌意或为施害者开脱", mixed: "立场混合" };
    var apart = function (v) { return /中国政府|government_media_cn/.test(v.actor_type || "") || /被告的辩护律师/.test(v.name); };
    var vcard = function (v) { var u = safeUrl(v.url); return '<div class="voice"><b>' + esc(v.name) + "</b> " + vb(v.verification) + '<div class="small mute">' + esc(v.platform || "") + " · " + esc(v.date || "") + "</div>" + esc(v.summary_zh) + (u ? ' <a class="small" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">来源</a>' : "") + "</div>"; };
    $("#opVoices").innerHTML = ["support", "hostile", "mixed"].map(function (sd) {
      return "<div><h4>" + SIDE[sd] + "</h4>" + S.voices.filter(function (v) { return v.side === sd && !apart(v); }).map(vcard).join("") + "</div>";
    }).join("") + '<div><h4>单列</h4><p class="small mute">中国政府和中国官方媒体的表态单列，不和华人社区的声音混在一起；本案辩护律师是在做职业辩护，也单列，不算作立场。</p>' + S.voices.filter(apart).map(vcard).join("") + "</div>";
    var TS = { support: "支持一方", hostile: "敌意一方", neutral: "中性", other: "其他" };
    $("#opThemes").innerHTML = ["support", "hostile", "other", "neutral"].map(function (sd) {
      var t = S.themes.filter(function (x) { return x.side === sd; }); if (!t.length) return "";
      return "<div><h4>" + TS[sd] + '</h4><ul class="points">' + t.map(function (x) { return "<li><b>" + esc(x.theme_zh) + "</b> " + vb(x.verification) + '<br><span class="small">' + esc(x.share_note || "") + "</span></li>"; }).join("") + "</ul></div>";
    }).join("");
    $("#opMethod").textContent = S.method.summary_zh;
    $("#opSamples").innerHTML = "<tr><th>样本</th><th>平台</th><th>时间窗</th><th class=num>条数</th><th>怎么抽</th><th>偏差</th></tr>" + S.method.samples.map(function (s) { return "<tr><td>" + esc(s.id) + "</td><td>" + esc(s.platform) + "</td><td>" + esc(s.window) + '</td><td class="num">' + esc(s.n) + '</td><td class="small">' + esc(s.how) + '</td><td class="small">' + esc(s.bias_zh || "") + "</td></tr>"; }).join("");
  }

  /* ---------------- case ---------------- */
  function caseView() {
    var L = D.liang;
    $("#caseSummary").textContent = L.summary_zh;
    $("#defs").innerHTML = L.defendants.map(function (d) {
      var n = d.next_date ? daysUntil(d.next_date) : null;
      return '<div class="card"><h4>' + esc(d.code) + '</h4><div class="meta">' + esc(d.age_zh) + "</div><p><b>法院：</b>" + esc(d.court_zh) + "</p><p><b>罪名：</b>" + esc(d.charges_zh) + "</p><p><b>仇恨罪：</b>" + esc(d.hate_crime_status_zh) + "</p><p><b>羁押或安置：</b>" + esc(d.custody_zh) + "</p>" + (d.next_date ? "<p><b>下次：</b>" + esc(d.next_date) + (d.next_time ? " " + esc(d.next_time) + " 美东" : "（钟点未公布）") + (n != null && n >= 0 ? "，还有 " + n + " 天" : "") + (d.next_time_note ? '<br><span class="meta">' + esc(d.next_time_note) + "</span>" : "") + "</p>" : "") + '<p class="meta">' + srcList(d.sources, 4) + "</p></div>";
    }).join("");
    $("#dates").innerHTML = upcoming().map(function (d) {
      var n = daysUntil(d.date);
      return '<li class="' + esc(d.status) + '"><div class="dd">' + esc(d.date) + "<small>" + (d.time ? esc(d.time) + " 美东 · " : "") + (n === 0 ? "今天" : n + " 天后") + (d.status === "tentative" ? " · 待定" : "") + "</small></div><div>" + esc(d.title_zh) + '<div class="small mute">' + esc(d.who || "") + "　" + srcList(d.sources, 2) + "</div></div></li>";
    }).join("");
    $("#fund").innerHTML = '<ul class="points small">' + (L.fundraiser || []).map(function (f) { return "<li>" + esc(f.date) + "：约 " + esc(Number(f.amount_usd).toLocaleString("en-US")) + " 美元 " + vb(f.verification) + (f.note_zh ? "，" + esc(f.note_zh) : "") + "</li>"; }).join("") + "</ul>";
    $("#asks").innerHTML = "<tr><th>诉求</th><th>谁在提</th><th>进展</th></tr>" + (L.asks || []).map(function (a) { return "<tr><td>" + esc(a.ask_zh) + '</td><td class="small">' + esc(a.who) + '</td><td class="small">' + esc(a.status_zh) + "</td></tr>"; }).join("");
    $("#bills").innerHTML = "<tr><th>法案</th><th>内容</th><th>提出人</th><th>状态</th><th>下一步</th><th>等级</th></tr>" + L.bills.map(function (b) { var u = safeUrl(b.url); return "<tr><td><b>" + esc(b.jurisdiction) + " " + esc(b.number) + "</b>" + (u ? '<br><a class="small" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">官方页面</a>' : "") + '</td><td class="small">' + esc(b.title_zh) + '</td><td class="small">' + esc(b.sponsor_zh || "") + '</td><td class="small">' + esc(b.status_zh) + (b.status_date ? "（" + esc(b.status_date) + "）" : "") + '</td><td class="small">' + esc(b.next_zh || "") + "</td><td>" + vb(b.verification) + "</td></tr>"; }).join("");
    var types = {}; L.timeline.forEach(function (t) { types[t.type] = 1; });
    $("#tlType").innerHTML += Object.keys(types).map(function (t) { return '<option value="' + esc(t) + '">' + esc(TLTYPE[t] || t) + "</option>"; }).join("");
    function tl() {
      var f = $("#tlType").value;
      $("#timeline").innerHTML = L.timeline.filter(function (t) { return !f || t.type === f; }).sort(function (a, b) { return (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")); }).map(function (t) {
        return '<li class="' + esc(t.type) + '"><span class="d">' + esc(t.date) + (t.time ? " " + esc(t.time) : "") + "</span> " + vb(t.verification) + ' <span class="tag">' + esc(TLTYPE[t.type] || t.type) + "</span><br>" + esc(t.event_zh) + (t.notes ? '<div class="small mute">' + esc(t.notes) + "</div>" : "") + '<div class="src">' + srcList(t.sources, 3) + "</div></li>";
      }).join("");
    }
    $("#tlType").addEventListener("change", tl); tl();
  }

  function dataView() {
    var m = D.manifest;
    var dl = [["rhetoric.json", "言论扩散（JSON）"], ["csv/rhetoric.csv", "言论扩散（CSV）"], ["map-events.json", "两军对垒地图事件（JSON）"], ["csv/map-events.csv", "地图事件（CSV）"], ["sentiment.json", "舆情抽样（JSON）"], ["csv/sentiment-series.csv", "舆情每周抽样（CSV）"], ["liang.json", "梁案追踪（JSON）"], ["csv/liang-timeline.csv", "梁案时间线（CSV）"], ["csv/liang-dates.csv", "庭期和关键日期（CSV）"], ["manifest.json", "版本清单"]];
    $("#downloads").innerHTML = dl.map(function (x) { return '<li><a href="data/' + x[0] + '" download>' + x[1] + "</a></li>"; }).join("");
    $("#lic").textContent = m.license ? " 许可：" + m.license + "。" : " 数据许可方式还在确定，在此之前请注明出处和数据日期后引用。";
    $("#cite").textContent = "亚裔挺身学院（Asians Stand Up）追踪中心，数据截至 " + m.as_of + "。https://tangerinesmile.github.io/asians-stand-up/tracker/\nAsians Stand Up Tracker, data as of " + m.as_of + ". https://tangerinesmile.github.io/asians-stand-up/tracker/";
  }
})();

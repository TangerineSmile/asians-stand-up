/* 亚裔挺身学院 · 追踪中心。页面只读 data/ 下的 JSON，不连任何第三方服务。 */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var ZH = document.documentElement.lang.indexOf("zh") === 0, say = function (z, e) { return ZH ? z : e; };
  var SEP = say("；", "; "), COMMA = say("，", ", "), COLON = say("：", ": ");
  var paren = function (s) { return ZH ? "（" + s + "）" : " (" + s + ")"; };
  var plural = function (n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); };
  var esc = function (s) { return s == null ? "" : String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var safeUrl = function (u) { return u && /^https?:\/\//i.test(u) ? u : null; };
  var vb = function (v) { return v ? '<b class="vb ' + esc(v) + '" title="' + say("核实等级 ", "Evidence grade ") + esc(v) + '">' + esc(v) + "</b>" : ""; };
  // 数据是给研究者用的，里面有内部文件名和 AI 助手的代号。显示时换成读者看得懂的话；下载的数据保持原样。
  var OURS = say("本站整理的记录，还没有公开链接", "our own notes, no public link yet");
  function tidy(o, key) {
    if (typeof o === "string") {
      if (/^https?:/i.test(o)) return o;
      if (key === "title" && /本地文件|项目 Drive|Drive：|\.md\b|本线程|Grok X/.test(o)) return OURS;
      if (!ZH) return o;
      return o.replace(/（?lane[\w_]*[^）；，。]*）/g, "").replace(/[\w\-\/]*(archive|research|notes)\/[\w\-]+\.md/g, "内部记录").replace(/（?(来源取自|来自) ?Drive[^）。；，]*(（[^）]*）)?(和 batch8（[^）]*）)?[，。；]?/g, "").replace(/Drive ?\d+ ?号文件/g, "内部记录").replace(/(Ethan's )?(Muse|Grok|Gemini|憨憨|Claude)( ?线 ?\d?)? ?/g, "AI 助手").replace(/AI 助手(\/| 和 ?|、)AI 助手/g, "AI 助手").replace(/lane[\w]+( ?[与和、] ?lane[\w]+)*/g, "内部记录").replace(/本线程/g, "我们").replace(/本库/g, "本站");
    }
    if (Array.isArray(o)) return o.map(function (v) { return tidy(v, key); });
    if (o && typeof o === "object") { Object.keys(o).forEach(function (k) { o[k] = tidy(o[k], k); }); }
    return o;
  }
  var srcList = function (arr, max) {
    if (!arr || !arr.length) return "";
    // 有公开链接的时候，不列读者打不开的内部记录
    var pub = arr.filter(function (s) { return safeUrl(s.url); });
    return (pub.length ? pub : arr.slice(0, 1)).slice(0, max || 8).map(function (s) {
      if (!pub.length && s.title === OURS) return esc(OURS);
      var u = safeUrl(s.url), t = esc((!ZH && s.title_en) || s.title || say("来源", "Source")) + (s.date ? paren(esc(s.date)) : "");
      return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + t + "</a>" : t;
    }).join(SEP);
  };
  var TLTYPE = !ZH ? { incident: "Attack", police: "Police", court: "Court", official: "Officials", community: "Community", media: "Media", legislation: "Legislation" } : { incident: "案发", police: "警方", court: "法院", official: "官方", community: "社区", media: "媒体", legislation: "立法" };
  var SPK = !ZH ? { adult: "adult", minor: "minor", unknown: "unknown" } : { adult: "成年人", minor: "未成年人", unknown: "不明" };
  var CH = !ZH ? { online: "Online", offline: "In person" } : { online: "线上", offline: "线下" };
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

  var D = {}, DATA_BASE = document.body.dataset.dataBase || "data/";
  var files = ["daily", "liang", "map-events", "rhetoric", "sentiment", "basemap", "manifest", "duel", "duel-extra", "official", "landmarks", "day-notes", "voices"];
  Promise.all(files.map(function (f) { return fetch(DATA_BASE + f + ".json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); }))
    .then(function (a) { files.forEach(function (f, i) { D[f] = /^(liang|map-events|rhetoric|sentiment)$/.test(f) ? tidy(a[i]) : a[i]; }); init(); })
    .catch(function (e) { if ($("#statusbar")) $("#statusbar").textContent = say("数据载入失败（" + e.message + "），请稍后刷新。", "The data did not load (" + e.message + "). Please refresh in a moment."); });

  var BOARD, VIEWS = ["board", "case", "talk", "data"];
  // 老链接还能用：#map、#today、#rhetoric 等都转到合并后的栏目
  var OLD = { today: ["board", "today"], map: ["board", "map"], liang: ["case"], opinion: ["talk"], rhetoric: ["talk"], debate: ["talk"], track: ["board"], cases: ["board", "cases"], momentum: ["board", "momentum"], rounds: ["board", "rounds"], join: ["board", "join"], discuss: ["talk", "discuss"], soonb: ["board", "soonb"] };

  function init() {
    if ($("#statusbar")) status();
    BOARD = window.Board(D, { esc: esc, upcoming: upcoming, daysUntil: daysUntil, siteRoot: document.body.dataset.siteRoot || "../", mediaBase: document.body.dataset.mediaBase || (ZH ? "../assets/media/" : "../../assets/media/") });
    if ($("#signals")) signals();
    if ($("#rhNotes") && $("#rhTable")) { rhetoric(); } else if ($("#rhNotes")) {
      var r = D.rhetoric || {}, rn = ZH ? (r.notes_zh || (D.daily && D.daily.rhetoric) || []) : ((D.daily && D.daily.rhetoric_en) || []);
      $("#rhNotes").innerHTML = rn.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
      if ($("#rhOffline")) {
        var off = (r.entries || []).filter(function (e) { return e.channel === "offline" && (e.verification === "A" || e.verification === "B") && !e.context_only; });
        $("#rhOffline").innerHTML = off.slice(0, 8).map(function (e) { return "<li><b>" + esc(e.date) + "</b> <span>" + esc(e.city || e.location || "") + COLON + esc((ZH ? e.summary_zh : "") || e.excerpt || e.quote_masked || "") + "</span></li>"; }).join("");
      }
    }
    if ($("#opAssess")) opinion();
    if ($("#defs")) caseView();
    if ($("#downloads")) dataView();
    window.addEventListener("hashchange", route); route();
  }

  function route() {
    var views = document.querySelectorAll(".view");
    if (!views.length) {
      BOARD.show();
      var h0 = (location.hash || "").slice(1);
      var alias = { case: "step1", liang: "step1", cases: "step2", talk: "step2", rhetoric: "step2", data: "sources" };
      var target = document.getElementById(alias[h0] || h0);
      if (target) target.scrollIntoView();
      return;
    }
    var h = (location.hash || "#board").slice(1).split("/")[0], to = OLD[h], v = to ? to[0] : VIEWS.indexOf(h) < 0 ? "board" : h;
    views.forEach(function (x) { x.hidden = x.dataset.view !== v; });
    var tab = document.querySelector('#tabs a[href="#' + h + '"]') ? h : v;
    document.querySelectorAll("#tabs a").forEach(function (a) { if (a.getAttribute("href") === "#" + tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (v === "board") BOARD.show(h === "map" ? "map" : null, h === "cases" ? null : null);
    var el = to && to[1] && document.getElementById(to[1]);
    if (v === "board") phoneStep(el);
    if (el && !(phone.matches && el.matches("[data-step]"))) el.scrollIntoView(); else window.scrollTo(0, 0);
  }

  // 手机上一次只看一步：棋盘和局势、今天、接下来、落子、档案。电脑上整页铺开。
  var phone = window.matchMedia("(max-width:720px)"), STEPS = ZH ? [["map", "棋盘"], ["today", "今天"], ["soonb", "接下来"], ["join", "落子"], ["cases", "档案"]] : [["map", "Board"], ["today", "Today"], ["soonb", "Next"], ["join", "Act"], ["cases", "Record"]];
  var NEXT = ZH ? ["棋盘看完了，看今天的五件事", "今天的事懂了，看接下来的日子", "记住日子了，轮到我落子", "落好子了，翻翻事件档案", "回到棋盘"] : ["Next: five things to know today", "Next: dates coming up", "Next: what I can do", "Next: the full record", "Back to the board"];
  var DONE = {};
  function phoneStep(el) {
    var nav = $("#pstep"); if (!nav) return;
    var host = el && el.closest("[data-step]"), s = host ? host.dataset.step : "map", i = STEPS.map(function (x) { return x[0]; }).indexOf(s);
    DONE[s] = 1; document.body.dataset.step = s;
    document.querySelectorAll("[data-step]").forEach(function (x) { if (x !== document.body) x.classList.toggle("off", x.dataset.step !== s); });
    nav.innerHTML = STEPS.map(function (x, k) { return '<a href="#' + (x[0] === "map" ? "board" : x[0]) + '" class="' + (DONE[x[0]] ? "ok" : "") + '"' + (k === i ? ' aria-current="step"' : "") + "><i>" + (k + 1) + "</i>" + x[1] + "</a>"; }).join("");
    var n = STEPS[(i + 1) % STEPS.length][0]; $("#pnext").innerHTML = '<a class="btn gold" href="#' + (n === "map" ? "board" : n) + '">' + NEXT[i] + "</a>";
  }

  function upcoming() {
    var t = todayNY();
    return (D.liang.dates || []).filter(function (d) { return d.date >= t; }).sort(function (a, b) { return (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")); });
  }

  function status() {
    var m = D.manifest, up = upcoming(), crt = up.filter(function (d) { return /CRT|庭|court/i.test(d.id + d.title_zh); }), next = crt.filter(function (d) { return crt[0].date === d.date && d.time; })[0] || crt[0] || up[0], P = m.pending || {};
    var parts = [], nEv = D["map-events"].events.filter(function (e) { return !e.baseline; }).length, nP = (P.rhetoric || 0) + (P.map_hate || 0) + (P.map_action || 0);
    parts.push(say("数据截至 ", "Data as of ") + m.as_of, say("已核实言论 " + m.counts.rhetoric + " 条、事件 " + nEv + " 件", m.counts.rhetoric + " verified remarks, " + nEv + " verified events"), say("待核实线索 " + nP + " 条（只计数）", nP + " leads still unverified (counted only)"));
    if (next) parts.push(say("下一个庭期 ", "Next court date ") + next.date + (next.time ? " " + next.time + say(" 美东", " ET") : "") + say("，还有 " + daysUntil(next.date) + " 天", ", in " + plural(daysUntil(next.date), "day")));
    $("#statusbar").innerHTML = parts.map(function (p) { return "<span>" + esc(p) + "</span>"; }).join("");
    $("#footStamp").textContent = say("数据发布时间 " + m.published_at + "（UTC）。", "Data published " + m.published_at + " (UTC).");
  }

  function kpi(n, label) { return '<div class="kpi"><b>' + esc(n) + "</b><span>" + esc(label) + "</span></div>"; }

  function signals() {
    var order = { alert: 0, warning: 1, watch: 2 };
    var sig = (D.sentiment.signals || []).slice().sort(function (a, b) { return (order[a.level] - order[b.level]) || b.date.localeCompare(a.date); });
    var LV = !ZH ? { alert: "Alert", warning: "Warning", watch: "Watch" } : { alert: "警报", warning: "警告", watch: "观察" };
    $("#signals").innerHTML = sig.map(function (s) {
      return '<div class="sig ' + esc(s.level) + '"><div class="lv">' + esc(LV[s.level] || s.level) + COMMA + esc(s.date) + "</div><p>" + esc(s.signal_zh) + '</p><div class="small mute">' + srcList(s.evidence, 3) + "</div></div>";
    }).join("");
  }

  /* ---------------- rhetoric ---------------- */
  function spark(vals, w, h) {
    var mx = Math.max.apply(null, vals.concat([1])), bw = w / vals.length, s = "";
    vals.forEach(function (v, i) { var bh = v / mx * (h - 2); s += '<rect x="' + (i * bw + 1) + '" y="' + (h - bh) + '" width="' + (bw - 2) + '" height="' + bh + '" fill="var(--hos)"/>'; });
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
    $("#rhKpis").innerHTML = kpi(cur.length, say("条已核实（11-25 之后）", "verified since Nov 25")) + kpi(pall, say("条待核实线索（只计数）", "unverified leads (counted only)")) + kpi(P.length, say("种说法", "phrases tracked")) + kpi(cnt(function (e) { return e.channel === "offline"; }), say("条已核实的线下当面", "verified as said in person")) + kpi(cnt(function (e) { return e.act_level >= 2; }), say("条伴随动手", "came with physical violence")) + kpi(cnt(function (e) { return e.speaker === "adult"; }), say("条确认是成年人", "speakers confirmed as adults")) + kpi(cnt(function (e) { return e.speaker === "minor"; }), say("条确认是未成年人", "speakers confirmed as minors"));
    var weeks = {}; cur.forEach(function (e) { weeks[weekStart(e.date.length === 7 ? e.date + "-01" : e.date)] = 1; });
    var wk = Object.keys(weeks).sort();
    var grid = {}; cur.forEach(function (e) { var w = weekStart(e.date.length === 7 ? e.date + "-01" : e.date); grid[e.phrase_id] = grid[e.phrase_id] || {}; grid[e.phrase_id][w] = (grid[e.phrase_id][w] || 0) + 1; });
    var base = E.filter(function (e) { return e.date < START; });
    var pids = P.map(function (p) { return p.id; }).sort(function (a, b) { var s = function (id) { var t = 0; for (var k in grid[id] || {}) t += grid[id][k]; return t * 1000 + ptot(id); }; return s(b) - s(a); });
    var maxc = 1; pids.forEach(function (id) { wk.forEach(function (w) { maxc = Math.max(maxc, (grid[id] || {})[w] || 0); }); });
    $("#rhHeat").innerHTML = "<tr><th>" + say("说法", "Phrase") + "</th>" + wk.map(function (w) { return '<th class="num">' + say(md(w) + " 周", "Week of " + md(w)) + "</th>"; }).join("") + '<th class="num">' + say("已核实合计", "Verified total") + '</th><th class="num">' + say("待核实线索", "Unverified leads") + '</th><th class="num">' + say("梁案前基线", "Before the case") + "</th></tr>" + pids.map(function (id) {
      var tot = 0, cells = wk.map(function (w) { var v = (grid[id] || {})[w] || 0; tot += v; var a = v / maxc; return '<td class="num' + (v ? "" : " c0") + '" style="background:rgba(190,72,82,' + (a * 0.55).toFixed(2) + ')">' + v + "</td>"; }).join("");
      var b = base.filter(function (e) { return e.phrase_id === id; }).length;
      return "<tr><td>" + esc(id) + " " + esc(pmap[id].phrase) + "</td>" + cells + '<td class="num"><b>' + tot + '</b></td><td class="num mute">' + (ptot(id) || "") + '</td><td class="num">' + (b || "") + "</td></tr>";
    }).join("");
    $("#rhPhrases").innerHTML = pids.map(function (id) {
      var p = pmap[id], vals = wk.map(function (w) { return (grid[id] || {})[w] || 0; });
      return '<div class="card"><h4>' + esc(p.phrase) + '</h4><div class="meta">' + esc(id) + say("，首见 ", ", first seen ") + esc(p.first_seen || say("不详", "unknown")) + " " + vb(p.verification) + say(" 已核实 ", " Verified: ") + vals.reduce(function (a, b) { return a + b; }, 0) + say(" 条，待核实线索 ", ". Unverified leads: ") + ptot(id) + say(" 条", "") + "</div>" + spark(vals, 180, 30) + "<p><b>" + say("意思：", "What it means: ") + "</b>" + esc(p.meaning_zh) + "</p>" + (p.origin_zh ? "<p><b>" + say("来源：", "Where it comes from: ") + "</b>" + esc(p.origin_zh) + "</p>" : "") + (p.risk_zh ? "<p><b>" + say("为什么危险：", "Why it is dangerous: ") + "</b>" + esc(p.risk_zh) + "</p>" : "") + (p.variants && p.variants.length ? '<p class="meta">' + say("变体：", "Variants: ") + esc(p.variants.slice(0, 8).join(" / ")) + "</p>" : "") + "</div>";
    }).join("");
    var THREAT = { "PH-01": 1, "PH-03": 1, "PH-04": 1, "PH-05": 1, "PH-06": 1, "PH-13": 1, "PH-15": 1, "PH-19": 1, "PH-11": 1, "PH-12": 1 };
    var offE = E.filter(function (e) { return e.channel === "offline" && (THREAT[e.phrase_id] || e.act_level >= 1) && e.phrase_id !== "PH-02" && e.phrase_id !== "PH-18"; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    $("#rhOffline").innerHTML = offE.map(function (e) {
      return '<li><span class="d">' + esc(e.date) + "</span> " + vb(e.verification) + ' <span class="lvbadge l' + (e.act_level || 0) + '">' + say("行为 ", "Act level ") + (e.act_level || 0) + "</span> " + esc(e.city || "") + (e.date < START ? paren(say("梁案前基线", "before the case")) : "") + "<br>" + (e.excerpt ? say("「", "“") + esc(e.excerpt) + say("」", "”") : '<span class="mute">' + say("（原话不公开）", "(wording withheld)") + "</span>") + COMMA + esc(pmap[e.phrase_id] ? pmap[e.phrase_id].phrase : e.phrase_id) + COMMA + say("说话人：", "speaker: ") + esc(SPK[e.speaker] || e.speaker) + (e.speaker_code ? paren(esc(e.speaker_code)) : "") + (e.linked_act ? "<br>" + say("伴随行为：", "What came with it: ") + esc(e.linked_act) : "") + '<div class="src">' + srcList(e.sources, 3) + "</div></li>";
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
      $("#rhCount").textContent = say(rows.length + " 条", plural(rows.length, "entry", "entries"));
      $("#rhTable").innerHTML = "<tr><th>" + (ZH ? ["日期", "说法", "原话（脱敏）", "平台", "线上/线下", "说话人", "证据", "伴随行为", "等级", "来源"] : ["Date", "Phrase", "Wording (redacted)", "Platform", "Online or in person", "Speaker", "Evidence", "What came with it", "Grade", "Source"]).join("</th><th>") + "</th></tr>" + rows.slice(page * PER, page * PER + PER).map(function (e) {
        return "<tr><td>" + esc(e.date) + "</td><td>" + esc(e.phrase_id) + "</td><td>" + (e.excerpt ? esc(e.excerpt) : '<span class="mute">' + say("不公开", "withheld") + "</span>") + "</td><td>" + esc(e.platform) + "</td><td>" + esc(CH[e.channel] || e.channel) + (e.city ? COMMA + esc(e.city) : "") + "</td><td>" + esc(SPK[e.speaker] || e.speaker) + (e.speaker_code ? " " + esc(e.speaker_code) : "") + "</td><td>" + esc(e.evidence) + "</td><td>" + esc(e.linked_act || "") + "</td><td>" + vb(e.verification) + '</td><td class="small">' + srcList(e.sources, 2) + "</td></tr>";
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
    $("#opAssess").innerHTML = (A.severity_zh ? "<p><b>" + esc(A.severity_zh) + "</b></p>" : "") + (A.now_vs_week1 ? "<p>" + esc(A.now_vs_week1) + "</p>" : "") + (A.next_triggers ? '<p class="small">' + say("接下来可能再次升温：", "What could heat things up again: ") + esc(A.next_triggers.join(SEP)) + "</p>" : "");
    $("#opNotes").innerHTML = (D.daily.opinion || []).map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("");
    var zh = S.volume.filter(function (v) { return v.metric === "x_posts_query_zh"; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    if (zh.length) {
      $("#volNote").textContent = zh[0].notes || "";
      var W = 760, H = 200, mx = Math.max.apply(null, zh.map(function (v) { return v.value; })), a0 = dayNum(zh[0].date), a1 = dayNum(zh[zh.length - 1].date) || a0 + 1;
      var X = function (d) { return 40 + (dayNum(d) - a0) / Math.max(1, a1 - a0) * (W - 60); }, Y = function (v) { return H - 30 - v / mx * (H - 50); };
      var path = zh.map(function (v, i) { return (i ? "L" : "M") + X(v.date).toFixed(1) + " " + Y(v.value).toFixed(1); }).join("");
      var s = '<path d="' + path + '" fill="none" stroke="var(--hos)" stroke-width="2.5"/>';
      zh.forEach(function (v) { s += '<circle cx="' + X(v.date) + '" cy="' + Y(v.value) + '" r="3" fill="var(--hos)"/><text x="' + (X(v.date) - 8) + '" y="' + (Y(v.value) - 7) + '">' + v.value + '</text><text x="' + (X(v.date) - 10) + '" y="' + (H - 10) + '">' + md(v.date) + "</text>"; });
      $("#volChart").innerHTML = '<div class="chart"><svg viewBox="0 0 ' + W + " " + H + '">' + s + "</svg></div>";
    }
    var MET = !ZH ? { x_posts_query_video: "X posts matching the video search", x_posts_query_meme: "X posts matching the meme search", x_posts_query_zh: "X posts in Chinese", xhs_hot_notes: "Popular notes on Xiaohongshu (RedNote)", news_articles_found: "News stories we read (per week)", views: "Views on a single post", cn_platform_topics: "Topics on Chinese platforms", fundraising_usd: "Money raised (US$)", reddit_comments_pool: "Reddit comment pool", tiktok_comments_pool: "TikTok comment pool", instagram_comments_pool: "Instagram comment pool", threads_comments_pool: "Threads comment pool" } : { x_posts_query_video: "X 视频相关查询条数", x_posts_query_meme: "X 梗图相关查询条数", x_posts_query_zh: "X 中文查询条数", xhs_hot_notes: "小红书高赞笔记数", news_articles_found: "本站读到的新闻篇数（每周）", views: "单条浏览量", cn_platform_topics: "中文平台话题数", fundraising_usd: "善款（美元）", reddit_comments_pool: "Reddit 评论池", tiktok_comments_pool: "TikTok 评论池", instagram_comments_pool: "Instagram 评论池", threads_comments_pool: "Threads 评论池" };
    var other = S.volume.filter(function (v) { return v.metric !== "x_posts_query_zh"; }).sort(function (a, b) { return (a.metric + a.date).localeCompare(b.metric + b.date); });
    $("#volTable").innerHTML = say("<tr><th>日期</th><th>指标</th><th class=num>数值</th><th>说明</th><th>等级</th></tr>", "<tr><th>Date</th><th>Measure</th><th class=num>Value</th><th>Note</th><th>Grade</th></tr>") + other.map(function (v) { return "<tr><td>" + esc(v.date) + "</td><td>" + esc(MET[v.metric] || v.metric) + '</td><td class="num">' + esc(Number(v.value).toLocaleString("en-US")) + '</td><td class="small">' + esc(v.notes || "") + "</td><td>" + vb(v.verification) + "</td></tr>"; }).join("");
    var ser = S.series.slice().sort(function (a, b) { return (a.platform + a.week).localeCompare(b.platform + b.week); });
    $("#opSeries").innerHTML = say("<tr><th>平台</th><th>周</th><th>样本</th><th class=num>条数</th><th>立场分布</th><th class=num>支持</th><th class=num>敌意</th><th class=num>中性</th><th class=num>其他</th><th>说明</th></tr>", "<tr><th>Platform</th><th>Week</th><th>Sample</th><th class=num>Posts</th><th>Stance</th><th class=num>Support</th><th class=num>Hostile</th><th class=num>Neutral</th><th class=num>Other</th><th>Note</th></tr>") + ser.map(function (r) { return "<tr><td>" + esc(r.platform) + "</td><td>" + say(esc(md(r.start)) + " 起", "from " + esc(md(r.start))) + "</td><td>" + esc(r.sample_id) + '</td><td class="num">' + r.n + "</td><td>" + stack(r) + '</td><td class="num">' + r.support + '</td><td class="num">' + r.hostile + '</td><td class="num">' + r.neutral + '</td><td class="num">' + (r.other || 0) + '</td><td class="small">' + esc(r.volume_note || "") + "</td></tr>"; }).join("");
    $("#opAgg").innerHTML = say("<tr><th>样本</th><th>平台</th><th class=num>条数</th><th>立场分布</th><th>说明</th></tr>", "<tr><th>Sample</th><th>Platform</th><th class=num>Posts</th><th>Stance</th><th>Note</th></tr>") + (S.aggregates || []).map(function (a) { var s = a.stance_rollup || {}; return "<tr><td>" + esc(a.sample_id) + "</td><td>" + esc(a.platform) + '</td><td class="num">' + a.n + "</td><td>" + stack({ support: s.support || 0, hostile: s.hostile || 0, neutral: s.neutral || 0, other: s.other || 0 }) + '<div class="small mute">' + say("支持 ", "Support ") + (s.support || 0) + say("，敌意 ", ", hostile ") + (s.hostile || 0) + say("，中性 ", ", neutral ") + (s.neutral || 0) + say("，其他 ", ", other ") + (s.other || 0) + (s.unclassified ? say("，未归类 ", ", unclassified ") + s.unclassified : "") + '</div></td><td class="small">' + esc(a.note || "") + "</td></tr>"; }).join("");
    var SIDE = !ZH ? { support: "Supports the victim, wants accountability", hostile: "Hostile, or excuses the attackers", mixed: "Mixed" } : { support: "支持受害者、要求追责", hostile: "敌意或为施害者开脱", mixed: "立场混合" };
    var apart = function (v) { return /中国政府|government_media_cn/.test(v.actor_type || "") || /被告的辩护律师|defense (lawyer|attorney)/i.test(v.name); };
    var vcard = function (v) { var u = safeUrl(v.url); return '<div class="voice"><b>' + esc(v.name) + "</b> " + vb(v.verification) + '<div class="small mute">' + [v.platform, v.date].filter(Boolean).map(esc).join(COMMA) + "</div>" + esc(v.summary_zh) + (u ? ' <a class="small" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + say("来源", "Source") + "</a>" : "") + "</div>"; };
    $("#opVoices").innerHTML = ["support", "hostile", "mixed"].map(function (sd) {
      return "<div><h4>" + SIDE[sd] + "</h4>" + S.voices.filter(function (v) { return v.side === sd && !apart(v); }).map(vcard).join("") + "</div>";
    }).join("") + "<div><h4>" + say("单列", "Listed separately") + '</h4><p class="small mute">' + say("中国政府和中国官方媒体的表态单列，不和华人社区的声音混在一起；本案辩护律师是在做职业辩护，也单列，不算作立场。", "Statements from the Chinese government and Chinese state media are listed on their own, not mixed in with the voices of Chinese communities here. The defense lawyers are doing their job, so they are listed separately too and not counted as a stance.") + "</p>" + S.voices.filter(apart).map(vcard).join("") + "</div>";
    var TS = !ZH ? { support: "Supportive", hostile: "Hostile", neutral: "Neutral", other: "Other" } : { support: "支持一方", hostile: "敌意一方", neutral: "中性", other: "其他" };
    $("#opThemes").innerHTML = ["support", "hostile", "other", "neutral"].map(function (sd) {
      var t = S.themes.filter(function (x) { return x.side === sd; }); if (!t.length) return "";
      return "<div><h4>" + TS[sd] + '</h4><ul class="points">' + t.map(function (x) { return "<li><b>" + esc(x.theme_zh) + "</b> " + vb(x.verification) + '<br><span class="small">' + esc(x.share_note || "") + "</span></li>"; }).join("") + "</ul></div>";
    }).join("");
    $("#opMethod").textContent = S.method.summary_zh;
    $("#opSamples").innerHTML = say("<tr><th>样本</th><th>平台</th><th>时间窗</th><th class=num>条数</th><th>怎么抽</th><th>偏差</th></tr>", "<tr><th>Sample</th><th>Platform</th><th>Window</th><th class=num>Posts</th><th>How it was drawn</th><th>Bias</th></tr>") + S.method.samples.map(function (s) { return "<tr><td>" + esc(s.id) + "</td><td>" + esc(s.platform) + "</td><td>" + esc(s.window) + '</td><td class="num">' + esc(s.n) + '</td><td class="small">' + esc(s.how) + '</td><td class="small">' + esc(s.bias_zh || "") + "</td></tr>"; }).join("");
  }

  /* ---------------- case ---------------- */
  function caseView() {
    var L = D.liang;
    $("#caseSummary").textContent = L.summary_zh;
    // 三个人三张牌：先看年龄、走哪条法律路、人在哪、下次哪天；罪名和来源点开再看
    $("#defs").innerHTML = L.defendants.map(function (d) {
      var n = d.next_date ? daysUntil(d.next_date) : null, adult = /最高法院|Supreme/i.test(d.court_zh), age = (String(d.age_zh).match(/\d+/) || [""])[0], then = /案发时|at the time/i.test(d.age_zh);
      var place = String(d.custody_zh).replace(/^[\d-]+ 起/, "").split(/[；：（;:(]/)[0];
      return '<article class="dcard"><div class="dfig ' + (adult ? "ad" : "fa") + '"><div class="num">' + esc(age) + say(" 岁", "") + "</div><span>" + (then ? say("案发时", "at the time") : "") + '</span><div class="roads"><i' + (adult ? ' class="on"' : "") + ">" + say("成人法院", "Adult court") + "</i><i" + (adult ? "" : ' class="on"') + ">" + say("家事法庭", "Family Court") + '</i></div></div><div class="tb"><dl><dt>' + say("现在", "Now") + "</dt><dd>" + esc(place) + "</dd><dt>" + say("下次开庭", "Next date") + "</dt><dd>" + (d.next_date ? esc(d.next_date) + (n != null && n >= 0 ? say("，还有 " + n + " 天", ", in " + plural(n, "day")) : "") : say("未公布", "Not announced")) + "</dd></dl>" +
        "<details><summary>" + say("罪名、仇恨罪和来源", "Charges, hate-crime status, sources") + '</summary><p class="meta">' + esc(d.code) + say("，", ", ") + esc(d.age_zh) + "</p><p><b>" + say("法院：", "Court: ") + "</b>" + esc(d.court_zh) + "</p><p><b>" + say("罪名：", "Charges: ") + "</b>" + esc(d.charges_zh) + "</p><p><b>" + say("仇恨罪：", "Hate crime: ") + "</b>" + esc(d.hate_crime_status_zh) + "</p><p><b>" + say("羁押或安置：", "Custody or placement: ") + "</b>" + esc(d.custody_zh) + "</p>" + (d.next_time || d.next_time_note ? "<p><b>" + say("下次的钟点：", "Next time: ") + "</b>" + (d.next_time ? esc(d.next_time) + say(" 美东。", " ET. ") : "") + esc(d.next_time_note || "") + "</p>" : "") + '<p class="meta">' + srcList(d.sources, 4) + "</p></details></div></article>";
    }).join("");
    $("#dates").innerHTML = upcoming().map(function (d) {
      var n = daysUntil(d.date);
      return '<li class="' + esc(d.status) + '"><div class="dd">' + esc(d.date) + "<small>" + (d.time ? esc(d.time) + say(" 美东，", " ET, ") : "") + (n === 0 ? say("今天", "today") : say(n + " 天后", "in " + plural(n, "day"))) + (d.status === "tentative" ? say("，待定", ", not confirmed") : "") + "</small></div><div>" + esc((!ZH && d.title_en) || d.title_zh) + '<div class="small mute">' + esc(d.who || "") + "　" + srcList(d.sources, 2) + "</div></div></li>";
    }).join("");
    $("#fund").innerHTML = '<ul class="points small">' + (L.fundraiser || []).map(function (f) { return "<li>" + esc(f.date) + say("：约 ", ": about US$") + esc(Number(f.amount_usd).toLocaleString("en-US")) + say(" 美元 ", " ") + vb(f.verification) + (f.note_zh ? COMMA + esc(f.note_zh) : "") + "</li>"; }).join("") + "</ul>";
    $("#asks").innerHTML = say("<tr><th>诉求</th><th>谁在提</th><th>进展</th></tr>", "<tr><th>Demand</th><th>Who is asking</th><th>Where it stands</th></tr>") + (L.asks || []).map(function (a) { return "<tr><td>" + esc(a.ask_zh) + '</td><td class="small">' + esc(a.who) + '</td><td class="small">' + esc(a.status_zh) + "</td></tr>"; }).join("");
    $("#bills").innerHTML = say("<tr><th>法案</th><th>内容</th><th>提出人</th><th>状态</th><th>下一步</th><th>等级</th></tr>", "<tr><th>Bill</th><th>What it does</th><th>Sponsor</th><th>Status</th><th>Next step</th><th>Grade</th></tr>") + L.bills.map(function (b) { var u = safeUrl(b.url); return "<tr><td><b>" + esc(b.jurisdiction) + " " + esc(b.number) + "</b>" + (u ? '<br><a class="small" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + say("官方页面", "Official page") + "</a>" : "") + '</td><td class="small">' + esc(b.title_zh) + '</td><td class="small">' + esc(b.sponsor_zh || "") + '</td><td class="small">' + esc(b.status_zh) + (b.status_date ? paren(esc(b.status_date)) : "") + '</td><td class="small">' + esc(b.next_zh || "") + "</td><td>" + vb(b.verification) + "</td></tr>"; }).join("");
    var types = {}; L.timeline.forEach(function (t) { types[t.type] = 1; });
    $("#tlType").innerHTML += Object.keys(types).map(function (t) { return '<option value="' + esc(t) + '">' + esc(TLTYPE[t] || t) + "</option>"; }).join("");
    function tl() {
      var f = $("#tlType").value;
      $("#timeline").innerHTML = L.timeline.filter(function (t) { return !f || t.type === f; }).sort(function (a, b) { return (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")); }).map(function (t) {
        return '<li class="' + esc(t.type) + '"><span class="d">' + esc(t.date) + (t.time ? " " + esc(t.time) : "") + "</span> " + vb(t.verification) + ' <span class="tag">' + esc(TLTYPE[t.type] || t.type) + "</span><br>" + esc(t.event_zh) + '<details class="src1"><summary>' + say("说明和来源", "Notes and sources") + "</summary>" + (t.notes ? '<div class="small mute">' + esc(t.notes) + "</div>" : "") + '<div class="src">' + srcList(t.sources, 3) + "</div></details></li>";
      }).join("");
    }
    $("#tlType").addEventListener("change", tl); tl();
  }

  function dataView() {
    var m = D.manifest;
    var dl = [["rhetoric.json", say("言论扩散（JSON）", "Rhetoric (JSON)")], ["csv/rhetoric.csv", say("言论扩散（CSV）", "Rhetoric (CSV)")], ["map-events.json", say("11-25 以来的事件（JSON）", "Events since Nov 25 (JSON)")], ["landmarks.json", say("2020 年以来的大案（JSON）", "Major cases since 2020 (JSON)")], ["official.json", say("FBI 和纽约市警察局官方记录汇总（JSON）", "FBI and NYPD records, summarized (JSON)")], ["csv/map-events.csv", say("地图事件（CSV）", "Map events (CSV)")], ["sentiment.json", say("舆情抽样（JSON）", "Public reaction samples (JSON)")], ["csv/sentiment-series.csv", say("舆情每周抽样（CSV）", "Public reaction by week (CSV)")], ["liang.json", say("梁案追踪（JSON）", "Jacky Liang case (JSON)")], ["csv/liang-timeline.csv", say("梁案时间线（CSV）", "Case timeline (CSV)")], ["csv/liang-dates.csv", say("庭期和关键日期（CSV）", "Court dates and key dates (CSV)")], ["manifest.json", say("版本清单", "Version list")]];
    $("#downloads").innerHTML = dl.map(function (x) { return '<li><a href="' + DATA_BASE + x[0] + '" download>' + x[1] + "</a></li>"; }).join("");
    $("#lic").textContent = m.license ? say(" 许可：" + m.license + "。", " License: " + m.license + ".") : say(" 数据许可方式还在确定，在此之前请注明出处和数据日期后引用。", " The data license is still being decided. Until then, please credit us and give the data date when you use it.");
    $("#cite").textContent = say("亚裔挺身学院（Asians Stand Up）追踪中心，数据截至 " + m.as_of + "。https://asiansstandup.org/tracker/\n", "") + "Asians Stand Up Tracker, data as of " + m.as_of + ". https://asiansstandup.org/" + say("", "en/") + "tracker/";
  }
})();

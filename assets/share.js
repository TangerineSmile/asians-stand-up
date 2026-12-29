/* 全站分享。任何带 data-share 的按钮都能打开：默认分享当前页，也可以用 data-title、data-url、data-lead 指定。
   图片上带二维码，微信里长按就能打开。二维码在本机生成，不经过任何外部服务。 */
(() => {
  "use strict";
  const zh = document.documentElement.lang.startsWith("zh"), L = (a, b) => zh ? a : b;
  const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const i in p) i in e ? e[i] = p[i] : e.setAttribute(i, p[i]); e.append(...k); return e; };

  /* 二维码：字节模式，纠错 M，版本 1 到 10 */
  function qr(text) {
    const EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    const raw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const a = (v / 7 | 0) + 2; r -= (25 * a - 10) * a - 55; if (v > 6) r -= 36; } return r; };
    const data = [...new TextEncoder().encode(text)]; let v = 1, cap;
    for (; v <= 10; v++) { cap = (raw(v) >> 3) - EC[v] * BL[v]; if (data.length + (v > 9 ? 3 : 2) <= cap) break; }
    if (v > 10) return null;
    const bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
    put(4, 4); put(data.length, v > 9 ? 16 : 8); data.forEach(b => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    for (let p = 0xEC; cw.length < cap; p ^= 0xEC ^ 0x11) cw.push(p);
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11D; z ^= (y >>> i & 1) * x; } return z; };
    const gen = Array(EC[v]).fill(0); gen[EC[v] - 1] = 1; for (let i = 0, r = 1; i < EC[v]; i++, r = mul(r, 2)) for (let j = 0; j < EC[v]; j++) { gen[j] = mul(gen[j], r); if (j + 1 < EC[v]) gen[j] ^= gen[j + 1]; }
    const rem = d => { const r = Array(EC[v]).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); gen.forEach((g, i) => r[i] ^= mul(g, f)); } return r; };
    const nb = BL[v], total = raw(v) >> 3, short = nb - total % nb, sl = (total / nb | 0) - EC[v], ds = [], es = [];
    for (let i = 0, k = 0; i < nb; i++) { const d = cw.slice(k, k += sl + (i < short ? 0 : 1)); ds.push(d); es.push(rem(d)); }
    const out = []; for (let i = 0; i <= sl; i++) ds.forEach(d => i < d.length && out.push(d[i])); for (let i = 0; i < EC[v]; i++) es.forEach(e => out.push(e[i]));
    const n = v * 4 + 17, m = Array.from({length: n}, () => Array(n).fill(0)), f = Array.from({length: n}, () => Array(n).fill(false));
    const set = (x, y, d) => { m[y][x] = d ? 1 : 0; f[y][x] = true; };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const X = cx + x, Y = cy + y, d = Math.max(Math.abs(x), Math.abs(y)); if (X >= 0 && X < n && Y >= 0 && Y < n) set(X, Y, d !== 2 && d !== 4); } };
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    if (v > 1) { const a = (v / 7 | 0) + 2, st = Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2, p = [6]; for (let q = n - 7; p.length < a; q -= st) p.splice(1, 0, q);
      p.forEach((x, i) => p.forEach((y, j) => { if (i === 0 && j === 0 || i === 0 && j === a - 1 || i === a - 1 && j === 0) return; for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) set(x + c, y + b, Math.max(Math.abs(b), Math.abs(c)) !== 1); })); }
    const fmt = () => { let r = 0; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const b = (0 << 10 | r) ^ 0x5412, g = i => b >>> i & 1;
      for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, 1); };
    fmt();
    if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1F25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = i / 3 | 0; set(a, c, b >>> i & 1); set(c, a, b >>> i & 1); } }
    let i = 0; for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1 & 2) === 0 ? n - 1 - k : k; if (!f[y][x] && i < out.length * 8) { m[y][x] = out[i >>> 3] >>> 7 - (i & 7) & 1; i++; } } }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!f[y][x] && (x + y) % 2 === 0) m[y][x] ^= 1;   // 掩码 0，格式信息同步写的是 M 和 0
    return m;
  }
  function drawQR(g, m, x, y, size) { const q = m.length + 8, s = size / q; g.fillStyle = "#fff"; g.fillRect(x, y, size, size); g.fillStyle = "#1d1713"; m.forEach((r, j) => r.forEach((d, i) => { if (d) g.fillRect(Math.floor(x + (i + 4) * s), Math.floor(y + (j + 4) * s), Math.ceil(s), Math.ceil(s)); })); }

  /* 图片：木框、象牙纸、朱红印章，右下角二维码 */
  const SERIF = '"Songti SC","Noto Serif SC","Source Han Serif SC","STSong",Georgia,serif', SANS = '"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
  function lines(g, t, w, max) { const out = []; let s = ""; const parts = zh ? [...t] : t.split(/(?<= )/); for (const c of parts) { if (g.measureText(s + c).width > w && s) { if (/^[，。、；：？！”）》]/.test(c)) { s += c; continue; } out.push(s); s = c.trimStart(); if (out.length === max) break; } else s += c; } if (out.length < max && s) out.push(s); else if (out.length === max && s) out[max - 1] = out[max - 1].replace(/.$/, "…"); return out; }
  /* 反亚裔案件逐年图：数据由追踪页读进来，放在 window.FBI_YEARS */
  function hateCard(o, ys) {
    const c = el("canvas"), W = c.width = 1080, H = c.height = 1440, g = c.getContext("2d"), last = ys[ys.length - 1], top = Math.max(...ys.map(r => r.incidents));
    g.fillStyle = "#16382c"; g.fillRect(0, 0, W, H); g.strokeStyle = "#d4ac5a"; g.lineWidth = 3; g.strokeRect(30, 30, W - 60, H - 60); g.lineWidth = 1; g.strokeRect(40, 40, W - 80, H - 80);
    g.fillStyle = "#fbf7ec"; g.fillRect(58, 58, W - 116, H - 116);
    g.fillStyle = "#a4372c"; g.fillRect(110, 106, 56, 92); g.strokeStyle = "rgba(246,234,210,.7)"; g.lineWidth = 2; g.strokeRect(114, 110, 48, 84);
    g.fillStyle = "#f6ead2"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 34px ${SERIF}`; g.fillText("挺", 138, 133); g.fillText("身", 138, 172);
    g.textAlign = "left"; g.fillStyle = "#1e2a26"; g.font = `700 36px ${SERIF}`; g.fillText(L("亚裔挺身学院", "Asians Stand Up"), 190, 134); g.fillStyle = "#55645c"; g.font = `400 26px ${SANS}`; g.fillText("asiansstandup.org", 190, 176);
    g.fillStyle = "#16382c"; let size = 66, ls; for (; size > 44; size -= 2) { g.font = `700 ${size}px ${SERIF}`; ls = lines(g, o.title, 860, 4); if (ls.length <= 2) break; }
    let y = 282; for (const t of ls.slice(0, 3)) { g.fillText(t, 110, y); y += size * 1.34; }
    g.fillStyle = "#a4372c"; g.font = `700 38px ${SERIF}`; for (const t of lines(g, o.lead, 860, 2)) { g.fillText(t, 110, y + 6); y += 54; }
    const x0 = 110, x1 = 970, base = 1010, h = base - 92 - y, st = (x1 - x0) / ys.length, bw = 74;
    g.strokeStyle = "#cfc6b0"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, base); g.lineTo(x1, base); g.stroke(); g.textAlign = "center";
    ys.forEach((r, i) => { const x = x0 + st * i + st / 2, k = r.incidents / top * h, on = r === last; g.fillStyle = on ? "#a4372c" : "#2f6b5b"; g.fillRect(x - bw / 2, base - k, bw, k); g.fillStyle = on ? "#a4372c" : "#1e2a26"; g.font = `700 ${on ? 40 : 34}px ${SERIF}`; g.fillText(r.incidents, x, base - k - 28); g.fillStyle = "#55645c"; g.font = `400 28px ${SANS}`; g.fillText(r.year, x, base + 34); });
    g.textAlign = "left"; g.fillStyle = "#55645c"; g.font = `400 25px ${SANS}`; let n = 1092; for (const t of lines(g, L("来源：FBI 犯罪数据网站，2019 至 2025 年，含同时有别种偏见的案件。警察局自愿上报，数字低不等于安全。", "Source: FBI Crime Data Explorer, 2019–2025, including multiple-bias incidents. Police reporting is voluntary, so low numbers do not mean safe."), 860, 3)) { g.fillText(t, 110, n); n += 36; }
    g.strokeStyle = "#d4ac5a"; g.lineWidth = 2; g.beginPath(); g.moveTo(110, 1178); g.lineTo(970, 1178); g.stroke();
    const m = qr(o.url); if (m) drawQR(g, m, 800, 1196, 166);
    g.fillStyle = "#1e2a26"; g.font = `700 40px ${SERIF}`; g.fillText(L("让更多人看见这张图", "Help more people see this"), 110, 1242); g.fillStyle = "#55645c"; g.font = `400 27px ${SANS}`; g.fillText(L("扫码看全部数据和来源", "Scan for the full data and sources"), 110, 1292); g.fillText("#WeAreJackies", 110, 1334);
    return c;
  }
  const SCRIPT_SRC = document.currentScript && document.currentScript.src;
  const BG_URL = SCRIPT_SRC ? new URL("share-bg.jpg", SCRIPT_SRC).href : "/assets/share-bg.jpg";
  let bgImg = null;
  /* 打开分享框时才下载底图，平时看页面不多费流量 */
  let bgP = null;
  const bgReady = () => bgP || (bgP = new Promise(resolve => {
    const im = new Image();
    im.onload = () => { bgImg = im; resolve(im); };
    im.onerror = () => { bgP = null; resolve(null); };
    im.src = BG_URL;
  }));

  function drawSeal(g, x, y, w, h) {
    g.save();
    g.shadowColor = "rgba(32,12,8,.28)"; g.shadowBlur = 10; g.shadowOffsetY = 4;
    const rg = g.createLinearGradient(x, y, x + w, y + h);
    rg.addColorStop(0, "#b83c30"); rg.addColorStop(0.55, "#9a2a20"); rg.addColorStop(1, "#7b1e16");
    g.fillStyle = rg;
    g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill();
    g.shadowColor = "transparent";
    g.strokeStyle = "rgba(248,236,208,.78)"; g.lineWidth = 2.2;
    g.beginPath(); g.roundRect(x + 5, y + 5, w - 10, h - 10, 3); g.stroke();
    g.fillStyle = "#faf0d8"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `700 38px ${SERIF}`;
    g.fillText("挺", x + w / 2, y + h * 0.31);
    g.fillText("身", x + w / 2, y + h * 0.71);
    g.restore();
  }

  function drawJadeTitle(g, text, x, y, size) {
    g.save();
    g.font = `700 ${size}px ${SERIF}`;
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    // 极轻暖影托出立体感
    g.shadowColor = "rgba(10,36,26,.24)"; g.shadowBlur = 7; g.shadowOffsetX = 0; g.shadowOffsetY = 3;
    const gr = g.createLinearGradient(x, y - size * 0.88, x, y + size * 0.14);
    gr.addColorStop(0.00, "#2d7c60");
    gr.addColorStop(0.24, "#15513c");
    gr.addColorStop(0.54, "#0a3325");
    gr.addColorStop(0.84, "#185942");
    gr.addColorStop(1.00, "#08271c");
    g.fillStyle = gr;
    g.fillText(text, x, y);
    // 宝石油光高光刃（极细、不糊字）
    g.shadowColor = "transparent";
    g.strokeStyle = "rgba(224,252,240,.34)"; g.lineWidth = 1.15;
    g.strokeText(text, x, y - 0.8);
    g.strokeStyle = "rgba(7,30,22,.32)"; g.lineWidth = 0.8;
    g.strokeText(text, x, y);
    g.restore();
  }

  function card(o) {
    if (o.chart === "hate" && window.FBI_YEARS) return hateCard(o, window.FBI_YEARS);
    const c = el("canvas"), W = c.width = 1080, H = c.height = 1472, g = c.getContext("2d");
    if (bgImg) {
      g.drawImage(bgImg, 0, 0, W, H);
    } else {
      const wall = getComputedStyle(document.body).getPropertyValue("--bg").trim() || "#16382c";
      g.fillStyle = wall; g.fillRect(0, 0, W, H); g.fillStyle = "#3a2417"; g.fillRect(48, 48, W - 96, H - 96); g.fillStyle = "#f4ecd8"; g.fillRect(66, 66, W - 132, H - 132);
    }

    // 1. 左上角：首页同款朱砂「挺身」印章 + 学院名称
    drawSeal(g, 150, 128, 64, 106);
    g.save();
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.shadowColor = "rgba(255,250,238,.75)"; g.shadowBlur = 4; g.shadowOffsetY = 1;
    g.fillStyle = "#123428"; g.font = `700 ${zh ? 42 : 38}px ${SERIF}`;
    g.fillText(L("亚裔挺身学院", "Asians Stand Up"), 234, 174);
    g.fillStyle = "#4b4335"; g.font = `500 25px ${SANS}`;
    g.fillText(L("免费，不用登录", "Free, no sign-up"), 236, 218);
    g.restore();

    // 2. 主标题：墨绿宝石油光润泽字体
    let size = zh ? 68 : 56, ls;
    for (; size > 40; size -= 3) {
      g.font = `700 ${size}px ${SERIF}`;
      ls = lines(g, o.title, 796, 5);
      if (ls.length <= (zh ? 3 : 4)) break;
    }
    let y = 344;
    for (const t of ls.slice(0, 4)) {
      drawJadeTitle(g, t, 142, y, size);
      y += size * 1.38;
    }

    // 3. 正文小字：端庄宋体、宽舒行距、自动避让右下角玉石棋子
    y += 18;
    const leadSize = zh ? 35 : 31, leadLh = zh ? 58 : 48;
    g.save();
    g.font = `600 ${leadSize}px ${SERIF}`;
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    const leadMaxW = 600; // 避开右下角玉石棋子
    const maxLines = Math.max(2, Math.min(7, Math.floor((1160 - y) / leadLh)));
    for (const t of lines(g, o.lead, leadMaxW, maxLines)) {
      g.lineJoin = "round";
      g.strokeStyle = "rgba(248,242,226,.78)"; g.lineWidth = 5;
      g.strokeText(t, 144, y);
      g.fillStyle = "#1b2b24";
      g.fillText(t, 144, y);
      y += leadLh;
    }
    g.restore();

    // 4. 底部古法螺钿雕刻书签牌匾：左侧雕琢分享文案 + 右侧动态更新二维码
    const m = qr(o.url);
    if (m) {
      const qx = 648, qy = 1283, qs = 128;
      g.save();
      g.shadowColor = "rgba(28,20,12,.16)"; g.shadowBlur = 6; g.shadowOffsetY = 2;
      g.fillStyle = "#fffdf8";
      g.fillRect(qx - 4, qy - 4, qs + 8, qs + 8);
      g.shadowColor = "transparent";
      drawQR(g, m, qx, qy, qs);
      g.strokeStyle = "rgba(18,52,40,.42)"; g.lineWidth = 1.6;
      g.strokeRect(qx - 4, qy - 4, qs + 8, qs + 8);
      g.restore();
    }
    g.save();
    g.textAlign = "left"; g.textBaseline = "alphabetic";
    g.fillStyle = "#12382b"; g.font = `700 ${zh ? 30 : 27}px ${SERIF}`;
    g.fillText(L("发给一个用得上的人", "Pass this on"), 312, 1326);
    g.fillStyle = "#3f382d"; g.font = `500 ${zh ? 22 : 20}px ${SANS}`;
    g.fillText(L("长按或扫一扫，打开这一页", "Scan to open this page"), 312, 1364);
    g.fillStyle = "#1a523e"; g.font = `700 23px ${SERIF}`;
    g.fillText("#WeAreJackies", 312, 1402);
    g.restore();
    return c;
  }

  /* 面板 */
  let dlg, cur, tone = 0;
  const clean = u => { try { const x = new URL(u); return x.href; } catch { return u; } };
  const here = () => { const c = document.querySelector('link[rel="canonical"]'), v = document.querySelector(".view.on:not(#v-home)"), h = (v || document).querySelector("h1,h2"), l = (v || document).querySelector(".lede");
    const home = c && /^\/(en\/)?$/.test(new URL(c.href).pathname) && !v;
    return {title: (document.querySelector('meta[property="og:title"]')?.content && home) ? L("有人站出来，我们就落下一子", document.querySelector('meta[property="og:title"]').content) : (h?.textContent || document.title).trim().replace(/\s+/g, " "),
      url: (c ? c.href : location.origin + location.pathname) + (v ? location.hash : ""), lead: (home ? L("看北美哪些地方已经有人站出来；遇到歧视和暴力时怎么说、怎么取证、怎么求助，这里都有。", "") : l?.textContent || "").trim().replace(/\s+/g, " ") || document.querySelector('meta[name="description"]')?.content || ""}; };
  const first = s => (s.match(/^.*?[。！？.!?](?=\s|$|[^\d])/) || [s])[0];
  const TONES = [
    [L("发给朋友家人", "To a friend"), o => L(`我刚看到这个，觉得你也用得上：《${o.title}》\n${first(o.lead)}\n${o.url}`, `Thought of you when I saw this: ${o.title}\n${first(o.lead)}\n${o.url}`)],
    [L("发家长群", "To a parent group"), o => L(`各位家长，分享一页：《${o.title}》\n孩子和老人遇到歧视、欺负的时候，可以照着说、照着做。免费，不用登录，中文写的。\n${o.url}`, `Parents, sharing this page: ${o.title}\nPlain steps for when our kids or elders are targeted. Free, no sign-up.\n${o.url}`)],
    [L("发朋友圈、小红书", "To post publicly"), o => L(`一个人的力气很小，但每一子都看得见。\n今天我转一页：《${o.title}》\n遇到了，别一个人扛。也请你转给一个人。\n${o.url}\n#亚裔挺身学院 #WeAreJackies`, `One person can only do so much, but it adds up when people can see it.\nToday I'm passing on: ${o.title}\nIf it happens to you, you don't have to carry it alone.\n${o.url}\n#AsiansStandUp #WeAreJackies`)],
    [L("英文版", "In Chinese"), o => L(`Asians Stand Up is a free site on what to say, how to report and how to look out for each other when Asians are targeted.\n${o.url}\n#AsiansStandUp #WeAreJackies`, `亚裔挺身学院：遇到歧视和暴力时怎么说、怎么取证、怎么求助。免费，不用登录。\n${o.url}\n#亚裔挺身学院 #WeAreJackies`)]
  ];
  /* 分享反亚裔案件逐年图时用的话 */
  const HATE = [
    o => L(`你看看这张图：${o.title}，${o.lead}\n图里是 FBI 从 2019 到 2025 年的数字，来源都在这一页。\n${o.url}`, `Take a look at this chart. ${o.title}. ${o.lead}\nThese are FBI numbers from 2019 to 2025, with sources on the page.\n${o.url}`),
    o => L(`各位家长，这张图值得看一眼：${o.title}，${o.lead}\n也和孩子说一声：遇到了别忍着，先告诉大人，记下来，报上去。\n${o.url}`, `Parents, this chart is worth a minute. ${o.title}. ${o.lead}\nPlease tell your kids: if it happens, tell an adult, write it down, and report it.\n${o.url}`),
    o => L(`${o.title}，${o.lead}\n别习惯，别沉默。看见了，就转给一个人。\n${o.url}\n#亚裔挺身学院 #WeAreJackies`, `${o.title}. ${o.lead}\nDon't get used to it. Don't stay quiet. Pass it on to one person.\n${o.url}\n#AsiansStandUp #WeAreJackies`),
    o => L(`In 2025, the FBI recorded 357 anti-Asian hate crime incidents, 1.8 times the 2019 count.\n${o.url.replace("/tracker/", "/en/tracker/")}\n#AsiansStandUp #WeAreJackies`, `2025 年，FBI 记录了 357 起反亚裔案件，是 2019 年的 1.8 倍。\n${o.url.replace("/en/tracker/", "/tracker/")}\n#亚裔挺身学院 #WeAreJackies`)
  ];
  /* 分享 31 天地图复盘动画时用的话（最后单独一行放完整网址，前后不加标点） */
  const DAYS = [
    o => L(`你看看这段 31 天复盘动画：${o.title}\n${o.lead}\n点开就能直接播放：\n${o.url}`, `Watch this 31-day replay: ${o.title}\n${o.lead}\nOpen to play it right away:\n${o.url}`),
    o => L(`各位家长，这段十几秒的动画值得看一眼：${o.title}\n${o.lead}\n点开直接播放：\n${o.url}`, `Parents, these 19 seconds are worth a look: ${o.title}\n${o.lead}\nOpen to play:\n${o.url}`),
    o => L(`${o.title}\n${o.lead}\n#亚裔挺身学院 #WeAreJackies\n${o.url}`, `${o.title}\n${o.lead}\n#AsiansStandUp #WeAreJackies\n${o.url}`),
    o => L(`After Jacky Liang, Who Stood Up? Watch 31 days across North America unfold day by day.\n#AsiansStandUp #WeAreJackies\n${o.url.replace("/share/days/", "/en/share/days/")}`, `梁杰财遇害以后，谁站了出来？看北美 31 天一天一天发生。\n#亚裔挺身学院 #WeAreJackies\n${o.url.replace("/en/share/days/", "/share/days/")}`)
  ];
  /* 分享逐年地图动画时用的话（最后单独一行放完整网址，前后不加标点） */
  const YEARS = [
    o => L(`你看看这段动画：美国反亚裔仇恨犯罪，从 2019 到 2025，一年一年在地图上变化。\n${o.lead}\n点开可以自己看每个城市：\n${o.url}`, `Watch this: anti-Asian hate crimes on the U.S. map, year by year from 2019 to 2025.\n${o.lead}\nOpen it to look up any city:\n${o.url}`),
    o => L(`各位家长，这段十几秒的动画值得看一眼：美国反亚裔仇恨犯罪，一年一年在地图上变化。\n${o.lead}\n也和孩子说一声：遇到了别忍着，先告诉大人，记下来，报上去。\n${o.url}`, `Parents, these 15 seconds are worth your time: anti-Asian hate crimes on the U.S. map, year by year.\n${o.lead}\nPlease tell your kids: if it happens, tell an adult, write it down, and report it.\n${o.url}`),
    o => L(`七年，一张地图。\n${o.lead}\n别习惯，别沉默。看见了，就转给一个人。\n#亚裔挺身学院 #WeAreJackies\n${o.url}`, `Seven years, one map.\n${o.lead}\nDon't get used to it. Don't stay quiet. Pass it on to one person.\n#AsiansStandUp #WeAreJackies\n${o.url}`),
    o => L(`Seven years, one map: 199 anti-Asian hate crime incidents reported to the FBI in 2019, 781 in 2021, 357 in 2025.\n#AsiansStandUp #WeAreJackies\n${o.url.replace("/share/years/", "/en/share/years/").replace("/tracker/", "/en/tracker/")}`, `七年，一张地图：警方上报给 FBI 的反亚裔案件，2019 年 199 起，2021 年 781 起，2025 年 357 起。\n#亚裔挺身学院 #WeAreJackies\n${o.url.replace("/en/share/years/", "/share/years/").replace("/en/tracker/", "/tracker/")}`)
  ];
  function build() {
    const say = el("p", {className: "sh2-m", role: "status"}), ta = el("textarea", {rows: 6, "aria-label": L("要发的话，可以自己改", "Your message. Edit it if you like")});
    const tones = el("div", {className: "sh2-t", role: "group", "aria-label": L("发给谁", "Who is it for")}, ...TONES.map((t, i) => el("button", {type: "button", textContent: t[0], onclick() { tone = i; fill(); }})));
    const img = el("img", {alt: L("可以存下来发出去的图片，右下角有二维码", "A picture you can save and send, with a QR code")});
    const blob = async () => { await bgReady(); return new Promise(r => card(cur).toBlob(r, "image/png")); };
    const vid = el("video", {muted: true, loop: true, playsInline: true, controls: true, hidden: true, "aria-label": L("地图动画", "Map animation")});
    /* 先把视频取好：手机要求点了按钮马上就分享，等下载会失败 */
    let clip = null, clipOf = "";
    const loadClip = u => { if (clipOf === u && clip) return; clipOf = u; clip = null; fetch(u + ".mp4").then(r => r.ok ? r.blob() : null).then(b => { if (clipOf === u) clip = b; }).catch(() => { clipOf = ""; }); };
    const get = x => { const a = el("a", {href: cur.video + x, download: "asians-stand-up-map" + x}); document.body.append(a); a.click(); a.remove(); };
    const save = async () => { if (cur.video) { get(".mp4"); return; } const a = el("a", {href: URL.createObjectURL(await blob()), download: "asians-stand-up.png"}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    const copy = async () => { try { await navigator.clipboard.writeText(ta.value); return true; } catch { ta.focus(); ta.select(); return document.execCommand && document.execCommand("copy"); } };
    const link = (t, f) => el("a", {textContent: t, target: "_blank", rel: "noopener", href: "#", onclick() { const e = encodeURIComponent; this.href = f(e(ta.value), e(cur.url), e(cur.title)); }});
    /* 网址另外交给系统分享，文字里就不再重复一遍 */
    const noUrl = s => s.split(cur.url).join("").replace(/\n[^\n]*[：:]\s*$/, "").trim();
    const sendLink = el("button", {className: "btn gold", type: "button", hidden: true, textContent: L("发链接（点开就播放）", "Send the link (plays on open)"), async onclick() {
      try {
        if (navigator.share) { await navigator.share({title: cur.title, text: noUrl(ta.value), url: cur.url}); say.textContent = L("谢谢你。又多一个人看见了。", "Thank you. One more person will see this."); }
        else { await copy(); say.textContent = L("链接和文字复制好了，贴到聊天里就能点开播放。", "Link and text copied. Paste into any chat to play on open."); }
      } catch (x) { if (x.name !== "AbortError") { await copy(); say.textContent = L("链接和文字复制好了，贴到聊天里就能点开播放。", "Link and text copied. Paste into any chat."); } }
    }});
    const send = el("button", {className: "btn gold", type: "button", textContent: L("直接发出去", "Share now"), async onclick() {
      try { if (cur.video && !clip) { say.textContent = L("动画还在准备，过几秒再点一次。", "The animation is still loading. Try again in a few seconds."); loadClip(cur.video); return; }
        const file = cur.video ? new File([clip], "asians-stand-up-map.mp4", {type: "video/mp4"}) : new File([await blob()], "asians-stand-up.png", {type: "image/png"}), d = {text: ta.value, files: [file]};
        if (navigator.canShare?.(d)) await navigator.share(d); else if (navigator.share) await navigator.share({text: noUrl(ta.value), url: cur.url}); else { await copy(); await save(); say.textContent = cur.video ? L("文字复制好了，视频也存好了，打开微信就能发。", "Text copied and video saved. Open a chat and send them.") : L("文字复制好了，图片也存好了，打开微信就能发。", "Text copied and picture saved. Open a chat and send them."); return; }
        say.textContent = L("谢谢你。又多一个人看见了。", "Thank you. One more person will see this.");
      } catch (x) { if (x.name !== "AbortError") say.textContent = L("没打开分享，可以用“复制文字”和“存视频/存图片”。", "Sharing didn't open. Use copy and save instead."); } }});
    const saveB = el("button", {className: "btn", type: "button", async onclick() { await save(); say.textContent = cur.video ? L("视频开始下载了。", "The video is downloading.") : L("图片存好了。", "Picture saved."); }});
    const gifB = el("button", {className: "btn", type: "button", textContent: L("存动图", "Save GIF"), onclick() { get(".gif"); say.textContent = L("动图开始下载了。", "The GIF is downloading."); }});
    const copyB = el("button", {className: "btn", type: "button", textContent: L("复制文字", "Copy the text"), async onclick() { say.textContent = await copy() ? L("复制好了，去粘贴吧。", "Copied. Paste it anywhere.") : L("请长按文字手动复制。", "Select the text and copy it."); }});
    const tip = el("p", {className: "note"});
    dlg = el("dialog", {className: "sh2", "aria-label": L("分享这一页", "Share this page")},
      el("div", {className: "sh2-h"}, el("h2", {textContent: L("发给一个用得上的人", "Pass this on to one person")}), el("button", {type: "button", className: "sh2-x", textContent: L("关上", "Close"), onclick() { dlg.close(); }})),
      el("div", {className: "sh2-b"}, el("div", {className: "sh2-p"}, img, vid, tip),
        el("div", {}, tones, ta, el("div", {className: "sh2-a"}, sendLink, send, gifB, copyB, saveB),
          el("p", {className: "sh2-w"}, L("也可以打开：", "Or open: "), link("WhatsApp", t => "https://wa.me/?text=" + t), link("X", t => "https://x.com/intent/post?text=" + t), link("Facebook", (t, u) => "https://www.facebook.com/sharer/sharer.php?u=" + u), link(L("邮件", "Email"), (t, u, n) => "mailto:?subject=" + n + "&body=" + t)), say)));
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    const fill = () => { [...tones.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === tone))); ta.value = (cur.chart === "days" ? DAYS[tone] : cur.chart === "years" ? YEARS[tone] : cur.chart === "hate" ? HATE[tone] : TONES[tone][1])(cur); };
    dlg.fill = t => { say.textContent = ""; dlg.querySelector("h2").textContent = cur.video ? L("把这段动画发出去", "Share this animation") : cur.chart ? L("把这张图发出去", "Share this chart") : L("发给一个用得上的人", "Pass this on to one person"); tone = +t || 0; fill();
      img.hidden = !!cur.video; vid.hidden = gifB.hidden = sendLink.hidden = !cur.video;
      send.className = cur.video ? "btn" : "btn gold";
      send.textContent = cur.video ? L("发视频", "Send video") : L("直接发出去", "Share now");
      saveB.textContent = cur.video ? L("存视频", "Save video") : L("存图片", "Save picture");
      tip.textContent = cur.video ? L("发链接点开就能直接播放；发视频适合朋友圈、小红书；存动图可直接发微信群。", "Send the link so friends play it with one tap; video works for social posts and GIF for group chats.") : L("微信里长按图片，就能打开这一页。", "The QR code opens this page.");
      if (cur.video) { loadClip(cur.video); vid.muted = true; vid.src = cur.video + ".mp4"; vid.play().catch(() => {}); } else { img.src = card(cur).toDataURL("image/png"); if (!bgImg) bgReady().then(() => { if (!cur.video && dlg.open) img.src = card(cur).toDataURL("image/png"); }); } };
    dlg.addEventListener("close", () => vid.pause());
    document.body.append(dlg);
  }
  function open(o = {}) { cur = {...here(), ...Object.fromEntries(Object.entries(o).filter(([, v]) => v))}; cur.url = clean(cur.url); if (!dlg) build(); dlg.fill(o.tone); dlg.showModal(); }
  document.addEventListener("click", e => { const b = e.target.closest("[data-share]"); if (!b) return; e.preventDefault(); open({title: b.dataset.title, url: b.dataset.url, lead: b.dataset.lead, tone: b.dataset.tone, chart: b.dataset.chart, video: b.dataset.video}); });
  window.Share = {open, qr, card, here};
})();

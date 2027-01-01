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
  const SERIF = (zh ? "" : 'Georgia,"Times New Roman",') + '"Songti SC","Noto Serif SC","Source Han Serif SC","Noto Serif CJK SC","STSong",Georgia,serif', SANS = '"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
  function lines(g, t, w, max) { const out = []; let s = ""; const parts = zh ? [...t] : t.split(/(?<= )/); for (const c of parts) { if (g.measureText(s + c).width > w && s) { if (/^[，。、；：？！”）》]/.test(c)) { s += c; continue; } out.push(s); s = c.trimStart(); if (out.length === max) break; } else s += c; } if (out.length < max && s) out.push(s); else if (out.length === max && s) out[max - 1] = out[max - 1].replace(/.$/, "…"); return out; }
  /* 反亚裔案件逐年图：数据由追踪页读进来，放在 window.FBI_YEARS */
  function hateCard(o, ys) {
    const c = el("canvas"), W = c.width = 1080, H = c.height = 1440, g = c.getContext("2d"), last = ys[ys.length - 1], top = Math.max(...ys.map(r => r.incidents));
    g.fillStyle = "#fbf8ef"; g.fillRect(0, 0, W, H); if (bgImg && bgImg.kuang) drawFrame(g, bgImg.kuang, 24, 24, W - 48, H - 48, 78);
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
    g.fillStyle = "#1e2a26"; g.font = `700 40px ${SERIF}`; g.fillText(L("让更多人看见这张图", "Help more people see this"), 110, 1242); g.fillStyle = "#55645c"; g.font = `400 27px ${SANS}`; g.fillText(L("扫码看全部数据和来源", "Scan for the full data and sources"), 110, 1292); g.fillText("#WeAreJacky", 110, 1334);
    return c;
  }
  const SCRIPT_SRC = document.currentScript && document.currentScript.src;
  /* 丝绸按钮和分享框的样式。页面自己没带的，这里补上 */
  if (!document.querySelector('link[href*="silk.css"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = SCRIPT_SRC ? new URL("silk.css" + new URL(SCRIPT_SRC).search, SCRIPT_SRC).href : "/assets/silk.css"; document.head.append(l); }
  /* 卡片用的细框、团花和一小份书法字。打开分享框时才下载，平时看页面不多费流量 */
  const asset = f => SCRIPT_SRC ? new URL(f, SCRIPT_SRC).href : "/assets/" + f;
  let bgImg = null, bgP = null;
  const pic = f => new Promise(z => { const im = new Image(); im.onload = () => z(im); im.onerror = () => z(null); im.src = asset(f); });
  const bgReady = () => bgP || (bgP = Promise.all([pic("patterns/kuang-huiwen.svg"), pic("patterns/m-tuanfeng.svg"), window.FontFace ? new FontFace("ASU Brush", `url(${asset("fonts-card.woff2?v=2")})`).load().then(f => document.fonts.add(f)).catch(() => null) : null])
    .then(([kuang, tuan]) => { if (!kuang) bgP = null; bgImg = {kuang, tuan}; return bgImg; }));

  function drawSeal(g, x, y, w, h) {
    g.save();
    // 复刻首页 .top .brand::before：外金边 + 朱砂漆面渐变 + 左上高光 + 凹槽内金线 + 鎏金「挺身」
    g.shadowColor = "rgba(38,14,8,.34)"; g.shadowBlur = 12; g.shadowOffsetY = 5;
    const rg = g.createLinearGradient(x, y, x + w, y + h);
    rg.addColorStop(0.00, "#be3e33");
    rg.addColorStop(0.50, "#92261e");
    rg.addColorStop(1.00, "#611510");
    g.fillStyle = rg;
    g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill();
    g.shadowColor = "transparent";
    // 左上角漆面温润高光
    const sp = g.createRadialGradient(x + w * 0.28, y + h * 0.18, 2, x + w * 0.28, y + h * 0.18, w * 0.72);
    sp.addColorStop(0, "rgba(255,224,204,.28)"); sp.addColorStop(1, "rgba(255,224,204,0)");
    g.fillStyle = sp;
    g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill();
    // 外古金细边
    g.strokeStyle = "rgba(226,191,116,.88)"; g.lineWidth = 2.2;
    g.beginPath(); g.roundRect(x + 1, y + 1, w - 2, h - 2, 5); g.stroke();
    // 内朱红凹槽 + 内鎏金双线
    g.strokeStyle = "#791d17"; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x + 5, y + 5, w - 10, h - 10, 3); g.stroke();
    g.strokeStyle = "rgba(246,227,178,.82)"; g.lineWidth = 1.6;
    g.beginPath(); g.roundRect(x + 7.5, y + 7.5, w - 15, h - 15, 2.5); g.stroke();
    // 鎏金竖排「挺身」
    const tg = g.createLinearGradient(x, y + 14, x, y + h - 14);
    tg.addColorStop(0, "#fff8e3"); tg.addColorStop(0.6, "#f2dca2"); tg.addColorStop(1, "#d4ae5a");
    g.fillStyle = tg;
    g.shadowColor = "rgba(40,6,4,.65)"; g.shadowBlur = 3; g.shadowOffsetY = 1.5;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `700 35px ${SERIF}`;
    g.fillText("挺", x + w / 2, y + h * 0.31);
    g.fillText("身", x + w / 2, y + h * 0.70);
    g.restore();
  }

  function drawSpacedText(g, text, x, y, extraPx) {
    if (!extraPx) { g.fillText(text, x, y); return; }
    let cx = x;
    for (const ch of [...text]) {
      g.fillText(ch, cx, y);
      cx += g.measureText(ch).width + extraPx;
    }
  }

  /* 细框：四角照原样，四边拉长。矢量画，多大都清楚 */
  function drawFrame(g, im, x, y, w, h, c) {
    const A = 48, B = 60, V = 108, k = c / A, xs = [[x, 0, A, k], [x + c, A, B, (w - 2 * c) / (B - A)], [x + w - c, B, V, k]], ys = [[y, 0, A, k], [y + c, A, B, (h - 2 * c) / (B - A)], [y + h - c, B, V, k]];
    for (const [dx, u0, u1, kx] of xs) for (const [dy, v0, v1, ky] of ys) { g.save(); g.beginPath(); g.rect(dx, dy, (u1 - u0) * kx, (v1 - v0) * ky); g.clip(); g.drawImage(im, dx - u0 * kx, dy - v0 * ky, V * kx, V * ky); g.restore(); }
  }
  /* 分享卡：宣纸底、细回纹框、朱印、团花。没有黑框，没有大色块 */
  const BRUSH = `"ASU Brush",${SERIF}`;
  function card(o) {
    if (o.chart === "hate" && window.FBI_YEARS) return hateCard(o, window.FBI_YEARS);
    const c = el("canvas"), W = c.width = 1080, H = c.height = 1440, g = c.getContext("2d"), mid = W / 2, im = bgImg || {};
    const lin = (x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, v]) => q.addColorStop(p, v)); return q; };
    const center = (t, y, gap = 0) => { const w = g.measureText(t).width + gap * ([...t].length - 1); g.textAlign = "left"; drawSpacedText(g, t, mid - w / 2, y, gap); return w; };
    const rule = (y, half, col = "201,163,92") => { g.strokeStyle = lin(mid - half, 0, mid + half, 0, [0, `rgba(${col},0)`], [.25, `rgba(${col},.9)`], [.75, `rgba(${col},.9)`], [1, `rgba(${col},0)`]); g.lineWidth = 2; g.beginPath(); g.moveTo(mid - half, y); g.lineTo(mid + half, y); g.stroke(); };
    g.fillStyle = lin(0, 0, W, H, [0, "#fbf8ef"], [.5, "#f6f0df"], [1, "#f9f4e7"]); g.fillRect(0, 0, W, H);
    g.fillStyle = "#fffdf7"; g.fillRect(37, 37, W - 74, H - 74); if (im.kuang) drawFrame(g, im.kuang, 34, 34, W - 68, H - 68, 128);
    { const q = g.createRadialGradient(mid, 560, 60, mid, 560, 470); q.addColorStop(0, "rgba(250,238,205,.85)"); q.addColorStop(1, "rgba(250,238,205,0)"); g.fillStyle = q; g.beginPath(); g.arc(mid, 560, 470, 0, 7); g.fill(); }
    if (im.tuan) { g.save(); g.globalAlpha = .13; g.drawImage(im.tuan, mid - 390, 180, 780, 780); g.restore(); }
    drawSeal(g, mid - 39, 104, 78, 120);
    g.textBaseline = "alphabetic"; g.fillStyle = "#1e2a26"; g.font = `700 ${zh ? 36 : 34}px ${SERIF}`; center(L("亚裔挺身学院", "Asians Stand Up"), 282, zh ? 10 : 1); rule(312, 250);
    let y;
    if (o.did) {
      const n = o.did.filter(x => x[0] !== "sign").length, cn = ["", "一", "两", "三", "四", "五", "六"][n];
      const [a, b] = n ? [L("我寄出了", "I Sent"), zh ? `${cn}封信` : n === 1 ? "a Letter" : `${n} Letters`] : [L("我在请愿书上", "I Signed"), L("签了名", "the Petition")];
      g.fillStyle = "#1e2a26"; g.font = zh ? `400 84px ${BRUSH}` : `600 68px ${SERIF}`; center(a, 424, zh ? 8 : 0);
      const S = zh ? 200 : 128, by = zh ? 618 : 572; g.font = zh ? `400 ${S}px ${BRUSH}` : `700 ${S}px ${SERIF}`;
      g.save(); g.shadowColor = "rgba(110,76,14,.26)"; g.shadowBlur = 12; g.shadowOffsetY = 6; g.fillStyle = lin(180, by - S, 900, by, [0, "#8a6420"], [.22, "#c9973c"], [.4, "#8f6a22"], [.62, "#d6ab54"], [.8, "#9a7226"], [1, "#7a5716"]); center(b, by, zh ? 10 : 0); g.restore();
      // 一封信，一颗玉子
      const k = Math.max(1, n), step = 78; for (let i = 0; i < k; i++) { const cx = mid + (i - (k - 1) / 2) * step, cy = zh ? 696 : 656, q = g.createRadialGradient(cx - 9, cy - 11, 2, cx, cy, 28); q.addColorStop(0, "#eef8ee"); q.addColorStop(.34, "#9fcbb4"); q.addColorStop(.78, "#3f8a73"); q.addColorStop(1, "#276153"); g.save(); g.shadowColor = "rgba(30,70,56,.34)"; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillStyle = q; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill(); g.restore(); g.strokeStyle = "rgba(212,172,90,.85)"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 31, 0, 7); g.stroke(); }
      const it = o.did.map(x => L(x[1], x[2])); let fs = 36; for (; fs > 26; fs--) { g.font = `600 ${fs}px ${SERIF}`; if (Math.max(...it.map(t => g.measureText(t).width)) <= 690) break; }
      const row = it.length > 4 ? 58 : 64, wmax = Math.max(...it.map(t => g.measureText(t).width)), x0 = mid - (wmax + 54) / 2; y = (zh ? 796 : 764) + (5 - it.length) * 14;
      for (const t of it) { g.strokeStyle = "#b0852f"; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(x0, y - 13); g.lineTo(x0 + 10, y - 3); g.lineTo(x0 + 29, y - 26); g.stroke(); g.fillStyle = "#1e2a26"; g.textAlign = "left"; g.fillText(t, x0 + 54, y); y += row; }
      const m = mine(o); g.fillStyle = "#1f5547"; g.font = `700 ${zh ? 37 : 33}px ${SERIF}`; y = Math.max(y + 14, 1076); for (const t of lines(g, L(...m.b), 800, 2)) { center(t, y, zh ? 1 : 0); y += 48; }
    } else {
      const fit = (t, w) => zh && t.includes("：") ? (([a, b]) => [...lines(g, a + "：", w, 2), ...lines(g, b, w, 3)])(t.split(/：(.*)/s)) : lines(g, t, w, 4);
      let size = zh ? 76 : 64, ls; for (; size > 46; size -= 3) { g.font = `700 ${size}px ${SERIF}`; ls = fit(o.title, 760); if (ls.length <= (zh ? 3 : 4)) break; }
      y = 430; g.save(); g.shadowColor = "rgba(20,60,46,.16)"; g.shadowBlur = 6; g.shadowOffsetY = 3; for (const t of ls.slice(0, 4)) { g.fillStyle = lin(0, y - size, 0, y + 8, [0, "#2f7a64"], [.5, "#17493a"], [1, "#1f5a48"]); center(t, y, zh ? 2 : 0); y += size * 1.36; } g.restore();
      const f2 = zh ? 40 : 36, lh = zh ? 66 : 54, top = y + 18; g.font = `500 ${f2}px ${SERIF}`; g.fillStyle = "#2d3833";
      const max = Math.max(2, Math.min(7, Math.floor((1120 - top) / lh))); let say = lines(g, o.lead, 730, max);
      // 放不下时停在一句话的末尾，不把话说一半
      if (/(…|\.\.\.)$/.test(say[say.length - 1] || "")) { const parts = o.lead.match(/[^。！？.!?]+[。！？.!?]+[”"）)]*\s*/g) || []; for (let k = parts.length - 1; k > 0; k--) { const q = lines(g, parts.slice(0, k).join("").trim(), 730, max + 1); if (q.length <= max) { say = q; break; } } }
      y = top; if (say.length === 1) center(say[0], y); else { const w = Math.max(...say.map(t => g.measureText(t).width)); g.textAlign = "left"; for (const t of say) { g.fillText(t, mid - w / 2, y); y += lh; } }
      if (im.tuan && 1130 - y > 190) { const d = Math.min(250, 1130 - y - 30); g.drawImage(im.tuan, mid - d / 2, y + (1130 - y - d) / 2 - 16, d, d); }
    }
    rule(1170, 400);
    const m = qr(o.url); if (m) { g.fillStyle = "#fff"; g.fillRect(744, 1192, 160, 160); g.strokeStyle = "#c9a35c"; g.lineWidth = 2; g.strokeRect(740, 1188, 168, 168); drawQR(g, m, 744, 1192, 160); }
    g.textAlign = "left"; g.fillStyle = "#8a6420";
    if (o.did && zh) { g.font = `400 62px ${BRUSH}`; drawSpacedText(g, "下一个，就是你", 176, 1262, 1); } else { g.font = `700 ${zh ? 42 : 40}px ${SERIF}`; g.fillText(o.did ? "Your Turn" : L("发给一个用得上的人", "Pass This On"), 176, 1256); }
    g.fillStyle = "#3d4a43"; g.font = `500 ${zh ? 27 : 25}px ${SERIF}`; g.fillText(o.did ? L("长按或扫一扫，签名、寄信", "Scan to sign and send") : L("长按或扫一扫，打开这一页", "Scan to open this page"), 178, 1310);
    g.fillStyle = "#5d6a62"; g.font = `500 24px ${SERIF}`; g.fillText("asiansstandup.org　#WeAreJacky", 178, 1349);
    return c;
  }

  /* 面板 */
  let dlg, cur, tone = 0;
  const clean = u => { try { const x = new URL(u); return x.href; } catch { return u; } };
  const here = () => { const c = document.querySelector('link[rel="canonical"]'), v = document.querySelector(".view.on:not(#v-home)"), h = (v || document).querySelector("h1,h2"), l = (v || document).querySelector(".lede");
    const home = c && /^\/(en\/)?$/.test(new URL(c.href).pathname) && !v;
    return {title: (document.querySelector('meta[property="og:title"]')?.content && home) ? L("有人站出来，我们就落下一子", "Someone Stood Up. We Place a Stone.") : (h?.textContent || document.title).trim().replace(/\s+/g, " "),
      url: (c ? c.href : location.origin + location.pathname) + (v ? location.hash : ""), lead: (home ? L("看北美哪些地方已经有人站出来；遇到歧视和暴力时怎么说、怎么取证、怎么求助，这里都有。", "See where people have stood up across North America. Learn what to say, how to keep evidence, and where to get help.") : l?.textContent || "").trim().replace(/\s+/g, " ") || document.querySelector('meta[name="description"]')?.content || ""}; };
  const first = s => (s.match(/^.*?[。！？.!?](?=\s|$|[^\d])/) || [s])[0];
  const TONES = [
    [L("发给朋友家人", "To a friend"), o => L(`我刚看到这个，觉得你也用得上：《${o.title}》\n${first(o.lead)}\n${o.url}`, `Thought of you when I saw this: ${o.title}\n${first(o.lead)}\n${o.url}`)],
    [L("发家长群", "To a parent group"), o => L(`各位家长，分享一页：《${o.title}》\n孩子和老人遇到歧视、欺负的时候，可以照着说、照着做。免费，不用登录，中文写的。\n${o.url}`, `Parents, sharing this page: ${o.title}\nPlain steps for when our kids or elders are targeted. Free, no sign-up.\n${o.url}`)],
    [L("发朋友圈、小红书", "To post publicly"), o => L(`一个人的力气很小，但每一子都看得见。\n今天我转一页：《${o.title}》\n遇到了，别一个人扛。也请你转给一个人。\n${o.url}\n#亚裔挺身学院 #WeAreJacky`, `One person can only do so much, but it adds up when people can see it.\nToday I'm passing on: ${o.title}\nIf it happens to you, you don't have to carry it alone.\n${o.url}\n#AsiansStandUp #WeAreJacky`)],
    [L("英文版", "In Chinese"), o => L(`Asians Stand Up is a free site on what to say, how to report and how to look out for each other when Asians are targeted.\n${o.url}\n#AsiansStandUp #WeAreJacky`, `亚裔挺身学院：遇到歧视和暴力时怎么说、怎么取证、怎么求助。免费，不用登录。\n${o.url}\n#亚裔挺身学院 #WeAreJacky`)]
  ];
  /* 分享《平安回家》介绍页时用的话 */
  const BK = ["三十多位作者为梁杰财写了一本书，叫《平安回家》，中英文都有。", "More than thirty writers made a book for Jacky Liang. It is called Getting Home Safe, in English and Chinese."];
  const bZ = u => u.replace("/en/", "/"), bE = u => bZ(u).replace(/\/book\//, "/en/book/");
  const BOOK = [
    o => L(`${BK[0]}\n看完书，还可以接着做三件事：跟着案子往前走，推动法案，学法律。\n${bZ(o.url)}`, `${BK[1]}\nThe page also has three things to do next: follow the case, move the bills forward, and learn the law.\n${bE(o.url)}`),
    o => L(`各位家长，介绍一本书：《平安回家》。三十多位亚裔作者写给梁杰财，有家长，有学生，也有老师。\n这一页还有免费的短课，可以和孩子一起学：遇到事怎么开口，怎么报案。\n${bZ(o.url)}`, `Parents, a book to share: Getting Home Safe. More than thirty Asian American writers, including parents and students, wrote it for Jacky Liang.\nThe page also links to free ten-minute lessons to take with your kids: what to say and how to report.\n${bE(o.url)}`),
    o => L(`他下班回家，没有到家。\n${BK[0]}\n看完以后，请一起往前推一步，让下一个人平安到家。\n${bZ(o.url)}\n#平安回家 #GettingHomeSafe #亚裔挺身学院`, `He was on his way home from work. He never got there.\n${BK[1]}\nRead it, then take one step with us so the next person gets home safe.\n${bE(o.url)}\n#GettingHomeSafe #AsiansStandUp`),
    o => L(`${BK[1]}\nRead about it, then follow the case, move the bills forward, and learn the law.\n${bE(o.url)}\n#GettingHomeSafe #AsiansStandUp`, `${BK[0]}\n看完书，还可以跟进案件、推动法案、学法律。\n${bZ(o.url)}\n#平安回家 #亚裔挺身学院`)
  ];
  /* 分享请愿页和寄信页时用的话：签名、寄信两件事一起说。网址单独一行 */
  const PZ = u => u.replace("/en/", "/"), PE = u => PZ(u).replace(/\/(petition|letters)\//, "/en/$1/");
  const CASE = ["纽约市 2025 年结了 200 起仇恨犯罪案件，有几起针对亚裔？报告没有写。", "New York City resolved 200 hate crime cases in 2025. How many victims were Asian? The report does not say."];
  const petZh = (o, who) => `${who}\n1. 签请愿书《抓到人以后呢？》，要求公开仇恨犯罪案件的结果。${CASE[0]}\n2. 把写好的信寄给检察官、市议会、州长和你的议员。选住的地方，填上名字就能寄。\n不住在纽约也能做。\n打开这一页：\n${PZ(o.url)}`;
  const petEn = (o, who) => `${who}\n1. Sign the petition “After the Arrest, Then What?” It asks for the outcome of hate crime cases to be made public. ${CASE[1]}\n2. Send the letters to the District Attorney, the City Council, the Governor and your own legislators. They are already written. Choose where you live, add your name, and send.\nYou can do both from any state.\nOpen this page:\n${PE(o.url)}`;
  const PET = [
    o => L(petZh(o, "请你和我一起做两件事："), petEn(o, "Will you do two things with me?")),
    o => L(petZh(o, "各位家长，请全家一起做两件事，各签自己的名字："), petEn(o, "Parents, here are two things our families can do together, each in our own name:")),
    o => L(`抓到人以后呢？\n${CASE[0]}\n签请愿书，再把写好的信寄出去，两件事都在这一页。做完，再转给一个人。\n#亚裔挺身学院 #WeAreJacky\n${PZ(o.url)}`, `After the arrest, then what?\n${CASE[1]}\nSign the petition, then send the letters. Both are on this page.\n#AsiansStandUp #WeAreJacky\n${PE(o.url)}`),
    o => L(petEn(o, "Will you do two things with me?"), petZh(o, "请你和我一起做两件事："))
  ];
  /* 晒自己做的事：签了名、寄了哪几封信。只写做了什么，不带住址和信的内容 */
  const LAW = /^(council|testimony|gov|sen|asm|leg|sign)$/;
  const mine = o => { const n = o.did.filter(x => x[0] !== "sign").length, law = o.did.some(x => LAW.test(x[0]));
    return {t: n ? [`我寄出了 ${n} 封信`, n === 1 ? "I Sent a Letter" : `I Sent ${n} Letters`] : ["我在请愿书上签了名", "I Signed the Petition"],
      b: law ? ["我参与了推动立法，也替社区开了口。", "I pushed for new law and spoke up for my community."] : ["我为查清真相出了力，也替社区开了口。", "I pushed for the truth and spoke up for my community."],
      l: [o.did.map(x => "✓ " + x[1]).join("\n"), o.did.map(x => "✓ " + x[2]).join("\n")]}; };
  const mZ = (o, a) => { const m = mine(o); return `${a || m.t[0] + "，为梁杰财，也为每个坐地铁回家的人。"}\n${m.l[0]}\n${m.b[0]}\n签名和信都准备好了，不住在纽约也能做。\n下一个就是你：\n${PZ(o.url)}`; };
  const mE = (o, a) => { const m = mine(o); return `${a || m.t[1].replace(/^(.)(.*)$/, (x, c, d) => c + d.toLowerCase()) + ", for Jacky Liang and for everyone riding home tonight."}\n${m.l[1]}\n${m.b[1]}\nThe petition and the letters are ready, and you can do both from any state.\nYou’re next:\n${PE(o.url)}`; };
  const MINE = [
    o => L(mZ(o), mE(o)),
    o => L(mZ(o, `各位家长，为了孩子和老人平安回家，${mine(o).t[0]}。`), mE(o, `Parents, I did something for the safety of our kids and elders. ${mine(o).t[1].replace(/^(.)(.*)$/, (x, c, d) => c + d.toLowerCase())}.`)),
    o => L(`今天，我真的行动了。\n${mine(o).t[0]}：\n${mine(o).l[0]}\n${mine(o).b[0]}落子有声，下一个是你。\n#亚裔挺身学院 #WeAreJacky\n${PZ(o.url)}`, `Today I took action.\n${mine(o).l[1]}\n${mine(o).b[1]}\nYou’re next.\n#AsiansStandUp #WeAreJacky\n${PE(o.url)}`),
    o => L(mE(o), mZ(o))
  ];
  /* 分享反亚裔案件逐年图时用的话 */
  const HATE = [
    o => L(`你看看这张图：${o.title}，${o.lead}\n图里是 FBI 从 2019 到 2025 年的数字，来源都在这一页。\n${o.url}`, `Take a look at this chart. ${o.title}. ${o.lead}\nThese are FBI numbers from 2019 to 2025, with sources on the page.\n${o.url}`),
    o => L(`各位家长，这张图值得看一眼：${o.title}，${o.lead}\n也和孩子说一声：遇到了别忍着，先告诉大人，记下来，报上去。\n${o.url}`, `Parents, this chart is worth a minute. ${o.title}. ${o.lead}\nPlease tell your kids: if it happens, tell an adult, write it down, and report it.\n${o.url}`),
    o => L(`${o.title}，${o.lead}\n别习惯，别沉默。看见了，就转给一个人。\n${o.url}\n#亚裔挺身学院 #WeAreJacky`, `${o.title}. ${o.lead}\nDon't get used to it. Don't stay quiet. Pass it on to one person.\n${o.url}\n#AsiansStandUp #WeAreJacky`),
    o => L(`In 2025, the FBI recorded 357 anti-Asian hate crime incidents, 1.8 times the 2019 count.\n${o.url.replace("/tracker/", "/en/tracker/")}\n#AsiansStandUp #WeAreJacky`, `2025 年，FBI 记录了 357 起反亚裔案件，是 2019 年的 1.8 倍。\n${o.url.replace("/en/tracker/", "/tracker/")}\n#亚裔挺身学院 #WeAreJacky`)
  ];
  /* 分享 31 天地图复盘动画时用的话（最后单独一行放完整网址，前后不加标点） */
  const DAYS = [
    o => L(`你看看这段 31 天复盘动画：${o.title}\n${o.lead}\n点开就能直接播放：\n${o.url}`, `Watch this 31-day replay: ${o.title}\n${o.lead}\nOpen to play it right away:\n${o.url}`),
    o => L(`各位家长，这段十几秒的动画值得看一眼：${o.title}\n${o.lead}\n点开直接播放：\n${o.url}`, `Parents, these 19 seconds are worth a look: ${o.title}\n${o.lead}\nOpen to play:\n${o.url}`),
    o => L(`${o.title}\n${o.lead}\n#亚裔挺身学院 #WeAreJacky\n${o.url}`, `${o.title}\n${o.lead}\n#AsiansStandUp #WeAreJacky\n${o.url}`),
    o => L(`After Jacky Liang, Who Stood Up? Watch 31 days across North America unfold day by day.\n#AsiansStandUp #WeAreJacky\n${o.url.replace("/share/days/", "/en/share/days/")}`, `梁杰财遇害以后，谁站了出来？看北美 31 天一天一天发生。\n#亚裔挺身学院 #WeAreJacky\n${o.url.replace("/en/share/days/", "/share/days/")}`)
  ];
  /* 分享逐年地图动画时用的话（最后单独一行放完整网址，前后不加标点） */
  const YEARS = [
    o => L(`你看看这段动画：美国反亚裔仇恨犯罪，从 2019 到 2025，一年一年在地图上变化。\n${o.lead}\n点开可以自己看每个城市：\n${o.url}`, `Watch this: anti-Asian hate crimes on the U.S. map, year by year from 2019 to 2025.\n${o.lead}\nOpen it to look up any city:\n${o.url}`),
    o => L(`各位家长，这段十几秒的动画值得看一眼：美国反亚裔仇恨犯罪，一年一年在地图上变化。\n${o.lead}\n也和孩子说一声：遇到了别忍着，先告诉大人，记下来，报上去。\n${o.url}`, `Parents, these 15 seconds are worth your time: anti-Asian hate crimes on the U.S. map, year by year.\n${o.lead}\nPlease tell your kids: if it happens, tell an adult, write it down, and report it.\n${o.url}`),
    o => L(`七年，一张地图。\n${o.lead}\n别习惯，别沉默。看见了，就转给一个人。\n#亚裔挺身学院 #WeAreJacky\n${o.url}`, `Seven years, one map.\n${o.lead}\nDon't get used to it. Don't stay quiet. Pass it on to one person.\n#AsiansStandUp #WeAreJacky\n${o.url}`),
    o => L(`Seven years, one map: 199 anti-Asian hate crime incidents reported to the FBI in 2019, 781 in 2021, 357 in 2025.\n#AsiansStandUp #WeAreJacky\n${o.url.replace("/share/years/", "/en/share/years/").replace("/tracker/", "/en/tracker/")}`, `七年，一张地图：警方上报给 FBI 的反亚裔案件，2019 年 199 起，2021 年 781 起，2025 年 357 起。\n#亚裔挺身学院 #WeAreJacky\n${o.url.replace("/en/share/years/", "/share/years/").replace("/en/tracker/", "/tracker/")}`)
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
    const fill = () => { [...tones.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === tone))); ta.value = (cur.did ? MINE[tone] : cur.chart === "days" ? DAYS[tone] : cur.chart === "years" ? YEARS[tone] : cur.chart === "hate" ? HATE[tone] : /\/book\/$/.test(cur.url) ? BOOK[tone] : /\/(petition|letters\/together)\/$/.test(cur.url) ? PET[tone] : TONES[tone][1])(cur); };
    dlg.fill = t => { say.textContent = ""; dlg.querySelector("h2").textContent = cur.video ? L("把这段动画发出去", "Share this animation") : cur.chart ? L("把这张图发出去", "Share this chart") : cur.did ? L("晒一下你做的事", "Share what you did") : L("发给一个用得上的人", "Pass this on to one person"); tone = +t || 0; fill();
      img.hidden = !!cur.video; vid.hidden = gifB.hidden = sendLink.hidden = !cur.video;
      send.className = cur.video ? "btn" : "btn gold";
      send.textContent = cur.video ? L("发视频", "Send video") : L("直接发出去", "Share now");
      saveB.textContent = cur.video ? L("存视频", "Save video") : L("存图片", "Save picture");
      tip.textContent = cur.video ? L("发链接点开就能直接播放；发视频适合朋友圈、小红书；存动图可直接发微信群。", "Send the link so friends play it with one tap; video works for social posts and GIF for group chats.") : L("微信里长按图片，就能打开这一页。", "The QR code opens this page.");
      if (cur.video) { loadClip(cur.video); vid.muted = true; vid.src = cur.video + ".mp4"; vid.play().catch(() => {}); } else { img.src = card(cur).toDataURL("image/png"); if (!bgImg) bgReady().then(() => { if (!cur.video && dlg.open) img.src = card(cur).toDataURL("image/png"); }); } };
    dlg.addEventListener("close", () => vid.pause());
    document.body.append(dlg);
  }
  function open(o = {}) { cur = {...here(), ...Object.fromEntries(Object.entries(o).filter(([, v]) => v))}; cur.url = clean(cur.url); if (cur.did) { const m = mine(cur); cur.title = L(...m.t); cur.lead = L(`为梁杰财，也为每个坐地铁回家的人。${m.b[0]}下一个，就是你。`, `For Jacky Liang, and for everyone riding home tonight. ${m.b[1]} You’re next.`); } if (!dlg) build(); dlg.fill(o.tone); dlg.showModal(); }
  document.addEventListener("click", e => { const b = e.target.closest("[data-share]"); if (!b) return; e.preventDefault(); open({title: b.dataset.title, url: b.dataset.url, lead: b.dataset.lead, tone: b.dataset.tone, chart: b.dataset.chart, video: b.dataset.video, did: b.dataset.did && JSON.parse(b.dataset.did)}); });
  window.Share = {open, qr, card, here};
})();

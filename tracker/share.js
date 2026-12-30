/* 落子和分享。先把做过的事记给自己看，再请朋友接着落子。
   为什么这样设计：见项目清单第 1 条。 */
(() => {
  "use strict";
  const {zh, esc, L, page, store, call, status} = window.Site, T = window.Tiles, $ = id => document.getElementById(id);
  if (!$("acts")) return;
  // id, 做了什么, 说明, 分享时怎么说, 去哪里做
  const ACTS = [
    ["read", ["读完他的故事", "Read his story"], ["三分钟，知道发生了什么、案子走到哪一步", "Three minutes: what happened and where the case stands"], ["读完了他的故事", "read his story"], "tracker/#case"],
    ["phrase", ["学会一句当场能说的话", "Learn one line you can say out loud"], ["选一个场景，念三遍", "Pick a scenario and say it three times"], ["学会了一句当场能说的话", "learned one line to say out loud"], "scenarios/"],
    ["share", ["把一节课发给一个人", "Send one lesson to one person"], ["家人、同事或孩子的家长群", "Family, a coworker, a parent group"], ["把一节课发给了身边的人", "sent a lesson to someone close to me"], "academy/"],
    ["bystander", ["学一次旁观者出手", "Practice stepping in as a bystander"], ["分散、记录、陪伴、报警", "Distract, document, stay with them, call for help"], ["学会了怎么帮陌生人", "learned how to help a stranger"], "academy/m03/"],
    ["lesson", ["学完一节学院课程", "Finish one lesson"], ["从“遇到暴力和骚扰时怎么办”开始", "Start with what to do in the first seconds"], ["学完了一节课", "finished a lesson"], "academy/"],
    ["letter", ["给州议员写信", "Write to your state legislator"], ["要求 2027 年会期重提 Jacky's Law", "Ask them to bring back Jacky's Law in the 2027 session"], ["给州议员写了一封信", "wrote to my state legislator"], "academy/m09/"],
    ["testify", ["1 月 12 日去市议会作证", "Testify at City Council on January 12"], ["上午 10 点，市政厅。现场、Zoom、电话或书面都行", "10 a.m. at City Hall: in person, by Zoom or phone, or in writing"], ["报名去市议会作证", "signed up to testify"], "tracker/#case"],
    ["vigil", ["参加一次本地悼念或集会", "Go to a local vigil or rally"], ["带上朋友，和平、不对立", "Bring a friend. Peaceful, no confrontation"], ["参加了本地的悼念", "went to a local vigil"], "tracker/#board"],
    ["report", ["遇到仇恨就报警并记录", "Report hate and keep a record"], ["时间、地点、原话、录像", "Time, place, exact words, video"], ["把遇到的事报了警、留了记录", "reported what happened and kept a record"], "academy/m04/"],
    ["story", ["写下自己的经历", "Write down what happened to you"], ["三句话也可以，会帮到下一个人", "Three sentences is enough. It helps the next person"], ["写下了自己的经历", "wrote down my own story"], "contribute/"]
  ];
  const by = Object.fromEntries(ACTS.map(a => [a[0], a])), EN = {AK:"Alaska",ME:"Maine",WI:"Wisconsin",VT:"Vermont",NH:"New Hampshire",WA:"Washington",ID:"Idaho",MT:"Montana",ND:"North Dakota",MN:"Minnesota",IL:"Illinois",MI:"Michigan",NY:"New York",MA:"Massachusetts",OR:"Oregon",NV:"Nevada",WY:"Wyoming",SD:"South Dakota",IA:"Iowa",IN:"Indiana",OH:"Ohio",PA:"Pennsylvania",NJ:"New Jersey",CT:"Connecticut",RI:"Rhode Island",CA:"California",UT:"Utah",CO:"Colorado",NE:"Nebraska",MO:"Missouri",KY:"Kentucky",WV:"West Virginia",VA:"Virginia",MD:"Maryland",DE:"Delaware",AZ:"Arizona",NM:"New Mexico",KS:"Kansas",AR:"Arkansas",TN:"Tennessee",NC:"North Carolina",SC:"South Carolina",DC:"Washington, DC",OK:"Oklahoma",LA:"Louisiana",MS:"Mississippi",AL:"Alabama",GA:"Georgia",HI:"Hawaii",TX:"Texas",FL:"Florida",PR:"Puerto Rico",GU:"Guam",YT:"Yukon",NT:"Northwest Territories",NU:"Nunavut",BC:"British Columbia",AB:"Alberta",SK:"Saskatchewan",MB:"Manitoba",ON:"Ontario",QC:"Quebec",NB:"New Brunswick",NS:"Nova Scotia",PE:"Prince Edward Island",NL:"Newfoundland and Labrador"};
  const place = c => c && (zh ? T.NAMES[c] : EN[c]) || "";
  let done = store.get("duel-acts", []).filter(i => by[i]), region = store.get("duel-region", ""), lit = store.get("duel-lit", []), tone = 0, on = false;
  if (!EN[region]) region = "";
  const link = () => { const u = new URL(page("tracker/")); if (region) u.searchParams.set("from", region); if (done.length) u.searchParams.set("a", done[done.length - 1]); u.hash = "join"; return u.href; };
  const list = () => done.map(i => L(...by[i][3])).join(L("，", ", "));
  const TONES = [
    [["发朋友圈", "For friends"], () => L(`${region ? "我在" + place(region) + "。" : ""}为梁杰财，我${list()}。\n一个人的力气很小，但每一子都看得见。\n请你接着落一子：`, `${region ? "I'm in " + place(region) + ". " : ""}For Jacky Liang, I ${list()}.\nIt's a small thing. Small things add up when people can see them.\nYour move:`)],
    [["发家长群", "For a parent group"], () => L(`各位家长，我最近为梁杰财做了${done.length}件小事：${list()}。\n这个网站教孩子和老人遇到歧视和暴力时怎么说、怎么留证据，中英文都有，免费。\n先看这一页：`, `Hi all. After what happened to Jacky Liang, I ${list()}.\nThis free site shows kids and grandparents what to say and what to save when they face racism or violence, in Chinese and English.\nStart here:`)],
    [["请三个人", "Ask three people"], () => L(`我为梁杰财落了 ${done.length} 子。我想请你们三位各落一子，做一件五分钟的小事就行：\n1. @\n2. @\n3. @\n从这里开始：`, `I've made ${done.length} ${done.length === 1 ? "move" : "moves"} for Jacky Liang. I'm asking three of you to make one each. Five minutes is enough:\n1. @\n2. @\n3. @\nStart here:`)],
    [["英文版", "Chinese version"], () => zh ? `For Jacky Liang, I ${done.map(i => by[i][3][1]).join(", ")}.\nSmall things add up when people can see them. Your move:` : `为梁杰财，我${done.map(i => by[i][3][0]).join("，")}。\n一个人的力气很小，但每一子都看得见。请你接着落一子：`]
  ];
  const START = [
    () => L(`${region ? "我在" + place(region) + "。" : ""}梁杰财遇害以后，北美很多地方有人站出来，这张棋盘一格一格记着。\n请你也看一眼，落下你的一子：`, `${region ? "I'm in " + place(region) + ". " : ""}Since Jacky Liang was killed, people across North America have been standing up. This board keeps track.\nTake a look and make your move:`),
    () => L(`各位家长，这个网站记着北美哪里有人站出来，也教孩子和老人遇到歧视和暴力时怎么说、怎么留证据。免费，不用登录：`, `Parents: this site tracks where people are standing up, and teaches kids and elders what to say and how to keep evidence. Free, no sign-up:`),
    () => L(`为梁杰财，我想请你们三位各落一子，做一件五分钟的小事就行：\n1. @\n2. @\n3. @\n从这里开始：`, `For Jacky Liang, I'm asking three of you to make one five-minute move:\n1. @\n2. @\n3. @\nStart here:`),
    () => zh ? "Since Jacky Liang was killed, people across North America have been standing up. This board keeps track. Your move:" : "梁杰财遇害以后，北美很多地方有人站出来。请你也落下一子："
  ];
  const text = () => (done.length ? TONES[tone][1]() : START[tone]()) + "\n" + link() + "\n#WeAreJacky";

  /* 图片：把自己的一子画在棋盘上 */
  function card() {
    const c = document.createElement("canvas"), W = c.width = 1080, H = c.height = 1440, g = c.getContext("2d"), serif = '"Songti SC","Noto Serif SC","Source Han Serif SC",Georgia,serif', sans = '"PingFang SC","Noto Sans SC",system-ui,sans-serif';
    g.fillStyle = "#6b4527"; g.fillRect(0, 0, W, H); g.fillStyle = "#123026"; g.fillRect(26, 26, W - 52, H - 52);
    const s = 74, x0 = (W - 12 * s) / 2, y0 = 92, pos = T.pos();
    for (let r = 0; r < 12; r++) for (let k = 0; k < 12; k++) { g.fillStyle = (k + r) % 2 ? "#a9793f" : "#e3c896"; g.fillRect(x0 + k * s, y0 + r * s * .86, s, s * .86); }
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const k in pos) { const [col, row] = pos[k], X = x0 + (col - .5) * s, Y = y0 + (row - .5) * s * .86, me = k === region; if (me) { g.beginPath(); g.arc(X, Y, 62, 0, 7); g.fillStyle = "rgba(255,232,170,.55)"; g.fill(); }
      g.beginPath(); g.arc(X, Y, me ? 42 : 22, 0, 7); const gr = g.createRadialGradient(X - 9, Y - 11, 3, X, Y, me ? 42 : 24); gr.addColorStop(0, me ? "#fff3cf" : "#fbf5e6"); gr.addColorStop(1, me ? "#c9983a" : "#cfc3a6"); g.fillStyle = gr; g.fill(); g.fillStyle = "#2a2118"; g.font = `700 ${me ? 27 : 16}px ${sans}`; g.fillText(k, X, Y + 1); }
    let y = y0 + 12 * s * .86 + 66; g.fillStyle = "#e8c877"; g.font = `700 54px ${serif}`; g.fillText(done.length ? L(`我为梁杰财落下 ${done.length} 子`, `${done.length} ${done.length === 1 ? "move" : "moves"} for Jacky Liang`) : L("请你为梁杰财落下一子", "Make a move for Jacky Liang"), W / 2, y);
    g.fillStyle = "#f4ecd8"; g.font = `400 33px ${sans}`; y += 66;
    const items = done.slice(-3).map(i => L(...by[i][1])); if (region) items.unshift(L("我在", "From ") + place(region));
    for (const t of items) { g.fillText(t, W / 2, y); y += 47; }
    g.fillStyle = "#e8c877"; g.font = `700 36px ${serif}`; g.fillText(L("轮到你落子", "Your move"), W / 2, H - 116); g.fillStyle = "#c3bca7"; g.font = `400 25px ${sans}`; g.fillText(L("亚裔挺身学院  #WeAreJacky", "Asians Stand Up  #WeAreJacky"), W / 2, H - 70);
    return c;
  }
  const blob = () => new Promise(r => card().toBlob(r, "image/png"));

  $("share").innerHTML = `<p class="sh-n"><span>${L("我为梁杰财落下了", "For Jacky Liang, I've made")}</span><span class="num" id="mine">0</span><span id="minel"></span></p>
   <div id="shon" hidden>
    <label class="sh-r">${L("我在", "I'm in")}<select id="shr"><option value="">${L("不写地方", "Rather not say")}</option>${Object.keys(EN).sort((a, b) => place(a).localeCompare(place(b), zh ? "zh" : "en")).map(c => `<option value="${c}">${esc(place(c))}</option>`).join("")}</select></label>
    <img id="shimg" alt="${L("你的落子图片：棋盘上点亮了你所在的地方", "Your card: the board with your place lit up")}">
    <div class="sh-t" id="sht" role="group" aria-label="${L("选一种说法", "Choose the wording")}">${TONES.map((t, i) => `<button type="button" data-i="${i}">${L(...t[0])}</button>`).join("")}</div>
    <p id="sharetext"></p>
    <div class="sh-b"><button class="btn gold" id="shsend" type="button">${L("发给朋友", "Send to a friend")}</button><button class="btn" id="copy" type="button">${L("复制文字", "Copy the text")}</button><button class="btn" id="shsave" type="button">${L("存图片", "Save the picture")}</button></div>
    <p class="sh-w">${L("也可以直接打开：", "Or open: ")}<a id="shwa" target="_blank" rel="noopener">WhatsApp</a>${L("、", ", ")}<a id="shx" target="_blank" rel="noopener">X</a>${L("、", ", ")}<a id="shfb" target="_blank" rel="noopener">Facebook</a>${L("、", ", ")}<a id="shem">${L("邮件", "Email")}</a></p>
    ${zh ? '<p class="note">发微信或小红书：先存图片，再复制文字，到那边粘贴。</p>' : ""}
    <div id="shall" hidden><button class="btn" id="shlit" type="button"></button><p class="note">${L("只加一个数字：哪个州省、做了哪一类事、哪一天。不记是谁。", "This adds one number: which state or province, what kind of act, which day. Nothing about who you are.")}</p></div>
    <p class="sh-m" id="shm" role="status"></p>
   </div>
   <p id="shoff">${L("左边做完一件点一下，图片上就写上你落的子。现在也可以先发给朋友。", "Tap something you've done and it goes on the picture. You can also send it right now.")}</p>
   <p class="note">${L("你做过什么只记在你自己的浏览器里，我们看不到。", "What you've done stays in your own browser. We can't see it.")}</p>`;
  const say = t => { $("shm").textContent = t; };
  let url;
  async function draw() {
    $("acts").innerHTML = ACTS.map(a => `<div class="act${done.includes(a[0]) ? " on" : ""}"><button type="button" data-id="${a[0]}" aria-pressed="${done.includes(a[0])}"><b>${esc(L(...a[1]))}</b><span>${esc(L(...a[2]))}</span></button><a href="${page(a[4])}">${L("去做", "Do it")}</a></div>`).join("");
    const n = done.length; $("mine").textContent = n; $("minel").textContent = zh ? "子" : n === 1 ? "move" : "moves"; $("shon").hidden = false; $("shoff").hidden = !!n; $("shr").value = region;
    $("sht").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === tone)));
    const t = text(), e = encodeURIComponent; $("sharetext").textContent = t;
    $("shwa").href = "https://wa.me/?text=" + e(t); $("shx").href = "https://x.com/intent/post?text=" + e(t); $("shfb").href = "https://www.facebook.com/sharer/sharer.php?u=" + e(link()); $("shem").href = "mailto:?subject=" + e(L("轮到你落子", "Your move")) + "&body=" + e(t);
    const left = done.filter(i => !lit.includes(i)); $("shall").hidden = !on; $("shlit").disabled = !region || !left.length; $("shlit").textContent = !region ? L("先选你在哪里，再点亮大家的棋盘", "Choose your place to light the shared board") : left.length ? L("点亮大家的棋盘", "Light the shared board") : L("你的子已经在大家的棋盘上", "Your stones are on the shared board");
    const b = await blob(); if (url) URL.revokeObjectURL(url); $("shimg").src = url = URL.createObjectURL(b);
  }
  $("acts").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if (!b) return; const i = b.dataset.id; done = done.includes(i) ? done.filter(x => x !== i) : [...done, i]; store.set("duel-acts", done); say(""); draw().then(() => { const n = $("acts").querySelector(`[data-id="${i}"]`); n && n.focus({preventScroll: true}); }); });
  $("sht").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { tone = +b.dataset.i; draw(); } });
  $("shr").addEventListener("change", e => { region = e.target.value; store.set("duel-region", region); draw(); });
  $("copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(text()); say(L("复制好了，去粘贴吧。", "Copied. Paste it anywhere.")); } catch { say(L("复制没成功，请长按上面的文字手动复制。", "Copy didn't work. Select the text above and copy it.")); } });
  const save = async () => { const a = document.createElement("a"); a.href = URL.createObjectURL(await blob()); a.download = "we-are-jacky.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  $("shsave").addEventListener("click", async () => { await save(); say(L("图片存好了。", "Picture saved.")); });
  $("shsend").addEventListener("click", async () => {
    const file = new File([await blob()], "we-are-jacky.png", {type: "image/png"}), d = {text: text(), files: [file]};
    try { if (navigator.canShare && navigator.canShare(d)) { await navigator.share(d); say(L("谢谢你。又多一个人看见了。", "Thank you. One more person will see this.")); } else if (navigator.share) { await navigator.share({text: text()}); } else { await navigator.clipboard.writeText(text()); await save(); say(L("文字复制好了，图片也存好了，打开聊天就能发。", "Text copied and picture saved. Open a chat and send them.")); } } catch (x) { if (x.name !== "AbortError") say(L("没打开分享，可以用复制文字和存图片。", "Sharing didn't open. Use copy and save instead.")); }
  });
  $("shlit").addEventListener("click", async () => { const left = done.filter(i => !lit.includes(i)); try { for (const act of left) { await call("/stones", {act, region}); lit.push(act); store.set("duel-lit", lit); } say(L("点亮了。", "Lit.")); } catch { say(L("没点亮，请稍后再试。", "That didn't work. Try again later.")); } draw(); total(); });
  async function total() { if (!on) return; try { const j = await call("/stones"); if (j.total) { $("alln").hidden = false; $("alln").textContent = L(`大家一共落了 ${j.total} 子，来自 ${Object.keys(j.by_region).length} 个州省。`, `Together: ${j.total} ${j.total === 1 ? "move" : "moves"} from ${Object.keys(j.by_region).length} ${Object.keys(j.by_region).length === 1 ? "place" : "places"}.`); } } catch { } }
  status.then(s => { on = !!s.stones; draw(); total(); });

  /* 朋友发来的链接：接着落子 */
  const q = new URLSearchParams(location.search), a = by[q.get("a")], from = EN[q.get("from")] ? q.get("from") : "";
  if (a) { $("invite").hidden = false; $("invite").innerHTML = `<div class="wrap"><p>${L(`${from ? "一位在" + esc(place(from)) + "的朋友" : "你的一位朋友"}为梁杰财落了一子：<b>${esc(L(...a[3]))}</b>。轮到你了。`, `${from ? "A friend in " + esc(place(from)) : "A friend"} made a move for Jacky Liang: they <b>${esc(L(...a[3]))}</b>. Your turn.`)}</p><a class="btn gold" href="#join">${L("我来接", "I'll take it")}</a></div>`; }
})();

/* 投稿：四种稿子一张纸。写的内容先存在自己的浏览器里；后台接上才真的发出去。 */
(() => {
  "use strict";
  const {zh, esc, L, page, store, call, status} = window.Site, f = document.getElementById("form"); if (!f) return;
  const $ = id => document.getElementById(id), msg = f.querySelector("[role=status]"), send = f.querySelector("[type=submit]"), prev = $("prev"), kinds = $("kinds");
  const TEXT = {
    story: [L("发生了什么", "What happened"), L("比如：上周二在地铁上，一个人冲我喊……", "For example: last Tuesday on the train, a man started yelling at me…")],
    lead: [L("这条线索讲的是什么", "What is this lead about"), L("比如：昨天圣何塞有人在华人超市门口被打，本地新闻报了。", "For example: someone was attacked outside a Chinese supermarket in San Jose yesterday. Local news covered it.")],
    help: [L("你能帮什么", "How you can help"), L("比如：我是纽约的律师，可以每个月看一页法律内容。或者：我有一批关于排华法案的书单。", "For example: I'm a lawyer in New York and can review one page a month. Or: I have a reading list on the Exclusion Act.")],
    fix: [L("哪里错了，应该是什么", "What is wrong, and what it should say"), L("比如：第 5 课写的期限是 15 天，应该是 30 天。", "For example: lesson 5 says 15 days. It should be 30.")]
  };
  const ERR = {rate: L("现在投稿的人多，过十分钟再试。你写的还在。", "Too many at once. Try again in ten minutes; your text is saved."), short: L("第一格再多写几句，让人看得懂。", "Add a little more to the first box so people can follow."), need_contact: L("请留一个联系方式，不然我们找不到你。", "Please leave a way to reach you."), url: L("链接要以 http 开头，请整条复制过来。", "The link should start with http. Please paste the whole address."), age: L("请先选年龄。", "Please choose your age first.")};
  const want = new URLSearchParams(location.search); let kind = TEXT[want.get("k")] ? want.get("k") : "story", on = false;
  const K = () => kind === "story" ? "story-draft" : "draft-" + kind, el = n => f.elements[n];
  const data = () => { const d = Object.fromEntries(new FormData(f)); delete d.agree; delete d.website; d.kind = kind; return d; };
  const age = () => {
    const v = el("age").value, st = kind === "story"; $("u13").hidden = v !== "under13"; $("teen").hidden = v !== "13-17";
    $("ct").hidden = !(kind === "help" || (st && v === "18+")); send.disabled = st && v === "under13";
    const c = f.querySelector('[value="contact"]'); c.disabled = v === "13-17"; if (c.disabled && c.checked) f.querySelector('[value="anon"]').checked = true;
  };
  function show(k, keep) {
    if (!keep) store.set(K(), data()); kind = k; f.reset(); prev.hidden = true; msg.textContent = "";
    kinds.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
    f.querySelectorAll("[data-for]").forEach(x => { const y = x.dataset.for.split(" ").includes(k); x.hidden = !y; x.querySelectorAll("input,select,textarea").forEach(i => { i.disabled = !y; }); });
    $("lb").textContent = TEXT[k][0]; el("body").placeholder = TEXT[k][1];
    const d = store.get(K(), {}); for (const n in d) { const e = el(n); if (e && n !== "kind") e.value = d[n]; }
    if (k === "help" && want.get("role") && !d.role) el("role").value = want.get("role");
    age(); label();
  }
  const label = () => { send.textContent = on ? L("发给我们", "Send it") : L("存成草稿", "Save as draft"); };
  kinds.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.dataset.k); });
  f.addEventListener("input", () => { store.set(K(), data()); age(); msg.textContent = L("草稿已自动存好", "Draft saved"); });
  const plain = () => { const d = data(), s = n => { const e = el(n); return e?.selectedOptions?.[0]?.value ? e.selectedOptions[0].textContent : ""; }; return [[d.month, d.region, s("place"), s("role")].filter(Boolean).join(L("，", ", ")), d.body, d.did, d.wish, d.url].filter(Boolean).join("\n\n"); };
  $("look").addEventListener("click", () => { prev.hidden = false; prev.innerHTML = `<b>${kind === "story" ? L("别人会看到的样子", "What readers would see") : L("我们会收到的样子", "What we would receive")}</b>\n${esc(plain())}`; prev.scrollIntoView({block: "nearest"}); });
  $("cp").addEventListener("click", async () => { try { await navigator.clipboard.writeText(plain()); msg.textContent = L("全文复制好了。", "Copied."); } catch { msg.textContent = L("没复制成，请手动选中。", "Couldn't copy. Please select the text."); } });
  $("wipe").addEventListener("click", () => { f.reset(); store.set(K(), {}); prev.hidden = true; age(); msg.textContent = L("草稿已删除", "Draft deleted"); });
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (!on) { msg.textContent = store.set(K(), data()) ? L("草稿存好了，只在你的浏览器里。通道开通后回到这一页就能发。", "Saved in your browser only. Come back when submissions open and send it.") : L("浏览器不让存，请先点“复制全文”。", "Your browser blocked saving. Please copy your text."); return; }
    send.disabled = true;
    try {
      const r = await call("/stories", {...data(), website: el("website").value, lang: zh ? "zh" : "en"}); store.set(K(), {}); kinds.hidden = true;
      f.innerHTML = `<h3>${kind === "story" ? L("收到了，谢谢你说出来。", "We have it. Thank you for telling us.") : L("收到了，谢谢你。", "We have it. Thank you.")}</h3><p>${L(`编号 <b>${esc(r.ref)}</b>，请记下来。想改、想撤回，都用这个编号。`, `Your reference is <b>${esc(r.ref)}</b>. Keep it: use it to change or withdraw what you sent.`)}</p>` + (kind === "story" ? `<p>${L("有人看过、去掉身份信息以后才会公开。心里不好受，可以看", "A person reads it and removes identifying details before anything is public. If this brought things up, see ")}<a href="${page("academy/m06/")}">${L("心理支持", "support after trauma")}</a>${L("，或者打 988。", " or call 988.")}</p>` : "");
      f.scrollIntoView({block: "center"});
    } catch (x) { msg.textContent = ERR[x.code] || L("没发出去，你写的还在，请再试一次。", "It didn't send. Your text is still here; please try again."); send.disabled = false; }
  });
  status.then(s => { on = !!s.stories; $("off").hidden = on; label(); });
  show(kind, true);
})();

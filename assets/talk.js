/* 讨论区：<section data-talk="主题">。先审后发；后台没接上时只存草稿。 */
(() => {
  "use strict";
  const {zh, esc, L, page, store, call, status} = window.Site;
  const PROMPTS = {
    tracker: [["你听过这样的话吗？当时怎么回的？", "Have you heard lines like these? What did you say back?"], ["哪一手应得最好？为什么？", "Which reply works best, and why?"], ["你住的地方最近发生了什么？", "What has been happening where you live?"], ["你想对梁杰财的家人说什么？", "What would you say to Jacky Liang's family?"]],
    identity: [["第一次有人问你“你到底从哪来”，你怎么答的？", "The first time someone asked where you're really from, what did you say?"], ["家里哪件事让你为自己的来处骄傲？", "What about your family makes you proud of where you come from?"], ["你希望爸妈明白什么？", "What do you wish your parents understood?"]],
    research: [["哪一段历史你以前没听过？", "Which part of this history was new to you?"], ["你家里有没有类似的故事？", "Does your family have a story like this?"]]
  };
  const ERR = {rate: L("发得太快了，过几分钟再试。", "That was fast. Try again in a few minutes."), long: L("太长了，请控制在 1200 字以内。", "That's too long. Keep it under 1,200 characters."), short: L("再多写几个字，让别人看得懂。", "Add a few more words so people can follow."), contact: L("里面像是有电话、邮箱或住址。为了安全请删掉再发。", "This looks like it has a phone number, email or address. Please remove it to stay safe.")};
  const when = s => new Date(s).toLocaleDateString(zh ? "zh-CN" : "en-US", {month: "short", day: "numeric"});
  document.querySelectorAll("[data-talk]").forEach(async el => {
    const topic = el.dataset.talk, key = "talk-draft-" + topic, prompts = PROMPTS[topic] || PROMPTS.tracker, mine = store.get("talk-support", []);
    let reply = null;
    el.classList.add("talk");
    el.innerHTML = `<div class="tk-list" aria-live="polite"></div>
    <form class="tk-form paper"><p class="tk-to" hidden></p>
      <div class="tk-prompts" role="group" aria-label="${L("不知道从哪说起，点一个", "Not sure where to start? Pick one")}">${prompts.map(p => `<button type="button">${esc(L(...p))}</button>`).join("")}</div>
      <label>${L("你想说的话", "What you want to say")}<textarea name="body" rows="4" maxlength="1200" required></textarea></label>
      <label>${L("怎么称呼你（可以不填，不要用真名）", "What to call you (optional, don't use your real name)")}<input name="name" maxlength="24" autocomplete="off"></label>
      <div class="tk-act"><button class="btn" type="submit"></button><span class="tk-msg" role="status"></span></div>
      <p class="note">${L(`每条先由人看过再公开。不写任何人的真名、学校、住址；不骂任何族裔。遇到危险先打 911。<a href="${page("discuss/")}">讨论规则</a>`, `A person reads every post before it goes public. No real names, schools or addresses. No insults at any ethnic group. In danger, call 911 first. <a href="${page("discuss/")}">Discussion rules</a>`)}</p>
    </form>`;
    const $ = s => el.querySelector(s), f = $("form"), msg = $(".tk-msg"), btn = $(".tk-act .btn");
    const on = !!(await status).posts;
    btn.textContent = on ? L("发出去", "Post") : L("先存成草稿", "Save as draft");
    f.body.value = store.get(key, ""); f.body.addEventListener("input", () => store.set(key, f.body.value));
    const post = (p, kids = []) => `<article class="tk-p${p.parent ? " tk-r" : ""}"><p class="tk-by"><b>${esc(p.name || L("一位读者", "A reader"))}</b> <span>${when(p.at)}</span></p>${esc(p.body).split(/\n+/).map(x => `<p>${x}</p>`).join("")}<p class="tk-do"><button type="button" data-s="${p.id}" aria-pressed="${mine.includes(p.id)}">${L("我支持你", "I'm with you")}<span>${p.support || ""}</span></button>${p.parent ? "" : `<button type="button" data-r="${p.id}" data-n="${esc(p.name || L("这位读者", "this reader"))}">${L("回复", "Reply")}</button>`}</p>${kids.map(k => post(k)).join("")}</article>`;
    async function load() {
      if (!on) { $(".tk-list").innerHTML = `<p class="tk-empty">${L("讨论区的页面已经做好，等网站后台接上就开放。你现在写的话会存在你自己的浏览器里，开放后可以直接发。", "The discussion is built and opens once the site's server is connected. What you write now is saved in your own browser, ready to post.")}</p>`; return; }
      const items = (await call("/posts?topic=" + encodeURIComponent(topic))).items;
      const top = items.filter(p => !p.parent);
      $(".tk-list").innerHTML = top.length ? top.map(p => post(p, items.filter(k => k.parent === p.id).reverse())).join("") : `<p class="tk-empty">${L("还没有人开口。你可以是第一个。", "No one has spoken yet. You can be the first.")}</p>`;
    }
    const aim = (id, n) => { reply = id; $(".tk-to").hidden = !id; $(".tk-to").innerHTML = id ? `${L("回复", "Replying to")} <b>${esc(n)}</b> <button type="button" data-x>${L("取消", "Cancel")}</button>` : ""; };
    el.addEventListener("click", async e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.parentElement.classList.contains("tk-prompts")) { f.body.value = b.textContent + "\n" + f.body.value; f.body.focus(); store.set(key, f.body.value); }
      else if ("x" in b.dataset) aim(null);
      else if (b.dataset.r) { aim(+b.dataset.r, b.dataset.n); f.scrollIntoView({block: "center"}); f.body.focus(); }
      else if (b.dataset.s && !mine.includes(+b.dataset.s)) { const id = +b.dataset.s; try { const j = await call("/support", {id}); mine.push(id); store.set("talk-support", mine); b.setAttribute("aria-pressed", "true"); b.querySelector("span").textContent = j.support; } catch { msg.textContent = L("没记上，请再试一次。", "That didn't go through. Try again."); } }
    });
    f.addEventListener("submit", async e => {
      e.preventDefault(); const body = f.body.value.trim();
      if (!on) { msg.textContent = store.set(key, body) ? L("草稿存好了，只在你的浏览器里。", "Draft saved, only in your browser.") : L("浏览器不让存，请先复制保存。", "Your browser blocked saving. Please copy your text."); return; }
      btn.disabled = true;
      try { await call("/posts", {topic, body, name: f.name.value.trim(), parent: reply, lang: zh ? "zh" : "en"}); f.body.value = ""; store.set(key, ""); aim(null); msg.textContent = L("收到了。有人看过以后就会出现在这里。", "Got it. It will appear here once a person has read it."); }
      catch (x) { msg.textContent = ERR[x.code] || L("没发出去，你写的还在，请再试一次。", "It didn't send. Your text is still here; try again."); }
      btn.disabled = false;
    });
    load().catch(() => { $(".tk-list").innerHTML = `<p class="tk-empty">${L("讨论没载入，请刷新页面。", "The discussion didn't load. Refresh the page.")}</p>`; });
  });
})();

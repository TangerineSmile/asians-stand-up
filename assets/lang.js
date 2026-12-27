/* 请翻译：点自己的语言，把一句英文放大或念出来。 */
(() => {
  "use strict";
  const root = document.getElementById("langpick"); if (!root) return;
  const zh = !/^en/i.test(document.documentElement.lang);
  const L = [["普通话", "Mandarin"], ["粤语", "Cantonese"], ["한국어", "Korean"], ["日本語", "Japanese"], ["Tiếng Việt", "Vietnamese"], ["Tagalog", "Tagalog"], ["မြန်မာ", "Burmese"], ["ខ្មែរ", "Khmer"], ["ລາວ", "Lao"], ["ไทย", "Thai"], ["Hmoob", "Hmong"], ["Bahasa Indonesia", "Indonesian"], ["Bahasa Melayu", "Malay"], ["हिन्दी", "Hindi"], ["ਪੰਜਾਬੀ", "Punjabi"], ["नेपाली", "Nepali"], ["বাংলা", "Bengali"], ["اردو", "Urdu"], ["Монгол", "Mongolian"], ["闽南话", "Hokkien"], ["福州话", "Fuzhounese"]];
  root.innerHTML = `<h3>${zh ? "先说：我要翻译" : "First, ask for an interpreter"}</h3><p class="mute">${zh ? "打 911 或 988 都可以这样说。988 接电话时有 240 多种语言的翻译，发短信没有。" : "Say this to 911 or 988. On voice calls, 988 can bring in interpreters for more than 240 languages."}</p><div class="lgs">${L.map(([n, e], i) => `<button type="button" data-l="${i}" aria-pressed="false">${n}</button>`).join("")}</div><div class="ph one"><b lang="en"></b><span></span><span class="pb"><button type="button" class="btn gold" data-a="say">${zh ? "念给他听" : "Play it aloud"}</button><button type="button" class="btn" data-a="show">${zh ? "放大给他看" : "Show it big"}</button></span></div>`;
  const b = root.querySelector(".ph b"), s = root.querySelector(".ph>span");
  const big = document.createElement("dialog"); big.className = "bigcard"; big.innerHTML = `<p lang="en"></p><small></small><button type="button">${zh ? "收起来" : "Close"}</button>`; document.body.append(big);
  big.querySelector("button").onclick = () => big.close();
  const pick = i => { root.querySelectorAll("[data-l]").forEach((x, k) => x.setAttribute("aria-pressed", String(k === i))); b.textContent = `I need ${/^[AEIOU]/.test(L[i][1]) ? "an" : "a"} ${L[i][1]} interpreter.`; s.textContent = L[i][0]; };
  const show = () => { big.querySelector("p").textContent = b.textContent; big.querySelector("small").textContent = s.textContent; big.showModal(); };
  root.addEventListener("click", e => {
    const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.l) return pick(+x.dataset.l);
    if (x.dataset.a === "show" || !("speechSynthesis" in window)) return show();
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.textContent); u.lang = "en-US"; u.rate = .88; speechSynthesis.speak(u);
  });
  pick(0);
})();

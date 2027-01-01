/* 编钟共用组件：全站 7 音（do re mi fa sol la si），点了才响，绝不自动响。
   声音当场合成，不下载音频；普通链接敲后约 0.38s 跳转，减少动态效果或修饰键立刻跳转。 */
(() => {
  "use strict";
  let ac;
  const FREQ = { do: 261.6, re: 293.7, mi: 329.6, fa: 349.2, sol: 392.0, la: 440.0, si: 493.9 };
  const N = [261.6, 293.7, 329.6, 349.2, 392.0, 440.0, 493.9];
  const P = [[1, 1, 3.2], [1.5, .34, 2.2], [2.02, .5, 1.8], [2.74, .22, 1.1], [3.76, .14, .7], [5.1, .07, .4]];
  const reduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function play(note) {
    const f = FREQ[note] || N[Number(note)] || N[0];
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime, out = ac.createGain();
      out.gain.value = .16;
      out.connect(ac.destination);
      for (const [r, g, d] of P) {
        const o = ac.createOscillator(), v = ac.createGain();
        o.frequency.value = f * r;
        v.gain.setValueAtTime(0, t);
        v.gain.linearRampToValueAtTime(g, t + .006);
        v.gain.exponentialRampToValueAtTime(.0008, t + d);
        o.connect(v).connect(out);
        o.start(t);
        o.stop(t + d + .05);
      }
    } catch { /* 声音放不出来，也照常跳转 */ }
  }

  function ring(el) {
    if (reduced()) return;
    // 名字要独立：以前叫 go，和全站另一种排版重名，钟一敲就被撑高、往下掉
    el.classList.remove("bell-hit");
    void el.offsetWidth;
    el.classList.add("bell-hit");
    clearTimeout(el._hit);
    el._hit = setTimeout(() => el.classList.remove("bell-hit"), 1500);
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-bell], .bl.sm");
    if (!b) return;
    const note = b.dataset.bell || b.dataset.n || "do";
    play(note);
    ring(b);
    if (b.hasAttribute("data-share")) return;
    if (b.tagName === "A") {
      const raw = b.getAttribute("href");
      if (!raw || raw.startsWith("#")) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || b.target === "_blank") return;
      if (reduced()) return;
      e.preventDefault();
      const dest = b.href;
      window.setTimeout(() => { window.location.href = dest; }, 380);
    }
  });

  window.Bell = { play, FREQ };
})();

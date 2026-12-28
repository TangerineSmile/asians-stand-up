/* 小编钟：点了才响。声音当场合成，不下载音频。 */
(() => {
  "use strict";
  let ac;
  const N = [196, 220, 261.6, 293.7, 329.6, 392, 440], P = [[1, 1, 3.2], [1.5, .34, 2.2], [2.02, .5, 1.8], [2.74, .22, 1.1], [3.76, .14, .7], [5.1, .07, .4]];
  document.querySelectorAll(".bl.sm").forEach(b => b.addEventListener("click", () => {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime, out = ac.createGain(); out.gain.value = .16; out.connect(ac.destination);
      for (const [r, g, d] of P) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = N[b.dataset.n] * r; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d + .05); }
    } catch { }
    b.classList.remove("go"); void b.offsetWidth; b.classList.add("go");
  }));
})();

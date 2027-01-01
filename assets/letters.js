/* 填空写信：给学校的信、证据清单、给议员的信、一起写信。
   写的内容只留在这一页里：不上传，也不存进浏览器，关掉页面就没了。
   期限的天数写在 facts/facts.json 的 lim 里（90d、6m、3y），这里只负责算日子。 */
(() => {
  "use strict";
  const f = document.getElementById("lt"); if (!f) return;
  const zh = document.documentElement.lang.startsWith("zh"), L = (a, b) => zh ? a : b, tool = f.dataset.tool, out = document.getElementById("lt-out");
  const ROOT = new URL("../", document.currentScript.src).href, page = p => ROOT + (zh ? "" : "en/") + p;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const HAN = /[\u3400-\u9fff\uac00-\ud7af\u3040-\u30ff]/, MON = "January February March April May June July August September October November December".split(" ");
  const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const enDate = s => { const d = s && day(s); return d ? `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : ""; };
  const zhDate = s => { const d = s && day(s); return d ? `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日` : ""; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, TODAY = iso(new Date());
  const add = (s, lim) => { const d = day(s), n = parseInt(lim), k = lim.slice(-1); if (k === "d") d.setDate(d.getDate() + n); else { const m = d.getDate(); d.setMonth(d.getMonth() + n * (k === "y" ? 12 : 1)); if (d.getDate() !== m) d.setDate(0); } return iso(d); };
  const clock = (s, min) => { let [h, m] = s.split(":").map(Number); let t = h * 60 + m + min; const off = t < 0 ? " the day before" : t > 1439 ? " the next day" : ""; t = (t + 1440) % 1440; h = Math.floor(t / 60); m = t % 60; return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "a.m." : "p.m."}${off}`; };
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + (a.length > 2 ? "," : "") + " and " + a[a.length - 1];
  const cut = s => s.trim().replace(/[\s.。]+$/, "");

  /* ---------- 三张表 ---------- */
  // 一格：[名字, 类型, 中文标签, 英文标签, {ph 提示, o 选项, need 必填, en 要写英文, show 什么时候出现, on 默认勾上}]
  // 选项：[值, 中文, 英文, 写进信里的英文, 对照用的中文]
  const LANGS = [["", "不需要", "Not needed"], ["Mandarin", "普通话", "Mandarin"], ["Cantonese", "粤语", "Cantonese"], ["Korean", "韩语", "Korean"], ["Vietnamese", "越南语", "Vietnamese"], ["Tagalog", "他加禄语", "Tagalog"], ["Japanese", "日语", "Japanese"], ["Burmese", "缅甸语", "Burmese"], ["Khmer", "高棉语", "Khmer"], ["Hmong", "苗语", "Hmong"], ["Hindi", "印地语", "Hindi"], ["Nepali", "尼泊尔语", "Nepali"]];
  const AREA = [["", "选一个", "Choose one"], ["nyc", "纽约市", "New York City"], ["ny", "纽约州其他地方", "Elsewhere in New York State"], ["ca", "加州", "California"], ["tx", "德州", "Texas"], ["wa", "华盛顿州", "Washington State"], ["other", "别的州", "Another state"]];
  const HAS = {nyc: ["纽约州", "纽约市"], ny: ["纽约州"], ca: ["加州"], tx: ["德州"], wa: ["华盛顿州"], other: []};
  const T = {};
  document.querySelectorAll("[data-until]").forEach(e => { if (TODAY > e.dataset.until) e.remove(); }); // 过了日子就不再显示

  T.school = {
    parts: [
      [L("孩子和学校", "Your child and the school"), [
        ["area", "select", "学校在哪里", "Where is the school", {o: AREA, need: 1}],
        ["school", "text", "学校的英文名字", "Name of the school", {ph: ["例如 PS 105", "For example, PS 105"], need: 1, en: 1}],
        ["head", "text", "校长的姓（不知道就空着）", "Principal’s last name (leave blank if you don’t know)", {ph: ["例如 Smith", "For example, Smith"], en: 1}],
        ["child", "text", "孩子的名字，用学校登记的英文拼法", "Your child’s name, as the school has it", {need: 1, en: 1}],
        ["grade", "select", "几年级", "Grade", {o: [["", "选一个", "Choose one"], ["pre-K", "学前班", "Pre-K"], ["kindergarten", "幼儿园大班（K）", "Kindergarten"], ...Array.from({length: 12}, (_, i) => [`grade ${i + 1}`, `${i + 1} 年级`, `Grade ${i + 1}`])], need: 1}]]],
      [L("发生了什么", "What happened"), [
        ["date", "date", "哪一天", "What day", {need: 1}],
        ["place", "select", "在哪里", "Where", {o: [["", "选一个", "Choose one"], ["in the classroom", "教室", "Classroom"], ["in the cafeteria", "食堂", "Cafeteria"], ["on the playground", "操场", "Playground"], ["in the hallway", "走廊", "Hallway"], ["on the school bus", "校车", "School bus"], ["in the bathroom", "厕所", "Bathroom"], ["in the gym", "体育馆", "Gym"], ["in a group chat", "群聊里", "Group chat"], ["online", "网上", "Online"], ["outside the school after class", "放学后，学校外面", "Outside school, after class"]], need: 1}],
        ["who", "select", "谁做的", "Who did it", {o: [["another student", "一个同学", "One student"], ["several students", "几个同学", "Several students"], ["an adult at the school", "学校里的大人", "An adult at the school"]]}],
        ["acts", "checks", "做了什么，可以勾几个", "What they did. Check all that apply", {need: 1, o: [
          ["slur", "骂种族歧视的话", "Used a racial slur", "used a racial slur against my child", "用种族歧视的话骂我的孩子"],
          ["back", "叫孩子滚回去", "Said “go back to your country”", "told my child to go back to another country", "叫我的孩子滚回别的国家"],
          ["accent", "学口音、笑中文或母语", "Mocked an accent or language", "mocked my child’s accent or language", "嘲笑孩子的口音或语言"],
          ["looks", "拉眼角、笑长相", "Mocked eyes or looks", "made fun of my child’s eyes or appearance", "嘲笑孩子的眼睛或长相"],
          ["food", "笑带的饭", "Mocked food from home", "mocked the food my child brought from home", "嘲笑孩子从家里带的饭"],
          ["out", "因为是亚裔，不让一起玩", "Left out for being Asian", "kept my child out of a group because of race", "因为种族不让孩子加入"],
          ["push", "推", "Pushed", "pushed my child", "推我的孩子"],
          ["hit", "打", "Hit", "hit my child", "打我的孩子"],
          ["kick", "踢", "Kicked", "kicked my child", "踢我的孩子"],
          ["threat", "威胁", "Made a threat", "threatened my child", "威胁我的孩子"],
          ["took", "拿走东西", "Took belongings", "took my child’s belongings", "拿走孩子的东西"],
          ["broke", "弄坏东西", "Damaged belongings", "damaged my child’s belongings", "弄坏孩子的东西"],
          ["online", "发到群里或网上", "Posted about your child", "posted about my child", "把孩子的事发到群里或网上"]]}],
        ["words", "text", "对方的原话，照抄（可以不填）", "The exact words, if any", {ph: ["听到什么写什么，英文原话最好", "Write exactly what was said"]}],
        ["times", "select", "第几次了", "How many times has it happened", {o: [["", "第一次", "First time"], ["two or three times", "两三次", "Two or three times"], ["more than three times", "三次以上", "More than three times"], ["almost every week", "几乎每周", "Almost every week"]]}]]],
      [L("证据和孩子的情况", "Evidence and how your child is doing"), [
        ["proof", "checks", "手上有什么", "What you have", {o: [["s", "有同学看到", "Another student saw it", "another student saw it", "有同学看到"], ["t", "有老师看到", "A staff member saw it", "a staff member saw it", "有老师看到"], ["c", "有截图", "Screenshots", "I have screenshots", "我有截图"], ["p", "有伤或东西损坏的照片", "Photos of an injury or damage", "I have photos", "我有照片"], ["m", "看过医生", "Saw a doctor", "my child has seen a doctor", "孩子看过医生"]]}],
        ["told", "date", "以前告诉过学校，但没有收到书面答复？填那一天（没有就空着）", "Told the school before and got no written answer? What day (leave blank if not)", {}],
        ["now", "checks", "孩子现在", "Since then, your child", {o: [["a", "怕去学校", "Is afraid to go to school", "has been afraid to go to school", "一直怕去学校"], ["s", "睡不好", "Has trouble sleeping", "has had trouble sleeping", "睡不好"], ["l", "不想再说中文或母语", "Won’t speak your home language", "no longer wants to speak our home language", "不想再说家里的语言"], ["g", "成绩掉了", "Grades have dropped", "has been doing worse in class", "成绩变差了"]]}]]],
      [L("你要学校做什么", "What you want the school to do"), [
        ["asks", "checks", "前五条建议都留着", "We suggest keeping the first five", {need: 1, o: [
          ["1", "按反骚扰和反歧视规定调查", "Investigate under its anti-harassment rules", "Investigate this under the district’s anti-harassment and anti-discrimination policies.", "按学区的反骚扰和反歧视规定调查这件事。", 1],
          ["2", "调查期间保护孩子", "Keep your child safe meanwhile", "Take steps now to keep my child safe while you investigate.", "调查期间，现在就采取措施保护我的孩子。", 1],
          ["3", "书面告诉你结果", "Tell you the result in writing", "Tell me in writing what you found and what you will do.", "书面告诉我查到了什么、打算怎么做。", 1],
          ["4", "说清楚什么时候答复", "Say when you will hear back", "Tell me the date by which I will have your answer.", "告诉我哪一天之前会给我答复。", 1],
          ["5", "保存录像和记录", "Save video and records", "Save any video, messages and incident reports about this.", "保存和这件事有关的录像、信息和事件记录。", 1],
          ["6", "这周见面谈", "Meet this week", "Meet with me this week.", "这周和我见面谈。"],
          ["7", "不要让孩子单独和对方对质", "Don’t make your child face them alone", "Do not ask my child to meet the other side without me there.", "我不在场时，不要让孩子和对方见面。"]]}],
        ["lang", "select", "见面和电话要不要翻译", "Do you need an interpreter", {o: LANGS}]]],
      [L("你的名字", "Your name"), [
        ["me", "text", "家长的英文名字", "Parent’s name", {need: 1, en: 1}],
        ["reach", "text", "电话或邮箱", "Phone or email", {en: 1}]]]],
    build(v) {
      const kid = v.child || "[child’s name]", P = [], who = v.who, many = who === "several students";
      P.push([`Dear ${v.head ? "Principal " + v.head : "Principal"},`, `${v.head ? v.head + " " : ""}校长，您好：`]);
      P.push([`I am the parent of ${kid}, who is in ${v.grade || "[grade]"} at ${v.school || "[school]"}. I am writing to report harassment that I believe happened because of my child’s race or national origin.`, "我是孩子的家长。我写信正式报告一件骚扰的事。我认为，它是因为我孩子的种族或来自哪里而发生的。"]);
      const acts = v.acts.map(o => o[3]);
      P.push([`On ${enDate(v.date) || "[date]"}, ${v.place || "[place]"}, ${who} ${list(acts) || "[what happened]"}.${v.words ? ` The exact words were: “${cut(v.words)}.”` : ""}${v.times ? ` This was not the first time. It has happened ${v.times}.` : ""}`,
        `${zhDate(v.date) || "［哪一天］"}，${v.label("place") || "［哪里］"}，${v.label("who")}${v.acts.map(o => o[4]).join("，") || "［发生了什么］"}。${v.words ? `原话是：“${cut(v.words)}”。` : ""}${v.times ? `这不是第一次，已经有${v.label("times")}。` : ""}`]);
      if (v.proof.length) P.push([v.proof.map(o => o[3][0].toUpperCase() + o[3].slice(1) + ".").join(" "), v.proof.map(o => o[4]).join("，") + "。"]);
      if (v.told) { const old = v.date && v.told < v.date; P.push([`On ${enDate(v.told)}, I told the school about ${old ? "earlier incidents" : "this"}. I have not received a written answer.`, `${zhDate(v.told)}，我已经把${old ? "之前的事" : "这件事"}告诉过学校，到现在没有收到书面答复。`]); }
      if (v.now.length) P.push([`Since then, my child ${list(v.now.map(o => o[3]))}.`, `从那以后，孩子${v.now.map(o => o[4]).join("，")}。`]);
      if (v.asks.length) P.push(["I am asking the school to:\n" + v.asks.map((o, i) => `${i + 1}. ${o[3]}`).join("\n"), "我要求学校：\n" + v.asks.map((o, i) => `${i + 1}. ${o[4]}`).join("\n")]);
      if (v.lang) P.push([`I need a qualified ${v.lang} interpreter for meetings and calls about this. Please do not use my child or another student to interpret.`, `关于这件事的见面和电话，我需要合格的${v.label("lang")}翻译。请不要让我的孩子或别的学生来翻译。`]);
      P.push(v.area === "nyc" || v.area === "ny" ? ["I am making this report under the Dignity for All Students Act. Please share it with the school’s Dignity Act Coordinator and send me that person’s name and contact information.", "我根据纽约的《全体学生尊严法》提出这份报告。请转给学校的尊严法协调员，并把他的姓名和联系方式告诉我。"]
        : v.area === "ca" ? ["Please send me the district’s Uniform Complaint Procedures form, and tell me the name of the district’s compliance officer.", "请把学区的“统一投诉程序”表格发给我，并告诉我学区合规负责人的姓名。"]
        : ["Please send me the district’s procedure for discrimination complaints, and tell me the name of the person in charge.", "请把学区的歧视投诉程序发给我，并告诉我负责人的姓名。"]);
      P.push(["Please reply in writing. Thank you.", "请书面回复。谢谢。"]);
      P.push([`${v.me || "[your name]"}${v.reach ? "\n" + v.reach : ""}`, ""]);
      return {docs: [{id: "letter", t: L("给学校的信", "Letter to the school"), sub: `Report of race-based harassment of ${kid}${v.grade ? `, ${v.grade}` : ""}: request for investigation`, p: P}],
        after: [[L("发给谁", "Who to send it to"), L(`校长。抄送班主任和辅导员${/^ny/.test(v.area) ? "，还有学校的尊严法协调员" : ""}。用邮件发，留下日期。`, `The principal. Copy the teacher and counselor${/^ny/.test(v.area) ? ", and the Dignity Act Coordinator" : ""}. Send it by email so there is a date.`)],
          [L("学校不处理", "If the school does nothing"), L(`<a href="${page("academy/m07/")}#学校不处理时往上找">往学区、州和联邦找</a>`, `<a href="${page("academy/m07/")}">Take it to the district, the state and the federal government</a>`)],
          ...limits(v, x => /^(SCH-US-OCR|NY-CLAIM-90|CA-CLAIM-6M)$/.test(x.id), v.area === "ca" ? [[L("学区“统一投诉程序”", "District Uniform Complaint"), "6m"]] : [])]};
    }};

  const PLACE = [["", "选一个", "Choose one"], ["transit", "地铁、公交、火车或车站", "Train, bus or station"], ["street", "街上", "On the street"], ["shop", "商店、餐厅、酒店", "Shop, restaurant or hotel"], ["home", "住的楼里或家门口", "In or near your building"], ["school", "学校", "School"], ["work", "上班的地方", "Work"], ["online", "网上", "Online"]];
  T.evidence = {
    parts: [
      [L("什么时候，在哪里", "When and where"), [
        ["area", "select", "在哪个地方", "Which area", {o: AREA, need: 1}],
        ["date", "date", "哪一天", "What day", {need: 1}],
        ["time", "time", "大约几点", "About what time", {need: 1}],
        ["place", "select", "什么地方", "What kind of place", {o: PLACE, need: 1}],
        ["spot", "text", "具体位置，用英文写，写到能找到摄像头", "Exact spot, so someone can find the camera", {ph: ["例如 northbound D train, Fort Hamilton Parkway station", "For example, front desk of the hotel at 100 Main St"], need: 1, en: 1}]]],
      [L("发生了什么", "What happened"), [
        ["acts", "checks", "对方做了什么，可以勾几个", "What they did. Check all that apply", {need: 1, o: [
          ["slur", "骂种族歧视的话", "Used a racial slur", "used a racial slur against me", "用种族歧视的话骂我"],
          ["threat", "威胁", "Made a threat", "threatened me", "威胁我"],
          ["push", "推", "Pushed me", "pushed me", "推我"],
          ["hit", "打", "Hit me", "hit me", "打我"],
          ["kick", "踢", "Kicked me", "kicked me", "踢我"],
          ["follow", "跟着我", "Followed me", "followed me", "跟着我"],
          ["spit", "吐口水", "Spat at me", "spat at me", "向我吐口水"],
          ["throw", "扔东西", "Threw something", "threw something at me", "向我扔东西"],
          ["damage", "弄坏东西", "Damaged property", "damaged my property", "弄坏我的东西"],
          ["refuse", "不接待我", "Refused to serve me", "refused to serve me", "不接待我"],
          ["leave", "赶我走", "Told me to leave", "told me to leave", "赶我走"]]}],
        ["words", "text", "对方的原话，照抄", "The exact words", {ph: ["一个字都不要改", "Don’t change a word"]}],
        ["story", "area", "经过，按时间顺序写，中文英文都行", "What happened, in order", {ph: ["先写动作，再写原话，再写后来怎么样", "What they did, what they said, what happened next"]}],
        ["look", "text", "对方的样子：衣服、身高、往哪边走了", "What they looked like: clothes, height, which way they went", {ph: ["只写你看到的", "Only what you saw"]}],
        ["hurt", "text", "受伤了吗？用英文写伤在哪里（没有就空着）", "Hurt? Say where (leave blank if not)", {en: 1, ph: ["例如 left arm, back of the head", "For example, left arm, back of the head"]}]]],
      [L("手上已经有什么", "What you already have"), [
        ["have", "checks", "没勾的，会变成你的待办", "Anything unchecked goes on your to-do list", {o: [
          ["report", "报了警，有报告编号", "Police report number"], ["photo", "拍了伤处、现场或坏掉的东西", "Photos of injuries, the scene or damage"], ["video", "自己或旁人录的像", "Video from you or a bystander"], ["shot", "截图，看得到网址和时间", "Screenshots showing the address and time"], ["witness", "有证人的电话", "A witness’s phone number"], ["doctor", "看过医生，有病历", "Medical records"], ["copy", "照片和录像存了两份", "A second copy of everything"], ["bill", "留着账单和收据", "Bills and receipts"]]}],
        ["num", "text", "报告编号（可以不填）", "Report number, if you have one", {en: 1}]]],
      [L("你的名字", "Your name"), [
        ["me", "text", "英文名字", "Your name", {need: 1, en: 1}],
        ["reach", "text", "电话或邮箱", "Phone or email", {en: 1}]]]],
    build(v) {
      const has = k => v.have.some(o => o[0] === k), harm = v.hurt || v.acts.some(o => !/^(slur|refuse|leave)$/.test(o[0])), D = [], N = [], W = [], net = v.place === "online", go = p => page(p);
      const li = (a, b) => L(a, b);
      if (!net) D.push(li("<b>写信要求保存录像。</b>监控通常只留几天到几周。信已经写好了，点上面的“保存录像的信”。", "<b>Ask in writing for the video to be saved.</b> Most systems keep it only days or weeks. The letter is ready under “Save the video.”"));
      if (net && !has("shot")) D.push(li("<b>先截图，再举报。</b>截图要看得到网址、用户名和时间。平台删了帖，证据就没了。", "<b>Screenshot first, report second.</b> Show the address, username and time. Once the post is removed, the proof is gone."));
      if (!has("report")) D.push(li(`<b>报警，拿到报告编号。</b>正在发生就打 911；已经过去了，打当地警察局的非紧急电话。请警察把原话写进报告。<a href="${go("scenarios/police/")}">怎么说</a>`, `<b>Report it and get a report number.</b> Call 911 if it is happening now; otherwise use the police non-emergency line. Ask them to write down the exact words. <a href="${go("scenarios/police/")}">What to say</a>`));
      if (!net && !has("photo")) D.push(li("<b>拍照。</b>伤处、现场、坏掉的东西。衣服先别洗。", "<b>Take photos</b> of injuries, the scene and anything damaged. Don’t wash the clothes yet."));
      if (!net && !has("witness")) D.push(li("<b>找证人。</b>同行的人、店员、旁边的乘客，留下电话。", "<b>Find a witness.</b> Someone with you, a clerk, another rider. Get a phone number."));
      if (!has("copy")) D.push(li("<b>存两份。</b>原件不剪辑、不加滤镜，另存一份到云端或别的手机。", "<b>Save a second copy</b> in the cloud or on another phone. Leave the originals unedited."));
      if (v.hurt) N.push(li("<b>伤处再拍一次。</b>淤青第二天往往更明显。", "<b>Photograph the injury again.</b> Bruises often show more the next day."));
      if (v.hurt && !has("doctor")) D.unshift(li("<b>先去看医生。</b>告诉医生是怎么受伤的，留下病历。头被打过又头晕、想吐、说不清话，马上打 911。", "<b>See a doctor first</b> and say how it happened, so it is in the record. After a blow to the head, call 911 for dizziness, vomiting or confusion."));
      W.push(li("<b>要一份警察报告的副本。</b>看原话写进去没有，没有就书面要求补上。", "<b>Get a copy of the police report.</b> If the exact words are missing, ask in writing to have them added."));
      if (harm && !has("bill")) W.push(li("<b>收好账单和收据。</b>医药费、误工、修东西，申请补偿都要用。", "<b>Keep bills and receipts</b> for treatment, lost work and repairs. Compensation claims need them."));
      const rows = [["Date and time", `${enDate(v.date) || "[date]"}${v.time ? ", about " + clock(v.time, 0) : ""}`, "日期和时间", `${zhDate(v.date) || "［哪一天］"}${v.time ? "，大约 " + v.time : ""}`], ["Place", v.spot || "[exact place]", "地点"], ["What the person did", list(v.acts.map(o => o[3])) || "[what happened]", "对方做了什么", v.acts.map(o => o[4]).join("，")], ["Exact words", v.words ? `“${cut(v.words)}”` : "", "原话"], ["What happened, in order", v.story, "经过"], ["Description of the person", v.look, "对方的样子"], ["Injuries", v.hurt ? cut(v.hurt) : "None that I know of", "受伤情况", v.hurt || "目前没有发现"], ["Police report number", v.num, "报告编号"], ["What I have", list(v.have.filter(o => o[0] !== "report").map(o => ({photo: "photos", video: "video", shot: "screenshots", witness: "a witness", doctor: "medical records", copy: "backup copies", bill: "bills and receipts"}[o[0]]))), "手上的证据", v.have.filter(o => o[0] !== "report").map(o => o[1]).join("；")]].filter(r => r[1]);
      const rec = [["Incident record", "事件记录"], ...rows.map(r => [`${r[0]}: ${r[1]}`, `${r[2]}：${r[3] || r[1]}`]), [`I believe this happened because of my race or national origin.`, "我认为这件事是因为我的种族或来自哪里而发生的。"], [`Written by ${v.me || "[your name]"} on ${enDate(TODAY)}.${v.reach ? " " + v.reach : ""}`, "记录人和记录日期"]];
      const docs = [{id: "todo", t: L("待办清单", "To-do list"), html: [[L("今天就做", "Today"), D], [L("明天", "Tomorrow"), N], [L("这一周", "This week"), W]].filter(x => x[1].length).map(([h, a]) => `<h3>${h}</h3><ol class="lt-do">${a.map(x => `<li>${x}</li>`).join("")}</ol>`).join("")},
        {id: "record", t: L("事件记录（英文）", "Incident record"), sub: `Incident record, ${enDate(v.date) || "[date]"}`, p: rec}];
      if (!net) docs.push({id: "video", t: L("保存录像的信", "Save the video"), sub: `Request to preserve video: ${enDate(v.date) || "[date]"}, ${v.spot || "[place]"}`, p: [
        ["To whom it may concern,", "您好："],
        [`On ${enDate(v.date) || "[date]"}, at about ${v.time ? clock(v.time, 0) : "[time]"}, someone ${list(v.acts.map(o => o[3])) || "[what happened]"} at ${v.spot || "[place]"}.${v.num ? ` I reported it to the police. The report number is ${v.num}.` : has("report") ? " I reported it to the police." : ""}`, `${zhDate(v.date) || "［哪一天］"}，有人在这里${v.acts.map(o => o[4]).join("，") || "［发生了什么］"}。${has("report") || v.num ? "我已经报警。" : ""}`],
        [`Please save all video that shows this place on that date from ${v.time ? clock(v.time, -30) : "[start time]"} to ${v.time ? clock(v.time, 30) : "[end time]"}, along with any incident reports. Please do this now, before the video is recorded over. The police or a lawyer may ask for it.`, "请保存当天这个位置、事发前后各半小时的全部录像，以及事件记录。请现在就保存，不要等到录像被覆盖。警察或律师可能会来调取。"],
        ["Please reply in writing to confirm that the video has been saved, and tell me how the police can get a copy.", "请书面回复，确认录像已经保存，并告诉我警察怎么拿到副本。"],
        [`Thank you.\n${v.me || "[your name]"}${v.reach ? "\n" + v.reach : ""}`, "谢谢。"]]});
      return {docs, after: [...(net ? [] : [[L("保存录像的信发给谁", "Where to send the video letter"), {transit: L("交通公司。写清车次、车厢号和站名。", "The transit agency. Add the line, car number and station."), school: L("校长，抄送学区。", "The principal, with a copy to the district."), home: L("房东或物业公司。", "The landlord or building manager.")}[v.place] || L("店长、经理或物业。先当面说，当天晚上再发这封信。", "The manager. Ask in person first, then send this the same day.")]]),
        ...limits(v, x => x.id === "SCH-US-OCR" ? v.place === "school" : x.id === "NY-CLAIM-90" || x.id === "CA-CLAIM-6M" ? harm && !net : /SUE|OVS|CALVCB|CVC/.test(x.id) ? harm : true)]};
    }};

  T.legislator = {
    parts: [
      [L("写给谁", "Who you are writing to"), [
        ["to", "select", "哪一位", "Which office", {need: 1, o: [["ny-s", "纽约州参议员", "New York State Senator"], ["ny-a", "纽约州众议员", "New York Assemblymember"], ["nyc", "纽约市议员", "New York City Council Member"], ["ca-s", "加州参议员", "California State Senator"], ["ca-a", "加州众议员", "California Assemblymember"], ["st-s", "别的州的参议员", "State senator elsewhere"], ["st-a", "别的州的众议员", "State representative elsewhere"]]}],
        ["name", "text", "议员的姓", "Their last name", {need: 1, en: 1}]]],
      [L("你要他做什么。只勾你同意的", "What you want. Check only what you agree with"), [
        ["asks", "checks", "", "", {need: 1, o: () => ASKS[(f.elements.to?.value || "ny").split("-")[0]] || ASKS.st}]]],
      [L("为什么和你有关", "Why it matters to you"), [
        ["why", "checks", "可以勾一两句", "Pick one or two", {o: [
          ["ride", "我每天坐地铁或公交", "I ride transit every day", "I ride public transit every day.", "我每天坐公共交通。"],
          ["parent", "我父母一个人坐车出门", "My parents ride alone", "My parents ride the bus and train alone, and I worry every time.", "我父母自己坐车出门，我每次都担心。"],
          ["kid", "我的孩子在这里上学", "My child goes to school here", "My child goes to school in your district.", "我的孩子在您的选区上学。"],
          ["shop", "我在这里开店或上班", "I work or run a business here", "I work in your district.", "我在您的选区工作。"],
          ["hit", "我或家人遇到过", "It has happened to me or my family", "My family has been harassed because we are Asian.", "我家人因为是亚裔被骚扰过。"]]}],
        ["own", "area", "你自己的一两句话，用英文写。这几句最有分量", "One or two sentences of your own. These carry the most weight", {en: 1, ph: ["例如 I stopped taking the train after 9 p.m.", "For example, I stopped taking the train after 9 p.m."]}]]],
      [L("你是谁", "Who you are"), [
        ["me", "text", "英文名字", "Your name", {need: 1, en: 1}],
        ["town", "text", "住在哪个区或城市", "Your neighborhood or city", {need: 1, en: 1, ph: ["例如 Sunset Park, Brooklyn", "For example, Sunset Park, Brooklyn"]}],
        ["years", "text", "住了几年（可以不填）", "Years you have lived there (optional)", {num: 1}],
        ["addr", "text", "住址（议员靠它确认你是选民）", "Street address (how the office knows you are a constituent)", {en: 1}],
        ["reach", "text", "电话或邮箱", "Phone or email", {en: 1}]]]],
    build(v) {
      const [st, ch] = v.to.split("-"), title = st === "nyc" ? "Council Member" : ch === "s" ? "Senator" : st === "st" ? "Representative" : "Assemblymember", tz = {"ny-s": "参议员", "ca-s": "参议员", "st-s": "参议员", nyc: "市议员"}[v.to] || "众议员", nm = v.name || "[last name]", P = [], mur = st === "ny" && v.asks.some(o => /^m[1-4]$/.test(o[0]));
      const yrs = parseInt(v.years);
      P.push([v.dear ? v.dear[0] : `Dear ${title} ${nm}:`, v.dear ? v.dear[1] : `${v.name || ""} ${tz}，您好：`]);
      P.push([`My name is ${v.me || "[your name]"}. I live in ${v.town || "[neighborhood]"}${v.all ? "" : ", in your district"}${yrs > 0 ? `, and have been here for ${yrs} ${yrs === 1 ? "year" : "years"}` : ""}.`, `${v.all ? "我住在" + (v.town || "［哪个区］") : "我住在您的选区"}${yrs > 0 ? `，住了 ${yrs} 年` : ""}。`]);
      const jacky = ["On November 25, 2026, Jie Cai “Jacky” Liang was beaten on a subway platform in Brooklyn on his way home from work. He died on December 4.", "2026 年 11 月 25 日，梁杰财下班回家，在布鲁克林的地铁站台上被打，12 月 4 日去世。"];
      if (st === "ca") P.push(["CA vs Hate, the statewide hotline for reporting hate, closed on July 1, 2026, when its state funding ran out. In 2025 it took 992 reports from 46 counties and offered help in more than 200 languages. People did not have to go to the police first.", "加州的仇恨求助热线 CA vs Hate 因为州里的拨款用完，2026 年 7 月 1 日停了。2025 年它收到 46 个县的 992 起报告，可以用 200 多种语言求助，也不必先找警察。"]);
      else P.push(mur ? [jacky[0] + " One of the young people charged with his murder was 12 at the time. New York lets a 13-year-old charged with second-degree murder be tried in adult court. A 12-year-old can go only to Family Court, where the first placement is generally capped at 18 months and cannot be extended past age 18 without the young person’s consent.", jacky[1] + "被控谋杀的人里，有一个案发时 12 岁。纽约法律允许 13 岁涉嫌二级谋杀的人在成人法院受审，12 岁只能进家事法庭，初次安置一般最长 18 个月，满 18 岁以后本人不同意就不能再延长。"] : jacky);
      const mine = [...v.why.map(o => o[3]), v.own && cut(v.own) + "."].filter(Boolean).join(" "); if (mine) P.push([mine, [...v.why.map(o => o[4]), v.own && "（你自己写的话）"].filter(Boolean).join("")]);
      if (st === "nyc" && TODAY <= HEAR) P.push(["The Council will hold a joint hearing on subway safety on January 12, 2027.", "市议会 1 月 12 日就地铁安全开联合听证。"]);
      if (v.asks.length) P.push(["I ask you to:\n" + v.asks.map((o, i) => `${i + 1}. ${o[3]}`).join("\n"), "我请您：\n" + v.asks.map((o, i) => `${i + 1}. ${o[4]}`).join("\n")]);
      P.push(["Will you support this? Please reply and tell me your position.", "您支持吗？请回信告诉我您的立场。"]);
      P.push([["Sincerely,", v.me || "[your name]", v.addr, v.reach].filter(Boolean).join("\n"), ""]);
      const first = v.asks[0] ? v.asks[0][3] : "[what you want]", low = s => s[0].toLowerCase() + s.slice(1);
      const call = [[`Hi, my name is ${v.me || "[your name]"}. I live in ${v.town || "[neighborhood]"}, in ${title} ${nm}’s district.`, "您好，我叫某某，住在议员的选区。"], [`I’m calling to ask the ${title} to ${low(first.replace(/\. .*/, "."))}`, "我打电话，是想请议员" + (v.asks[0] ? v.asks[0][4].replace(/。.+/, "。") : "［你要什么］")], ["Can you tell me the " + title + "’s position on this?", "请问议员对这件事是什么立场？"], ["May I have your name? I’ll call back next week.", "请问您贵姓？我下周再打来问。"]];
      const short = [[`I live in ${v.town || "[neighborhood]"}, in your district. Please ${low(first)}${v.asks[1] ? " Please also " + low(v.asks[1][3]) : ""} Will you support this? ${v.me || "[your name]"}`, "网站表格限制字数时用这一段。"]];
      const find = {ny: ch === "s" ? ["https://www.nysenate.gov/find-my-senator", "州参议院网站"] : ["https://nyassembly.gov/mem/search/", "州众议院网站"], nyc: ["https://council.nyc.gov/districts/", "市议会网站"], ca: ["https://findyourrep.legislature.ca.gov/", "加州议会网站"], st: ["https://www.usa.gov/elected-officials", "USA.gov"]}[st];
      const subj = {ny: mur ? "Please close the gap in New York law for murder cases" : "Please act on subway safety and hate crimes", nyc: "Subway safety and hate crimes: a request from a constituent", ca: "Please restore the CA vs Hate hotline", st: "Hate crimes in our state: a request from a constituent"}[st];
      return {docs: [{id: "letter", t: L("信", "Letter"), sub: subj, p: P}, ai(subj, P, v.mail, find[0], [v.cc && L("抄送：" + v.cc, "Copy: " + v.cc), st === "ny" && TODAY < "2027-01-06" && L("1 月 6 日新会期开始以后再寄", "Do not send it before January 6, 2027, when the new session opens")]), {id: "short", t: L("短版", "Short version"), sub: subj, p: short}, {id: "call", t: L("电话稿", "Phone script"), p: call}],
        after: [[L("不知道议员是谁", "Don’t know who that is"), `<a href="${find[0]}" target="_blank" rel="noopener">${L("输入住址就能查到（" + find[1] + "）", "Enter your address to look them up")}</a>`],
          ...(st === "ny" && TODAY < "2027-01-06" ? [[L("什么时候寄", "When to send it"), L("等到 1 月 6 日新会期开始以后。上一届没通过的法案都作废了，有的选区也会换人。", "After January 6, when the new session opens. Bills from the last session expire, and some seats change hands.")]] : []),
          [L("怎么寄", "How to send it"), L("用议员网站上的联系表格，或者寄信。每位议员一封，用自己的真名。两周没有回音，就打一次电话，照着“电话稿”念。", "Use the contact form on their website, or mail it. One letter per office, under your own name. No answer in two weeks? Call, using the phone script.")],
          ...(mur ? [[L("签名之前", "Before you sign"), L(`<a href="${page("academy/m09/")}#反方最有力的论据和我们的回应">先看反对的人怎么说</a>`, `<a href="${page("academy/m09/")}">Read the strongest arguments on the other side</a>`)]] : [])]};
    }};
  /* ---------- 一起写信：信写好了，签名就能寄 ---------- */
  // 市议员名单：https://council.nyc.gov/districts/ ，2026-12-30 核对。没写邮箱的是 District加选区号
  const HEAR = "2027-01-12", TESTI = "2027-01-15", LISTED = "2026-12-30";
  const CM = "Christopher Marte|Harvey Epstein=Harvey|Carl Wilson|Virginia Maloney|Julie Menin=SpeakerMenin|Gale A. Brewer|Shaun Abreu|Elsie Encarnacion|Yusef Salaam|Carmen De La Rosa|Eric Dinowitz=dinowitz|Kevin C. Riley|Shirley Aldebol|Pierina Ana Sanchez|Oswald Feliz|Althea Stevens|Justin Sanchez|Amanda Farías|Vickie Paladino|Sandra Ung|Shanel Thomas-Henry|Tiffany Cabán|Linda Lee|James F. Gennaro|Shekar Krishnan|Julie Won|Nantasha Williams|Ty Hankerson|Lynn Schulman|Phil Wong|Selvena N. Brooks-Powers|Joann Ariola|Lincoln Restler|Jennifer Gutiérrez|Crystal Hudson|Chi Ossé|Sandy Nurse|Alexa Avilés|Shahana Hanif|Rita C. Joseph|Darlene Mealy|Chris Banks|Susan Zhuang|Simcha Felder=AskSimcha|Farah N. Louis|Mercedes Narcisse|Kayla Santosuosso=heykayla|Inna Vernikov|Kamillah M. Hanks|David Carr=DCarr|Frank Morano=Morano".split("|").map((x, i) => { const [n, m] = x.split("="); return {n, last: /De La Rosa$/.test(n) ? "De La Rosa" : n.split(" ").pop(), mail: (m || "District" + (i + 1)) + "@council.nyc.gov"}; });
  const CHAIRS = [CM[14], CM[6]];
  const WHY = [["ride", "我每天坐地铁或公交", "I ride transit every day", "I ride public transit every day.", "我每天坐公共交通。"], ["parent", "我父母自己坐车出门", "My parents ride alone", "My parents ride the bus and train alone, and I worry every time.", "我父母自己坐车出门，我每次都担心。"], ["kid", "我有孩子", "I have children", "I have children, and I want them to grow up safe here.", "我有孩子，希望他们在这里平安长大。"], ["change", "出事以后，我出门都变了", "I have changed how I get around", "I have changed how I get around because I no longer feel safe.", "我觉得不安全，出门的方式都变了。"], ["hit", "我或家人遇到过", "It has happened to my family", "My family has been harassed because we are Asian.", "我家人因为是亚裔被骚扰过。"]];
  const REG = {nyc: ["da", "council", "testimony", "gov", "leg"], ny: ["da", "testimony", "gov", "sen", "asm"], ca: ["da", "testimony", "gov", "sen", "asm"], us: ["da", "testimony", "gov", "sen", "asm"]};
  const NAMES = {da: ["布鲁克林检察官：查清楚是不是冲着亚裔来的", "Brooklyn District Attorney: a full answer on bias"], council: ["你的市议员：通过 165 号法案，公开仇恨犯罪案子的结果；地铁里用多种语言写明怎么求助", "Your council member: pass Intro 165 to show how hate crime cases end, and post help in more languages"], testimony: ["1 月 12 日地铁安全听证会：交一页书面意见，人不用到场", "January 12 subway safety hearing: send a one-page statement. You don’t have to be there"], gov: ["纽约州长：12 岁涉谋杀，由法官决定进不进成人法院", "Governor of New York: let a judge decide when a 12-year-old is charged with murder"]};
  const LEG = {nyc: ["你的州参议员和州众议员：同一条修法，一人一封", "Your state senator and assemblymember: the same change, one letter each"], ny: ["12 岁涉谋杀，由法官决定", "let a judge decide when a 12-year-old is charged with murder"], ca: ["恢复仇恨求助热线", "bring back the hate reporting hotline"], us: ["公布仇恨犯罪数据，多语言报案", "publish hate crime data and offer help in more languages"]};
  const later = g => (g === "nyc" || g === "ny") && TODAY < "2027-01-06";
  const ids = g => { const a = (REG[g] || []).filter(k => k !== "testimony" || TODAY <= TESTI); return later(g) ? [...a.filter(k => !/^(leg|sen|asm)$/.test(k)), "leg"] : a; }, lname = (g, k) => k === "leg" && later(g) ? L("预告：1 月 6 日以后，给你的两位州议员写信。交给 AI 助手，它到时候自动寄", "Coming after January 6: a letter to your two state legislators. Your AI assistant sends it then") : NAMES[k] ? L(...NAMES[k]) : g === "nyc" ? L(...LEG.nyc) : L((k === "sen" ? "你的州参议员：" : "你的州众议员：") + LEG[g][0], (k === "sen" ? "Your state senator: " : "Your state representative: ") + LEG[g][1]);
  const zz = n => ["", "一", "两", "三", "四", "五", "六"][n];
  const ONLY = new URLSearchParams(location.search).get("l");
  const only = (g, k) => !ONLY || !/^(da|council|testimony|gov|leg)$/.test(ONLY) || k === ONLY || ONLY === "leg" && /^(sen|asm)$/.test(k) || ONLY === "council" && g !== "nyc" && k === "testimony";
  T.together = {
    go: L("写好我的信", "Write my letters"),
    parts: [
      [L("你住在哪里", "Where you live"), [
        ["g", "radio", "", "", {need: 1, blank: 1, o: [["nyc", "纽约市", "New York City", ""], ["ny", "纽约州其他地方", "Elsewhere in New York State", ""], ["ca", "加州", "California", ""], ["us", "别的州", "Another state", ""]]}]]],
      [L("签上你的名字", "Sign your name"), [
        ["me", "text", "英文名字", "Your name", {need: 1, en: 1}],
        ["town", "text", "住在哪个区或城市", "Your neighborhood or city", {need: 1, en: 1, ph: ["例如 Sunset Park, Brooklyn", "For example, Sunset Park, Brooklyn"]}],
        ["cm", "select", "你的市议员（不知道就不用选）", "Your council member (skip this if you don’t know)", {show: v => v.g === "nyc", o: [["", "不知道", "I don’t know"], ...CM.map((m, i) => [String(i + 1), `第 ${i + 1} 选区 ${m.n}`, `District ${i + 1}: ${m.n}`])]}]]],
      [L("加一句自己的话", "Add a line of your own"), [
        ["why", "checks", "勾一句就行，都是真话才勾", "One is enough. Check only what is true for you", {o: WHY}],
        ["own", "text", "想自己写也可以，用英文", "Or write your own", {en: 1, ph: ["例如 I stopped taking the train after 9 p.m.", "For example, I stopped taking the train after 9 p.m."]}]]],
      [L("寄哪几封", "Which letters to send"), [
        ["ls", "checks", "不同意的，把勾去掉", "Uncheck any you don’t agree with", {need: 1, show: v => v.g, o: () => { const g = f.elements.g?.value || ""; return ids(g).map(k => [k, lname(g, k), lname(g, k), "", "", only(g, k), k === "leg" && later(g) ? [L("1 月 6 日以后寄", "Send after Jan. 6"), "st-wait"] : [k === "testimony" ? L("现在可发，1 月 15 日截止", "Send now, due Jan. 15") : L("现在可发", "Send now"), "st-now"]]); }}]]]],
    // 住在哪里不同，能寄的日子不同。1 月 6 日以后这句自己消失
    tip: v => { if (TODAY >= "2027-01-06") return ""; const n = zz(ids(v.g || "ca").length), N = ids(v.g || "ca").length === 5 ? "five" : "four";
      if (later(v.g)) return L("<b>你在纽约：前面几封现在就能发，最后一封等到 1 月 6 日以后。</b>最后一封是给两位州议员的。纽约州议会 1 月 6 日开新会期，有的选区会换人，所以等那时候再寄。交给 AI 助手的，它会在 2027 年 1 月 7 日上午自动寄。", "<b>You live in New York: send the first letters now and the last one after January 6.</b> The last one goes to your two state legislators. The New York Legislature opens a new session on January 6 and some seats change hands, so that letter waits. If you use an AI assistant, it sends that letter on the morning of January 7, 2027.");
      if (v.g) return L(`<b>${v.g === "ca" ? "你在加州" : "你不在纽约州"}：${n}封现在都能发，不用等。</b>`, `<b>${v.g === "ca" ? "You live in California" : "You live outside New York"}: you can send all ${N} letters now. No need to wait.</b>`);
      return L(`要等到 1 月 6 日以后再发的，只有纽约市和纽约州的居民，而且只是最后一封。<b>住在加州和其他州，${n}封现在都能发。</b>`, `Only people in New York City and New York State have to wait until after January 6, and only for the last letter. <b>In California and every other state, you can send all ${N} now.</b>`); },
    build(v) {
      const g = v.g, inNY = g === "nyc" || g === "ny", me = v.me || "[your name]", town = v.town || "[neighborhood]", A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
      const own = [...v.why.map(o => o[3]), v.own && cut(v.own) + "."].filter(Boolean).join(" "), ownZ = [...v.why.map(o => o[4]), v.own && "（你自己写的话）"].filter(Boolean).join(""), mine = own ? [[own, ownZ]] : [];
      const cm = g === "nyc" && v.cm ? CM[v.cm - 1] : null, chairs = CHAIRS.map(m => m.mail).join(","), end = [`I would be grateful for a reply.\n\nSincerely,\n${me}\n${town}`, "盼望您回信。"];
      const hit = ["On November 25, 2026, Jie Cai “Jacky” Liang was beaten on a subway platform in Brooklyn on his way home from work. He died on December 4.", "2026 年 11 月 25 日，梁杰财下班回家，在布鲁克林的地铁站台上被打，12 月 4 日去世。"];
      const law = ["One of the young people charged with his murder was 12 at the time. New York lets a 13-year-old charged with second-degree murder be tried in adult court. A 12-year-old can go only to Family Court, where the first placement is generally capped at 18 months and cannot be extended past age 18 without the young person’s consent.", "被控谋杀的人里，有一个案发时 12 岁。纽约法律允许 13 岁涉嫌二级谋杀的人在成人法院受审，12 岁只能进家事法庭，初次安置一般最长 18 个月，满 18 岁以后本人不同意就不能再延长。"];
      const num = a => a.map((x, i) => `${i + 1}. ${x}`).join("\n"), asks = (k, pre) => ASKS[k].filter(o => pre.includes(o[0])), state = {nyc: "ny", ny: "ny", ca: "ca", us: "st"}[g];
      const leg = (w, dear) => T.legislator.build({...v, to: `${state}-${w}`, name: "", years: "", addr: "", reach: "", why: v.why, asks: asks(state, ["m1", "m2", "m3", "c1", "c2", "s1", "s2"]), dear}).docs[0];
      const FIND = {ny: ["https://www.nysenate.gov/find-my-senator", "https://nyassembly.gov/mem/search/"], ca: ["https://findyourrep.legislature.ca.gov/", "https://findyourrep.legislature.ca.gov/"], st: ["https://www.usa.gov/elected-officials", "https://www.usa.gov/elected-officials"]}[state] || [], wait = state === "ny" && TODAY < "2027-01-06";
      const legHow = us => [L(`${us.map(u => A(u, "用住址查议员")).join("、")}，把信里的 [last name] 换成他的姓，用他官方页面上的邮箱或表格寄。${wait ? "1 月 6 日新会期开始以后再寄。" : ""}`, `${us.map(u => A(u, "Look up your legislator")).join(" · ")}, replace [last name], and use the email or form on their official page. ${wait ? "Wait until the new session opens on January 6." : ""}`),
        L(`用我的住址在 ${us.join(" 和 ")} 查出议员，把称呼里的 [last name] 换成他的姓，用他官方页面上的邮箱或联系表格寄。${us.length > 1 ? "参议员和众议员一人一封。" : ""}${wait ? "现在不要寄，2027 年 1 月 7 日上午自动寄。" : ""}`, `Use my address at ${us.join(" and ")} to find the legislator, replace [last name], and use the email or contact form on the official page. ${us.length > 1 ? "Send one to the senator and one to the assemblymember. " : ""}${wait ? "Do not send it now. Send it automatically on the morning of January 7, 2027." : ""}`)];
      const MAKE = {
        da: () => ({t: L("检察官", "District Attorney"), mail: "DAAction@brooklynda.org", sub: "Request for a full review of possible bias in the killing of Jie Cai “Jacky” Liang", how: [L("寄到检察官办公室的 Action Center。", "This goes to the District Attorney’s Action Center."), L("电邮寄到 DAAction@brooklynda.org 。", "Email it to DAAction@brooklynda.org .")], p: [["Dear District Attorney Gonzalez:", "Gonzalez 检察官，您好："],
          [`My name is ${me}. I live in ${town}. I am writing about the killing of Jie Cai “Jacky” Liang, who was attacked on November 25, 2026. Thank you for bringing murder charges, and for saying that your office will consider any new evidence of bias.`, "我写信是为梁杰财被害的案子。感谢您以谋杀罪起诉，也感谢您说过，有新的偏见证据会看。"], ...mine,
          ["I am asking for a full answer on the question of bias, whichever way the evidence points. I understand that Mr. Liang’s race alone does not prove a hate crime under Penal Law § 485.05, and that every person charged is entitled to due process. But many Asian families now ride the train wondering whether he was chosen because of how he looked. A clear account of what was checked would help them, even if the answer is no.", "我请您把“是不是冲着亚裔来的”查清楚，不管证据指向哪一边。我明白，只凭他是亚裔，不能证明是仇恨犯罪，每个被告也都有权得到正当程序。可是很多亚裔家庭现在坐车都在想，他是不是因为长相才被挑中。把查过什么讲清楚，就算答案是“不是”，对大家也有帮助。"],
          ["I ask your office to:\n" + num(["Review phones, messages, social media posts and videos from before and after the attack, and any earlier complaints, for signs that he was chosen because he was Asian.", "Tell the public, once it can be done without harming the case, what kinds of evidence were reviewed and how the office applied the legal standard.", "Explain in English and Chinese how people can send you evidence."]), "我请您的办公室：\n" + num(["查看案发前后的手机、信息、社交媒体和录像，还有以前的投诉，看有没有因为他是亚裔才挑中他的迹象。", "在不影响案子的时候，向公众说明查过哪些证据、怎么适用法律标准。", "用中英文说明，大家可以怎么把证据交给你们。"])], end]}),
        council: () => { const to = cm ? [cm] : CHAIRS, x = T.legislator.build({...v, to: "nyc", name: "", years: "", addr: "", reach: "", asks: asks("nyc", ["d1", "d2", "d3"]), all: !cm, dear: cm ? [cm.last === "Menin" ? "Dear Speaker Menin:" : `Dear Council Member ${cm.last}:`, `${cm.last} ${cm.last === "Menin" ? "议长" : "市议员"}，您好：`] : ["Dear Chair Feliz and Chair Abreu:", "Feliz 主席、Abreu 主席，您好："]}).docs[0], cc = cm ? CHAIRS.filter(m => m !== cm).map(m => m.mail).join(",") : "";
          return {t: L("市议员", "City Council"), mail: to.map(m => m.mail).join(","), cc, sub: x.sub, p: x.p, how: [L(`寄给 ${to.map(m => esc(m.n)).join("、")}${cc ? "，抄送听证会主席" : "，他们是 1 月 12 日听证会的主席"}。${A("https://council.nyc.gov/districts/", "查你的市议员")}`, `This goes to ${to.map(m => esc(m.n)).join(" and ")}${cc ? ", with a copy to the hearing chairs" : ", who chair the January 12 hearing"}. ${A("https://council.nyc.gov/districts/", "Look up your council member")}`),
            cm ? L(`电邮寄到 ${cm.mail} ，抄送 ${cc.replace(",", "、")} 。`, `Email it to ${cm.mail} , with a copy to ${cc.replace(",", " and ")} .`) : L(`用我的住址在 https://council.nyc.gov/districts/ 查出我的市议员，寄给他，称呼换成 Dear Council Member 加他的姓，抄送 ${chairs.replace(",", "、")} 。查不到就直接寄给这两位。`, `Use my address at https://council.nyc.gov/districts/ to find my council member. Send it to that member, change the greeting to “Dear Council Member” and the last name, and copy ${chairs.replace(",", " and ")} . If you cannot find the member, send it to those two addresses.`)]}; },
        testimony: () => ({t: L("听证会意见", "Hearing statement"), word: 1, sub: "Written testimony for the January 12, 2027 oversight hearing on subway safety", how: [L(`<br>1. 截止：2027 年 1 月 15 日，听证结束后 72 小时内都收。<br>2. 证词连名字一起公开，正文里不要写住址、电话和学校。<br>3. 表格要填电话和邮箱，先准备好。<br>然后存成 Word 文件，打开${A("https://council.nyc.gov/testify/", "市议会的表格")}，选 Submitting written testimony，选 1 月 12 日那一场，上传，按 Send。一般不会弹验证码，弹了就点一下、拼一下图。`, `<br>1. Deadline: January 15, 2027. The Council accepts it until 72 hours after the hearing closes.<br>2. Testimony is public, including your name. Leave your address, phone and school out of the text.<br>3. The form asks for a phone number and an email, so have them ready.<br>Then save it as a Word file, open ${A("https://council.nyc.gov/testify/", "the Council’s form")}, choose “Submitting written testimony,” pick the January 12 hearing, upload it, and press Send. A verification puzzle is unlikely. If one pops up, just click through it.`),
          L("这是交给市议会听证会的书面意见（written testimony）。把正文存成 Word 或 PDF 文件，打开 https://council.nyc.gov/testify/ ，选 Submitting written testimony，听证选 2027 年 1 月 12 日地铁安全那一场，上传。表格要的电话和邮箱，用我开头给你的，填好以后点 Send。一般不会弹验证码，万一弹出来，叫我点一下。证词会公开，正文里不要写住址、电话和学校。听证结束后 72 小时内都收。", "Save the text as a Word or PDF file. Open https://council.nyc.gov/testify/ , choose “Submitting written testimony,” pick the January 12, 2027 subway safety hearing, and upload it. The form asks for a phone number and an email: use the ones I gave you at the start, then press Send. A verification puzzle is unlikely, but if one pops up, ask me to click through it. Testimony is public: leave my address, phone and school out of the text. It is accepted until 72 hours after the hearing closes.")], p: [["Committee on Public Safety and Committee on Transportation and Infrastructure\nNew York City Council", "纽约市议会公共安全委员会、交通和基础设施委员会"], [`My name is ${me}. I live in ${town}, and I am submitting this testimony for myself.${g === "ca" || g === "us" ? " What happened on that platform matters to Asian families far beyond New York." : ""}`, `我用自己的名义提交这份证词。${g === "ca" || g === "us" ? "那个站台上发生的事，对纽约以外的亚裔家庭也很重要。" : ""}`], hit, ...mine, ["I ask the Council to:\n" + num(asks("nyc", ["d1", "d2", "d3"]).map(o => o[3])), "我请市议会：\n" + num(asks("nyc", ["d1", "d2", "d3"]).map(o => o[4]))], [`Everyone who rides the subway should be able to get home. Thank you for hearing from the public.\n\n${me}`, "每个坐地铁的人都应该能平安回家。谢谢你们听取公众意见。"]]}),
        gov: () => ({t: L("纽约州长", "Governor"), sub: "A narrow change to New York law for murder cases involving 12-year-olds", how: [L(`表格里电话、邮箱和住址都是必填，先准备好。贴进${A("https://www.governor.ny.gov/content/governor-contact-form", "州长网站的表格")}。${TODAY <= "2027-02-01" ? "州长最晚 2 月 1 日交预算，越早寄越好。" : ""}`, `The form requires your phone, email and address, so have them ready. Paste the letter into ${A("https://www.governor.ny.gov/content/governor-contact-form", "the form on the Governor’s website")}. ${TODAY <= "2027-02-01" ? "Her budget is due by February 1, so the sooner the better." : ""}`), L("贴进州长网站的表格 https://www.governor.ny.gov/content/governor-contact-form 。表格用不了，就打印出来寄到 The Honorable Kathy Hochul, Governor of New York State, NYS State Capitol Building, Albany, NY 12224。", "Paste it into the form at https://www.governor.ny.gov/content/governor-contact-form . If the form does not work, print it and mail it to The Honorable Kathy Hochul, Governor of New York State, NYS State Capitol Building, Albany, NY 12224.")], p: [["Dear Governor Hochul:", "Hochul 州长，您好："], [`My name is ${me}. I live in ${town}${inNY ? "." : ", so I am not one of your constituents. I am writing because the law that decides what happens next is New York’s."}`, inNY ? "我是纽约州居民。" : "我不是您的选民。写信给您，是因为接下来怎么办，要看纽约的法律。"], [hit[0] + " " + law[0], hit[1] + law[1]], ...mine,
          [`Please ${TODAY <= "2027-02-01" ? "include a narrow change in the executive budget due by February 1, 2027, or support a separate bill," : "support a narrow change, in the budget or in a separate bill,"} that would:\n` + num(["Apply only to murder. When a 12-year-old is charged with murder, let a judge decide after a hearing whether the case belongs in adult court, and let the judge send it back to Family Court.", "Let a Family Court judge in a murder case extend placement past age 18, up to 21, without the young person’s consent.", "Keep firm limits: age considered at sentencing, and no mandatory life without parole."]), "请您把一条很窄的修法放进预算，或者支持单独的法案：\n" + num(["只限谋杀。12 岁涉嫌谋杀的，由法官听证以后决定该不该进成人法院，法官也可以移回家事法庭。", "谋杀案里，家事法庭的法官可以在 18 岁以后继续安置，最迟到 21 岁，不需要本人同意。", "守住底线：量刑考虑年龄，不强制判终身不得假释。"])], end]}),
        leg: () => ({...leg("s", ["Dear [Senator or Assemblymember] [last name]:", "［州参议员或州众议员］您好："]), t: L("两位州议员", "State legislators"), how: legHow(FIND)}),
        sen: () => ({...leg("s"), t: L("州参议员", "State senator"), how: legHow([FIND[0]])}),
        asm: () => ({...leg("a"), t: L("州众议员", "State representative"), how: legHow([FIND[1]])})};
      const soon = later(g) && v.ls.some(o => o[0] === "leg"), now = v.ls.filter(o => !later(g) || o[0] !== "leg");
      const docs = now.map(o => ({id: o[0], ...MAKE[o[0]]()})); docs.forEach((d, i) => d.id = now[i][0]); if (!docs.length) docs.push({id: "none", t: "", html: `<p>${soon ? L("这一封 1 月 6 日以后才寄，到时候再来这一页。", "This letter goes out after January 6. Come back to this page then.") : L("先选你住在哪里，再勾要寄的信。", "Choose where you live, then check the letters to send.")}</p>`});
      const n = now.length, L7 = soon && {id: "leg", ...MAKE.leg()}, zn = ["", "一", "两", "三", "四", "五", "六"][n];
      const t = zh ? [n ? `请帮我寄出下面 ${n} 封英文信${soon ? "，另外一封到 1 月 7 日再自动寄" : ""}，一步一步来：` : "请帮我到 1 月 7 日自动寄出下面这封英文信，一步一步来：", ["先一次问清楚：我的完整住址、邮箱、电话，还有我为什么关心这件事。信里有方括号的地方也问我补上，已经有的不用再问。我没说过的经历，不要替我编。寄信的人如果是中小学生，要有家长在旁边，表格里的电话和地址填家长的，信里不写学校和住址。", "每封信加一两句我自己的话，换换说法，不要几封一模一样。用英文。事实和要求保留原意，不加新的事实，不写任何未成年人的姓名。", `按每封信写明的“怎么寄”去寄。要查议员的，只用写明的官方网站。`, `把所有信的收件人、标题和正文列在一起给我看。我说“发”，你再一次寄出去。`, ...(soon ? ["标着“到时候寄”的那一封，现在不要寄。我说“发”，也算同意你到时候寄它。请设一个定时任务，2027 年 1 月 7 日上午自动寄出。寄之前用我的住址重新查一遍州议员，因为新会期会换人。如果你不能定时，就在我的日历上加一个提醒。"] : []), "从我自己的邮箱，或者写明的官方表格寄，每个收件人只寄一封。这些信你都可以自己寄完，听证会证词也一样，不用我接管。只有遇到密码、要勾选同意的条款，或者万一弹出验证码，才叫我，同时先寄别的。", "寄完列个表：寄给了谁、什么时间、哪封还没寄。两周没有回信，提醒我打电话。"], "如果你不能发邮件，就把改好的信一封一封给我，每封写明贴到哪里。"]
        : [n ? `Please help me send the ${n} letter${n > 1 ? "s" : ""} below${soon ? ", and schedule one more for January 7" : ""}. Work step by step:` : "Please schedule the letter below to go out on January 7. Work step by step:", ["First ask me, all at once, for my full address, email, phone, and why this matters to me. Also ask me to fill anything left in [brackets]. Skip what the letters already have. Do not make up experiences I have not told you about. If the sender is a school-age child, a parent must be present: use the parent’s phone and address on the forms, and keep the school and home address out of the letters.", "Add a line or two of my own to each letter and vary the wording, so they are not identical. Keep the facts and the requests as they are. Add no new facts, and never name a minor.", "Send each letter the way its “How to send” line says. To look up a legislator, use only the official site given there.", "Show me every recipient, subject and full text together. When I say “send,” send them all.", ...(soon ? ["Do not send the letter marked “Send later” now. When I say “send,” that also approves sending it later. Set up a scheduled task to send it automatically on the morning of January 7, 2027. Before it goes out, use my address to look up my state legislators again, because seats change hands in the new session. If you cannot schedule it, add a reminder to my calendar."] : []), "Send from my own email account or through the official form given, one letter per recipient. You can finish all of them yourself, including the hearing testimony. Call me only for a password, terms to accept, or a verification puzzle if one pops up, and go on with the others meanwhile.", "Then give me a list: who it went to, when, and what is still waiting. If there is no reply in two weeks, remind me to call."], "If you cannot send email, give me each finished letter and tell me where to paste it."];
      const all = docs.filter(d => d.p), batch = (n || soon) && {n, h: n ? L(`${zn}封信写好了${soon ? "，还有一封到时候寄" : ""}`, `${n > 1 ? `Your ${n} letters are ready` : "Your letter is ready"}${soon ? ", and one goes out later" : ""}`) : L("这封信到时候寄", "This letter goes out later"), b: L(n + soon > 1 ? "全部复制，交给 AI 助手" : "复制，交给 AI 助手", n + soon > 1 ? "Copy all for my AI" : "Copy for my AI"),
        text: [t[0] + "\n" + num(t[1]), t[2], ...all.map((d, i) => L(`===== 第 ${i + 1} 封：${d.t} =====\n怎么寄：${d.how[1]}\n标题：${d.sub}\n正文：\n`, `===== Letter ${i + 1}: ${d.t} =====\nHow to send: ${d.how[1]}\nSubject: ${d.sub}\nLetter:\n`) + text(d)), ...(soon ? [L(`===== 到时候寄（2027 年 1 月 7 日）：${L7.t} =====\n怎么寄：${L7.how[1]}\n标题：${L7.sub}\n正文：\n`, `===== Send later (January 7, 2027): ${L7.t} =====\nHow to send: ${L7.how[1]}\nSubject: ${L7.sub}\nLetter:\n`) + text(L7)] : []), L("寄完以后提醒我：还有一份请愿书要我自己签，不要替我签：", "When you finish, remind me that there is one petition I need to sign myself. Do not sign it for me: ") + page("letters/together/") + "#petitions", L("事实出处：", "Sources: ") + page("tracker/") + " , " + page("law/")].join("\n\n"),
        paras: all.flatMap((d, i) => [(i ? "\f" : "") + d.sub, ...d.p.map(x => x[0]).filter(Boolean)])};
      return {docs, batch, after: [...(soon ? [[L("预告：1 月 6 日以后", "Coming after January 6"), L("纽约州议会 1 月 6 日开新会期，给你州议员的信要等那时候寄。交给 AI 助手的，它会记下来，到时候自动寄。自己寄的，1 月 6 日以后再来这一页。", "The New York Legislature opens a new session on January 6, and the letter to your state legislators goes out after that. If you use an AI assistant, it will schedule the letter and send it then. If you send letters yourself, come back to this page after January 6.")]] : []), [L("寄出去以后", "After you send them"), L("两周没有回信，就打电话去问。再把这一页发给一个人，请他也签。", "No reply in two weeks? Call and ask. Then send this page to one more person.")], ...(now.some(o => o[0] === "gov") ? [[L("签名之前", "Before you sign"), `<a href="${page("academy/m09/")}${zh ? "#反方最有力的论据和我们的回应" : ""}">${L("给州长的信有争议，先看反对的人怎么说", "The letter to the Governor is debated. Read the strongest arguments on the other side")}</a>`]] : [])]};
    }};
  /* ---------- 学院发起的请愿：市议会 165 号法案 ---------- */
  // 出处，2026-12-30 核对。结案数字：市防止仇恨犯罪办公室 2025 年度报告第 41 页。233、91、41、7：纽约亚裔律师协会《Endless Tide》。
  // 法案进度：https://legistar.council.nyc.gov/LegislationDetail.aspx?ID=7861543&GUID=98E8EAD5-FD0C-49D5-9115-4DEF63AE2E88 。警察局的说法：2026-02-25 听证记录第 44、45 页。
  // 改了这里的正文，petition/ 和 en/petition/ 两页、签名表 PDF 也要一起改。
  const PET = [
    ["PETITION: AFTER THE ARREST, THEN WHAT?\nMake the outcome of every hate crime case public.", "请愿：抓到人以后呢？\n仇恨犯罪的结果，必须公开。"],
    ["On the night of November 25, 2026, Jacky Liang, a 42-year-old chef, was beaten on the Brooklyn subway on his way home from work. He died on December 4. As of late December, no one had been charged with a hate crime. Whether it was one depends on the evidence. But how each hate crime case ends is something the City should be able to tell us.", "2026 年 11 月 25 日晚上，42 岁的厨师梁杰财下班回家，在布鲁克林的地铁里被打。12 月 4 日，他去世了。到 12 月底，没有人以仇恨犯罪被起诉。算不算仇恨犯罪，要看证据。可是每一起仇恨犯罪案件最后怎么样了，市政府应该说得出来。"],
    ["When someone in this city is attacked for being Asian, the police publish how many reports they took and how many arrests they made. What happens after the arrest is hard to find out.", "有人因为是亚裔被打，警察局会公布接到多少报案、抓了多少人。抓到人以后怎么样了，很难查到。"],
    ["The City releases one citywide total a year. In 2025, 200 hate crime cases were resolved in court. In 83 of them, the top charge was no longer a hate crime by the end. Of the other 117, 45 ended in a conviction or a conditional dismissal, and 72 ended in a dismissal or an acquittal. How many of the victims were Asian? How many were attacked on the subway? The report does not say.", "市政府一年公布一次全市总数。2025 年，法院结了 200 起仇恨犯罪案件。其中 83 起，到结案时最重的罪名已经不是仇恨犯罪。剩下的 117 起里，45 起定罪或有条件撤案，72 起撤案或无罪。里面有几起针对亚裔？几起发生在地铁？报告没有写。"],
    ["The best count we have found for Asian victims came from a bar association, not the government. It followed 233 incidents from the first nine months of 2021. Police made an arrest in 91. Prosecutors charged 41 as hate crimes. By May 2022, 7 had ended in a hate crime conviction and 20 were still open.", "我们能找到的、专门数亚裔案件的数字，是一个律师协会数出来的，不是政府。2021 年前九个月有 233 起事件，91 起有人被捕，41 起按仇恨犯罪起诉。到 2022 年 5 月，7 起按仇恨犯罪定罪，20 起还没结案。"],
    ["On December 29, 2026, Asians Stand Up filed a public records request with New York State for these numbers. A request brings one answer, once. A law brings one every quarter.", "2026 年 12 月 29 日，亚裔挺身学院向纽约州递了公开记录申请，要这些数字。申请一次，只能拿到一次。写进法律，每个季度都会有。"],
    ["On January 12, 2027, the City Council holds a public hearing on subway safety. The bill that would give the public these answers is already written. It is called Intro 165, and it has been waiting for a vote since its hearing in February 2026.", "2027 年 1 月 12 日，市议会就地铁安全开听证会。能回答这个问题的法案早就写好了，叫 165 号法案。2026 年 2 月开过听证以后，它一直在等表决。"],
    ["We ask the City Council to:\n1. Bring Intro 165-2026 to a vote by May 31, 2027. It would require a public report every quarter on each hate crime case with an arrest: whether charges were filed, whether the case was dismissed, whether the person was released on bail, and whether it ended in a conviction or an acquittal. The bill had a hearing on February 25, 2026, and is still in committee.\n2. Show the results by type of bias, and list subway cases separately.\n3. Bring the District Attorneys and the courts into the plan. The NYPD told the Council that they hold this data.", "我们请市议会做三件事：\n1. 2027 年 5 月 31 日以前，表决 165 号法案（Int 0165-2026）。它要求每个季度公布，每起抓到人的仇恨犯罪案件后来怎么样了：有没有起诉，有没有撤案，有没有保释，定罪还是无罪。这份法案 2026 年 2 月 25 日开过听证，现在还停在委员会。\n2. 结果按偏见类型分开写，地铁里的案子单独列出。\n3. 让检察官和法院一起交数据。警察局在听证会上说，这些数据在他们手里。"],
    ["We want totals, not names. Cases that were dismissed and people who were found not guilty belong in the count too.", "我们要的是总数，不要名字。撤案的、判无罪的，也要算进去。"],
    ["No record, no accountability.", "没有记录，就没有追责。"]
  ];
  let book = null, signed = "";   // book：签名册的人数，没开就是 null
  const signErr = {name: ["名字没写对。", "Please check your name."], place: ["住的地方没写对，写到城市就行。", "Please check your city."], org: ["团体名没写对，不要写网址。", "Please check the group name. No web addresses."], email: ["邮箱没写对。", "Please check your email address."], agree: ["请先勾上最后一格。", "Please check the last box."], rate: ["签得太快了，等一分钟再试。", "Too many tries. Please wait a minute."], rate_day: ["这个网络今天签的人太多了，换个网络或者明天再签。", "Too many signatures from this network today. Try another network or come back tomorrow."]};
  T.petition = {
    go: L("签名", "Sign the petition"), h: L("签好了，还差一步：寄给市议会", "Signed. One more step: send it to the Council"),
    parts: [
      [L("你住在哪里", "Where you live"), [
        ["g", "radio", "", "", {need: 1, blank: 1, o: [["nyc", "纽约市", "New York City", ""], ["ny", "纽约州其他地方", "Elsewhere in New York State", ""], ["ca", "加州", "California", ""], ["us", "别的州", "Another state", ""], ["intl", "美国以外", "Outside the U.S.", ""]]}]]],
      [L("签上你的名字", "Sign your name"), [
        ["me", "text", "英文名字", "Your name", {need: 1, en: 1}],
        ["town", "text", "住在哪个区或城市", "Your neighborhood or city", {need: 1, en: 1, ph: ["例如 Flushing, Queens", "For example, Flushing, Queens"]}],
        ["cm", "select", "你的市议员（不知道就不用选）", "Your council member (skip this if you don’t know)", {show: v => v.g === "nyc", o: [["", "不知道", "I don’t know"], ...CM.map((m, i) => [String(i + 1), `第 ${i + 1} 选区 ${m.n}`, `District ${i + 1}: ${m.n}`])]}],
        ["org", "text", "代表团体签？写团体的英文名（团体同意了才写）", "Signing for a group? Add its name, if the group has agreed", {en: 1}],
        ["own", "text", "想加一句自己的话，用英文写（可以不填）", "A line of your own (optional)", {en: 1, ph: ["例如 My parents ride the 7 train every day.", "For example, My parents ride the 7 train every day."]}],
        ["email", "email", "邮箱（不公开，只用来去掉重复签名）", "Email (never public; used only to remove duplicates)", {need: 1, show: () => book}],
        ["news", "checks", "", "", {show: () => book, o: [["1", "有进展发邮件告诉我", "Email me when there is news"]]}],
        ["agree", "checks", "", "", {need: 1, show: () => book, o: [["1", "是我本人签名，我满 13 岁，同意学院把我的名字和住的地方交给纽约市议会", "This is my own signature, I am 13 or older, and you may give my name and city to the New York City Council"]]}]]]],
    build(v) {
      const me = v.me || "[your name]", town = v.town || "[your city]", nyc = v.g === "nyc", cm = nyc && v.cm ? CM[v.cm - 1] : null, to = CM[4], by = CM[10], cc = [by, cm].filter((m, i, a) => m && m !== to && a.indexOf(m) === i);
      const P = [["Dear Speaker Menin and Members of the New York City Council:", "Menin 议长、各位市议员，您好："],
        [`My name is ${me}. I live in ${town}.${nyc || !v.g ? "" : " I do not live in New York City, but I stand with the families who do."}${v.org ? ` I am signing for ${v.org}.` : ""} Please add my name to this petition.`, `我住在${town}。${nyc || !v.g ? "" : "我不住在纽约市，我和住在那里、每天坐地铁的家庭站在一起。"}${v.org ? "我代表一个团体签名。" : ""}请把我的名字加进这份请愿。`],
        ...(v.own ? [[cut(v.own) + ".", "（你自己写的话）"]] : []), ...PET, [["Signed,", me, v.org, town, enDate(TODAY)].filter(Boolean).join("\n"), ""]];
      const sub = "Petition: pass Intro 165 and publish what happens after a hate crime arrest", ccn = cc.map(m => m.n), find = "https://council.nyc.gov/districts/";
      const t = zh ? ["请帮我把下面这份请愿信寄出去，我已经签好名了。一步一步来：", [`收件人：${to.mail} 。抄送：${cc.map(m => m.mail).join("、")} 。${nyc && !cm ? `再用我的住址到 ${find} 查出我的市议员，也抄送给他。` : ""}`, "这是大家一起签的请愿，请愿的正文和要求一个字都不要改。方括号里还空着的，问我补上。", "把收件人、标题和正文给我看。我说“发”，你才发，只寄一次。", "从我自己的邮箱寄。遇到密码，停下来让我做。万一弹出验证码，叫我点一下。", "寄完告诉我时间。两周没有回信，提醒我打议长办公室的电话 212-788-7210 去问。"], "如果你不能发邮件，就告诉我怎么贴到我的邮箱里。", "标题：", "正文："]
        : ["Please help me send the petition letter below. I have already signed it. Work step by step:", [`Send it to ${to.mail} . Copy ${cc.map(m => m.mail).join(" and ")} .${nyc && !cm ? ` Also use my address at ${find} to find my council member, and copy that member.` : ""}`, "This is a shared petition, so do not change its text or its requests. If anything in [brackets] is still blank, ask me.", "Show me the recipients, subject and full text. Send it once, and only after I say “send.”", "Send it from my own email account. If you reach a password, stop and let me do it. If a verification puzzle pops up, ask me to click through it.", "Tell me when it went out. If there is no reply in two weeks, remind me to call the Speaker’s office at 212-788-7210."], "If you cannot send email, tell me how to paste it into my email.", "Subject: ", "Letter:"];
      return {docs: [{id: "letter", t: L("签好的请愿信", "Your signed petition"), sub, mail: to.mail, cc: cc.map(m => m.mail).join(","), p: P,
          how: [L(`寄给市议会议长 ${to.n}，抄送 ${ccn.join("、")}${cm && cm !== by && cm !== to ? "（提案人和你的市议员）" : "（提案人）"}。${nyc && !cm ? `<a href="${find}" target="_blank" rel="noopener">查一下你的市议员</a>，选上以后也会抄送给他。` : ""}`, `This goes to Speaker ${to.n}, with a copy to ${ccn.join(" and ")}${cm && cm !== by && cm !== to ? " (the bill’s sponsor and your council member)" : " (the bill’s sponsor)"}. ${nyc && !cm ? `<a href="${find}" target="_blank" rel="noopener">Look up your council member</a> and select them above to copy them too.` : ""}`)]},
          {id: "ai", t: L("给 AI 助手", "For your AI assistant"), lang: zh ? "zh-Hans" : "en", plain: 1, p: [[t[0] + "\n" + t[1].map((x, i) => `${i + 1}. ${x}`).join("\n")], [t[2]], [t[3] + sub], [t[4] + "\n" + P.map(x => x[0]).filter(Boolean).join("\n\n")]]}],
        h: signed && signed === v.email ? L("签上了。再走一步：寄给市议会", "You’re on the list. One more step: send it to the Council") : "",
        after: [...(REG[v.g] ? [[TODAY <= TESTI ? L("下一步：把五封信也寄出去", "Next: send the five letters") : L("下一步：把信也寄出去", "Next: send the letters"), `${L("请愿是大家一起说，信是你自己说。检察官管起诉，市议会管立法，州长和州议员管州的法律，每个人都该听到你的声音。信都写好了，填上名字就能寄。", "A petition is all of us speaking together. A letter is you. The District Attorney decides charges, the City Council passes city laws, and the Governor and state legislators decide state law. Each of them should hear from you. The letters are written. Add your name and send.")}<br><a class="btn gold" href="${page("letters/together/")}?g=${v.g}">${L("去寄信 ›", "Send the letters ›")}</a>`]] : []), [L("再到 Change.org 签一次", "Sign on Change.org too"), `<a href="https://www.change.org/p/after-the-arrest-then-what-make-hate-crime-outcomes-public-in-new-york-city-11f3ee78-e896-420a-82bc-14c24ae6856c" target="_blank" rel="noopener">${L("全美国的人都能签，请你也签上，再转给外州的朋友", "Anyone in the country can sign there. Add your name, then pass it to friends in other states")}</a>${L("。两边最后交给同样的两位，人数分开写。", ". Both go to the same two people, and we report the two totals separately.")}`], [L("寄出去以后", "After you send it"), L("把这一页发给三个人。人越多，市议会越难当作没看见。", "Send this page to three people. The more letters arrive, the harder they are to ignore.")], [L("以后遇到了", "If it happens to you"), L("马上报案，要求把原话写进报告，拿到报告编号。这样才有数据。", "Report it right away, have the exact words written down, and get the report number. That is how the data gets made.")], [L("还有一份请愿", "One more petition"), `<a href="https://www.change.org/p/enough-is-enough-justice-for-jie-cai-liang-stop-the-violence-against-asian-americans" target="_blank" rel="noopener">${L("Change.org 上的 ENOUGH IS ENOUGH，为梁杰财讨公道，也请签上", "Please also sign ENOUGH IS ENOUGH: Justice for Jie Cai Liang, on Change.org")}</a>`]]};
    }};
  // 给 AI 助手的说明：先问、再改成自己的话、给本人看过才寄
  function ai(sub, P, mail, find, more) {
    const body = P.map(x => x[0]).filter(Boolean).join("\n\n"), where = (mail ? L(`收件人：${mail.replace(/,/g, "、")}。`, `Send it to: ${mail.replace(/,/g, " and ")}.`) : L(`用我的住址到这个官方网站查出我的议员：${find} 。只用他官方页面上的邮箱或联系表格。`, `Use my address on this official site to find my legislator: ${find} . Use only the email or contact form on their official page.`)) + more.filter(Boolean).map(x => L(x + "。", " " + x + ".")).join("");
    const t = zh ? ["请帮我把下面这封信寄出去，一步一步来：", ["先一次问清楚信里还缺什么，比如我的姓名、住址，还有我为什么关心这件事。我没说过的经历，不要替我编。", where, "把信改成我自己说话的口气，用英文，300 个词以内。事实和要求保留原意，不加新的事实，不写任何未成年人的姓名。", "把收件人、标题和正文给我看。我说“发”，你才发。", "从我自己的邮箱，或者议员网站的表格寄出，每个办公室只寄一封。遇到密码或者要勾选同意的条款，停下来让我自己做。万一弹出验证码，叫我点一下。", "寄完告诉我寄给了谁、什么时间。两周没有回信，提醒我打电话。"], "如果你不能发邮件，就把改好的信给我，告诉我贴到哪里。", "标题：", "正文："]
      : ["Please help me send the letter below. Work step by step:", ["First ask me, all at once, for anything the letter is missing, such as my name, my address, and why this matters to me. Do not make up experiences I have not told you about.", where, "Rewrite the letter in my own voice, in English, under 300 words. Keep the facts and the requests as they are. Add no new facts, and never name a minor.", "Show me the recipient, subject and full text. Send it only after I say “send.”", "Send it from my own email account or through the form on the official website, one letter per office. If you reach a password or terms to accept, stop and let me do it. If a verification puzzle pops up, ask me to click through it.", "Tell me who it went to and when. If there is no reply in two weeks, remind me to call."], "If you cannot send email, give me the finished letter and tell me where to paste it.", "Subject: ", "Letter:"];
    return {id: "ai", t: L("给 AI 助手", "For your AI assistant"), lang: zh ? "zh-Hans" : "en", plain: 1, p: [[t[0] + "\n" + t[1].map((x, i) => `${i + 1}. ${x}`).join("\n")], [t[2]], [t[3] + sub], [t[4] + "\n" + body], [L("事实出处：", "Sources: ") + page("tracker/") + " , " + page("law/")]]};
  }
  // 165 号法案：https://legistar.council.nyc.gov/LegislationDetail.aspx?ID=7861543&GUID=98E8EAD5-FD0C-49D5-9115-4DEF63AE2E88 ，2026-12-30 核对，还在委员会。
  // 地铁仇恨犯罪的件数和偏见类型，警察局已经每月交给捷运局公布，所以这里要的是“抓到人以后怎么样了”。
  const DATA = ["d1", "通过市议会 165 号法案：仇恨犯罪抓到人以后，起诉没有、定罪没有，都要公开；地铁里的单独列出", "Pass Intro 165, so the public can see what happens after a hate crime arrest", "Pass Intro 165-2026, which would require the NYPD to report what happens in each hate crime case after an arrest: whether charges were filed, dropped, or ended in a conviction or an acquittal. Work with the District Attorneys and the courts to get that data, and show the results by type of bias, and list subway cases separately.", "通过 165 号法案，要求警察局公布每起仇恨犯罪抓到人以后的结果：有没有起诉、有没有撤销、定罪还是无罪。请和各区检察官、法院一起把数据拿到。结果按偏见类型分开写，地铁里的案子单独列出。"];
  const ASKS = {
    ny: [
      ["m1", "12 岁涉嫌谋杀，由法官听证后决定能不能进成人法院。只限谋杀，法官可以移回家事法庭", "Let a judge decide whether a 12-year-old charged with murder belongs in adult court", "Support a bill that lets a judge decide, after a hearing, whether a 12-year-old charged with murder belongs in adult court. Limit it to murder, and let the judge send the case back to Family Court.", "支持一条法案：12 岁涉嫌谋杀的，由法官在听证以后决定该不该进成人法院。只限谋杀，法官也可以把案子移回家事法庭。"],
      ["m2", "谋杀案过了 18 岁继续安置，不再需要本人同意", "Extend placement past 18 without consent in murder cases", "Let a Family Court judge in a murder case extend placement past age 18, up to 21, without the young person’s consent.", "谋杀案里，允许家事法庭的法官在 18 岁以后继续安置，最迟到 21 岁，不需要本人同意。"],
      ["m3", "写明底线：移交前有听证，量刑考虑年龄，不强制终身不得假释", "Write firm limits into the law", "Write firm limits into the law: a hearing before any transfer, age considered at sentencing, and no mandatory life without parole.", "把底线写进法律：移交之前要有听证，量刑要考虑年龄，不强制判终身不得假释。"],
      ["m4", "增加“混合刑”作备选：先在少年设施，成年后再审查", "Add blended sentencing as an option", "Add a blended sentence as an option: start in a juvenile facility, with a court review at adulthood.", "增加“混合刑”作为备选：先在少年设施服刑，成年时由法院审查。"],
      ["m5", "每年按年龄、罪名、种族公布重案数据，不写名字", "Publish yearly data on serious cases", "Require yearly public data on serious cases by age, offense and race, without names.", "要求每年按年龄、罪名和种族公布重案数据，不写名字。"]],
    nyc: [DATA,
      ["d2", "车站和车厢用中文等多种语言写明怎么求助", "Post how to get help in Chinese and other languages", "Require signs and announcements in Chinese and the other languages riders speak, saying how to get help and that 911 has interpreters.", "要求车站和车厢用中文和乘客常用的其他语言写明怎么求助，并说明 911 有翻译。"],
      ["d3", "公开交代 11 月 25 日当晚的处置", "Account for the response on November 25", "Get a public account of the response on the night of November 25: how long help took, and what will change.", "公开交代 11 月 25 日当晚的处置：多久才有人来救，以后要改什么。"]],
    ca: [
      ["c1", "在 2027–28 年预算里恢复 CA vs Hate 热线，给长期拨款", "Restore the CA vs Hate hotline with ongoing funding", "Restore the CA vs Hate hotline in the 2027–28 budget, with ongoing funding.", "在 2027–28 年度预算里恢复 CA vs Hate 热线，给它长期的拨款。"],
      ["c2", "州里每年公布仇恨犯罪加害者有多少未满 18 岁，不写名字", "Publish how many hate crime suspects are under 18", "Require the yearly state hate crime report to show how many suspects were under 18, by type of bias, without names.", "要求州里每年的仇恨犯罪报告写明，各类偏见案件里有多少加害者未满 18 岁，不写名字。"]],
    st: [
      ["s1", "每年公布仇恨犯罪数据，写明偏见类型和年龄段，不写名字", "Publish yearly hate crime data by bias type and age group", "Require yearly public data on hate crimes in our state by type of bias and age group, without names.", "要求州里每年公布仇恨犯罪数据，写明偏见类型和年龄段，不写名字。"],
      ["s2", "报案和受害人服务提供多种语言", "Offer reporting and victim services in more languages", "Fund reporting and victim services in the languages people in your district speak.", "拨款让报案和受害人服务能用选区居民说的语言。"]]};

  /* ---------- 期限 ---------- */
  let FACTS = [];
  function limits(v, ok, extra = []) {
    if (!v.date) return [];
    const j = ["全美", ...(HAS[v.area] || [])], a = FACTS.filter(x => x.lim && x.next_check >= TODAY && j.includes(x.jurisdiction) && ok(x)).map(x => [zh ? x.lz : x.le, add(v.date, x.lim), x.url]).concat(extra.map(x => [x[0], add(v.date, x[1]), ""])).sort((x, y) => x[1] < y[1] ? -1 : 1);
    if (!a.length) return [[L("期限", "Deadlines"), `<a href="${page("facts/")}">${L("各条路的期限和电话", "Deadlines and phone numbers")}</a>`]];
    return [[L("这些日子别错过", "Don’t miss these dates"), `<ul class="lt-dl">${a.map(([t, d, u]) => `<li${d < TODAY ? ' class="past"' : ""}><b>${zh ? zhDate(d) : enDate(d)}</b><span>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}${d < TODAY ? L("（已经过了，请马上问律师）", " (passed; talk to a lawyer now)") : ""}</span></li>`).join("")}</ul><p class="note">${L("从事发那天算起，只作提醒。各机关的算法有例外，按最早的那个日子准备，并请律师确认。", "Counted from the day it happened, as a reminder only. Rules have exceptions, so prepare for the earliest date and check with a lawyer.")} <a href="${page("facts/")}">${L("出处和电话", "Sources and phone numbers")}</a></p>`]];
  }

  /* ---------- Word 文件：不压缩的小压缩包 ---------- */
  const save = (blob, n) => { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = `${n}_${(read().me || "draft").replace(/[^A-Za-z0-9]+/g, "_")}.docx`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
  function docx(paras) {
    const enc = new TextEncoder(), x = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', N = "http://schemas.openxmlformats.org/";
    const body = paras.map((t, i) => { const nl = t[0] === "\f", bold = !i || nl; if (nl) t = t.slice(1); return `<w:p><w:pPr>${nl ? "<w:pageBreakBefore/>" : ""}<w:spacing w:after="200" w:line="276" w:lineRule="auto"/></w:pPr>${t.split("\n").map((l, k) => `<w:r><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/>${bold ? "<w:b/>" : ""}<w:sz w:val="23"/></w:rPr>${k ? "<w:br/>" : ""}<w:t xml:space="preserve">${x(l)}</w:t></w:r>`).join("")}</w:p>`; }).join("");
    const files = [["[Content_Types].xml", `${H}<Types xmlns="${N}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
      ["_rels/.rels", `${H}<Relationships xmlns="${N}package/2006/relationships"><Relationship Id="rId1" Type="${N}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
      ["word/document.xml", `${H}<w:document xmlns:w="${N}wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`]];
    const crc = b => { let c = -1; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return ~c >>> 0; }, u = (n, v) => Array.from({length: n}, (_, i) => v >>> 8 * i & 255);
    const out = [], dir = []; let at = 0;
    for (const [name, t] of files) { const n = enc.encode(name), b = enc.encode(t), h = [...u(2, 20), ...u(2, 0x800), ...u(2, 0), ...u(2, 0), ...u(2, 0x5C21), ...u(4, crc(b)), ...u(4, b.length), ...u(4, b.length), ...u(2, n.length), ...u(2, 0)]; out.push(new Uint8Array([80, 75, 3, 4, ...h]), n, b); dir.push(new Uint8Array([80, 75, 1, 2, ...u(2, 20), ...h, ...u(2, 0), ...u(2, 0), ...u(2, 0), ...u(4, 0), ...u(4, at)]), n); at += 30 + n.length + b.length; }
    const size = dir.reduce((a, b) => a + b.length, 0);
    return new Blob([...out, ...dir, new Uint8Array([80, 75, 5, 6, ...u(4, 0), ...u(2, files.length), ...u(2, files.length), ...u(4, size), ...u(4, at), ...u(2, 0)])], {type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
  }

  /* ---------- 画表 ---------- */
  const S = T[tool]; if (!S) return;
  const opts = q => typeof q.o === "function" ? q.o() : q.o || [];
  const field = ([n, t, a, b, q]) => {
    const lab = L(a, b), ph = q.ph ? ` placeholder="${esc(L(...q.ph))}"` : "";
    if (t === "radio") return `<div class="lt-r" data-n="${n}">${opts(q).map((o, i) => `<label><input type="radio" name="${n}" value="${esc(o[0])}"${i || q.blank ? "" : " checked"}><span><b>${esc(L(o[1], o[2]))}</b>${o[3] ? `<small>${esc(o[3])}</small>` : ""}</span></label>`).join("")}</div>`;
    if (t === "checks") return `<div class="lt-c" data-n="${n}">${lab ? `<p class="lt-l">${lab}</p>` : ""}<div class="lt-ck${!/^(asks|ls|news|agree)$/.test(n) && opts(q).every(o => L(o[1], o[2]).length < (zh ? 12 : 31)) ? " lt2" : ""}">${boxes(n, q)}</div></div>`;
    if (t === "select") return `<label data-n="${n}">${lab}<select name="${n}">${opts(q).map(o => `<option value="${esc(o[0])}">${esc(L(o[1], o[2]))}</option>`).join("")}</select></label>`;
    if (t === "area") return `<label>${lab}<textarea name="${n}" rows="4" maxlength="1500"${ph}></textarea></label>`;
    return `<label data-n="${n}">${lab}<input type="${t}" name="${n}"${q.num ? ' inputmode="numeric" maxlength="3"' : ' maxlength="200"'}${t === "date" ? ` max="${TODAY}"` : ""} autocomplete="off"${ph}></label>`;
  };
  const boxes = (n, q) => opts(q).map(o => `<label class="ck"><input type="checkbox" name="${n}" value="${esc(o[0])}"${o[5] ? " checked" : ""}><span>${esc(L(o[1], o[2]))}${o[6] ? ` <em class="lt-st ${o[6][1]}">${esc(o[6][0])}</em>` : ""}</span></label>`).join("");
  f.innerHTML = S.parts.map(([h, a], i) => `<fieldset><legend><span class="lt-n">${i + 1}</span>${h}</legend>${a.map(field).join("")}${S.tip && !i ? '<p class="lt-tip" role="status"></p>' : ""}</fieldset>`).join("") + `<p class="tk-act"><button class="btn gold" type="submit">${S.go ? S.go : tool === "evidence" ? L("看清单和写好的信", "See the list and letters") : L("看写好的信", "See the finished letter")}</button><button class="btn" type="reset">${L("全部清空", "Clear everything")}</button></p>`;
  const FIELDS = S.parts.flatMap(p => p[1]);
  const read = () => {
    const v = {label: n => f.elements[n]?.selectedOptions?.[0]?.textContent || ""};
    for (const [n, t, , , q] of FIELDS) v[n] = t === "checks" ? opts(q).filter(o => f.querySelector(`[name="${n}"][value="${CSS.escape(o[0])}"]`)?.checked) : f.elements[n].value.trim();
    return v;
  };
  const live = v => { for (const [n, , , , q] of FIELDS) if (q.show) f.querySelector(`[data-n="${n}"]`).hidden = !q.show(v); const t = f.querySelector(".lt-tip"); if (t) { t.innerHTML = S.tip(v); t.hidden = !t.innerHTML; } };
  const missing = v => FIELDS.filter(([n, , , , q]) => q.need && (!q.show || q.show(v)) && !(Array.isArray(v[n]) ? v[n].length : v[n])), foreign = v => FIELDS.filter(([n, , , , q]) => q.en && HAN.test(v[n] || ""));
  const name = x => { const p = S.parts.find(p => p[1].includes(x)); return (L(x[2], x[3]) || p[0]).replace(/[（(].*/, "").split(/[，,。]/)[0].trim(); };

  /* ---------- 画信 ---------- */
  let cur = new URLSearchParams(location.search).get("t") || "", made = null;
  const mark = s => esc(s).replace(/\[[^\]\n]{2,40}\]|［[^］\n]{2,40}］/g, m => `<mark>${m}</mark>`);
  const text = d => d.p.map(x => x[0]).filter(Boolean).join("\n\n");
  // 一封一封往下寄：只记在这一页里，关掉就没了。每寄好一封，先说他做成了什么，再请他晒一下、寄下一封
  // 每项：夸的话（中、英），晒出去时写的事（中、英）
  const sent = new Set();
  const DID = {
    da: ["检察官又听见一个人在问真相。你为查清这个案子出了力。", "The District Attorney has heard from one more person who wants the truth. You helped push for it.", "请检察官查清楚，是不是冲着亚裔来的", "Asked the District Attorney for a full answer on bias"],
    council: ["你参与了立法。165 号法案，又多了一个人在推。", "You took part in making law. Intro 165 has one more person behind it.", "请市议会通过 165 号法案，公开仇恨犯罪的结果", "Asked the City Council to pass Intro 165"],
    testimony: ["你的意见会留在市议会的公开记录里，白纸黑字，谁都查得到。", "Your words go into the Council’s public record, in writing, for anyone to read.", "给地铁安全听证会交了书面意见", "Filed a statement for the subway safety hearing"],
    gov: ["你直接向州长提出了修法。敢开这个口，了不起。", "You asked the Governor to change the law. That takes nerve.", "请纽约州长推动修法", "Asked the Governor of New York to change the law"],
    sen: ["你的州参议员知道了：自己选区的人在看着这件事。", "Your state senator now knows that people in the district are watching.", "给我的州参议员写了信", "Wrote to my state senator"],
    asm: ["你的州众议员知道了：自己选区的人在看着这件事。", "Your state representative now knows that people in the district are watching.", "给我的州众议员写了信", "Wrote to my state representative"],
    leg: ["你的两位州议员知道了：自己选区的人在看着这件事。", "Your two state legislators now know that people in the district are watching.", "给我的两位州议员写了信", "Wrote to my two state legislators"],
    sign: ["请愿书上有了你的名字。要求公开结果的人，又多了一个。", "Your name is on the petition. One more person is asking for the results.", "在《抓到人以后呢？》请愿书上签了名", "Signed the petition “After the Arrest, Then What?”"]};
  const show = (keys, gold) => `<button class="btn${gold ? " gold" : ""}" type="button" data-share data-url="https://asiansstandup.org/${zh ? "" : "en/"}petition/" data-did="${esc(JSON.stringify(keys.map(k => [k, DID[k][2], DID[k][3]])))}">${L("晒一下我做的事", "Share what I did")}</button>`;
  const prog = () => {
    const D = made.docs, n = D.length, done = D.filter(d => sent.has(d.id)).map(d => d.id), k = done.length, left = n - k, nx = D.find(d => !sent.has(d.id)), last = [...sent].filter(x => done.includes(x)).pop();
    const bar = `<span class="lt-bar" aria-hidden="true">${D.map(d => `<i${sent.has(d.id) ? ' class="on"' : ""}></i>`).join("")}</span>`;
    if (!k) return `<div class="lt-prog">${bar}<b>${L(`一共 ${n} 封，一封一封来`, `${n} letters, one at a time`)}</b><p>${L("每封寄给不同的人，管的事也不同：有人管起诉，有人管法律，有人管地铁。寄得越全，推动得越快。", "Each goes to someone with a different job: one decides charges, others write the laws or oversee the subway. The more of them hear from you, the harder it is to pass the question along.")}</p></div>`;
    if (left) return `<div class="lt-prog">${bar}<b>${L(`第 ${k} 封寄出去了，真行`, k === 1 ? "Your first letter is out. Well done" : `${k} letters out. Well done`)}</b><p>${L(DID[last][0], DID[last][1])}</p><p>${L(`还剩 ${left} 封。下一封：${nx.t}，已经写好了。`, `${left} to go. Next: ${nx.t}. It is already written.`)}</p>${show(done)}</div>`;
    return `<div class="lt-prog">${bar}<b>${L(`${zz(n)}封全寄出去了，了不起`, `All ${n} letters are out. That is remarkable`)}</b><ul>${[["你行动了：", "You acted: ", "你坐下来，把每一封都寄了出去。", "you sat down and sent every letter."], ["你推动了立法：", "You pushed for new law: ", "管法律的人，听到了你要什么。", "the people who write it have heard what you want."], ["你有了影响力：", "You have influence: ", "你的名字，到了做决定的人面前。", "your name is in front of the people who decide."], ["你帮了社区：", "You helped your community: ", "不敢开口的人，有你替他们开了口。", "you spoke for those who were afraid to."]].map(x => `<li><strong>${L(x[0], x[1])}</strong>${L(x[2], x[3])}</li>`).join("")}</ul>${show(done, 1)}</div>`;
  };
  function draw(jump) {
    const v = read(), M = missing(v), F = foreign(v); made = S.build(v); if (!made.docs.some(d => d.id === cur)) cur = made.docs[0].id;
    const d = made.docs.find(x => x.id === cur), warn = [M.length && L("还没填：", "Still blank: ") + M.map(name).join(L("、", ", ")), F.length && L("这几格要写英文：", "These should be in English: ") + F.map(name).join(L("、", ", "))].filter(Boolean);
    const steps = tool === "together" && made.docs.length > 1;
    out.hidden = false;
    out.innerHTML = `<h2 tabindex="-1">${made.batch ? made.batch.h : made.h || S.h || L("写好了", "Ready")}</h2>${warn.length ? `<p class="lt-warn" role="status">${warn.map(esc).join("<br>")}</p>` : ""}` +
      (made.batch ? `<div class="lt-batch"><p class="tk-act"><button class="btn gold" type="button" data-a="batch">${made.batch.b}</button>${made.batch.n ? `<button class="btn" type="button" data-a="allword">${L("存成一个 Word 文件", "Save as one Word file")}</button>` : ""}${steps && made.docs.some(x => !sent.has(x.id)) ? `<button class="btn" type="button" data-a="allsent">${L("AI 助手都寄好了", "My AI has sent them all")}</button>` : ""}<span role="status" class="lt-say2"></span></p><p>${L("打开你常用的 AI 助手，粘贴，发出去。它会先问你几句，把信都给你看过，你说“发”它才寄。要让它直接寄，它得能用你的邮箱。", "Open the AI assistant you use, paste, and send. It will ask you a few questions and show you every letter. Nothing goes out until you say “send.” To send for you, it needs access to your email.")}</p></div>${made.batch.n ? `<h3>${L("不用 AI，自己寄", "Or send them yourself")}</h3>` : ""}` : "") +
      (steps ? prog() : "") + (tool === "petition" && signed && signed === v.email ? `<div class="lt-prog"><b>${L("签上了，谢谢你站出来", "You signed. Thank you for standing up")}</b><p>${L(DID.sign[0], DID.sign[1])}</p><p>${L(`你支持了大家，大家也支持你。以后遇到事，<a href="${page("")}#help">求助电话和应对办法</a>都在这里。`, `You stood up for others, and we stand with you. If something happens to you, <a href="${page("")}#help">phone numbers and steps</a> are here.`)}</p>${show(["sign"])}</div>` : "") +
      (made.docs.length > 1 ? `<div class="lt-tabs" role="group">${made.docs.map(x => `<button type="button" data-d="${x.id}" aria-pressed="${x.id === cur}">${steps && sent.has(x.id) ? `<span aria-hidden="true">✓ </span><span class="lt-sr">${L("寄好了：", "Sent: ")}</span>` : ""}${x.t}</button>`).join("")}</div>` : "") +
      `<div class="lt-paper"${d.html ? "" : ` lang="${d.lang || "en"}"`}>${d.html || (d.sub ? `<p class="lt-sub"><b>Subject:</b> ${mark(d.sub)}</p>` : "") + d.p.filter(x => x[0]).map(x => `<p>${mark(x[0])}</p>`).join("")}</div>` +
      (d.how ? `<p class="lt-how"><b>${L("怎么寄：", "How to send it: ")}</b>${d.how[0]}</p>` : "") +
      (d.html ? "" : `<p class="tk-act">${[d.word && ["word", L("存成 Word 文件", "Save as Word")], d.mail && ["mail", L("用我的邮箱寄", "Send from my email")], ["copy", d.id === "ai" ? L("复制，贴给我的 AI 助手", "Copy for my AI assistant") : L("复制", "Copy")], d.id === "letter" && made.docs.some(x => x.id === "ai") && ["ai", L("复制给我的 AI 助手", "Copy for my AI assistant")], !d.mail && !d.how && !/^(call|record|ai)$/.test(d.id) && ["mail", L("用邮件发", "Open in email")], !d.word && !/^(call|ai|short)$/.test(d.id) && ["word", L("存成 Word 文件", "Save as Word")], !d.plain && ["print", L("打印", "Print")]].filter(Boolean).map(([a, t], i) => `<button class="btn${i ? "" : " gold"}" type="button" data-a="${a}">${t}</button>`).join("")}<span role="status" class="lt-say"></span></p>`) +
      (steps && !sent.has(d.id) ? `<p class="tk-act lt-next"><button class="btn" type="button" data-a="sent">${made.docs.some(x => x.id !== d.id && !sent.has(x.id)) ? L("这封寄好了，下一封 ›", "This one is sent. Next letter ›") : L("这封也寄好了", "This one is sent too")}</button></p>` : "") +
      (zh && !d.html && !d.plain ? `<details class="lt-zh"><summary>中文对照：上面写了什么</summary>${d.p.filter(x => x[1]).map(x => `<p>${mark(x[1])}</p>`).join("")}</details>` : "") +
      (made.after.length ? `<dl class="lt-after">${made.after.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join("")}</dl>` : "");
    f.querySelector('[type=submit]').classList.remove("gold");
    if (jump) { out.scrollIntoView({block: "start"}); out.querySelector("h2").focus({preventScroll: true}); }
  }
  f.addEventListener("submit", e => { e.preventDefault(); if ((tool === "together" || tool === "petition") && !f.elements.g.value) { const x = f.querySelector(".lt-r"); x.classList.add("ask"); x.scrollIntoView({block: "center"}); x.querySelector("input").focus({preventScroll: true}); return; } if (tool === "petition" && book) signNow(); else draw(true); });
  // 先记进学院的签名册，再给他看要寄的信。没记上就直说，不往下走
  async function signNow() {
    const v = read(), btn = f.querySelector("[type=submit]"), say = t => { let s = f.querySelector(".lt-sg"); if (!s) { s = document.createElement("p"); s.className = "lt-warn lt-sg"; s.setAttribute("role", "status"); btn.parentNode.before(s); } s.textContent = t; s.hidden = !t; };
    const M = missing(v), F = foreign(v); if (M.length || F.length) { say([M.length && L("还没填：", "Still blank: ") + M.map(x => x[0] === "agree" ? L("最后一格的同意", "the last box") : name(x)).join(L("、", ", ")), F.length && L("这几格要写英文：", "These should be in English: ") + F.map(name).join(L("、", ", "))].filter(Boolean).join(" ")); return; }
    if (signed !== v.email) {
      btn.disabled = true; say(L("正在签名……", "Signing…"));
      try { await window.Signs.sign({name: v.me, place: v.town, area: v.g, cd: Number(v.cm) || 0, org: v.org, email: v.email, news: !!v.news.length, agree: !!v.agree.length, lang: zh ? "zh" : "en"}); signed = v.email; }
      catch (e) { say(e.code && signErr[e.code] ? L(...signErr[e.code]) : L("没签上，网络或后台有问题。你写的都还在，过一会儿再按一次。", "That did not go through. What you typed is still here. Please try again in a moment.")); return; }
      finally { btn.disabled = false; }
    }
    say(""); draw(true);
  }
  if (tool === "petition") window.Signs?.ready.then(c => { book = c; live(read()); });
  f.addEventListener("reset", () => setTimeout(() => { swap(); f.querySelector('[type=submit]').classList.add("gold"); out.hidden = true; out.innerHTML = ""; cur = ""; sent.clear(); f.scrollIntoView({block: "start"}); }));
  const swap = () => { live(read()); const n = {legislator: "asks", together: "ls"}[tool]; if (n) f.querySelector(`[data-n="${n}"] .lt-ck`).innerHTML = boxes(n, FIELDS.find(q => q[0] === n)[4]); };
  f.addEventListener("input", e => { if (e.target.name === "to" || e.target.name === "g") swap(); if (!out.hidden) draw(); });
  out.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.d) { cur = b.dataset.d; draw(); out.querySelector(`[data-d="${cur}"]`).focus(); return; }
    const d = made.docs.find(x => x.id === cur), body = d.p ? text(d) : "", say = (t, k = ".lt-say") => { const s = out.querySelector(k); if (s) s.textContent = t; };
    const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
    if (b.dataset.a === "sent" || b.dataset.a === "allsent") { if (b.dataset.a === "sent") sent.add(cur); else made.docs.forEach(x => sent.add(x.id)); cur = (made.docs.find(x => !sent.has(x.id)) || d).id; draw(); const g = out.querySelector(".lt-prog"); g.scrollIntoView({block: "center"}); const s = out.querySelector(".lt-prog b"); s.tabIndex = -1; s.focus({preventScroll: true}); return; }
    if (b.dataset.a === "batch") { say(await copy(made.batch.text) ? L("复制好了。现在打开你的 AI 助手，粘贴，发出去。", "Copied. Now open your AI assistant, paste it in, and send.") : L("没复制成。请用下面的办法一封一封寄。", "Couldn’t copy. Please use the letters below one at a time."), ".lt-say2"); return; }
    if (b.dataset.a === "allword") { save(docx(made.batch.paras), "Letters"); say(L("存好了，在下载里。", "Saved to your downloads."), ".lt-say2"); return; }
    if (b.dataset.a === "ai") { const x = made.docs.find(x => x.id === "ai"); say(await copy(text(x)) ? L("复制好了。打开你的 AI 助手，粘贴，发出去就行。它会先问你，再给你看，你说“发”它才发。", "Copied. Open your AI assistant and paste it in. It will ask you questions and show you the letter before anything is sent.") : L("没复制成，请点上面的“给 AI 助手”，手动选中。", "Couldn’t copy. Open the “For your AI assistant” tab and select the text.")); return; }
    if (b.dataset.a === "word") { save(docx([d.id === "record" ? "" : d.sub, ...d.p.map(x => x[0]).filter(Boolean)].filter(Boolean)), d.word ? "Testimony" : "Letter"); say(L("存好了，在下载里。", "Saved to your downloads.")); return; }
    if (b.dataset.a === "copy") say(await copy((d.sub ? "Subject: " + d.sub + "\n\n" : "") + body) ? L("复制好了，粘贴到邮件或文档里就行。", "Copied. Paste it into an email or document.") : L("没复制成，请手动选中。", "Couldn’t copy. Please select the text by hand."));
    if (b.dataset.a === "mail") {
      const q = encodeURIComponent, url = t => `mailto:${d.mail || ""}?${d.cc ? "cc=" + d.cc + "&" : ""}subject=${q(d.sub || "")}&body=${q(t.replace(/\n/g, "\r\n"))}`, long = url(body).length > (/Windows/i.test(navigator.userAgent) ? 1900 : 12000), ok = await copy(body);
      location.href = url(long ? "(Please paste the letter here.)" : body);
      say(long ? (ok ? L("信比较长，已经复制好了，请在邮件里粘贴。", "It is long, so the letter is copied. Paste it into the email.") : L("信比较长，请先点“复制”，再粘贴到邮件里。", "It is long. Press Copy first, then paste it into the email.")) : d.mail ? L("邮箱打开以后，看一遍，按发送。没有反应？信已经复制好，新建一封邮件贴进去，寄给 ", "Check it and press Send. Nothing opened? The letter is copied. Paste it into a new email to ") + d.mail.replace(",", ", ") : L("收件人要你自己填。按下发送才算寄出。", "Add the recipient yourself. It is sent only when you press Send."));
    }
    if (b.dataset.a === "print") { document.getElementById("lt-print")?.remove(); const x = document.createElement("div"); x.id = "lt-print"; x.lang = "en"; x.innerHTML = (d.sub ? `<p><b>${esc(d.sub)}</b></p>` : "") + d.p.filter(x => x[0]).map(x => `<p>${esc(x[0])}</p>`).join(""); document.body.append(x); document.body.classList.add("lt-printing"); const done = () => { document.body.classList.remove("lt-printing"); x.remove(); }; addEventListener("afterprint", done, {once: true}); print(); }
  });
  fetch(ROOT + "facts/facts.json").then(r => r.json()).then(j => { FACTS = j.facts || []; if (!out.hidden) draw(); }).catch(() => {});
  const w = new URLSearchParams(location.search).get("to"); live(read());
  const wg = new URLSearchParams(location.search).get("g"), rg = wg && (tool === "together" || tool === "petition") && [...f.elements.g].find(x => x.value === wg); if (rg) { rg.checked = true; swap(); }
  if (w && f.elements.to && [...f.elements.to.options].some(o => o.value === w)) { f.elements.to.value = w; swap(); }
})();

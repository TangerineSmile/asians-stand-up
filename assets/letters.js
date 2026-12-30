/* 填空写信：给学校的信、证据清单、给议员的信。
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
      P.push([`Dear ${title} ${nm}:`, `${v.name || ""} ${tz}，您好：`]);
      P.push([`My name is ${v.me || "[your name]"}. I live in ${v.town || "[neighborhood]"}, in your district${yrs > 0 ? `, and have been here for ${yrs} ${yrs === 1 ? "year" : "years"}` : ""}.`, `我住在您的选区${yrs > 0 ? `，住了 ${yrs} 年` : ""}。`]);
      const jacky = ["On November 25, 2026, Jie Cai “Jacky” Liang was beaten on a subway platform in Brooklyn on his way home from work. He died on December 4.", "2026 年 11 月 25 日，梁杰财下班回家，在布鲁克林的地铁站台上被打，12 月 4 日去世。"];
      if (st === "ca") P.push(["CA vs Hate, the statewide hotline for reporting hate, closed on July 1, 2026, when its state funding ran out. In 2025 it took 992 reports from 46 counties and offered help in more than 200 languages. People did not have to go to the police first.", "加州的仇恨求助热线 CA vs Hate 因为州里的拨款用完，2026 年 7 月 1 日停了。2025 年它收到 46 个县的 992 起报告，可以用 200 多种语言求助，也不必先找警察。"]);
      else P.push(mur ? [jacky[0] + " One of the young people charged with his murder was 12 at the time. New York lets a 13-year-old charged with second-degree murder be tried in adult court. A 12-year-old can go only to Family Court, where the first placement is generally capped at 18 months and cannot be extended past age 18 without the young person’s consent.", jacky[1] + "被控谋杀的人里，有一个案发时 12 岁。纽约法律允许 13 岁涉嫌二级谋杀的人在成人法院受审，12 岁只能进家事法庭，初次安置一般最长 18 个月，满 18 岁以后本人不同意就不能再延长。"] : jacky);
      const mine = [...v.why.map(o => o[3]), v.own && cut(v.own) + "."].filter(Boolean).join(" "); if (mine) P.push([mine, [...v.why.map(o => o[4]), v.own && "（你自己写的话）"].filter(Boolean).join("")]);
      if (v.asks.length) P.push(["I ask you to:\n" + v.asks.map((o, i) => `${i + 1}. ${o[3]}`).join("\n"), "我请您：\n" + v.asks.map((o, i) => `${i + 1}. ${o[4]}`).join("\n")]);
      P.push(["Will you support this? Please reply and tell me your position.", "您支持吗？请回信告诉我您的立场。"]);
      P.push([["Sincerely,", v.me || "[your name]", v.addr, v.reach].filter(Boolean).join("\n"), ""]);
      const first = v.asks[0] ? v.asks[0][3] : "[what you want]", low = s => s[0].toLowerCase() + s.slice(1);
      const call = [[`Hi, my name is ${v.me || "[your name]"}. I live in ${v.town || "[neighborhood]"}, in ${title} ${nm}’s district.`, "您好，我叫某某，住在议员的选区。"], [`I’m calling to ask the ${title} to ${low(first.replace(/\. .*/, "."))}`, "我打电话，是想请议员" + (v.asks[0] ? v.asks[0][4].replace(/。.+/, "。") : "［你要什么］")], ["Can you tell me the " + title + "’s position on this?", "请问议员对这件事是什么立场？"], ["May I have your name? I’ll call back next week.", "请问您贵姓？我下周再打来问。"]];
      const short = [[`I live in ${v.town || "[neighborhood]"}, in your district. Please ${low(first)}${v.asks[1] ? " Please also " + low(v.asks[1][3]) : ""} Will you support this? ${v.me || "[your name]"}`, "网站表格限制字数时用这一段。"]];
      const find = {ny: ch === "s" ? ["https://www.nysenate.gov/find-my-senator", "州参议院网站"] : ["https://nyassembly.gov/mem/search/", "州众议院网站"], nyc: ["https://council.nyc.gov/districts/", "市议会网站"], ca: ["https://findyourrep.legislature.ca.gov/", "加州议会网站"], st: ["https://www.usa.gov/elected-officials", "USA.gov"]}[st];
      const subj = {ny: mur ? "Please close the gap in New York law for murder cases" : "Please act on subway safety and hate crimes", nyc: "Subway safety and hate crimes: a request from a constituent", ca: "Please restore the CA vs Hate hotline", st: "Hate crimes in our state: a request from a constituent"}[st];
      return {docs: [{id: "letter", t: L("信", "Letter"), sub: subj, p: P}, {id: "short", t: L("短版", "Short version"), sub: subj, p: short}, {id: "call", t: L("电话稿", "Phone script"), p: call}],
        after: [[L("不知道议员是谁", "Don’t know who that is"), `<a href="${find[0]}" target="_blank" rel="noopener">${L("输入住址就能查到（" + find[1] + "）", "Enter your address to look them up")}</a>`],
          ...(st === "ny" && TODAY < "2027-01-06" ? [[L("什么时候寄", "When to send it"), L("等到 1 月 6 日新会期开始以后。上一届没通过的法案都作废了，有的选区也会换人。", "After January 6, when the new session opens. Bills from the last session expire, and some seats change hands.")]] : []),
          [L("怎么寄", "How to send it"), L("用议员网站上的联系表格，或者寄信。每位议员一封，用自己的真名。两周没有回音，就打一次电话，照着“电话稿”念。", "Use the contact form on their website, or mail it. One letter per office, under your own name. No answer in two weeks? Call, using the phone script.")],
          ...(mur ? [[L("签名之前", "Before you sign"), L(`<a href="${page("academy/m09/")}#反方最有力的论据和我们的回应">先看反对的人怎么说</a>`, `<a href="${page("academy/m09/")}">Read the strongest arguments on the other side</a>`)]] : [])]};
    }};
  const DATA = ["d1", "每季度公布一份公开报告：地铁里有多少起偏见犯罪、针对谁、被捕的人是什么年龄段、案子怎么结束，不写名字", "Publish one report every quarter on bias crimes in the subway", "Press the NYPD and the MTA to publish one public report every quarter on bias crimes in the subway: how many, whom they target, the age groups of those arrested, and how the cases end, without names.", "要求市警察局和捷运局每季度公布一份报告：地铁里有多少起偏见犯罪、针对谁、被捕的人是什么年龄段、案子怎么结束，不写名字。"];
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

  /* ---------- 画表 ---------- */
  const S = T[tool]; if (!S) return;
  const opts = q => typeof q.o === "function" ? q.o() : q.o || [];
  const field = ([n, t, a, b, q]) => {
    const lab = L(a, b), ph = q.ph ? ` placeholder="${esc(L(...q.ph))}"` : "";
    if (t === "checks") return `<div class="lt-c" data-n="${n}">${lab ? `<p class="lt-l">${lab}</p>` : ""}<div class="lt-ck${n !== "asks" && opts(q).every(o => L(o[1], o[2]).length < (zh ? 12 : 31)) ? " lt2" : ""}">${boxes(n, q)}</div></div>`;
    if (t === "select") return `<label>${lab}<select name="${n}">${opts(q).map(o => `<option value="${esc(o[0])}">${esc(L(o[1], o[2]))}</option>`).join("")}</select></label>`;
    if (t === "area") return `<label>${lab}<textarea name="${n}" rows="4" maxlength="1500"${ph}></textarea></label>`;
    return `<label>${lab}<input type="${t}" name="${n}"${q.num ? ' inputmode="numeric" maxlength="3"' : ' maxlength="200"'}${t === "date" ? ` max="${TODAY}"` : ""} autocomplete="off"${ph}></label>`;
  };
  const boxes = (n, q) => opts(q).map(o => `<label class="ck"><input type="checkbox" name="${n}" value="${esc(o[0])}"${o[5] ? " checked" : ""}><span>${esc(L(o[1], o[2]))}</span></label>`).join("");
  f.innerHTML = S.parts.map(([h, a], i) => `<fieldset><legend><span class="lt-n">${i + 1}</span>${h}</legend>${a.map(field).join("")}</fieldset>`).join("") + `<p class="tk-act"><button class="btn gold" type="submit">${tool === "evidence" ? L("看清单和写好的信", "See the list and letters") : L("看写好的信", "See the finished letter")}</button><button class="btn" type="reset">${L("全部清空", "Clear everything")}</button></p>`;
  const FIELDS = S.parts.flatMap(p => p[1]);
  const read = () => {
    const v = {label: n => f.elements[n]?.selectedOptions?.[0]?.textContent || ""};
    for (const [n, t, , , q] of FIELDS) v[n] = t === "checks" ? opts(q).filter(o => f.querySelector(`[name="${n}"][value="${CSS.escape(o[0])}"]`)?.checked) : f.elements[n].value.trim();
    return v;
  };
  const missing = v => FIELDS.filter(([n, , , , q]) => q.need && !(Array.isArray(v[n]) ? v[n].length : v[n])), foreign = v => FIELDS.filter(([n, , , , q]) => q.en && HAN.test(v[n] || ""));
  const name = x => { const p = S.parts.find(p => p[1].includes(x)); return (L(x[2], x[3]) || p[0]).replace(/[（(].*/, "").split(/[，,。]/)[0]; };

  /* ---------- 画信 ---------- */
  let cur = "", made = null;
  const mark = s => esc(s).replace(/\[[^\]\n]{2,40}\]|［[^］\n]{2,40}］/g, m => `<mark>${m}</mark>`);
  const text = d => d.p.map(x => x[0]).filter(Boolean).join("\n\n");
  function draw(jump) {
    const v = read(), M = missing(v), F = foreign(v); made = S.build(v); if (!made.docs.some(d => d.id === cur)) cur = made.docs[0].id;
    const d = made.docs.find(x => x.id === cur), warn = [M.length && L("还没填：", "Still blank: ") + M.map(name).join(L("、", ", ")), F.length && L("这几格要写英文：", "These should be in English: ") + F.map(name).join(L("、", ", "))].filter(Boolean);
    out.hidden = false;
    out.innerHTML = `<h2 tabindex="-1">${L("写好了", "Ready")}</h2>${warn.length ? `<p class="lt-warn" role="status">${warn.map(esc).join("<br>")}</p>` : ""}` +
      (made.docs.length > 1 ? `<div class="lt-tabs" role="group">${made.docs.map(x => `<button type="button" data-d="${x.id}" aria-pressed="${x.id === cur}">${x.t}</button>`).join("")}</div>` : "") +
      `<div class="lt-paper"${d.html ? "" : ' lang="en"'}>${d.html || (d.sub ? `<p class="lt-sub"><b>Subject:</b> ${mark(d.sub)}</p>` : "") + d.p.filter(x => x[0]).map(x => `<p>${mark(x[0])}</p>`).join("")}</div>` +
      (d.html ? "" : `<p class="tk-act"><button class="btn gold" type="button" data-a="copy">${L("复制", "Copy")}</button>${d.id === "call" || d.id === "record" ? "" : `<button class="btn" type="button" data-a="mail">${L("用邮件发", "Open in email")}</button>`}<button class="btn" type="button" data-a="print">${L("打印或存成 PDF", "Print or save as PDF")}</button><span role="status" class="lt-say"></span></p>`) +
      (zh && !d.html ? `<details class="lt-zh"><summary>中文对照：上面写了什么</summary>${d.p.filter(x => x[1]).map(x => `<p>${mark(x[1])}</p>`).join("")}</details>` : "") +
      (made.after.length ? `<dl class="lt-after">${made.after.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join("")}</dl>` : "");
    f.querySelector('[type=submit]').classList.remove("gold");
    if (jump) { out.scrollIntoView({block: "start"}); out.querySelector("h2").focus({preventScroll: true}); }
  }
  f.addEventListener("submit", e => { e.preventDefault(); draw(true); });
  f.addEventListener("reset", () => setTimeout(() => { swap(); f.querySelector('[type=submit]').classList.add("gold"); out.hidden = true; out.innerHTML = ""; cur = ""; f.scrollIntoView({block: "start"}); }));
  const swap = () => { if (tool === "legislator") { const x = FIELDS.find(q => q[0] === "asks"); f.querySelector('[data-n="asks"] .lt-ck').innerHTML = boxes("asks", x[4]); } };
  f.addEventListener("input", e => { if (e.target.name === "to") swap(); if (!out.hidden) draw(); });
  out.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.d) { cur = b.dataset.d; draw(); out.querySelector(`[data-d="${cur}"]`).focus(); return; }
    const d = made.docs.find(x => x.id === cur), body = text(d), say = t => { const s = out.querySelector(".lt-say"); if (s) s.textContent = t; };
    const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
    if (b.dataset.a === "copy") say(await copy((d.sub ? "Subject: " + d.sub + "\n\n" : "") + body) ? L("复制好了，粘贴到邮件或文档里就行。", "Copied. Paste it into an email or document.") : L("没复制成，请手动选中。", "Couldn’t copy. Please select the text by hand."));
    if (b.dataset.a === "mail") {
      const q = encodeURIComponent, url = t => `mailto:?subject=${q(d.sub || "")}&body=${q(t.replace(/\n/g, "\r\n"))}`, long = url(body).length > (/Windows/i.test(navigator.userAgent) ? 1900 : 12000), ok = await copy(body);
      location.href = url(long ? "(Please paste the letter here.)" : body);
      say(long ? (ok ? L("信比较长，已经复制好了，请在邮件里粘贴。", "It is long, so the letter is copied. Paste it into the email.") : L("信比较长，请先点“复制”，再粘贴到邮件里。", "It is long. Press Copy first, then paste it into the email.")) : L("收件人要你自己填。按下发送才算寄出。", "Add the recipient yourself. It is sent only when you press Send."));
    }
    if (b.dataset.a === "print") { document.getElementById("lt-print")?.remove(); const x = document.createElement("div"); x.id = "lt-print"; x.lang = "en"; x.innerHTML = (d.sub ? `<p><b>${esc(d.sub)}</b></p>` : "") + d.p.filter(x => x[0]).map(x => `<p>${esc(x[0])}</p>`).join(""); document.body.append(x); document.body.classList.add("lt-printing"); const done = () => { document.body.classList.remove("lt-printing"); x.remove(); }; addEventListener("afterprint", done, {once: true}); print(); }
  });
  fetch(ROOT + "facts/facts.json").then(r => r.json()).then(j => { FACTS = j.facts || []; if (!out.hidden) draw(); }).catch(() => {});
  const w = new URLSearchParams(location.search).get("to"); if (w && f.elements.to && [...f.elements.to.options].some(o => o.value === w)) { f.elements.to.value = w; swap(); }
})();

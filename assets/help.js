/* 紧急求助：点一句，手机替你念；或者放大给对方看。什么都不上传。 */
(() => {
  "use strict";
  const root = document.getElementById("sosbox"); if (!root) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const base = zh ? "./" : "../";
  const P = zh ? [
    ["I need help. Please call 911.", "我需要帮助，请打 911。"],
    ["This man is following me. Call 911.", "这个男人在跟踪我，打 911。"],
    ["Stop. Back off.", "停下，退后。"],
    ["Don't touch me.", "别碰我。"],
    ["He attacked me because I'm Asian. I want this reported as a hate crime.", "他因为我是亚裔才打我，我要求按仇恨犯罪记录。"],
    ["Please save the security video. I need it for a police report.", "请保存监控录像，我报警要用。"]
  ] : [
    ["I need help. Please call 911.", "Emergency help"],
    ["This man is following me. Call 911.", "Being followed"],
    ["Stop. Back off.", "Create space"],
    ["Don't touch me.", "Physical boundary"],
    ["He attacked me because I'm Asian. I want this reported as a hate crime.", "Reporting to police"],
    ["Please save the security video. I need it for a police report.", "Preserving footage"]
  ];
  const S = zh ? [
    ["有人跟着我", "follow", ["走进最近的店、饭馆、车站值班室，别回家，别走小路。", "指着一个人大声说，让他帮你打 911。", "打 911：先说你在哪里，再说有人跟踪。"], "You, in the blue jacket. This man is following me. Call 911.", "“穿蓝外套的那位，这个男人在跟踪我，打 911。”先点名一个人，才有人动。", "scenarios/followed/"],
    ["我被打了、被推了", "hurt", ["先离开他够得到的地方，往人多、有摄像头的地方走。", "打 911，说地点，说有没有人受伤。", "伤口先拍照再洗；当天去看医生，留下病历。"], "I was just attacked. I'm at ___. I need police and an ambulance.", "“我刚被袭击，我在＿＿，需要警察和救护车。”", "scenarios/pushed/"],
    ["在车上、站台上被骂", "subway", ["离开站台边，靠墙站，或者换一节车厢，坐到司机或乘务员旁边。", "不对骂，不靠近。", "找工作人员；对方动手或挡住你，打 911。"], "Please stop. Transit staff, could you come over here?", "“请停下。工作人员，请过来一下。”", "scenarios/transit/"],
    ["孩子在学校被欺负", "school", ["今晚就让孩子把经过说一遍，你写下时间、地点、原话、谁在场。", "明天给校长写邮件，不要只打电话。", "有伤、有威胁，先看医生，再报警。"], "I'm reporting race-based harassment of my child and request a written incident report and a safety plan.", "“我要报告孩子因为种族被骚扰，请给我书面的事件报告和安全计划。”", "scenarios/school-parent/"],
    ["网上有人威胁我", "online", ["先截图，要带上网址和时间，再举报、拉黑。", "不回嘴，不公开自己的地址和学校。", "说要来找你、要杀你，打 911。"], "Someone online is threatening to hurt me. I have screenshots.", "“网上有人威胁要伤害我，我有截图。”", "scenarios/online/"],
    ["警察找我或我的孩子", "scale", ["保持冷静，手放在看得见的地方，不跑，不反抗。", "先问自己能不能走。", "可能被调查时，先要律师，别急着解释。"], "Am I free to leave? If my child or I may be under investigation, I want to speak with a lawyer first.", "“我可以走吗？如果我或孩子可能被调查，我要先和律师谈。”", "academy/m04q/"],
    ["看到别人被欺负", "crowd", ["先看自己安不安全，不安全就退后打 911。", "走到受害人身边，和他说话，不理对方。", "录像留给受害人，不要先发到网上。"], "Are you okay? I'm here with you. Do you want me to call someone?", "“你还好吗？我陪着你。要我帮你打电话吗？”", "scenarios/"],
    ["心里撑不住了", "heart", ["现在就打 988，或发短信到 988，24 小时有人接。", "打电话时说出你的语言，比如 Mandarin、Korean、Vietnamese，他们会接翻译。", "把药、刀这些收远一点，找一个人陪着你。"], "I need to talk to someone. Mandarin, please.", "“我需要找人说说话，请接普通话翻译。”", "academy/m06/"]
  ] : [
    ["Someone is following me", "follow", ["Walk into the nearest open store, restaurant, or station booth. Do not go home or down empty side streets.", "Point directly at one person and speak loudly so they act: ask them to call 911.", "Call 911: give your exact location first, then say someone is following you."], "You, in the blue jacket. This man is following me. Call 911.", "Naming one specific person breaks the bystander effect.", "scenarios/followed/"],
    ["I was hit or shoved", "hurt", ["Get out of arm's reach first and move toward people, staff, and cameras.", "Call 911. Give your location and say whether anyone is hurt.", "Take photos of injuries before washing up; see a doctor the same day so there is a medical record."], "I was just attacked. I'm at ___. I need police and an ambulance.", "Fill in the intersection, station, or store name.", "scenarios/pushed/"],
    ["Harassed on transit or a platform", "subway", ["Step away from the platform edge, put your back to a wall, or move to another car near the operator or conductor.", "Do not argue back or close the distance.", "Alert transit staff; if they touch you or block your exit, call 911."], "Please stop. Transit staff, could you come over here?", "Direct, calm, and alerts staff immediately.", "scenarios/transit/"],
    ["My child was bullied at school", "school", ["Tonight, let your child tell you what happened; write down the time, place, exact words, and witnesses.", "Tomorrow, email the principal so there is a written record—do not rely on a phone call alone.", "If there are injuries or threats, see a doctor first, then report to police."], "I'm reporting race-based harassment of my child and request a written incident report and a safety plan.", "Put this in writing to the principal and district.", "scenarios/school-parent/"],
    ["Someone threatened me online", "online", ["Screenshot everything first—including the URL and timestamp—then report and block.", "Do not reply back and never post your home address or school.", "If they threaten to find you or kill you, call 911."], "Someone online is threatening to hurt me. I have screenshots.", "Bring printed or saved screenshots with URLs and dates.", "scenarios/online/"],
    ["Police want to question me or my child", "scale", ["Stay calm, keep your hands visible, do not run, and do not physically resist.", "Ask first whether you are free to leave.", "If you or your child may be under investigation, ask for a lawyer first—do not try to explain your way out."], "Am I free to leave? If my child or I may be under investigation, I want to speak with a lawyer first.", "Being questioned as a suspect is very different from reporting as a victim.", "academy/m04q/"],
    ["I see someone else being targeted", "crowd", ["Check your own safety first; if it is unsafe, step back and call 911.", "Move next to the person being targeted and talk to them, ignoring the harasser.", "Give any video to the victim—do not post it online first."], "Are you okay? I'm here with you. Do you want me to call someone?", "Focus on the person being targeted, not on escalating with the harasser.", "scenarios/"],
    ["I feel overwhelmed or unsafe with myself", "heart", ["Call or text 988 right now—available 24/7.", "When calling, name your language (such as Mandarin, Korean, or Vietnamese) to request an interpreter.", "Put medications or sharp objects out of reach and ask someone you trust to stay with you."], "I need to talk to someone. Mandarin, please.", "Or ask for any language you prefer.", "academy/m06/"]
  ];
  const T = zh ? {
    "全美": [["911", "正在发生的犯罪和危险"], ["988", "情绪崩溃、想不开，24 小时，也可以发短信"], ["1-800-225-5324", "向 FBI 报告仇恨犯罪，也可以在 tips.fbi.gov 填表"]],
    "纽约": [["(844) 662-4283", "州人权局仇恨与偏见事件热线"], ["888-392-3644", "州仇恨犯罪工作组，也可以发短信 HATE 到 81336"], ["1-800-771-7755", "州总检察长民权局"], ["212-416-0197", "纽约市人权委员会，没到犯罪程度的偏见事件；也可以打 311"], ["1-800-247-8035", "受害人补偿：医药费、心理咨询、误工"]],
    "加州": [["211", "找本地的法律援助、心理支持、住所"], ["800-884-1684", "州民权厅：歧视和仇恨暴力投诉。CA vs Hate 热线 2026 年 7 月 1 日已停，别再打"]],
    "德州": [["(800) 983-9933", "州受害人补偿：罪行发生后 3 年内申请"]],
    "华盛顿州": [["1-800-233-3247", "州人权委员会：公共场所歧视一般 6 个月内投诉"], ["1-800-762-3716", "受害人补偿：1 年内报警，报警后 3 年内申请"]],
    "加拿大": [["911", "正在发生的犯罪和危险"], ["9-8-8", "想不开的时候，打电话或发短信，24 小时"], ["Project 1907", "登记反亚裔事件，民间机构，不会替你报警", "https://www.project1907.org/reporting-centre"]],
    "英国": [["999", "正在发生的犯罪和危险"], ["101", "不紧急的报警，也可以在网上报仇恨犯罪"], ["SEEAC", "东亚和东南亚裔的支持。原来的 On Your Side 热线 2026 年 3 月 31 日已停", "https://www.seeac.org.uk/on-your-side"]],
    "欧盟国家": [["112", "所有欧盟国家通用的紧急电话，免费"], ["116 006", "犯罪受害人热线，免费。不是每个国家都开通了"]],
    "人在亚洲": [["美国家人出事", "在亚洲拨 911，接不到美国。查家人所在城市警察局的十位数电话，前面加 001 再拨", ""], ["+86-10-12308", "持中国护照的人在海外求助，24 小时。它不会主动打给你，主动打来的多半是骗子"], ["持别国护照", "找你自己国家驻美使领馆。正在申请庇护的人，先问律师，再决定要不要联系", ""]]
  } : {
    "United States": [["911", "Crime or danger happening right now"], ["988", "Mental health crisis or thoughts of suicide—24/7, call or text"], ["1-800-225-5324", "Report hate crimes to the FBI (1-800-CALL-FBI), or online at tips.fbi.gov"]],
    "New York": [["(844) 662-4283", "NY State Division of Human Rights Hate and Bias Hotline"], ["888-392-3644", "NY State Hate Crimes Task Force, or text HATE to 81336"], ["1-800-771-7755", "NY Attorney General Civil Rights Bureau"], ["212-416-0197", "NYC Commission on Human Rights for non-criminal bias incidents (or call 311)"], ["1-800-247-8035", "NY Office of Victim Services (OVS): medical bills, counseling, lost wages"]],
    "California": [["211", "Local legal aid, mental health support, and shelter"], ["800-884-1684", "CA Civil Rights Department: discrimination and hate violence complaints. Note: CA vs Hate hotline ended July 1, 2026—do not call it"]],
    "Texas": [["(800) 983-9933", "TX Crime Victims' Compensation Program: generally apply within 3 years of the crime"]],
    "Washington": [["1-800-233-3247", "WA State Human Rights Commission: public-accommodation complaints generally due within 6 months"], ["1-800-762-3716", "WA Crime Victims Compensation: report to police within 1 year, apply within 3 years of report"]],
    "Canada": [["911", "Crime or danger happening right now"], ["9-8-8", "Suicide Crisis Helpline—call or text, 24/7"], ["Project 1907", "Community reporting center for anti-Asian incidents (does not file a police report)", "https://www.project1907.org/reporting-centre"]],
    "United Kingdom": [["999", "Crime or danger happening right now"], ["101", "Non-emergency police line; hate crimes can also be reported online"], ["SEEAC", "Support for East and Southeast Asian communities. The former On Your Side hotline closed March 31, 2026", "https://www.seeac.org.uk/on-your-side"]],
    "European Union": [["112", "EU-wide emergency number, free"], ["116 006", "European Helpline for Victims of Crime, free (availability varies by country)"]],
    "Calling from Asia": [["Family emergency in the U.S.", "Dialing 911 from Asia will not reach U.S. police. Look up the 10-digit number for your family's local police department and dial +1 first", ""], ["+86-10-12308", "24/7 consular assistance for Chinese passport holders abroad. It will not cold-call you—incoming calls claiming to be it are usually scams"], ["Other passports", "Contact your country's embassy or consulate in the U.S. If you are applying for asylum, talk to a lawyer before contacting your home government", ""]]
  };
  const $ = s => root.querySelector(s), esc = s => s.replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[c]));
  const tel = n => /^\+/.test(n) ? "tel:" + n.replace(/-/g, "") : "tel:" + (n.replace(/\D/g, "").length <= 6 ? n.replace(/\D/g, "") : "+" + (n.replace(/\D/g, "").length === 10 ? "1" : "") + n.replace(/\D/g, ""));
  const big = document.createElement("dialog"); big.className = "bigcard"; big.innerHTML = `<p lang="en"></p><small></small><button type="button">${zh ? "收起来" : "Close"}</button>`; document.body.append(big);
  big.querySelector("button").onclick = () => big.close();
  const show = (e, z) => { big.querySelector("p").textContent = e; big.querySelector("small").textContent = z; big.showModal(); };
  const talk = "speechSynthesis" in window, say = (e, z) => { if (!talk) return show(e, z); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(e.replace("___", "")); u.lang = "en-US"; u.rate = .88; u.volume = 1; speechSynthesis.speak(u); };
  const two = (e, z) => `<span class="pb"><button type="button" class="btn gold" data-say="${esc(e).replace(/"/g, "&quot;")}" data-zh="${esc(z)}">${zh ? "念给他听" : "Read out loud"}</button><button type="button" class="btn" data-show="${esc(e).replace(/"/g, "&quot;")}" data-zh="${esc(z)}">${zh ? "放大给他看" : "Show full screen"}</button></span>`;
  $("#phr").innerHTML = P.map(([e, z]) => `<div class="ph"><b lang="en">${esc(e)}</b><span>${z}</span>${two(e, z)}</div>`).join("");
  $("#sit").innerHTML = S.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="false">${window.Pic ? Pic.icon(s[1]) : ""}<b>${s[0]}</b></button>`).join("");
  const pick = i => {
    const s = S[i]; root.querySelectorAll("#sit button").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    $("#do").hidden = false;
    $("#do").innerHTML = `<h3>${s[0]}${zh ? "：现在做这三件" : ": do these three things now"}</h3><ol class="steps">${s[2].map(x => `<li><div>${esc(x)}</div></li>`).join("")}</ol><div class="ph one"><b lang="en">${esc(s[3])}</b><span>${s[4]}</span>${two(s[3], s[4])}</div><p class="dog">${i === 7 ? `<a class="btn red" href="tel:988">${zh ? "打 988" : "Call 988"}</a>` : `<a class="btn red" href="tel:911">${zh ? "打 911" : "Call 911"}</a>`}<a class="btn" href="${base}${s[5]}">${zh ? "这种情况的完整做法" : "Full guide for this situation (in Chinese)"}</a></p>`;
    $("#do").scrollIntoView({block: "nearest"});
  };
  const firstRegion = Object.keys(T)[0];
  $("#where").innerHTML = Object.keys(T).map((k, i) => `<button type="button" data-w="${k}" aria-pressed="${!i}">${k}</button>`).join("");
  const phones = k => { root.querySelectorAll("#where button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.w === k))); $("#tel").innerHTML = T[k].map(([n, d, u]) => u === "" ? `<div class="tc1 web"><b>${n}</b><span>${d}</span></div>` : `<a class="tc1${u ? " web" : ""}" href="${u || tel(n)}"><b>${n}</b><span>${d}</span></a>`).join(""); };
  phones(firstRegion);
  root.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.say) say(b.dataset.say, b.dataset.zh); else if (b.dataset.show) show(b.dataset.show, b.dataset.zh); else if (b.dataset.i) pick(+b.dataset.i); else if (b.dataset.w) phones(b.dataset.w);
  });
})();

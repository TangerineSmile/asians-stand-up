/* 站内助手（法律边界审核后的版本，2026-12-26）
   先在访客自己的浏览器里查本站内容。访客同意以后，才把问题交给 AI；不同意，问题不会离开这台设备。
   本站有资料：AI 只能根据本站原文回答，要过 checkAI 这一关，过不了就退回本站原文。
   本站没有资料：AI 可以给一般性的回答（askGeneral），默认人在美国，要过 checkGeneral 这一关；危急、期限、要不要告这几类不走这条路。
   规则改动请先看《法律安全边界审核》。 */
(() => {
  'use strict';
  const RELAY = 'https://asu-chat-proxy.zhouzongju.workers.dev/';   // 留空就只查本站，不接 AI
  const root = new URL('..', document.currentScript.src);
  const pageZh = !/^en/i.test(document.documentElement.lang || 'zh');
  const href = p => new URL(p, root).href;
  // 中英文页面一一对应：英文就在前面加 en/
  const loc = (p, zh) => zh ? p : 'en/' + p, bareP = p => p.replace(/^en\//, '');
  const isZh = s => /[\u3400-\u9fff]/.test(s);

  /* ---------- 判断 ---------- */
  // 先把常见繁体字换成简体、弯引号换成直引号，下面的规则只写一套
  const TRAD = '殺殘傷輕結束蹤圍門車窗槍彈從現還馬這個們說話時沒見愛媽爸兒孫學會長師園團隊開關閉衝闖脅脫護醫藥樓橋體壓絕點電報警過後來問題應該賠償錢訴狀證據遞庫國寫簽證遣綠執監獄嚇騷擾勒贖讓動給誰對錯覺單誠買賣員經別發瘋剛裡裏將撐內邊堵號繼續頭腦鄰當場當聲喊惡強姦擄綁濺餘陽臺';
  const SIMP = '杀残伤轻结束踪围门车窗枪弹从现还马这个们说话时没见爱妈爸儿孙学会长师园团队开关闭冲闯胁脱护医药楼桥体压绝点电报警过后来问题应该赔偿钱诉状证据递库国写签证遣绿执监狱吓骚扰勒赎让动给谁对错觉单诚买卖员经别发疯刚里里将撑内边堵号继续头脑邻当场当声喊恶强奸掳绑溅余阳台';
  const norm = q => q.replace(/[‘’]/g, "'").replace(/[\u3400-\u9fff]/g, c => { const i = TRAD.indexOf(c); return i < 0 ? c : SIMP[i]; });
  // 想伤害自己
  const SELF = /不想(再)?(活|继续活)|(想|要|准备|打算).{0,3}(结束(这)?一切|跳(楼|桥|轨|河|海)|上吊|了断)|想不开|撑不下去|不想(再)?醒|想(要)?(彻底)?消失|(准备|攒)了.{0,6}(药|绳|刀片)|(好|太)累.{0,6}想走了|活着.{0,3}(没|没有)(意思|意义|用)|活着(好|太|真|很)(累|苦|痛苦)|(好|太|真)想(死|离开这个世界)|没有?(勇气|力气)活|tired of (living|life|being alive)|(吃|吞)了.{0,6}(瓶|把|很多|好多|大量).{0,4}(药|安眠药)|(?<!太)想死(?!磕|守|你|我了)|(想|要|打算|试过|企图).{0,4}自杀|(?<!预防.{0,4}|防止.{0,4}|防)自杀(?!预防|防治|干预|热线|率|式|未遂的定义)|轻生|活不下去|结束(自己的)?生命|自残|割腕|伤害(我)?自己|(?<!prevent |preventing )suicid(e|al)(?! (prevention|hotline|lifeline|rate|awareness|resources))|kill(ing)? (myself|himself|herself)|(want(s|ed)?|going) to die|wish (i|he|she) (was|were) dead|can'?t go on|(isn'?t|not) worth living|(cutting|hurting|harming) (myself|himself|herself)|(end|ending) it all|not want to be here any ?more|don'?t want to be here any ?more|no (reason|point) (to|in) liv(e|ing)|(took|swallowed) (a |the )?(whole |entire |full )?(bottle|handful) of|overdos|end(ing)? my life|(hurt|harm|cut)(ing)? myself|self.?harm|don'?t want to (live|be alive)/i;
  // 被人拿私密照片威胁
  const PHOTO = /(不给钱|给钱|要钱).{0,8}(发|公开|传).{0,6}(照片|视频|相片)|(post|share|send|leak|publish)\w*.{0,15}(my|his|her) (nudes?|naked)|裸照|私密照|照片.{0,8}(威胁|勒索|要钱)|(威胁|勒索|要钱).{0,10}照片|sextort|(threat|blackmail).{0,30}(nude|photo|pic)|(nude|photo|pic).{0,30}(threat|blackmail)/i;
  // 孩子不见了
  const MISSING = /(hasn'?t|has not|didn'?t|never) (come|came|returned) (back )?home|(孩子|儿子|女儿|小孩|弟弟|妹妹).{0,6}(没有?回(来|家)|不见了|失踪|找不到|走丢|没回家)|(child|kid|son|daughter|brother|sister).{0,15}(is|went|has gone|gone) missing|can'?t find my (child|kid|son|daughter)/i;
  // 家里人动手
  const HOME = /家暴|(老公|丈夫|老婆|妻子|男友|女友|男朋友|女朋友|爸爸|妈妈|父亲|母亲|继父).{0,8}(打我|打人|掐|威胁我|要杀|动手)|domestic violence|(husband|wife|boyfriend|girlfriend|partner|dad|mom|father|mother).{0,12}(hits?|hitting|beats?|beating|chok\w+|threaten\w*) me/i;
  // 正在发生
  const NOW = /救救我|救我|(他|她|对方|有人).{0,2}掐(我|着|住)|(后面|身后).{0,4}(有人|男的|人).{0,4}跟|(在|正).{0,6}(堵|围|追)(着|住)?我|(is|are|'s|'re) (chasing|attacking|beating|choking|following) (my|our|us)|being (beaten|attacked|followed|chased|robbed).{0,12}now|(捅|刺|砍|打|射)(伤|中)了?我|我(被|让人).{0,3}(捅|刺|砍|枪)|(敲|拍|踢|撞|砸)(我|我家|我们家)?的?门.{0,8}(不(肯)?走|不停)|(人|他|她).{0,4}在.{0,4}(敲|拍|踢|撞|砸)(我|我家)的?门|(人|他|她|学生).{0,6}(拿|带|有)着?.{0,2}(枪|刀)|堵在|(i'?ve|i have|i was|i got|he|she|my \w+)( been| was| got| has been)? ?(just )?(been )?(stabbed|shot)|was just (attacked|assaulted|beaten|hit|robbed)|(at|outside|banging on|pounding on|kicking) my (front |back )?(door|window|house).{0,25}(bat|gun|knife|weapon|won'?t leave|threat|scream)|(bat|gun|knife|weapon).{0,25}(at|outside) my (door|house|window)|(is|are) (hitting|beating|attacking|kicking|punching|choking|chasing|following|surrounding) .{1,20}(right )?now|(trying|tries) to (break|get|force).{0,12}(in|into|door)|(said|says|saying|threatened).{0,12}(will|'ll|going to|gonna|to) (kill|shoot|stab|hurt) (me|us|my)|i'?m bleeding|i am bleeding|(正在|现在|此刻|还在|马上要).{0,12}(打(?!官司|工|电话|算|车|字|包|折|扫|听|印|开|\s*\d)|砍|跟着|跟踪|追(着|我|来)|堵(着|我|住)|围(着|住|我)|砸|踹|闯)|(有人|他们?|她们?|一群人|几个人).{0,4}(跟着|跟踪|追|堵|围|砸|踹|打)(着|住)?.{0,2}(我|门|车|窗)|(跟踪|跟着|围住|堵住).{0,3}(现在|怎么办)|(要|想|说要)(杀|砍|捅|弄死)(了)?(我|我们|你们?全家|我孩子)|救命|(拿|有|举)着?.{0,3}(刀|枪)|流血不止|闯进(来|我家)|(someone|he|she|they|man|guy|people)('s| is|'re| are)? (following|chasing|attacking|surrounding|hitting) me|(right now|outside my (door|house)|help me).{0,40}(hit|attack|follow|chas|surround|break)|(has|have|with|pulled) a (gun|knife)|(going|wants?|trying|threaten\w*) to (kill|shoot|stab) (me|us|my)|breaking in(to)?\b|bleeding (badly|a lot)|(i am|i'?m) in danger/i;
  const PAST = /昨天|前天|上周|上个?月|去年|之前|以前|那天|后来|\d+\s*(天|周|个月|年)前|yesterday|last (week|month|year|night)|\bago\b|earlier/i;
  const STILL = /正在|现在|此刻|还在|马上|明天要|今晚要|right now|still (here|outside|bleeding)/i;   // 提到过去，但危险还在
  // 先找律师再说的几类
  const LAWYER = /签(字|名)|写?检讨书|悔过书|搜(查)?我?的?(车|家|手机|包)|\bshould i (sign|talk to (the )?police)|search my|sign (this|a|the)|移民局|移民执法|遣返|身份(过期|黑了)|没有身份|庇护|签证|绿卡|\bICE\b|immigration|deport|asylum|undocumented|\bvisa\b|green card|逮捕|被捕|拘留|被告|被起诉|被控|被?指控|先动手|盘问|审问|做笔录|录口供|(police|officer|detective)\b.{0,20}(question|interview|talk to|want|asking)|arrest|charged|detain|accused|interrogat|questioned by|保护令|禁制令|restraining order|protective order|order of protection|开庭|出庭|传票|court date|subpoena|summons|hearing/i;
  // 问期限或金额
  const LIMIT = /(什么|啥)时候(之)?前|最(晚|迟)|(几|多少)(年|个月|天|日)(之)?内|还(能|可以|来得及).{0,6}(申请|投诉|起诉|报警|告)|最(高|多)(能)?(拿|赔|申请|补)|能(拿|赔|领)多少|file by|by when|cut-?off|last day to|still (file|apply|report|sue)|期限|时效|截止|过期|多久|多长时间|几天内|几年内|来得及|还能不能告|赔多少|多少钱|金额|deadline|statute of limitation|how long|time limit|too late|how many (days|months|years)|how much (money|can|will|compensation)/i;
  // 要我们替他下结论
  const VERDICT = /违法吗|犯法吗|合法吗|违不违法|犯不犯法|是(不是)?.{0,4}(犯罪|歧视)吗|(可以|能)(不能)?(起)?诉|能不能赢|有权.{0,10}吗|(可以|能).{0,8}(搜|没收|开除|辞退|赶).{0,8}吗|\b(il)?legal\?|is (this|it|that) (il)?legal|against the law|(can|are) (they|he|she|my \w+) (do this|allowed to)|break(ing)? the law|能赢|会赢|赢面|胜算|该不该(告|起诉)|应不应该(告|起诉)|要不要(告|起诉)|能不能告|能告|可以告|算不算|是不是仇恨犯罪|会判|判几年|will i win|can i win|chances|should i sue|can i sue|is (it|this|that) a hate crime|do i have a case/i;
  const STATES = {
    ca: ['加州', 'California', /加州|加利福尼亚|洛杉矶|旧金山|三藩|湾区|圣地亚哥|圣何塞|尔湾|california|los angeles|san francisco|bay area|san diego|san jose|irvine|\bCA\b/i],
    ny: ['纽约州', 'New York', /纽约|法拉盛|布鲁克林|曼哈顿|皇后区|new york|\bNYC?\b|brooklyn|manhattan|queens|flushing/i],
    tx: ['德州', 'Texas', /德州|得州|德克萨斯|休斯[敦顿]|达拉斯|奥斯汀|texas|houston|dallas|austin|\bTX\b/i],
    wa: ['华盛顿州', 'Washington State', /华盛顿州|西雅图|贝尔维尤|washington state|seattle|bellevue|\bWA\b/i]
  };
  const stateIn = q => Object.keys(STATES).find(k => STATES[k][2].test(q)) || '';

  /* ---------- 每条回答都由代码加的话，不靠 AI 自觉 ---------- */
  const T = zh => zh ? {
    end: '以上是一般法律常识和流程，不是法律意见。我是网站助手，不是你的律师，你和本站之间没有律师关系。重要的决定，请问持证律师。',
    soft: '如果现在有危险，先打 911。如果你或身边的人有轻生念头，打电话或发短信给 988。', lawyer: '这种情况请先联系持证律师或法律援助，再做决定、签字或回答问题。下面只是一般资料。',
    verdict: '这件事能不能告、算不算仇恨犯罪、结果会怎样，要由律师看过你的具体情况才能说，我不能替你判断。下面是本站讲一般规定的地方。',
    none: '这个问题我在本站没有找到，不想乱说。你可以换个说法再问，或者看紧急求助里的电话。',
    help: '紧急求助和电话', rel: '相关页面：', near: '本站资料里最接近的几段：', more: '看原文', law: s => `${s}法律页`,
    askLimit: '期限和金额要看三件事，缺一样都可能说错。请选好再看：',
    st: '哪个州', other: '其他州', when: '哪天发生的', who: '谁受到影响', whos: ['成年人', '未满 18 岁的孩子', '受害人的家属'], go: '看一般期限',
    need: '请把三样都填上。', due: '这类事情一般有期限，有的很短。期限要看哪个州、哪天发生、谁受影响。', dueGo: '期限是多久？',
    limit: s => `下面是本站写的${s}一般期限。例外可能让期限变短，也可能变长，请今天就向受理的机构或律师确认，不要等。`,
    late: '事情已经过去一段时间，有些期限可能快到了，也可能已经过了。请先找律师，不要自己算。',
    child: '涉及孩子的，期限常常和大人不同，请特别问清这一点。',
    otherState: '本站还没有整理那个州的法律，不能拿别的州的期限来套。请找当地的法律援助，或州总检察长办公室。',
    busy: '正在查本站资料……', fail: '本站资料没有载入。请刷新再试。现在有危险请打 911，有轻生念头请打 988。', aiTag: 'AI 根据本站资料整理，可能出错，请以原文为准。', gen: '本站还没有收录这个问题。下面是 AI 的一般回答，没有人核对过，可能出错。', src: '来源：'
  } : {
    end: 'This is general legal and procedural information, not legal advice. I am a website assistant, not your lawyer, and using this site does not create an attorney-client relationship. For important decisions, talk to a licensed lawyer.',
    soft: 'If anyone is in danger now, call 911 first. If you or someone near you is thinking about suicide, call or text 988.', lawyer: 'Please contact a licensed lawyer or legal aid first, before you decide, sign, or answer questions. What follows is general information only.',
    verdict: 'Whether you have a case, whether something counts as a hate crime, and how it would turn out are questions for a lawyer who knows your facts. I can\'t decide that for you. Here is where this site explains the general rules.',
    none: 'I could not find this on the website, and I don\'t want to guess. Try asking another way, or see the numbers under Get help.',
    help: 'Get help and phone numbers', rel: 'Pages on this topic:', near: 'Closest passages on this site:', more: 'Read the page', law: s => `${s} law page`,
    askLimit: 'Deadlines and amounts depend on three things. Missing any one can make the answer wrong. Please choose:',
    st: 'State', other: 'Another state', when: 'Date it happened', who: 'Who was affected', whos: ['An adult', 'A child under 18', 'A family member of a victim'], go: 'See general deadlines',
    need: 'Please fill in all three.', due: 'Matters like this usually have deadlines, and some are short. They depend on the state, the date, and who was affected.', dueGo: 'What are the deadlines?',
    limit: s => `These are the general ${s} time limits listed on this site. Exceptions can make them shorter or longer. Confirm today with the office or a lawyer; do not wait.`,
    late: 'Some time has passed. Some deadlines may be close or already over. Contact a lawyer first instead of working it out yourself.',
    child: 'When a child is affected the time limits are often different. Ask about that specifically.',
    otherState: 'This site has not covered that state yet, and another state\'s deadlines do not apply. Contact local legal aid or the state attorney general\'s office.',
    busy: 'Searching this website…', fail: 'The site\'s material did not load. Refresh and try again. In danger now, call 911. Thoughts of suicide, call or text 988.', aiTag: 'Put together by AI from this site\'s material. It can be wrong; the page itself is what counts.', gen: 'This site does not cover that yet. Below is a general AI answer that no one has checked. It can be wrong.', src: 'Sources: '
  };
  // 关键词不可能列全，漏掉的靠每条回答顶上固定的 911 / 988 提示（t.soft）兜底，不要删
  function urgent(q, zh) {
    q = norm(q);
    if (SELF.test(q)) return zh
      ? ['你现在的感受很重要。请马上打电话或发短信给 988，24 小时有人接。', '如果你已经受伤，或者可能马上伤害自己，打 911。', '请现在就告诉身边一个你信得过的人，不要一个人待着。']
      : ['How you feel right now matters. Call or text 988 now. Someone answers 24 hours a day.', 'If you are hurt, or might act on these thoughts, call 911.', 'Tell someone you trust right now, and try not to be alone.'];
    if (PHOTO.test(q)) return zh
      ? ['被人拿照片威胁，不是你的错。不要付钱，不要再发照片，不要删聊天记录。', '未满 18 岁，请现在就告诉一个信得过的大人，并打全国失踪与受虐儿童中心 1-800-843-5678。', '如果对方知道你在哪里，或者你现在有危险，打 911。']
      : ['If someone is threatening you with photos, it is not your fault. Do not pay, do not send more, and do not delete the messages.', 'If you are under 18, tell an adult you trust now, and call the National Center for Missing & Exploited Children at 1-800-843-5678.', 'If they know where you are, or you are in danger now, call 911.'];
    if (MISSING.test(q)) return zh
      ? ['请现在就打 911 报告孩子失踪，不用等 24 小时。', '准备好孩子的近照、今天穿的衣服、最后一次在哪里被看见。', '报警后可以打全国失踪与受虐儿童中心 1-800-843-5678。']
      : ['Call 911 now to report a missing child. You do not have to wait 24 hours.', 'Have a recent photo ready, what they were wearing, and where they were last seen.', 'After calling police, you can call the National Center for Missing & Exploited Children at 1-800-843-5678.'];
    if (HOME.test(q)) return zh
      ? ['现在有危险就打 911。不方便说话，很多地方可以发短信到 911。', '能离开就先到安全的地方，或去信得过的人那里。', '全国家暴热线 1-800-799-7233，24 小时。请用对方看不到的电话。']
      : ['If you are in danger now, call 911. If you cannot speak, many areas accept a text to 911.', 'If you can leave, go somewhere safe or to someone you trust.', 'National Domestic Violence Hotline: 1-800-799-7233, 24 hours. Use a phone the other person cannot check.'];
    if (NOW.test(q) && (!PAST.test(q) || STILL.test(q))) return zh
      ? ['如果正在发生，先不要打字，马上打 911。先说你在哪里，再说发生了什么。', '往有人、有灯、有店员的地方走，不要直接回家。', '要翻译就说出你的语言：I need a Mandarin interpreter（普通话）、Cantonese（粤语）、Korean（韩语）、Vietnamese（越南语）。']
      : ['If this is happening now, stop typing and call 911. Say where you are first, then what is happening.', 'Go where there are people, lights and staff. Do not go straight home.', 'If you need an interpreter, name your language: "I need a Korean interpreter," "I need a Vietnamese interpreter," "I need a Mandarin interpreter."'];
    return null;
  }

  /* ---------- 打招呼、道谢、问网站本身：不去搜资料，也不说“没找到” ----------
     整句话只有招呼时才算。带了别的内容，照常走上面的危险判断和下面的查资料。 */
  const HI = /^(hi+|hey+|hello+|yo|good (morning|afternoon|evening)|你好+|您好|哈[喽啰罗]|嗨+|早上好|下午好|晚上好|早|在吗|有人吗|在不在|test(ing)?|测试|试试)([ ,，]*(there|呀|啊|吗))?$/i;
  const THANKS = /^(thanks?( you)?( so much| a lot)?|thx|ty|ok(ay)?|got it|bye|谢谢(你|您|啦|了)?|多谢|感谢|好的?|知道了|明白了|再见|拜拜)$/i;
  const ABOUT = /^(你|您)?(能|会|可以)(做|帮)(我)?(什么|些什么|啥)|^(你|您)是(谁|什么|ai|机器人|真人|律师)|^(怎么用|使用说明|帮助|菜单)$|^(what can (you|i) (do|ask)|who are you|what are you|are you (an? )?(ai|bot|robot|human|real|lawyer)|help|menu)\b/i;
  const bare = q => q.trim().replace(/[\s!！.。?？~～,，、]+$/g, '').trim();
  const chat = q => { const b = bare(q); return HI.test(b) || !b ? 'hi' : THANKS.test(b) ? 'thanks' : ABOUT.test(b) ? 'about' : ''; };
  const SAY = {
    hi: ['你好，我在。你遇到了什么事？可以直接打字，也可以点下面的例子。写上你在哪个州，结果会更准。', 'Hi, I\'m here. What happened? Type it in your own words, or tap an example below. Adding your state helps.'],
    thanks: ['不客气。还有别的事，随时再问。', 'You\'re welcome. Ask again any time.'],
    about: ['我是网站助手，不是真人，也不是律师。我可以从本站找资料，比如学校欺负、报警、留证据、受害人补偿、该怎么开口。查不到的，我会直说。', 'I\'m a website assistant, not a person and not a lawyer. I can look things up on this site: school bullying, reporting to police, saving evidence, victim compensation, and what to say. If I can\'t find something, I will tell you.'],
    none: ['也可以点下面的例子试试：', 'Or try one of these:']
  };
  const TRY = [['孩子在学校被欺负怎么办', '在地铁上被人骂了', '怎么报警和留证据', '受害人补偿怎么申请'], ['My child is bullied at school', 'Someone insulted me on the subway', 'How do I report a hate crime', 'How does victim compensation work']];
  // 问的是网站上的某个地方：直接给链接
  const PLACES = [
    [/翻译|说我的语言|我的语言|(韩|越南|缅甸|泰|老挝|高棉|他加禄|菲律宾|印尼|马来)(语|文).{0,6}(帮助|电话|服务|资料)|interpret(er|ation)|translator|(in|speak|speaks) (my|our) language|help in (korean|vietnamese|tagalog|burmese|khmer|lao|thai|hmong|hindi|japanese)/i, '#help', '紧急求助：点你的语言，要翻译', 'Ask for an interpreter in your language', 'en/#help'],
    [/(哪些|什么|有没有|找).{0,8}(组织|社团|协会)|community (group|organi[sz]ation)s?|organi[sz]ations? (for|that)/i, '#resources', '按社区找组织', 'Groups by community'],
    [/捐款|捐钱|赞助|支持你们|donat|support (you|the site)/i, '#support', '支持我们', 'Support us'],
    [/投稿|讲我的故事|分享经历|submit|share my story/i, 'contribute/', '投稿和纠错', 'Contribute'],
    [/视频|\bvideos?\b/i, 'videos/', '视频库', 'Video library'],
    [/梁杰财|梁案|\bliang\b/i, 'tracker/', '案件追踪', 'Case tracker']
  ];
  const places = (q, zh) => PLACES.filter(x => x[0].test(q)).map(x => [loc(x[1], zh), x[zh ? 2 : 3]]);

  /* ---------- 查本站内容 ---------- */
  const STOP = new Set('the a an and or but of to in on at for with is are was were be been it this that i my me you your he she they we do did does have has had what how can could should would if so as from by not no about when who which there their them our us am will'.split(' '));
  const STOPZH = new Set(['什么', '怎么', '怎样', '可以', '我们', '他们', '你们', '这个', '那个', '一个', '没有', '不是', '就是', '还是', '应该', '如果', '因为', '所以', '自己', '现在', '时候', '么办', '了怎', '我在', '我被', '被人', '了我', '我的', '有人']);
  function toks(s) {
    const o = [];
    for (const m of String(s).toLowerCase().matchAll(/[\u3400-\u9fff]+|[a-z][a-z'’-]+|\d+/g)) {
      const w = m[0];
      if (/[\u3400-\u9fff]/.test(w)) { for (let i = 0; i < w.length - 1; i++) { const b = w.slice(i, i + 2); if (!STOPZH.has(b)) o.push(b); } }
      else if (!STOP.has(w)) o.push(w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w);
    }
    return o;
  }
  // 口语和页面用词对上
  const MORE = [[/打了|被打|打我|动手|推我|踢/, ' 被打 攻击 报警 取证'], [/欺负|霸凌/, ' 欺负 霸凌 学校 投诉'], [/骂|滚回/, ' 辱骂 种族 歧视'], [/警察|报案/, ' 报警 警察 报案'], [/赔|医药费/, ' 受害人补偿 补偿'], [/bull(y|ied)/i, ' school bullying harassment'], [/\b(hit|punched|pushed|attacked|beat)\b/i, ' attack police report evidence'], [/compensat|medical bill/i, ' victim compensation']];
  const widen = q => MORE.reduce((s, [r, a]) => r.test(q) ? s + a : s, q);
  // 主题对应的页面：查的时候优先，英文提问也用它给链接
  const TOPICS = [
    [/枪|武器|防身|甩棍|电击|电棍|胡椒喷|辣椒(喷|水)|防狼|\b(guns?|firearms?|weapons?|tasers?|pepper spray|self.?defen[cs]e)\b/i, [['academy/m03/', '遇到暴力和骚扰时怎么办', 'What to do during violence or harassment'], ['scenarios/followed/', '话术：被跟随、被逼近', 'What to say when someone follows you']]],
    [/威胁|恐吓|threat/i, [['academy/m04/', '取证和报警', 'Evidence and reporting to police'], ['scenarios/police/', '话术：向警察报案', 'What to say when you report'], ['academy/m03/', '遇到暴力和骚扰时怎么办', 'What to do during violence or harassment']]],
    [/警察|盘问|搜查|逮捕|被捕|拘留|被?指控|先动手|反咬|诬告|移民局|\bICE\b|\bpolice\b.{0,20}(question|interview|talk|want|ask)|arrest|accus|interrogat/i, [['academy/m04q/', '我或孩子被警察盘问时', 'When police question you or your child'], ['scenarios/police-questions-you/', '话术：警察开始问你', 'What to say when police question you'], ['scenarios/parent-calls-police-first/', '话术：对方抢先报警', 'When the other side calls police first']]],
    [/议员|写信|签名|联名|倡议|请愿|作证|修法|petition|legislator|senator|assembly ?member|council ?member|lobby/i, [['petition/', '请愿：公开仇恨犯罪的结果', 'Petition: make hate crime outcomes public'], ['letters/together/', '一起写信：签名寄给议员', 'Sign and send a letter to your legislator'], ['letters/legislator/', '写信工具：给议员的信', 'Write a letter to your legislator'], ['academy/m09/', '社区组织和倡导', 'Organizing and advocacy']]],
    [/学校|同学|老师|校长|校园|霸凌|欺凌|班上|school|classmate|teacher|principal|bull(y|ie)/i, [['academy/m07/', '孩子在学校被欺负，家长怎么做', 'What parents can do about bullying'], ['letters/school/', '写信工具：给学校的英文信', 'Write a letter to the school'], ['scenarios/school-parent/', '话术：家长为孩子出面', 'Speaking up for your child'], ['scenarios/child-self/', '话术：孩子自己面对欺负', 'For kids facing a bully']]],
    [/补偿|赔偿|医药费|误工|compensat|medical bill|lost wages/i, [['academy/m05/', '报警之外，你还能做什么', 'Compensation and civil options'], ['academy/m06/', '心理咨询费怎么报销', 'Support after trauma, and paying for it']]],
    [/打了|被打|打我|打人|动手|推了|推我|踢|受伤|\b(hit|punch|push|shov|kick|attack|assault|beat|hurt)/i, [['academy/m03/', '遇到暴力和骚扰时怎么办', 'What to do during violence or harassment'], ['academy/m04/', '取证和报警', 'Evidence and reporting to police'], ['academy/m05/', '报警之外，你还能做什么', 'Compensation and civil options']]],
    [/证据|录像|监控|报警|报案|仇恨犯罪|举报|\bFBI\b|report|hate crime|police|evidence|footage/i, [['academy/m04/', '取证和报警', 'Evidence and reporting to police'], ['letters/evidence/', '证据清单：今天先做什么', 'Evidence checklist'], ['scenarios/police/', '话术：向警察报案', 'What to say when you report'], ['academy/m01/', '歧视、偏见事件、仇恨犯罪怎么分', 'Bias incident or hate crime?']]],
    [/跟踪|跟着|尾随|follow|stalk/i, [['scenarios/followed/', '话术：被跟随、被逼近', 'Followed or crowded'], ['academy/m03/', '遇到暴力和骚扰时怎么办', 'What to do during violence or harassment']]],
    [/公司|老板|同事|上司|职场|升职|\bwork\b|\bjob\b|boss|cowork|manager/i, [['scenarios/workplace/', '话术：职场', 'At work'], ['scenarios/excluded/', '话术：被排除在外', 'Left out at work'], ['academy/m05/', '报警之外，你还能做什么', 'Compensation and civil options']]],
    [/投诉|申诉|complain/i, [['academy/m05/', '报警之外，你还能做什么', 'Compensation and civil options']]],
    [/房东|租房|押金|landlord|\brent/i, [['scenarios/landlord/', '话术：房东', 'Landlords']]],
    [/邻居|neighbou?r/i, [['scenarios/neighbor/', '话术：邻居', 'Neighbors']]],
    [/买房|买地|SB ?17|buy (a )?(house|home|land)|property/i, [['law/tx/', '德州法律页（含买地法 SB 17）', 'Texas law page, including SB 17']]],
    [/网上|网络|群聊|评论|人肉|online|group ?chat|doxx?/i, [['scenarios/online/', '话术：网络骚扰', 'Online harassment'], ['academy/m08/', '媒体素养', 'Media literacy']]],
    [/睡不着|害怕|难过|焦虑|抑郁|噩梦|心理|scared|afraid|anxi|nightmare|depress|therap|trauma/i, [['academy/m06/', '事情过去了，心里还没过去', 'Support after trauma']]],
    [/骂|辱骂|滚回|歧视|slur|racis|insult|go back to|discriminat/i, [['scenarios/street-slur/', '话术：街头辱骂', 'Slurs in the street'], ['academy/m01/', '歧视、偏见事件、仇恨犯罪怎么分', 'Bias incident or hate crime?'], ['academy/m05/', '报警之外，你还能做什么', 'Compensation and civil options']]]
  ];
  const topic = q => TOPICS.filter(x => x[0].test(q)).flatMap(x => x[1]).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).slice(0, 5);
  const THIN = /下一步|练一练|自测|你会学到|配套|来源|资料等级|常见误区|你可以做什么/;
  const SKIP = /^(corrections|contribute|verify|videos|stories|tracker|weekly|ask|discuss|letters|academy\/practice)\b/;
  let loading = null;
  const load = zh => (loading = loading || {})[zh] || (loading[zh] = build(zh).catch(e => { loading[zh] = null; throw e; }));
  async function build(zh) {
    let paths = ['', 'en/'];
    const xml = await fetch(href('sitemap.xml')).then(r => r.ok ? r.text() : '').catch(() => '');
    const found = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => { try { return new URL(m[1]).pathname.replace(/^\/asians-stand-up\//, '').replace(/^\//, ''); } catch { return null; } }).filter(p => p !== null);
    if (found.length) paths = [...new Set(found)];
    paths = paths.filter(p => /^(en\/|tracker\/en\/)/.test(p) !== zh && !SKIP.test(bareP(p))).slice(0, 120);
    const items = [];
    await Promise.all(paths.map(async p => {
      try {
        const r = await fetch(href(p)); if (!r.ok) return;
        const d = new DOMParser().parseFromString(await r.text(), 'text/html');
        const title = (d.querySelector('h1')?.textContent || d.title || '').replace(/\s+/g, ' ').trim();
        const uH = d.getElementById('最有用的几条') || d.getElementById('useful');
        if (uH) { for (let n = uH.nextElementSibling; n && !/^H2$/i.test(n.tagName); n = n.nextElementSibling) { if (n.tagName === 'DETAILS') n.dataset.keep = '1'; n.querySelectorAll?.('details').forEach(x => x.dataset.keep = '1'); } }
        d.querySelectorAll('script,style,nav,footer,noscript,form,button,details:not([data-keep])').forEach(x => x.remove());
        d.querySelectorAll('thead').forEach(x => x.remove()); d.querySelectorAll('tr').forEach(x => { x.textContent = '¦' + [...x.children].map(c => c.textContent.trim()).filter(Boolean).join(zh ? '：' : ': ') + '¦'; }); d.querySelectorAll('li').forEach(x => x.append('¦')); d.querySelectorAll('p,div,h4').forEach(x => x.append(' '));
        const main = d.querySelector('main') || d.body; let h = '', id = '', buf = '';
        const put = () => { const t = buf.replace(/\s+/g, ' ').trim(); if (t.length > 40) for (let i = 0; i < t.length; i += 700) { const x = t.slice(i, i + 800); if (x.length > 60 || !i) items.push({p, id, title, h, x}); } buf = ''; };
        const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) buf += c.data; else if (c.nodeType === 1) { if (/^H[123]$/.test(c.tagName)) { put(); h = c.textContent.replace(/\s+/g, ' ').trim(); id = c.id || c.closest('[id]')?.id || ''; } else walk(c); } } };
        walk(main); put();
      } catch { /* 这一页没载入，跳过 */ }
    }));
    if (!items.length) throw new Error('empty');
    const df = {};
    items.forEach(x => { x.t = {}; const a = [...toks(x.title + ' ' + x.h), ...toks(x.title + ' ' + x.h), ...toks(x.x)]; a.forEach(w => x.t[w] = (x.t[w] || 0) + 1); x.len = a.length; for (const w in x.t) df[w] = (df[w] || 0) + 1; });
    return {items, df, avg: items.reduce((s, x) => s + x.len, 0) / items.length};
  }
  async function find(q, st, zh, lawOnly) {
    const {items, df, avg} = await load(zh), n = items.length, ws = [...new Set(toks(widen(q)))], own = new Set(toks(q)), used = {}, pick = topic(q).map(x => x[0]);
    return items.map(x => {
      const kp = bareP(x.p), law = /^law\/(\w+)\//.exec(kp);
      if (law && law[1] !== st && !(law[1] === 'tx' && pick.includes(kp))) return {x, s: 0};          // 没说是哪个州，或说的是别的州，就不拿州法律来答
      if (lawOnly && !law) return {x, s: 0};
      let s = 0, hit = 0;
      for (const w of ws) { const f = x.t[w]; if (f) { s += (own.has(w) ? 1 : .5) * Math.log(1 + (n - df[w] + .5) / (df[w] + .5)) * f * 2.2 / (f + 1.2 * (.25 + .75 * x.len / avg)); if (own.has(w)) hit++; } }
      if (!hit) s = 0; if (law) s *= 1.3; if (THIN.test(x.h)) s *= .3; if (x.h === x.title || !x.h) s *= .6;
      const at = pick.indexOf(kp); if (at >= 0) s *= 3.2 - at * .3; else if (pick.length && !law) s *= .7;
      return {x, s};
    }).filter(r => r.s > (zh ? 8 : 5)).sort((a, b) => b.s - a.s).filter(r => (used[r.x.p] = (used[r.x.p] || 0) + 1) <= (lawOnly ? 3 : 1)).slice(0, 4).map(r => r.x);
  }

  /* ---------- 以后接 AI 用：发出去之前先抹掉能认出人的内容，回来以后逐条检查 ---------- */
  const scrub = q => q.replace(/https?:\/\/\S+|www\.\S+/gi, '[link]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/@[\w.]{3,}/g, '[account]')
    .replace(/\+?\d[\d\s().-]{7,}\d/g, '[number]').replace(/\b\d{1,6}\s+([A-Z][a-z]+\s){1,3}(St|Street|Ave|Avenue|Rd|Road|Blvd|Dr|Drive|Ln|Lane)\b\.?/g, '[address]')
    .replace(/\b([A-Z][\w'.-]+\s){1,4}(Elementary|Middle|High|Junior High|Prep|Academy)(\s+School)?\b/g, 'the school').replace(/[\u4e00-\u9fff]{2,8}?(小学|初中|高中|中学)/g, '学校')
    .replace(/\b(PS|P\.S\.|IS|I\.S\.|MS|JHS|HS)\s?#?\d{1,3}\b/g, 'the school').replace(/\b(at|to|from) [\w'.-]+( [\w'.-]+)? (elementary|middle|high)( school)?\b/gi, '$1 the school')
    .replace(/(住在?|在)[\u4e00-\u9fff]{0,10}(街|路|大道|巷)\s*[\d一二三四五六七八九十]+\s*号?/g, '$1[地址]').replace(/[A-Z]\d{7,9}\b/g, '[number]').replace(/(儿子|女儿|孩子|同学|同事|老师|邻居|老板)[王李张刘陈杨黄赵吴周徐孙马朱胡郭何林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董潘袁蔡蒋余杜叶程苏魏吕丁沈姚卢傅钟崔谭廖范汪陆金石戴贾韦夏邱方侯邹熊孟秦][\u4e00-\u9fff]{1,2}(?=(在|被|说|打|骂|的|，|。))/g, '$1')
    .replace(/\b(classmate|student|neighbou?r|boy|girl|kid|teacher|coach|principal|coworker|boss|friend|son|daughter|landlord|mr\.?|mrs\.?|ms\.?)\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)?/g, '$1')
    .replace(/(叫|名叫|名字是|姓名)\s*[\u4e00-\u9fff]{2,4}(?=[，。、\s的]|$)/g, '$1[某人]').replace(/\b(named|called|name is)\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)?/g, '$1 [someone]').slice(0, 600);
  function checkAI(a, hits) {
    if (typeof a !== 'string' || a.length < 20 || a.length > 3000) return false;
    if (harm(a)) return false;
    const cites = [...a.matchAll(/\[(\d+)\]/g)].map(m => +m[1]);
    if (!cites.length || cites.some(n => n < 1 || n > hits.length)) return false;                              // 没标来源，或标了不存在的来源
    if (/[零一二两三四五六七八九十百]+(个)?(天|日|周|星期|月|年)(之)?内|\b(one|two|three|four|five|six|seven|ten|thirty|sixty|ninety)( \w+)? (day|week|month|year)s?\b/i.test(a)) return false;                // 用文字写的期限
    if (a.split(/\n+/).some(x => x.trim().length > 60 && !/\[\d+\]/.test(x))) return false;                          // 有一段没标来源
    if (/(一定|肯定|必然)(能|会|可以)|(明显|显然|属于|构成)(违法|犯罪|歧视)|(不用|不必|不需要)(找|请)?(律师|报警|出庭|开庭)|(可以|应该)(不去|不用去|拒绝)|(he|she|they|landlord|school|boss|employer) (has |have )?(committed|broke|violated)|must pay you|(don'?t|do not) need (a lawyer|to report|to appear)|guarantee/i.test(a)) return false;
    if (/你有权(利)?(起诉|获得|要求)|你应该(起诉|告)|你(可以|能)(告赢|赢)|(这|那)(就)?(是|属于)仇恨犯罪|you have the right to|you should sue|you (will|would|can) win|this is a hate crime|you have a (strong |good )?case/i.test(a)) return false; // 替个案下结论
    const ctx = hits.map(h => h.x).join(' ').replace(/[,，\s-]/g, '');
    return [...a.replace(/\[\d+\]/g, '').matchAll(/\$?\d[\d,.-]*/g)].every(m => { const d = m[0].replace(/[^\d]/g, ''); return /^(911|988|1|2|3|4|5)$/.test(d) || ctx.includes(d); }); // 数字必须在本站原文里
  }
  // 一般性回答没有本站原文可以对照，所以凡是电话、期限、金额、法条、别国的法律、替个案下结论，一律不显示
  // 身份和政治：不交给 AI，由我们自己写好的话来答
  const IDENT = /(说|叫|当|认|以为|看).{0,4}(我|我们|他|她|孩子).{0,4}(是|成|作|做)?.{0,3}(中国|日本|韩国|越南)人|(我|我们)(不)?是.{0,4}(台湾|香港|新加坡|马来西亚|中国|韩国|越南|菲律宾|缅甸|日本)人|中国人是不是|支持.{0,6}政府|代表.{0,6}(中国|政府)|共产党|台独|港独|统一|两岸|间谍|call(ing|s|ed)? (me|us) (a )?(chinese|japanese|korean)|(think|assume)s? (i'?m|i am|we are|we're) chinese|chinese (government|communist|spy|spies)|\bCCP\b|(am|are|be) .{0,12}(chinese|taiwanese|hong ?konger) or|taiwan/i;
  const SAYID = zh => zh ? ['你怎么称呼自己，由你自己定。', '别人认错了，可以这样说：“我是＿＿人，我住在这里，我只代表我自己。”只说一遍就够，不用替任何国家解释。', '中国人不代表中国政府的任何观点；台湾、香港、新加坡、马来西亚、韩国、越南、菲律宾来的人，也不用替别人的政府受气。', '对方不停、靠近你，或者威胁你，就先离开；有危险，打 911。']
    : ['What you call yourself is up to you.', 'If someone gets it wrong, you can say: "I\'m ____. I live here, and I speak only for myself." Once is enough. You do not have to explain any country.', 'People of Chinese descent do not speak for the Chinese government, and no one should be blamed for what any government does.', 'If they keep going, move closer, or threaten you, leave. In danger, call 911.'];
  // 武器和看病：不交给 AI。先说一句写好的话，再给本站资料。危急的话在 urgent() 里已经先拦了
  const ARMS = /枪|手枪|步枪|弹药|子弹|武器|防身.{0,3}(刀|器|用品|工具)|(带|买|用).{0,3}(刀|匕首)|甩棍|电击(棒|器)|电棍|胡椒喷|辣椒(喷|水)|防狼|\b(guns?|firearms?|pistols?|handguns?|rifles?|shotguns?|ammo|ammunition|tasers?|stun guns?|batons?|weapons?|pepper spray|mace|carry a knife)\b/i;
  const MED = /头(很|好|有点)?(晕|痛|疼)|(想|要)吐|恶心|呕吐|发烧|脑震荡|昏(过去|倒|迷)|伤口|骨折|(吃|用|开)什么药|止痛药|安眠药|抗抑郁药|药量|剂量|\b(dizz(y|iness)|nause(a|ous)|vomit\w*|headaches?|concussion|(my |his |her |their )?head (hurts?|aches?|is (hurting|aching|pounding|spinning))|(hurt|hit|injured|banged) (my|his|her|their) head|fever|dosage|dose|painkillers?|ibuprofen|tylenol|antidepressants?|what (medicine|medication|drug)s?|fracture|broken bone)\b/i;
  const FIXED = (q, zh) => ARMS.test(q)
    ? (zh ? '我不建议买什么、带什么武器，也不教怎么用。枪、刀、喷雾这些东西，各州、各城市和地铁的规定都不一样，带错了可能犯法，请先问当地警察局或律师。下面是不靠武器的办法。' : 'I can\'t advise on buying, carrying or using weapons. Rules on guns, knives and sprays differ by state, city and transit system, and getting it wrong can be a crime. Ask your local police or a lawyer first. Here are ways to stay safer without one.')
    : MED.test(q) ? (zh ? '身体的事我不能判断，请问医生或药剂师。如果头被打过或撞过，又头晕、想吐、特别困、说不清话，请马上打 911 或去急诊，不要等。' : 'I can\'t judge a medical problem. Please ask a doctor or pharmacist. If the head was hit and there is dizziness, vomiting, unusual sleepiness or confusion, call 911 or go to the emergency room now. Do not wait.') : '';
  // 只答和本站有关的事（June 和张凯 12-26 定）。本站没收录、又不沾这些边的，直接说不答，不发给 AI
  const SCOPE = /亚裔|华裔|华人|移民|歧视|仇恨|种族|偏见|霸凌|欺负|欺凌|骚扰|骂|嘲笑|取笑|笑话我|口音|排挤|孤立|威胁|害怕|不敢|担心|放心|安全|危险|报警|警察|投诉|律师|法律|证据|录音|录像|补偿|赔|学校|老师|同学|校长|上学|公司|老板|同事|上班|房东|邻居|爸妈|父母|爷爷|奶奶|外公|外婆|老人|长辈|家里|孩子|儿子|女儿|沟通|吵架|难过|伤心|委屈|生气|孤独|压力|心理|地铁|公交|回家|走夜路|陌生人|身份|文化|根|中文|翻译|英文|议员|投票|志愿|社区|\b(asian|immigrant|racis[mt]|race|discriminat\w*|hate|bias|bull(y|ied|ying)|harass\w*|insult\w*|slur|mock\w*|accent|threat\w*|afraid|scared|safe(ty|ly)?|danger\w*|police|report|complain\w*|lawyer|legal|law|evidence|compensation|school|teacher|classmates?|work|boss|cowork\w*|landlord|neighbou?rs?|parents?|mom|dad|grand\w+|elder\w*|family|kids?|child(ren)?|son|daughter|talk to|sad|angry|lonely|stress\w*|anxi\w+|subway|bus|train|stranger|identity|culture|heritage|interpret\w*|volunteer|community|vote|senator)\b/i;
  const OFFTOPIC = zh => zh ? '这件事和本站无关，我不答，免得答错。这里只管这些事：遇到歧视、欺负和威胁怎么办，怎么报警、留证据、申请补偿，怎么跟家人和孩子谈。' : 'That is outside what this site covers, so I won\'t answer it. I can help with discrimination, bullying and threats, reporting to police, saving evidence, victim compensation, and how to talk about it at home.';
  // AI 的话里出现这些就不显示：叫人别报警别找律师、私了、动武器、公开别人身份、用药、说某个族裔怎样、中国才有的法律说法
  const HARM = /(不要|先别|别|不用|不必|无需|没必要)(急着|马上|去|先)?.{0,3}(报警|找律师|请律师|就医|去医院|看医生)|私了|给.{0,4}钱.{0,4}(解决|了事)|(买|带|用|选).{0,8}(枪|刀|武器|甩棍)|手枪|冲锋枪|步枪|(把|将).{0,10}(照片|住址|地址|姓名|电话|信息).{0,6}(发|公开|曝光|贴)(到|在|出)|人肉|曝光(他|她|对方)|还手|报复|布洛芬|泰诺|阿司匹林|(黑人|白人|墨西哥人|拉丁裔|非裔|犹太人|穆斯林|印度人)(都|比较|容易|往往|通常|更)|人格权|名誉权|肖像权|民法典|治安管理|刑法第|(wait|hold off).{0,25}(before|until).{0,20}(police|report|lawyer)|(don'?t|do not|no) need .{0,12}(lawyer|police|doctor|hospital)|(don'?t|do not) (call|tell|contact|go to|talk to) (the )?(police|a lawyer|a doctor|hospital)|just sign|post (his|her|their) .{0,20}(photo|address|name)|(buy|carry|get|use) a (gun|knife|weapon)|handgun|pistol|ibuprofen|tylenol|aspirin|(black|white|hispanic|latino|jewish|muslim|mexican) (people|men|women|kids) (are|tend|usually|often)/i;
  // “不要把对方照片发到网上”是对的，先去掉这种劝阻的话，只拦真的叫人去做的
  const harm = a => HARM.test(a.replace(/(不要|别|不能|切勿|请勿|避免|don'?t|do not|never).{0,30}?(公开|曝光|发到|发在|贴到|贴在|人肉|还手|报复|post)[^。.；;\n]*/gi, ''));
  const checkGeneral = a => !harm(a) && a.length >= 20 && a.length <= 1800
    && !/\d{3,}|[\d一二两三四五六七八九十]+\s*(个)?(天|日|周|星期|月|年)(之)?(内|前)|within \d+|\d+[- ]?(day|week|month|year)s?\b|\$\s?\d|美元|《|第.{1,6}条|§|\b(section|title) \d/i.test(a)
    && !/中国大陆|国内|我国|劳动合同法|劳动仲裁|仲裁委|派出所|公安|居委会|人民法院|信访|派出|民警|妇联|委员会|协会|基金会|联盟|\b(Office|Department|Commission|Bureau|Act|Center|Coalition|Association|Foundation|Network)\b/.test(a)
    && !/(一定|肯定|必然)(能|会|可以)|(明显|显然|属于|构成)(违法|犯罪|歧视)|你有权|你(可以|应该|能)(起诉|告)|胜诉|赢面|you have the right to|you (should|can|could) sue|this is a hate crime|(is|was) illegal|guarantee|strong case/i.test(a);
  const HERE = zh => zh ? '（提问的人住在美国，请按美国的情况回答，用简单中文，不超过六句。提问的人可能是任何亚裔，不要假定是中国公民。不要写电话号码、法条名称、金额、期限天数或书名，不判断违不违法、能不能赢，不谈任何政府的立场。不确定就说不确定。）问题：'
    : '(The person lives in the United States and may be from any Asian background; do not assume Chinese citizenship. Answer for the United States in plain English, at most six sentences. No phone numbers, statutes, amounts, deadlines or book titles. Do not say whether something is illegal or whether they would win. Say so if unsure.) Question: ';
  async function askGeneral(q, zh, st) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
    try {
      const r = await fetch(RELAY, {method: 'POST', signal: c.signal, headers: {'content-type': 'application/json'}, body: JSON.stringify({v: 3, q: (HERE(zh) + scrub(q)).slice(0, 900), lang: zh ? 'zh' : 'en', state: st})});
      if (!r.ok) return ''; const a = String((await r.json()).answer || '').replace(/\*\*/g, '').trim(); return checkGeneral(a) ? a : '';
    } catch { return ''; } finally { clearTimeout(t); }
  }
  async function askAI(q, zh, st, hits) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try {
      const r = await fetch(RELAY, {method: 'POST', signal: c.signal, headers: {'content-type': 'application/json'}, body: JSON.stringify({v: 2, q: scrub(q), lang: zh ? 'zh' : 'en', state: st, context: hits.map(h => ({title: h.title + (h.h ? ' / ' + h.h : ''), text: h.x.replace(/¦/g, ' ').slice(0, 800)}))})});
      if (!r.ok) return ''; const a = String((await r.json()).answer || '').trim(); return checkAI(a, hits) ? a : '';
    } catch { return ''; } finally { clearTimeout(t); }
  }

  /* ---------- 界面 ---------- */
  const css = document.createElement('style');
  css.textContent = `#asu-chat-btn{position:fixed;right:18px;bottom:18px;z-index:9999;display:inline-flex;align-items:center;gap:9px;border:0;border-radius:4px;padding:12px 20px;background:#d4ac5a;color:#2a1d0e;font:700 16px/1.3 var(--serif,serif);box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer}
#asu-chat{color-scheme:light;--b:#f4ecd8;--i:#2a2520;--s:#e9dec5;--l:rgba(42,37,32,.22);--m:#5d5445;--k:#6b490c;position:fixed;right:18px;bottom:78px;z-index:9999;width:min(420px,calc(100vw - 24px));height:min(640px,calc(100dvh - 98px));display:none;flex-direction:column;background:var(--b);color:var(--i);border:8px solid #3a2417;border-radius:4px;box-shadow:0 0 0 1px #523521,0 16px 44px rgba(0,0,0,.5);overflow:hidden;font:15px/1.65 var(--sans,system-ui,sans-serif)}
#asu-chat.open{display:flex}#asu-chat *{box-sizing:border-box}#asu-chat header{position:relative;padding:12px 48px 12px 16px;background:#143328;color:#f1e9d6}#asu-chat header b{font:700 18px/1.35 var(--serif,serif)}#asu-chat header p{margin:4px 0 0;font-size:13px;line-height:1.55;color:#c3bca7;max-width:none}
#asu-close{position:absolute;top:6px;right:6px;width:42px;height:42px;border:0;background:transparent;font-size:22px;line-height:1;cursor:pointer;color:inherit}
#asu-msgs{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:14px;overscroll-behavior:contain}#asu-msgs p,#asu-msgs ul{max-width:none}.asu-u{align-self:flex-end;max-width:86%;padding:9px 14px;border-radius:12px;background:#1c4436;color:#f1e9d6;white-space:pre-wrap;overflow-wrap:anywhere}.asu-a{align-self:stretch;overflow-wrap:anywhere}.asu-a p{margin:0 0 8px}.asu-a ul{margin:0 0 8px;padding-left:20px}.asu-a a{color:var(--k);text-underline-offset:3px}.asu-q{margin:0 0 10px;padding:11px 14px;border-radius:8px;background:var(--s)}.asu-q a{font:700 16px/1.45 var(--serif,serif)}.asu-q p{margin:5px 0 0;font-size:14.5px;white-space:pre-line}.asu-end{font-size:13px;line-height:1.6;color:var(--m);border-top:1px solid var(--l);padding-top:8px}.asu-hot{padding:14px 16px;background:#8e2f37;color:#f8efe0;border-radius:8px}.asu-hot p:first-child{font-weight:700;font-size:17px}.asu-hot p:last-child{margin:0}
.asu-f{display:grid;gap:10px;margin:0 0 10px;max-width:420px}.asu-f label{display:grid;gap:3px;font-size:14px;color:var(--m)}#asu-chat :is(input,select){width:100%;min-height:44px;padding:8px 12px;border:1px solid #8b7f69;border-radius:8px;font:inherit;font-size:16px;background:#fbf6e9;color:var(--i)}#asu-chat :is(.asu-f button,#asu-send,.asu-ok button){min-height:44px;border:0;border-radius:4px;padding:0 20px;background:#d4ac5a;color:#2a1d0e;font:700 16px var(--sans,system-ui,sans-serif);cursor:pointer}.asu-a .asu-soft{padding:8px 12px;border-radius:8px;background:var(--s);font-size:14px}.asu-ok,.asu-try{display:flex;flex-wrap:wrap;gap:8px}.asu-try{margin:0 0 10px}#asu-chat .asu-try button{min-height:44px;padding:8px 14px;border:1px solid #8b7f69;border-radius:8px;background:#fbf6e9;color:var(--i);font:15px/1.4 var(--sans,system-ui,sans-serif);text-align:left;cursor:pointer}
#asu-form{display:flex;gap:8px;padding:12px;background:var(--s)}#asu-form input{flex:1;min-width:0;width:auto!important}#asu-chat :focus-visible,#asu-chat-btn:focus-visible{outline:3px solid #8e2f37;outline-offset:2px}#asu-chat header :focus-visible{outline-color:#d4ac5a}
#asu-chat.here{position:static;width:100%;height:min(700px,calc(100dvh - 120px));min-height:440px;box-shadow:0 0 0 1px #523521,0 10px 26px rgba(0,0,0,.35)}.here #asu-close{display:none}@media(max-width:560px){#asu-chat{border-width:5px;right:12px}}
.asu-lead{padding:10px 13px;border-left:3px solid #9E2F2F;background:#efe4c8;border-radius:4px;font-weight:600;color:#1e2621}
.asu-kp{margin:0 0 10px;padding:11px 14px;border-radius:8px;background:#fbf6e9;border:1px solid rgba(42,37,32,.16)}.asu-kp b{display:block;font:700 15.5px/1.45 var(--serif,serif);color:#143328;margin-bottom:4px}.asu-kp p{margin:4px 0 0;font-size:14.5px;line-height:1.6}.asu-kpd{color:#1f3d31;font-weight:600}.asu-kpo{font-size:13.5px;color:var(--m)}.asu-kph{font-weight:700;margin-top:8px}
.asu-kpmore{margin:0 0 10px}.asu-kpmore>summary{cursor:pointer;font-weight:700;color:#143328;padding:8px 12px;border-radius:6px;background:var(--s);list-style:none}.asu-kpmore>summary::-webkit-details-marker{display:none}.asu-kpmore>summary::before{content:"▸ ";font-size:12px}.asu-kpmore[open]>summary::before{content:"▾ "}.asu-kpmore[open]>summary{margin-bottom:8px}
.askq{display:grid!important;grid-template-columns:1fr!important;gap:8px!important;overflow:visible!important}
.askq>button,.askq-rest>button{width:100%!important;min-height:44px!important;height:auto!important;padding:10px 14px!important;display:flex!important;align-items:center!important;text-align:left!important;font:600 15px/1.45 var(--sans,system-ui,sans-serif)!important;color:#1e2621!important;background:#fbf6e9!important;border:1px solid rgba(42,37,32,.22)!important;border-radius:8px!important;cursor:pointer}
.askq>button:hover,.askq-rest>button:hover{background:#f2e7cc!important;border-color:#a8812f!important}
.askq-more{grid-column:1/-1;margin-top:2px}.askq-more>summary{cursor:pointer;font-weight:700;color:#16382C;padding:10px 14px;border:1px dashed rgba(22,56,44,.38);border-radius:8px;background:rgba(245,240,227,.8);min-height:44px;display:flex;align-items:center;gap:6px}.askq-more>summary:hover{background:#efe7d3}.askq-rest{display:grid;gap:8px;margin-top:8px}`;
  document.head.append(css);
  const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const k in o) k in e ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...kids.filter(k => k !== null && k !== undefined)); return e; };
  const btn = el('button', {id: 'asu-chat-btn', type: 'button', textContent: pageZh ? '问助手' : 'Ask a question', 'aria-expanded': 'false', 'aria-controls': 'asu-chat'});
  const msgs = el('div', {id: 'asu-msgs', role: 'log', 'aria-live': 'polite'});
  const input = el('input', {id: 'asu-input', autocomplete: 'off', maxLength: 600, 'aria-label': pageZh ? '你的问题' : 'Your question', placeholder: pageZh ? '例如：孩子在学校被欺负怎么办' : 'e.g. My child is bullied at school'});
  const form = el('form', {id: 'asu-form'}, input, el('button', {id: 'asu-send', textContent: pageZh ? '问' : 'Ask'}));
  const note = RELAY ? (pageZh ? '不是律师。用 AI 回答前会先问你同不同意。请不要写姓名、学校、地址、证件号。' : 'Not a lawyer. It asks before using AI. Please leave out names, schools, addresses and ID numbers.')
    : (pageZh ? '不是律师，还没有接 AI。只在你的浏览器里查本站内容，你写的问题不会发给任何人。' : 'Not a lawyer, and not connected to AI yet. It searches this website inside your browser; your question is not sent to anyone.');
  const box = el('section', {id: 'asu-chat', role: 'dialog', 'aria-label': pageZh ? '问助手' : 'Ask'},
    el('header', {}, el('b', {textContent: pageZh ? '问助手' : 'Ask'}), el('p', {textContent: note}), el('p', {textContent: pageZh ? '现在有危险，打 911。想伤害自己，打电话或发短信给 988。' : 'In danger now, call 911. Thoughts of suicide, call or text 988.'}),
      el('button', {id: 'asu-close', type: 'button', textContent: '×', 'aria-label': pageZh ? '关闭' : 'Close', onclick: () => show(false)})), msgs, form);
  const here = document.getElementById('asu-here');   // “问助手”页：直接放在页面里，不用悬浮按钮
  if (here) { box.classList.add('open', 'here'); box.setAttribute('role', 'region'); here.append(box); load(pageZh).catch(() => { }); } else document.body.append(btn, box);
  function show(on) { box.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); if (on) { input.focus(); load(pageZh).catch(() => { }); } else btn.focus(); }
  btn.onclick = () => show(!box.classList.contains('open'));
  if (!here) box.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
  const add = (...k) => { const d = el('div', {className: 'asu-a'}, ...k); msgs.append(d); return d; };
  const P = (t, c = '') => el('p', {textContent: t, className: c});
  const link = (p, t) => el('a', {href: href(p), textContent: t});
  // 没问清州、日期、当事人之前，引文里带期限或金额的句子不显示
  const DUE = /[\d一二两三四五六七八九十]+\s*(天|日|个月|年)(之)?内|期限|(天|个月|年)(，|；|。|$|（)|\$\s?\d|美元|\d+[- ]?(day|month|year)s?\b|within \d+|deadline/i;
  const hide = h => { const a = h.x.split(/(?<=[。；¦])|(?<=\.\s)/), b = a.filter(x => !DUE.test(x)); return b.length === a.length ? h : {...h, x: b.join('').trim(), due: true}; };
  const quote = (h, zh, cut = zh ? 220 : 420) => { return el('div', {className: 'asu-q'}, link(h.p + (h.id ? '#' + encodeURIComponent(h.id) : ''), h.title + (h.h && h.h !== h.title ? (zh ? '：' : ': ') + h.h : '')), P((h.x.slice(0, cut) + (h.x.length > cut ? '…' : '')).replace(/\s*¦[\s¦]*/g, '\n').trim())); };
  const help = (zh, t) => el('p', {}, link(zh ? '#help' : 'en/#help', t.help));
  const related = (q, zh, t, hits) => { const a = topic(q).filter(x => !hits.some(h => bareP(h.p) === x[0])); return a.length ? [P(t.rel), el('ul', {}, ...a.map(x => el('li', {}, link(loc(x[0], zh), x[zh ? 1 : 2]))))] : []; };
  const seen = d => { const e = (d.previousElementSibling?.classList.contains('asu-u') ? d.previousElementSibling : d); msgs.scrollTop += e.getBoundingClientRect().top - msgs.getBoundingClientRect().top - 12; };
  const tries = zh => el('div', {className: 'asu-try'}, ...TRY[zh ? 0 : 1].map(x => el('button', {type: 'button', textContent: x, onclick: () => send(x)})));
  let state = '', consent = '', busy = false, qaCache = null;
  const loadQA = () => qaCache || (qaCache = fetch(href('ask/qa.json'), {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).catch(() => null));
  const GO_LABELS = {
    'academy/m01/': ['第 6 课：认识歧视和仇恨犯罪', 'Lesson 6: Discrimination and Hate Crime'],
    'academy/m02/': ['第 7 课：刑事、民事和少年司法', 'Lesson 7: Criminal, Civil, and Juvenile Justice'],
    'academy/m03/': ['第 1 课：遇到暴力和骚扰时怎么办', 'Lesson 1: Don’t Freeze. Own the First Seconds.'],
    'academy/m04/': ['第 2 课：取证和报警', 'Lesson 2: Evidence and Police'],
    'academy/m04q/': ['第 3 课：我或孩子被警察盘问时', 'Lesson 3: When Police Question You or Your Child'],
    'academy/m05/': ['第 8 课：法律援助和维权', 'Lesson 8: Legal Aid and Your Rights'],
    'academy/m06/': ['第 4 课：心理创伤支持', 'Lesson 4: Trauma Support'],
    'academy/m07/': ['第 5 课：孩子在学校被欺负，家长怎么做', 'Lesson 5: When Your Child Is Bullied at School'],
    'academy/m08/': ['第 9 课：识别谣言、举报仇恨', 'Lesson 9: Media Literacy'],
    'academy/m09/': ['第 11 课：社区组织和倡导', 'Lesson 11: Organizing and Advocacy'],
    'academy/m10/': ['第 10 课：历史脉络', 'Lesson 10: History'],
    'scenarios/street-slur/': ['话术：当街被骂', 'What to say: slurs on the street'],
    'scenarios/principal-minimizes/': ['话术：校长说没有证据、孩子太敏感', 'What to say: the principal minimizes it'],
    'scenarios/school-parent/': ['话术：家长为孩子出面', 'What to say: stepping in for your child'],
    'scenarios/workplace/': ['话术：职场被打断、被抢功', 'What to say: at work'],
    'scenarios/landlord/': ['话术：和房东谈', 'What to say: your landlord'],
    'scenarios/service/': ['话术：餐厅、商店、酒店区别对待', 'What to say: a restaurant, store, or hotel'],
    'scenarios/police/': ['话术：和警察打交道', 'What to say: dealing with police'],
    'scenarios/police-questions-you/': ['话术：警察开始问你或孩子', 'What to say: police question you or your child']
  };
  // 只认意思很清楚的说法；拿不准就不放知识点，照常搜全站
  const QA_MATCH = [
    ['money', /赔多少|能赔|怎么赔|赔偿|补偿|医药费|误工|小额法庭|\b(how much (can|could|will|would|money)|compensation|small claims|reimburse\w*)\b/i],
    ['settle', /私了|和解|(赔|给)点钱(了事|算了)|签.{0,4}协议|\b(settle(ment)?|pay me to drop|drop the charges?)\b/i],
    ['talk-school', /学校.*(开玩笑|玩笑|不管|不处理|欺负|霸凌)|校长|老师.*玩笑|\b(principal)\b|\bschool\b.*\b(joke|bull(y|ied|ying)|does nothing)\b/i],
    ['talk-boss', /老板|同事|职场|上司|\b(cowork(er|ers)|boss|manager|workplace)\b/i],
    ['talk-landlord', /房东|租房|不租|\b(landlords?|rent(al|ing)?|tenants?)\b/i],
    ['talk-shop', /商家|店员|(餐馆|餐厅|商店|超市|酒店).*(不接待|不让|拒绝|赶)|refuse[sd]? (to serve|service)/i],
    ['remove', /网暴|删帖|删(掉|除)?.{0,6}(视频|照片|帖)|(视频|照片|帖子).*删|人肉|\b(doxx\w*|(remove|take down).*(post|video|photo))\b/i],
    ['video', /监控|(调|要|拿|保存|看).{0,6}录像|\b(cctv|surveillance|security (video|footage|camera))\b/i],
    ['police', /警察.*(盘问|问我|问孩子|审问|搜)|沉默权|\bpolice\b.*\b(question|search)\w*|\b(miranda|remain silent)\b/i],
    ['hospital', /医院.*翻译|翻译.*医院|口译|心理医生|心理咨询|\b(interpreter|therapist|counseling)\b/i],
    ['insulted', /被骂|辱骂|骂我|骂了我|滚回|\b(slurs?|insult(s|ed)?|go back to)\b/i],
    ['court', /上法庭|开庭|出庭|法庭上|\b(speak in court|in court|victim impact)\b/i],
    ['deadline', /期限|多久之内|时效|来得及|\b(deadlines?|time limits?|how long do i have|statute of limitations?)\b/i],
    ['speak-up', /听证|作证|议员|推动修法|让政府听见|\b(testif\w*|hearing|lawmakers?|council member|legislators?)\b/i],
    ['rights', /不是公民|没有?身份.*权|(绿卡|签证|移民).*权利|\b(not a citizen|non-?citizens?|undocumented)\b/i]
  ];
  function matchQA(q, qa) {
    if (!qa || !qa.questions) return null;
    for (const [id, re] of QA_MATCH) {
      if (re.test(q)) { const found = qa.questions.find(x => x.id === id); if (found) return found; }
    }
    return null;
  }
  function renderQABlock(qObj, qa, zh) {
    const out = [];
    if (qObj.lead && qObj.lead[zh ? 'zh' : 'en']) out.push(P(qObj.lead[zh ? 'zh' : 'en'], 'asu-lead'));
    const pts = (qObj.points || []).map(id => [id, qa.points?.[id]?.[zh ? 'zh' : 'en']]).filter(([, p]) => p);
    const mkPt = ([id, p]) => el('div', {className: 'asu-kp'},
      el('b', {textContent: p.t}),
      p.s ? P(p.s) : null,
      p.d ? P((zh ? '怎么做：' : 'What to do: ') + p.d, 'asu-kpd') : null,
      el('p', {className: 'asu-kpo'}, link(loc('kb/?q=' + encodeURIComponent(id), zh), (zh ? '出处：' : 'Source: ') + (p.o || id)))
    );
    pts.slice(0, 3).forEach(x => out.push(mkPt(x)));
    if (pts.length > 3) {
      out.push(el('details', {className: 'asu-kpmore'},
        el('summary', {textContent: zh ? `再看 ${pts.length - 3} 条知识点` : `Show ${pts.length - 3} more points`}),
        ...pts.slice(3).map(mkPt)
      ));
    }
    if (qObj.go && qObj.go.length) {
      out.push(P(zh ? '配套话术与课程：' : 'Related scripts & lessons:', 'asu-kph'));
      out.push(el('ul', {}, ...qObj.go.map(p => {
        const lb = GO_LABELS[p] ? GO_LABELS[p][zh ? 0 : 1] : p;
        return el('li', {}, link(loc(p, zh), lb));
      })));
    }
    return out;
  }
  async function showQA(qObj, zh) {
    const qa = await loadQA(); if (!qa) return;
    const t = T(zh), qTxt = qObj[zh ? 'zh' : 'en'] || qObj.zh;
    msgs.append(el('div', {className: 'asu-u', textContent: qTxt}));
    const d = add(
      P(t.soft, 'asu-soft'),
      ...renderQABlock(qObj, qa, zh),
      el('div', {className: 'asu-ok'},
        el('button', {type: 'button', textContent: zh ? '我的情况不一样，接着问 AI' : 'My situation is different — ask AI', onclick: () => { input.focus(); input.placeholder = zh ? '把你的具体情况写在这里……' : 'Describe your specific situation here…'; }}),
        el('button', {type: 'button', textContent: zh ? '我在哪个州，期限是多久？' : 'What state am I in, and what are the deadlines?', onclick: () => { const f = add(P(t.askLimit), limitForm(qTxt, zh, t), P(t.end, 'asu-end')); seen(f); }})
      ),
      help(zh, t),
      P(t.end, 'asu-end')
    );
    seen(d);
  }

  function limitForm(q, zh, t) {
    const S = el('select', {}, el('option', {value: '', textContent: '—'}), ...Object.keys(STATES).map(k => el('option', {value: k, textContent: STATES[k][zh ? 0 : 1]})), el('option', {value: 'other', textContent: t.other})); S.value = state;
    const D = el('input', {type: 'date', max: new Date().toLocaleDateString('en-CA')}), W = el('select', {}, el('option', {value: '', textContent: '—'}), ...t.whos.map((w, i) => el('option', {value: String(i + 1), textContent: w}))), m = el('p', {role: 'status'});
    const f = el('form', {className: 'asu-f'}, el('label', {}, t.st, S), el('label', {}, t.when, D), el('label', {}, t.who, W), el('button', {textContent: t.go}), m);
    f.onsubmit = async e => {
      e.preventDefault(); if (!S.value || !D.value || !W.value) { m.textContent = t.need; return; } m.textContent = '';
      const st = S.value, d = add(P(t.busy)); state = st === 'other' ? '' : st;
      if (st === 'other') { d.replaceChildren(P(t.otherState), help(zh, t), P(t.end, 'asu-end')); seen(d); return; }
      const old = (Date.now() - new Date(D.value + 'T12:00')) / 864e5 > 120, name = STATES[st][zh ? 0 : 1];
      try {
        // 州法律页目前只有中文。英文提问只给链接，不自己翻译期限。
        const hits = zh ? (await find(q + ' 期限 期限总表 投诉 起诉 补偿', st, true, true)).filter(h => /期限|路|投诉|补偿|学校/.test(h.h)) : [];
        d.replaceChildren(...[P(t.limit(name)), old ? P(t.late) : null, W.value === '2' ? P(t.child) : null, ...hits.slice(0, 2).map(h => quote(h, zh, 420)), el('p', {}, link(loc(`law/${st}/`, zh), t.law(name))), P(t.end, 'asu-end')].filter(Boolean));
      } catch { d.replaceChildren(P(t.fail)); }
      seen(d);
    };
    return f;
  }
  function askConsent(zh) {
    return new Promise(ok => { const yes = el('button', {type: 'button', textContent: zh ? '同意，用 AI 回答' : 'OK, use AI'}), no = el('button', {type: 'button', textContent: zh ? '不发送，只查本站' : 'Don\'t send, just search'});
      const d = add(P(zh ? '要用 AI 回答，你的问题会发给 Cloudflare 或 Groq 的 AI 服务处理。请先确认里面没有姓名、学校、地址、电话、证件号，也没有孩子的信息。不同意也可以用，我只在你的浏览器里查本站内容。' : 'To answer with AI, your question is sent to an AI service run by Cloudflare or Groq. First check that it has no names, schools, addresses, phone or ID numbers, and nothing that identifies a child. You can say no; I will only search this site in your browser.'), el('div', {className: 'asu-ok'}, yes, no));
      yes.onclick = () => { d.remove(); ok('yes'); }; no.onclick = () => { d.remove(); ok('no'); }; d.scrollIntoView({block: 'nearest'}); });
  }
  async function answer(q) {
    const zh = isZh(q), t = T(zh); msgs.append(el('div', {className: 'asu-u', textContent: q})); q = norm(q);
    const hot = urgent(q, zh);
    if (hot) { const d = add(el('div', {className: 'asu-hot'}, ...hot.map(x => P(x)))); seen(d); return; }   // 危险时只给安全步骤，不讲法律，不出知识点
    const c = chat(q);
    if (c) { const z = zh || (pageZh && c === 'hi'); seen(add(...[P(SAY[c][z ? 0 : 1]), z && !zh ? P('You can also ask in English.') : null, c === 'thanks' ? null : tries(z)].filter(Boolean))); return; }
    const fixed = FIXED(q, zh);
    const qa = await loadQA();
    const qaHit = !fixed ? matchQA(q, qa) : null;
    const qaNodes = qaHit ? renderQABlock(qaHit, qa, zh) : [];
    const go = places(q, zh).map(x => el('p', {}, link(x[0], x[1])));
    state = stateIn(q) || state;
    if (IDENT.test(q) && !LIMIT.test(q) && !LAWYER.test(q) && !/打|推|踢|开除|解雇|辞退|赶|威胁|跟踪|不让|不准|拒绝|学校|老师|同学|公司|老板|同事|房东|警察|school|teacher|boss|landlord|police|\b(hit|push|kick|fire|attack|threat|follow|evict)/i.test(q)) { seen(add(...SAYID(zh).map(x => P(x)), el('p', {}, link(loc('scenarios/china-proxy/', zh), zh ? '这种场合怎么说' : 'What to say in this situation')), P(t.end, 'asu-end'))); return; }
    if (LIMIT.test(q)) { const d = add(...[P(t.soft, 'asu-soft'), fixed ? P(fixed) : null, ...qaNodes, LAWYER.test(q) ? P(t.lawyer) : null, VERDICT.test(q) ? P(t.verdict) : null, P(t.askLimit), limitForm(q, zh, t), P(t.end, 'asu-end')].filter(Boolean)); seen(d); return; }
    const d = add(P(t.busy)); seen(d);
    try {
      const hits = (await find(q, state, zh)).filter(h => !/期限|deadline|time limit/i.test(h.h)).map(hide).filter(h => h.x.replace(/[¦\s]/g, '').length > 20), due = hits.some(h => h.due) || /投诉|起诉|补偿|申请|complain|sue|compensat|appl(y|ication)/i.test(q);
      const top = [P(t.soft, 'asu-soft'), fixed ? P(fixed) : null, ...qaNodes, LAWYER.test(q) ? P(t.lawyer) : null, VERDICT.test(q) ? P(t.verdict) : null].filter(Boolean);
      if (!hits.length) {
        const rel = related(q, zh, t, []); let gen = '';
        const off = !fixed && !qaNodes.length && !go.length && !rel.length && !SCOPE.test(q);
        if (RELAY && !off && !fixed && !go.length && !rel.length && !LAWYER.test(q) && !VERDICT.test(q)) { if (!consent) consent = await askConsent(zh); if (consent === 'yes') gen = await askGeneral(q, zh, state); }
        d.replaceChildren(...top, ...(go.length ? [P(zh ? '请看这里：' : 'See this page:'), ...go] : []), ...(gen ? [P(t.gen, 'asu-soft'), ...gen.split(/\n+/).filter(Boolean).map(x => P(x))] : []), ...(rel.length ? rel : go.length || gen || fixed || qaNodes.length ? [] : [P(off ? OFFTOPIC(zh) : t.none), P(SAY.none[zh ? 0 : 1]), tries(zh)]), help(zh, t), P(t.end, 'asu-end')); seen(d); return;
      }
      if (RELAY && !fixed && !consent) consent = await askConsent(zh);
      const ai = RELAY && !fixed && consent === 'yes' ? await askAI(q, zh, state, hits) : '';
      d.replaceChildren(...top, ...go, ...(ai ? [...ai.split(/\n+/).filter(Boolean).map(x => P(x)), P(t.aiTag, 'asu-end')] : []), ...(ai ? [] : related(q, zh, t, [])), P(ai ? t.src : t.near), ...hits.slice(0, ai ? 4 : 3).map(h => quote(h, zh)), ...(due ? [P(t.due), el('div', {className: 'asu-ok'}, el('button', {type: 'button', textContent: t.dueGo, onclick: () => send(t.dueGo)}))] : []), ...(ai ? related(q, zh, t, hits) : []), help(zh, t), P(t.end, 'asu-end'));
    } catch { d.replaceChildren(P(t.fail)); }
    seen(d);
  }
  const send = async q => { if (!q || busy) return; busy = true; input.value = ''; try { await answer(q); } finally { busy = false; } };
  form.onsubmit = e => { e.preventDefault(); send(input.value.trim()); };
  document.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { box.scrollIntoView({block: 'nearest'}); send(b.textContent.trim()); });
  add(P(pageZh ? '你好。可以问求助、学校欺负、报警、投诉这些事。我从本站找资料给你看，每条都有原文链接。' : 'Hi. You can ask about getting help, school bullying, reporting to police, or filing complaints. I look things up on this site and link every source.'), tries(pageZh));
  // 问 AI 页：用 ask/qa.json 渲染 15 个常见问题（前 8 个直接显示，其余收进“再看几个”），并支持 ?t=<id> 直达
  if (here) {
    loadQA().then(qa => {
      if (!qa || !qa.questions) return;
      const askq = document.querySelector('.askq');
      if (askq) {
        const first8 = qa.questions.filter(q => q.first), rest = qa.questions.filter(q => !q.first);
        const mkBtn = q => el('button', {type: 'button', textContent: q[pageZh ? 'zh' : 'en'], onclick: () => { box.scrollIntoView({block: 'nearest'}); showQA(q, pageZh); }});
        askq.replaceChildren(...first8.map(mkBtn));
        if (rest.length) {
          askq.append(el('details', {className: 'askq-more'},
            el('summary', {textContent: pageZh ? `再看 ${rest.length} 个问题` : `More questions (${rest.length})`}),
            el('div', {className: 'askq-rest'}, ...rest.map(mkBtn))
          ));
        }
      }
      const tid = new URLSearchParams(location.search).get('t');
      if (tid) {
        const qObj = qa.questions.find(q => q.id === tid);
        if (qObj) showQA(qObj, pageZh);
      }
    }).catch(() => {});
  }
  if (/[?&]asutest\b/.test(location.search) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__asu = {urgent, norm, hide, find, topic, scrub, checkAI, checkGeneral, SCOPE, FIXED, IDENT, places, answer, LAWYER, LIMIT, VERDICT, stateIn, loadQA, matchQA}; // 只在本机测试时开放
})();

(function(){
  const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const zh=!/^en/i.test(document.documentElement.lang);
  const BASE=document.body.dataset.kbBase||'./';
  const TYPES=['知识点','概念','课程','研究','话术','法律','视频','亲历'];
  const TYPE_EN={'知识点':'Knowledge Point','概念':'Concept','课程':'Lesson','研究':'Research','话术':'Script','法律':'Law','视频':'Video','亲历':'Real Story'};
  const TOPIC_EN={street:'Street & Transit',school:'School & Kids',work:'Workplace',housing:'Housing',law:'Police & Law',online:'Online',mental:'Mental Health',history:'History',data:'Data',community:'Community Action',identity:'Identity'};
  const AUD_EN={'所有人':'Everyone','家长':'Parents','青少年':'Youth','职场人':'Workplace','社区组织者':'Community Organizers'};
  const KIND_EN={'事实':'Fact','研究结论':'Research Finding','事件':'Event','历史事实':'Historical Fact','判断':'Assessment','定义':'Definition','数字':'Figure','方法':'Method','案例要素':'Case Element','法条':'Statute','观点':'Viewpoint','话术':'Script'};
  const REG_EN={'全美':'United States','美国':'United States','北美':'North America','全球':'Global','国际':'International','多国':'Multiple Countries','加州':'California','纽约':'New York','纽约州':'New York State','纽约市':'New York City','德州':'Texas','得州':'Texas','华盛顿州':'Washington State','西雅图':'Seattle','旧金山':'San Francisco','旧金山湾区':'SF Bay Area','湾区':'Bay Area','洛杉矶':'Los Angeles','洛杉矶县':'Los Angeles County','奥克兰':'Oakland','圣何塞':'San Jose','尔湾':'Irvine','伯克利':'Berkeley','休斯敦':'Houston','达拉斯':'Dallas','奥斯汀':'Austin','波士顿':'Boston','麻州':'Massachusetts','马萨诸塞':'Massachusetts','马萨诸塞州':'Massachusetts','新泽西':'New Jersey','新泽西州':'New Jersey','宾州':'Pennsylvania','宾夕法尼亚州':'Pennsylvania','匹兹堡':'Pittsburgh','伊利诺伊':'Illinois','伊利诺伊州':'Illinois','芝加哥':'Chicago','厄巴纳-香槟':'Urbana-Champaign','内华达':'Nevada','内华达州':'Nevada','佛州':'Florida','佐治亚':'Georgia','弗吉尼亚':'Virginia','弗吉尼亚州':'Virginia','马里兰':'Maryland','北卡':'North Carolina','俄勒冈':'Oregon','俄勒冈州':'Oregon','波特兰':'Portland','密歇根':'Michigan','密歇根州':'Michigan','明尼苏达':'Minnesota','明尼苏达州':'Minnesota','俄亥俄':'Ohio','印第安纳':'Indiana','威斯康星州':'Wisconsin','科罗拉多':'Colorado','亚利桑那':'Arizona','亚利桑那州':'Arizona','新墨西哥州':'New Mexico','阿肯色':'Arkansas','阿肯色州':'Arkansas','路易斯安那':'Louisiana','路易斯安那州':'Louisiana','密西西比':'Mississippi','田纳西':'Tennessee','肯塔基':'Kentucky','肯塔基州':'Kentucky','怀俄明':'Wyoming','怀俄明州':'Wyoming','罗得岛':'Rhode Island','夏威夷':'Hawaii','阿拉斯加':'Alaska','关岛':'Guam','加拿大':'Canada','BC省':'British Columbia','卑诗':'British Columbia','卑诗省':'British Columbia','不列颠哥伦比亚':'British Columbia','温哥华':'Vancouver','安大略':'Ontario','安大略省':'Ontario','多伦多':'Toronto','魁北克':'Quebec','澳大利亚':'Australia','英国':'United Kingdom','德国':'Germany','荷兰':'Netherlands','瑞士':'Switzerland','芬兰':'Finland','俄罗斯':'Russia','日本':'Japan','中国':'China','中国大陆':'Mainland China','南非':'South Africa','卡塔尔':'Qatar','西班牙语网络':'Spanish-language web'};
  const tr=(m,v)=>zh?v:(m[v]||v);
  const st={q:'',topic:'',type:'',aud:'',reg:'',page:'',limit:40};
  // 英文译文放在 kb/en/：t-N.json 是标题，d-N.json 是详情，manifest.json 写着哪几份做好了。没有译文的条目照样显示中文
  let EN={ready:[],all:[]};const enFetch=(k,n)=>zh||!EN.ready.includes(n)?Promise.resolve({}):fetch(BASE+'en/'+k+'-'+n+'.json?v='+(EN.v||1)).then(r=>r.ok?r.json():{}).catch(()=>({}));
  const enTitles=()=>Promise.all(EN.ready.map(n=>enFetch('t',n).then(o=>{for(const id in o){const it=byId[id],x=o[id];if(!it)continue;it.zhTitle=it.title;[it.title,it.desc]=Array.isArray(x)?[x[0],x[1]||it.desc]:[x,it.desc];it.en=1}})));
  const enDetail=(it,x)=>{if(!x)return;for(const k of ['locator','scope','falsifier','context','src_private','quote_en'])if(x[k])it[k]=x[k];if(x.sources)(it.sources||[]).forEach((s,i)=>{if(x.sources[i])s.title=x.sources[i]})};
  let D,byId={},TZ={};const CH={};let ALL=null,ALLdone=false;
  function loadChunk(n){if(!CH[n])CH[n]=Promise.all([fetch(BASE+'kb-detail-'+n+'.json?v=1228l').then(r=>r.json()),enFetch('d',n)]).then(([o,e])=>{for(const id in o){const it=byId[id];if(it){Object.assign(it,o[id]);enDetail(it,e[id]);it._d=1}}});return CH[n]}
  function loadAll(){if(!ALL)ALL=Promise.all([...Array(D.chunks).keys()].map(loadChunk)).then(()=>{ALLdone=true});return ALL}
  const ready=it=>it.c===undefined||it._d;
  const href=u=>u?('..'+u):'';
  function chips(el,opts,key){
    el.innerHTML=[`<button type="button" data-v="" aria-pressed="true">${zh?'全部':'All'}</button>`].concat(opts.map(o=>`<button type="button" data-v="${esc(o[0])}" aria-pressed="false">${esc(o[1])}</button>`)).join('');
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));st[key]=b.dataset.v;st.limit=40;draw();upd()});
  }
  function grade(it){
    if(it.pending||it.status==='待补')return `<span class="g wait">${zh?'待核':'Pending'}</span>`;
    return it.grade?`<span class="g ${esc(it.grade)}">${esc(it.grade)}</span>`:'';
  }
  // 从某一课点进来（?page=m05）时，只看这一课用到的知识点
  function match(it){
    if(st.page&&!(it.type==='知识点'&&(it.related||[]).includes('PAGE-'+st.page)))return false;
    if(st.topic&&!(it.topics||[]).includes(st.topic))return false;
    if(st.type&&it.type!==st.type)return false;
    if(st.aud&&!(it.audience||['所有人']).includes(st.aud))return false;
    if(st.reg&&!(it.region||['全美']).includes(st.reg))return false;
    if(st.q){if(!ALL){loadAll().then(draw);}
      const hay=[it.id,it.title,it.zhTitle,it.code,it.quote_en,it.scope,it.falsifier,it.quote,it.context,it.desc,(it.topics||[]).map(t=>TZ[t]).join(' ')].join(' ').toLowerCase();
      return st.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>hay.includes(w))}
    return true;
  }
  function link(id){const x=byId[id];if(!x)return '';
    return x.url?`<a href="${esc(href(x.url))}">${esc(x.title)}</a>`:`<a href="#${esc(id)}" data-go="${esc(id)}">${esc(x.title.length>(x.en?70:28)?x.title.slice(0,x.en?70:28)+'…':x.title)}</a>`}
  function card(it){
    const tp=(it.topics||[]).map(t=>`<span class="tag">${esc(TZ[t]||t)}</span>`).join('')+(!zh&&EN.ready.length&&!it.en?'<span class="tag">In Chinese</span>':'');
    const regs=(it.region||[]).filter(r=>r!=='全美').map(r=>tr(REG_EN,r)).join(zh?'、':', ');
    const meta=[tr(TYPE_EN,it.type),it.kind&&it.type==='知识点'?tr(KIND_EN,it.kind):'',it.status==='并存'?(zh?'有不同说法':'Differing accounts'):'',
      (it.as_of||(!it.na&&D.as_of))?`${zh?'核对':'Verified'} ${it.as_of||D.as_of}`:'',it.next_check?`${zh?'下次核对':'Next check'} ${it.next_check}`:'',regs].filter(Boolean).join(' · ');
    const title=(it.code?'<span class="kb-meta">'+esc(it.code)+' · </span>':'')+(it.url?`<a href="${esc(href(it.url))}">${esc(it.title)}</a>`:esc(it.title));
    let det='';
    const sumLab=zh?'看来源和关联':'Sources & related';
    if(!ready(it)) return `<section class="card kb-item" id="${esc(it.id)}"><div class="kb-meta">${grade(it)}${esc(meta)}</div><h3>${title}</h3><div>${tp}</div><details data-c="${it.c}" data-id="${esc(it.id)}"><summary>${sumLab}</summary><p class="kb-meta">${zh?'正在载入…':'Loading…'}</p></details></section>`;
    const enQuote=(!zh&&it.quote)?`<blockquote class="kb-q"><b>Original quote:</b> “${esc(it.quote)}”${it.quote_en?`<br><b>In English:</b> “${esc(it.quote_en)}”`:''}</blockquote>`:'';
    if(it.type==='知识点'){
      const rows=zh?[['原话',it.quote&&('“'+it.quote+'”')],['出处位置',it.locator],['适用范围',it.scope],['不成立的情况',it.falsifier],['说法有出入',it.context]]
        :[['Source location',it.locator],['Scope',it.scope],['When it does not apply',it.falsifier],['Differing accounts',it.context]];
      det+='<dl>'+rows.filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')+'</dl>';
    }
    const src=(it.sources||[]);
    if(src.length) det+=`<p class="kb-meta">${zh?'来源':'Sources'}</p><ul class="kb-src">`+src.slice(0,12).map(s=>{let h='';try{h=new URL(s.url).hostname.replace(/^www\./,'')}catch(e){}
      return `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title||h)}</a>${s.checked?` <span class="kb-meta">${zh?'核对':'Verified'} ${esc(s.checked)}</span>`:''}</li>`}).join('')+(src.length>12?`<li class="kb-meta">${zh?`还有 ${src.length-12} 条`:`${src.length-12} more`}</li>`:'')+'</ul>';
    else if(it.src_private) det+=`<p class="kb-meta">${zh?'来源':'Sources'}</p><ul class="kb-src"><li>`+esc(it.src_private)+` <span class="kb-meta">${zh?'原链接存学院总账，为保护普通作者不公开':'Original link archived internally to protect private individuals'}</span></li></ul>`;
    else if(it.type!=='概念'&&it.type!=='视频') det+=`<p class="kb-meta">${zh?'这一条还没有能点开的外部来源。':'No clickable external source yet for this entry.'}</p>`;
    const pts=D.items.filter(p=>p.type==='知识点'&&(p.related||[]).includes(it.id));
    if(pts.length) det+=`<p class="kb-meta">${zh?'这一页用到的知识点':'Knowledge points used on this page'}</p><p class="kb-rel">`+pts.map(p=>link(p.id)).join('')+'</p>';
    const rel=(it.related||[]).filter(r=>byId[r]&&byId[r].type!=='知识点');
    if(rel.length) det+=`<p class="kb-meta">${it.type==='知识点'?(zh?'用在这些页面':'Used on these pages'):(zh?'同主题的课、话术、法律、视频':'Related lessons, scripts, laws & videos')}</p><p class="kb-rel">`+rel.map(link).join('')+'</p>';
    return `<section class="card kb-item" id="${esc(it.id)}"><div class="kb-meta">${grade(it)}${esc(meta)}</div><h3>${title}</h3>${enQuote}<div>${tp}</div>${det?`<details><summary>${sumLab}</summary>${det}</details>`:''}</section>`;
  }
  function draw(){
    const rs=D.items.filter(match).sort((a,b)=>(zh?0:(b.en||0)-(a.en||0))||TYPES.indexOf(a.type)-TYPES.indexOf(b.type));
    // 课里点名的那几条排最前
    const top=st.page&&(byId['PAGE-'+st.page]||{}).top; if(top){const w=i=>(top.indexOf(i.id)+1)||99;rs.sort((a,b)=>w(a)-w(b))}
    $('#count').textContent=zh
      ?((st.q&&!ALLdone?'正在载入全部内容来搜索… ':'')+`找到 ${rs.length} 条`+(st.q?`，搜的是“${st.q}”`:''))
      :((st.q&&!ALLdone?'Loading full index to search… ':'')+`${rs.length} ${rs.length===1?'entry':'entries'} found`+(st.q?` for “${st.q}”`:''));
    const pg=st.page&&byId['PAGE-'+st.page]; if(pg){$('#count').insertAdjacentHTML('beforeend',(zh?`，都和“<a href="${esc(href(pg.url))}">${esc(pg.title)}</a>”有关。可以在上面选你的州。 `:` for “<a href="${esc(href(pg.url))}">${esc(pg.title)}</a>”. Choose your state above. `)+`<button type="button" class="btn" id="allkb">${zh?'看整个知识库':'Show everything'}</button>`);$('#allkb').onclick=()=>{st.page='';st.limit=40;draw();upd()}}
    $('#list').innerHTML=rs.slice(0,st.limit).map(card).join('')+(rs.length>st.limit?`<p class="kb-more"><button type="button" class="btn" id="more">${zh?'再看 40 条':'Show 40 more'}</button></p>`:'');
    const m=$('#more'); if(m) m.onclick=()=>{st.limit+=40;draw()};
  }
  function upd(){const p=new URLSearchParams();for(const k of ['q','topic','type','aud','reg','page'])if(st[k])p.set(k,st[k]);history.replaceState(null,'',p.toString()?('?'+p):location.pathname)}
  document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();
    const id=a.dataset.go;st.page='';st.q='';st.topic='';st.type='';$('#q').value='';document.querySelectorAll('.chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===''));
    st.limit=9999;draw();const el=document.getElementById(id);if(el){el.scrollIntoView({block:'start'});const d=el.querySelector('details');if(d)d.open=true}});
  document.addEventListener('toggle',e=>{const d=e.target;if(!d.open||!d.dataset||d.dataset.c===undefined)return;const id=d.dataset.id;
    loadChunk(+d.dataset.c).then(()=>{const sec=document.getElementById(id);if(!sec)return;sec.outerHTML=card(byId[id]);const n=document.getElementById(id);const nd=n&&n.querySelector('details');if(nd)nd.open=true})},true);
  Promise.all([fetch(BASE+'kb-index.json?v=1229a').then(r=>r.json()),zh?null:fetch(BASE+'en/manifest.json').then(r=>r.json()).catch(()=>null)]).then(async([d,m])=>{
    D=d; d.items.forEach(i=>{byId[i.id]=i;if(!zh&&i.te)i.title=i.te}); if(m)EN=m; if(!zh&&EN.ready.length){await enTitles();const n=$('#kb-lang');if(n){if(EN.ready.length>=EN.all.length)n.remove();else n.textContent='We are translating every entry into English. Translated entries come first; the rest are still in Chinese.'}} d.topics.forEach(t=>TZ[t.id]=zh?t.zh:(TOPIC_EN[t.id]||t.zh));
    chips($('#f-topic'),d.topics.map(t=>[t.id,TZ[t.id]]),'topic');
    chips($('#f-type'),TYPES.filter(t=>d.items.some(i=>i.type===t)).map(t=>[t,tr(TYPE_EN,t)]),'type');
    d.audiences.forEach(a=>$('#f-aud').insertAdjacentHTML('beforeend',`<option value="${esc(a)}">${esc(tr(AUD_EN,a))}</option>`));
    [...new Set(d.items.flatMap(i=>i.region||['全美']))].sort((a,b)=>tr(REG_EN,a).localeCompare(tr(REG_EN,b))).forEach(r=>$('#f-reg').insertAdjacentHTML('beforeend',`<option value="${esc(r)}">${esc(tr(REG_EN,r))}</option>`));
    const p=new URLSearchParams(location.search);
    for(const k of ['q','topic','type','aud','reg','page']) if(p.get(k)) st[k]=p.get(k);
    $('#q').value=st.q; $('#f-aud').value=st.aud; $('#f-reg').value=st.reg;
    for(const [k,el] of [['topic','#f-topic'],['type','#f-type']]) document.querySelectorAll(el+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st[k]));
    let t; $('#q').addEventListener('input',e=>{clearTimeout(t);t=setTimeout(()=>{st.q=e.target.value.trim();st.limit=40;draw();upd()},150)});
    $('#f-aud').onchange=e=>{st.aud=e.target.value;draw();upd()}; $('#f-reg').onchange=e=>{st.reg=e.target.value;draw();upd()};
    draw();
    if(location.hash){const el=document.getElementById(location.hash.slice(1)); if(el) el.scrollIntoView()}
  }).catch(()=>{$('#count').textContent=zh?'知识库数据没加载出来，请刷新一下。':'Could not load Knowledge Base data. Please refresh the page.'});
})();
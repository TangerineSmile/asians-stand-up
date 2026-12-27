(function(){
  const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const TYPES=['知识点','概念','课程','研究','话术','法律','视频','亲历'];
  const st={q:'',topic:'',type:'',aud:'',reg:'',limit:40};
  let D,byId={},TZ={};const CH={};let ALL=null,ALLdone=false;
  function loadChunk(n){if(!CH[n])CH[n]=fetch('./kb-detail-'+n+'.json?v=1227g').then(r=>r.json()).then(o=>{for(const id in o){const it=byId[id];if(it){Object.assign(it,o[id]);it._d=1}}});return CH[n]}
  function loadAll(){if(!ALL)ALL=Promise.all([...Array(D.chunks).keys()].map(loadChunk)).then(()=>{ALLdone=true});return ALL}
  const ready=it=>it.c===undefined||it._d;
  const href=u=>u?('..'+u):'';
  function chips(el,opts,key){
    el.innerHTML=['<button type="button" data-v="" aria-pressed="true">全部</button>'].concat(opts.map(o=>`<button type="button" data-v="${esc(o[0])}" aria-pressed="false">${esc(o[1])}</button>`)).join('');
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));st[key]=b.dataset.v;st.limit=40;draw();upd()});
  }
  function grade(it){
    if(it.pending||it.status==='待补')return '<span class="g wait">待核</span>';
    return it.grade?`<span class="g ${esc(it.grade)}">${esc(it.grade)}</span>`:'';
  }
  function match(it){
    if(st.topic&&!(it.topics||[]).includes(st.topic))return false;
    if(st.type&&it.type!==st.type)return false;
    if(st.aud&&!(it.audience||['所有人']).includes(st.aud))return false;
    if(st.reg&&!(it.region||['全美']).includes(st.reg))return false;
    if(st.q){if(!ALL){loadAll().then(draw);}
      const hay=[it.title,it.code,it.scope,it.falsifier,it.quote,it.context,it.desc,(it.topics||[]).map(t=>TZ[t]).join(' ')].join(' ').toLowerCase();
      return st.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>hay.includes(w))}
    return true;
  }
  function link(id){const x=byId[id];if(!x)return '';
    return x.url?`<a href="${esc(href(x.url))}">${esc(x.title)}</a>`:`<a href="#${esc(id)}" data-go="${esc(id)}">${esc(x.title.length>28?x.title.slice(0,28)+'…':x.title)}</a>`}
  function card(it){
    const tp=(it.topics||[]).map(t=>`<span class="tag">${esc(TZ[t]||t)}</span>`).join('');
    const meta=[it.type,it.kind&&it.type==='知识点'?it.kind:'',it.status==='并存'?'有不同说法':'',
      (it.as_of||(!it.na&&D.as_of))?`核对 ${it.as_of||D.as_of}`:'',it.next_check?`下次核对 ${it.next_check}`:'',(it.region||[]).filter(r=>r!=='全美').join('、')].filter(Boolean).join(' · ');
    const title=(it.code?'<span class="kb-meta">'+esc(it.code)+' · </span>':'')+(it.url?`<a href="${esc(href(it.url))}">${esc(it.title)}</a>`:esc(it.title));
    let det='';
    if(!ready(it)) return `<section class="card kb-item" id="${esc(it.id)}"><div class="kb-meta">${grade(it)}${esc(meta)}</div><h3>${title}</h3><div>${tp}</div><details data-c="${it.c}" data-id="${esc(it.id)}"><summary>看来源和关联</summary><p class="kb-meta">正在载入…</p></details></section>`;
    if(it.type==='知识点'){
      det+='<dl>'+[['原话',it.quote&&('“'+it.quote+'”')],['出处位置',it.locator],['适用范围',it.scope],['不成立的情况',it.falsifier],['说法有出入',it.context]]
        .filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')+'</dl>';
    }
    const src=(it.sources||[]);
    if(src.length) det+='<p class="kb-meta">来源</p><ul class="kb-src">'+src.slice(0,12).map(s=>{let h='';try{h=new URL(s.url).hostname.replace(/^www\./,'')}catch(e){}
      return `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title||h)}</a>${s.checked?` <span class="kb-meta">核对 ${esc(s.checked)}</span>`:''}</li>`}).join('')+(src.length>12?`<li class="kb-meta">还有 ${src.length-12} 条</li>`:'')+'</ul>';
    else if(it.src_private) det+='<p class="kb-meta">来源</p><ul class="kb-src"><li>'+esc(it.src_private)+' <span class="kb-meta">原链接存学院总账，为保护普通作者不公开</span></li></ul>';
    else if(it.type!=='概念'&&it.type!=='视频') det+='<p class="kb-meta">这一条还没有能点开的外部来源。</p>';
    const pts=D.items.filter(p=>p.type==='知识点'&&(p.related||[]).includes(it.id));
    if(pts.length) det+='<p class="kb-meta">这一页用到的知识点</p><p class="kb-rel">'+pts.map(p=>link(p.id)).join('')+'</p>';
    const rel=(it.related||[]).filter(r=>byId[r]&&byId[r].type!=='知识点');
    if(rel.length) det+=`<p class="kb-meta">${it.type==='知识点'?'用在这些页面':'同主题的课、话术、法律、视频'}</p><p class="kb-rel">`+rel.map(link).join('')+'</p>';
    return `<section class="card kb-item" id="${esc(it.id)}"><div class="kb-meta">${grade(it)}${esc(meta)}</div><h3>${title}</h3><div>${tp}</div>${det?`<details><summary>看来源和关联</summary>${det}</details>`:''}</section>`;
  }
  function draw(){
    const rs=D.items.filter(match).sort((a,b)=>TYPES.indexOf(a.type)-TYPES.indexOf(b.type));
    $('#count').textContent=(st.q&&!ALLdone?'正在载入全部内容来搜索… ':'')+`找到 ${rs.length} 条`+(st.q?`，搜的是“${st.q}”`:'');
    $('#list').innerHTML=rs.slice(0,st.limit).map(card).join('')+(rs.length>st.limit?'<p class="kb-more"><button type="button" class="btn" id="more">再看 40 条</button></p>':'');
    const m=$('#more'); if(m) m.onclick=()=>{st.limit+=40;draw()};
  }
  function upd(){const p=new URLSearchParams();for(const k of ['q','topic','type','aud','reg'])if(st[k])p.set(k,st[k]);history.replaceState(null,'',p.toString()?('?'+p):location.pathname)}
  document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();
    const id=a.dataset.go;st.q='';st.topic='';st.type='';$('#q').value='';document.querySelectorAll('.chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===''));
    st.limit=9999;draw();const el=document.getElementById(id);if(el){el.scrollIntoView({block:'start'});const d=el.querySelector('details');if(d)d.open=true}});
  document.addEventListener('toggle',e=>{const d=e.target;if(!d.open||!d.dataset||d.dataset.c===undefined)return;const id=d.dataset.id;
    loadChunk(+d.dataset.c).then(()=>{const sec=document.getElementById(id);if(!sec)return;sec.outerHTML=card(byId[id]);const n=document.getElementById(id);const nd=n&&n.querySelector('details');if(nd)nd.open=true})},true);
  fetch('./kb-index.json?v=1227g').then(r=>r.json()).then(d=>{
    D=d; d.items.forEach(i=>byId[i.id]=i); d.topics.forEach(t=>TZ[t.id]=t.zh);
    chips($('#f-topic'),d.topics.map(t=>[t.id,t.zh]),'topic');
    chips($('#f-type'),TYPES.filter(t=>d.items.some(i=>i.type===t)).map(t=>[t,t]),'type');
    d.audiences.forEach(a=>$('#f-aud').insertAdjacentHTML('beforeend',`<option>${esc(a)}</option>`));
    [...new Set(d.items.flatMap(i=>i.region||['全美']))].sort().forEach(r=>$('#f-reg').insertAdjacentHTML('beforeend',`<option>${esc(r)}</option>`));
    const p=new URLSearchParams(location.search);
    for(const k of ['q','topic','type','aud','reg']) if(p.get(k)) st[k]=p.get(k);
    $('#q').value=st.q; $('#f-aud').value=st.aud; $('#f-reg').value=st.reg;
    for(const [k,el] of [['topic','#f-topic'],['type','#f-type']]) document.querySelectorAll(el+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st[k]));
    let t; $('#q').addEventListener('input',e=>{clearTimeout(t);t=setTimeout(()=>{st.q=e.target.value.trim();st.limit=40;draw();upd()},150)});
    $('#f-aud').onchange=e=>{st.aud=e.target.value;draw();upd()}; $('#f-reg').onchange=e=>{st.reg=e.target.value;draw();upd()};
    draw();
    if(location.hash){const el=document.getElementById(location.hash.slice(1)); if(el) el.scrollIntoView()}
  }).catch(()=>{$('#count').textContent='知识库数据没加载出来，请刷新一下。'});
})();

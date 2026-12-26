// Vercel route: automatically indexes the website sitemap, retrieves relevant
// chunks, then calls Gemma 4 endpoint. Env: LLM_BASE_URL, LLM_API_KEY, LLM_MODEL, optional SITE_URL.
let cache={at:0,chunks:[]};
async function siteChunks(origin){
 if(Date.now()-cache.at<3600000&&cache.chunks.length)return cache.chunks;
 const base=(process.env.SITE_URL||origin).replace(/\/$/,'');
 const xml=await(await fetch(base+'/sitemap.xml')).text();
 const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).slice(0,160);
 const chunks=[];
 await Promise.all(urls.map(async url=>{try{const html=await(await fetch(url)).text();const text=html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g,' ').replace(/\s+/g,' ').trim();for(let i=0;i<text.length;i+=1800)chunks.push({url,text:text.slice(i,i+2200)})}catch{}}));
 cache={at:Date.now(),chunks};return chunks;
}
function retrieve(q,chunks){const terms=[...new Set(q.toLowerCase().match(/[\p{L}\p{N}]{2,}|[\u3400-\u9fff]/gu)||[])];return chunks.map(c=>({c,s:terms.reduce((n,t)=>n+(c.text.toLowerCase().split(t).length-1),0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,8).map(x=>x.c)}
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 const {question}=req.body||{};if(!question)return res.status(400).json({error:'question required'});
 const base=process.env.LLM_BASE_URL||'https://router.huggingface.co/v1',model=process.env.LLM_MODEL||'google/gemma-4-E4B-it';
 if(!(process.env.HF_TOKEN||process.env.LLM_API_KEY))return res.status(501).json({error:'HF_TOKEN not configured'});
 const origin='https://'+(req.headers['x-forwarded-host']||req.headers.host);
 const hits=retrieve(question,await siteChunks(origin));
 const context=hits.map((h,i)=>`[${i+1}] ${h.text}\nURL: ${h.url}`).join('\n\n').slice(0,24000);
 const r=await fetch(base.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',...((process.env.HF_TOKEN||process.env.LLM_API_KEY)?{authorization:'Bearer '+(process.env.HF_TOKEN||process.env.LLM_API_KEY)}:{})},body:JSON.stringify({model,temperature:.2,max_tokens:700,messages:[{role:'system',content:'You are Asians Stand Up support. Answer only from website context, cite [n], concrete legal guidance, ask jurisdiction/dates if missing, not their lawyer, never identify a minor.'},{role:'user',content:`WEBSITE CONTEXT:\n${context}\n\nQUESTION: ${question}`}]})});
 if(!r.ok)return res.status(502).json({error:'model upstream '+r.status});
 const j=await r.json();return res.status(200).json({answer:j.choices?.[0]?.message?.content||'',sources:[...new Set(hits.map(h=>h.url))]});
}

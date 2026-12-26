// Vercel serverless route. GitHub Pages cannot run this; deploy repo to Vercel
// and set LLM_BASE_URL (OpenAI-compatible: Ollama/vLLM/HF router), LLM_API_KEY, LLM_MODEL.
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'POST only'});
 const {question,context}=req.body||{};
 if(!question||!context)return res.status(400).json({error:'question and context required'});
 const base=process.env.LLM_BASE_URL,model=process.env.LLM_MODEL||'gemma-4-E4B-it';
 if(!base)return res.status(501).json({error:'LLM_BASE_URL not configured'});
 const r=await fetch(base.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',...(process.env.LLM_API_KEY?{authorization:'Bearer '+process.env.LLM_API_KEY}:{})},body:JSON.stringify({model,temperature:.2,max_tokens:700,messages:[{role:'system',content:'You are Asians Stand Up support. Answer only from website context, cite [n], concrete legal guidance, ask jurisdiction/dates if missing, not their lawyer, never identify a minor.'},{role:'user',content:`WEBSITE CONTEXT:\n${String(context).slice(0,24000)}\n\nQUESTION: ${question}`}]})});
 if(!r.ok)return res.status(502).json({error:'model upstream '+r.status});
 const j=await r.json();return res.status(200).json({answer:j.choices?.[0]?.message?.content||''});
}

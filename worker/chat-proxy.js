// Cloudflare Worker: holds GROQ_API_KEY as secret, never sent to browser.
// Deploy: wrangler secret put GROQ_API_KEY ; set ALLOWED_ORIGIN var.
const ORIGIN="https://tangerinesmile.github.io";
const hits=new Map();
export default{async fetch(req,env){
 const o=req.headers.get("Origin")||"";
 if(req.method==="OPTIONS")return new Response(null,{headers:cors(o)});
 if(req.method!=="POST"||o!==ORIGIN)return json({error:"forbidden"},403,o);
 const ip=req.headers.get("CF-Connecting-IP")||"x",now=Date.now();
 const h=(hits.get(ip)||[]).filter(t=>now-t<60000); if(h.length>=5)return json({error:"rate limit"},429,o);
 h.push(now);hits.set(ip,h);
 let b;try{b=await req.json()}catch{return json({error:"bad json"},400,o)}
 const msgs=Array.isArray(b.messages)?b.messages.slice(-12):[];
 const size=JSON.stringify(msgs).length; if(!msgs.length||size>20000)return json({error:"too large"},400,o);
 const r=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+env.GROQ_API_KEY},body:JSON.stringify({model:"openai/gpt-oss-20b",messages:msgs,max_tokens:700,temperature:.2})});
 return new Response(await r.text(),{status:r.status,headers:{...cors(o),"Content-Type":"application/json"}});
}}
function cors(o){return{"Access-Control-Allow-Origin":o===ORIGIN?o:"null","Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"Content-Type"}}
function json(x,s,o){return new Response(JSON.stringify(x),{status:s,headers:{...cors(o),"Content-Type":"application/json"}})}

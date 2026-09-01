import { isAdmin } from "./_auth.js";
const url=()=>`${process.env.SUPABASE_URL}/rest/v1/florax_store`;
const headers=()=>({"apikey":process.env.SUPABASE_SERVICE_ROLE_KEY,"Authorization":`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,"Content-Type":"application/json"});
async function getKey(key){ const r=await fetch(`${url()}?key=eq.${encodeURIComponent(key)}&select=key,value`,{headers:headers()}); if(!r.ok) throw new Error(await r.text()); const a=await r.json(); return a[0]||null; }
export default async function handler(req,res){
  try{
    if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(500).json({error:"Supabase is not configured"});
    if(req.method==="GET"){
      if(req.query?.key){ const row=await getKey(req.query.key); return res.status(200).json(row||{key:req.query.key,value:null}); }
      const r=await fetch(`${url()}?select=key,value`,{headers:headers()}); const data=await r.json(); return res.status(r.status).json({keys:data});
    }
    if(!isAdmin(req)){
      if(req.method==="PUT" && ["florax:messages","florax:subscribers"].includes(req.body?.key)){} else return res.status(401).json({error:"Admin authentication required"});
    }
    const body=typeof req.body==="string"?JSON.parse(req.body):req.body||{};
    if(!body.key) return res.status(400).json({error:"Missing key"});
    if(req.method==="PUT"){
      const r=await fetch(url(),{method:"POST",headers:{...headers(),"Prefer":"resolution=merge-duplicates,return=representation"},body:JSON.stringify({key:body.key,value:body.value})});
      const data=await r.json(); return res.status(r.ok?200:r.status).json(data?.[0]||data);
    }
    if(req.method==="DELETE"){
      const r=await fetch(`${url()}?key=eq.${encodeURIComponent(body.key)}`,{method:"DELETE",headers:headers()}); return res.status(r.ok?200:r.status).json({ok:r.ok});
    }
    return res.status(405).json({error:"Method not allowed"});
  }catch(e){ return res.status(500).json({error:e.message||"Server error"}); }
}

import { isAdmin } from "./_auth.js";
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
  if(req.method!=="POST") return res.status(405).json({error:"Method not allowed"});
  if(!isAdmin(req)) return res.status(401).json({error:"Admin authentication required"});
  // Vercel's Node function receives multipart data as a raw stream. Parse the single file field.
  const chunks=[]; for await(const c of req) chunks.push(c); const body=Buffer.concat(chunks);
  const ct=req.headers["content-type"]||""; const m=ct.match(/boundary=(?:"([^"]+)"|([^;]+))/i); if(!m) return res.status(400).json({error:"Invalid upload"});
  const boundary=Buffer.from("--"+(m[1]||m[2])); let start=body.indexOf(boundary); if(start<0) return res.status(400).json({error:"No file"});
  start=body.indexOf(Buffer.from("\r\n\r\n"),start); if(start<0) return res.status(400).json({error:"Invalid multipart data"}); start+=4; let end=body.indexOf(boundary,start)-2; if(end<start) return res.status(400).json({error:"No file"});
  const header=body.subarray(0,start).toString(); const type=(header.match(/Content-Type:\s*([^\r\n]+)/i)||[])[1]||"application/octet-stream"; if(!/^image\/(jpeg|png|webp|gif)$/i.test(type)) return res.status(400).json({error:"Only JPG, PNG, WebP or GIF images are allowed"});
  const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}[type]||"bin"; const name=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
  const base=`${process.env.SUPABASE_URL}/storage/v1/object/products/${name}`; const r=await fetch(base,{method:"POST",headers:{Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,"Content-Type":type,"x-upsert":"true"},body:body.subarray(start,end)});
  if(!r.ok) return res.status(r.status).json({error:await r.text()}); return res.status(200).json({url:`${process.env.SUPABASE_URL}/storage/v1/object/public/products/${name}`});
}

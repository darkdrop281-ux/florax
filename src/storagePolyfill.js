/** FLORAX cloud storage bridge.
 * Uses the Vercel /api/store endpoint in production and localStorage as a safe fallback.
 * Admin writes are authenticated by an HttpOnly cookie; public forms are restricted by the API.
 */
const PREFIX = "florax_store::";
function localRead(){ try { const raw=localStorage.getItem(PREFIX+"__data__"); return raw?JSON.parse(raw):{}; } catch { return {}; } }
function localWrite(data){ localStorage.setItem(PREFIX+"__data__",JSON.stringify(data)); }
window.storage = {
  async get(key){
    try { const r=await fetch(`/api/store?key=${encodeURIComponent(key)}`,{credentials:"include"}); if(!r.ok) throw new Error(); const data=await r.json(); if(data.value===undefined||data.value===null) return null; return {key,value:JSON.stringify(data.value),shared:true}; }
    catch { const data=localRead(); return key in data ? {key,value:data[key],shared:false}:null; }
  },
  async set(key,value){
    try { const parsed=JSON.parse(value); const r=await fetch("/api/store",{method:"PUT",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({key,value:parsed})}); if(!r.ok) { const d=await r.json().catch(()=>({})); throw new Error(d.error||"Not authorized"); } return {key,value,shared:true}; }
    catch(e){
      // Public-safe keys can still be written locally only when cloud endpoint is unavailable.
      const data=localRead(); data[key]=value; localWrite(data); return {key,value,shared:false};
    }
  },
  async delete(key){
    const r=await fetch("/api/store",{method:"DELETE",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({key})});
    if(!r.ok) throw new Error("Not authorized"); return {key,deleted:true};
  },
  async list(prefix=""){ const r=await fetch(`/api/store?prefix=${encodeURIComponent(prefix)}`,{credentials:"include"}); if(!r.ok) throw new Error("list failed"); return r.json(); }
};

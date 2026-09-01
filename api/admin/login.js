import { cookie } from "../_auth.js";
export default function handler(req,res){
  if(req.method!=="POST") return res.status(405).json({error:"Method not allowed"});
  let body={}; try{body=typeof req.body==="string"?JSON.parse(req.body):req.body||{};}catch{}
  if(!process.env.ADMIN_PASSWORD || body.password!==process.env.ADMIN_PASSWORD) return res.status(401).json({error:"Incorrect password"});
  res.setHeader("Set-Cookie",cookie()); return res.status(200).json({ok:true});
}

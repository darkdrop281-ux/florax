import crypto from "node:crypto";
export function token(){ return crypto.createHmac("sha256", process.env.ADMIN_SECRET || "change-me").update("florax-admin").digest("hex"); }
export function isAdmin(req){ const m=(req.headers.cookie||"").match(/(?:^|; )florax_admin=([^;]+)/); return m?.[1]===token(); }
export function cookie(){ return `florax_admin=${token()}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400`; }

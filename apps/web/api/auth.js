"use strict";
const SUPABASE_URL = "https://vsyoxjdjojmyopiwpovf.supabase.co";
const SUPABASE_KEY = "sb_publishable_B9-u2zdu9wClCrwMryL__g_8vJD2eWt";
const ACCESS = "zyntra_at";
const REFRESH = "zyntra_rt";
const COOKIE = "Path=/; HttpOnly; Secure; SameSite=Lax";
function cookies(req) { return Object.fromEntries((req.headers.cookie || "").split(";").map(x => x.trim()).filter(Boolean).map(x => { const i=x.indexOf("="); return [x.slice(0,i), decodeURIComponent(x.slice(i+1))]; })); }
function setSession(res, data) {
  const age = Math.max(60, Number(data.expires_in || 3600));
  res.setHeader("Set-Cookie", [
    `${ACCESS}=${encodeURIComponent(data.access_token)}; ${COOKIE}; Max-Age=${age}`,
    `${REFRESH}=${encodeURIComponent(data.refresh_token)}; ${COOKIE}; Max-Age=5184000`
  ]);
}
function clearSession(res) { res.setHeader("Set-Cookie", [`${ACCESS}=; ${COOKIE}; Max-Age=0`, `${REFRESH}=; ${COOKIE}; Max-Age=0`]); }
function sameOrigin(req) {
  const origin=req.headers.origin;
  if (!origin) return false;
  const host=req.headers["x-forwarded-host"] || req.headers.host;
  const proto=(req.headers["x-forwarded-proto"] || "https").split(",")[0].trim();
  return origin === `${proto}://${host}`;
}
function send(res,status,data) { res.statusCode=status; res.setHeader("Content-Type","application/json; charset=utf-8"); res.setHeader("Cache-Control","no-store"); res.end(JSON.stringify(data)); }
async function readBody(req) { let s=""; for await (const c of req) { s+=c; if(s.length>16384) throw Error("Request too large"); } return s ? JSON.parse(s) : {}; }
async function supa(path, method, body, token) {
  const headers={apikey:SUPABASE_KEY,"Content-Type":"application/json"};
  if(token) headers.Authorization="Bearer "+token;
  const r=await fetch(SUPABASE_URL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  const raw=await r.text(); let data={}; try { data=raw?JSON.parse(raw):{}; } catch {}
  return {ok:r.ok,status:r.status,data};
}
module.exports=async function handler(req,res) {
  res.setHeader("Vary","Origin");
  const action=String(req.query.action||"");
  if(req.method==="OPTIONS"){res.statusCode=204;return res.end();}
  if(action==="session" && req.method==="GET") {
    const c=cookies(req);
    if(c[ACCESS]) {
      let u=await supa("/auth/v1/user","GET",undefined,c[ACCESS]);
      if(u.ok) return send(res,200,{user:u.data});
    }
    if(c[REFRESH]) {
      const r=await supa("/auth/v1/token?grant_type=refresh_token","POST",{refresh_token:c[REFRESH]});
      if(r.ok && r.data.access_token) {
        setSession(res,r.data);
        const u=await supa("/auth/v1/user","GET",undefined,r.data.access_token);
        if(u.ok) return send(res,200,{user:u.data});
      }
    }
    clearSession(res); return send(res,200,{user:null});
  }
  if(!sameOrigin(req)) return send(res,403,{error:"Invalid request origin"});
  if(req.method!=="POST") return send(res,405,{error:"Method not allowed"});
  let body; try { body=await readBody(req); } catch { return send(res,400,{error:"Invalid request"}); }
  if(action==="signup") {
    if(typeof body.email!=="string" || typeof body.password!=="string" || body.password.length<8) return send(res,400,{error:"Invalid credentials"});
    const redirectTo=new URL("/",`https://${req.headers["x-forwarded-host"]||req.headers.host}`).toString();
    const r=await supa("/auth/v1/signup?redirect_to="+encodeURIComponent(redirectTo),"POST",{email:body.email,password:body.password});
    if(!r.ok) return send(res,r.status,{error:r.data.msg||r.data.message||"Signup failed"});
    if(r.data.access_token && r.data.refresh_token) setSession(res,r.data);
    return send(res,200,{user:r.data.user||r.data,authenticated:!!r.data.access_token});
  }
  if(action==="login") {
    if(typeof body.email!=="string" || typeof body.password!=="string") return send(res,400,{error:"Invalid credentials"});
    const r=await supa("/auth/v1/token?grant_type=password","POST",{email:body.email,password:body.password});
    if(!r.ok) return send(res,r.status,{error:r.data.msg||r.data.message||"Sign in failed"});
    setSession(res,r.data); return send(res,200,{user:r.data.user});
  }
  if(action==="logout") {
    const c=cookies(req);
    if(c[ACCESS]) await supa("/auth/v1/logout","POST",{},c[ACCESS]);
    clearSession(res); return send(res,200,{ok:true});
  }
  return send(res,404,{error:"Unknown action"});
};

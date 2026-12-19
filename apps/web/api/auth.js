"use strict";
const crypto = require("node:crypto");
const { getSupabaseConfig } = require("../config.js");
const ACCESS = "zyntra_at";
const REFRESH = "zyntra_rt";
const PKCE = "zyntra_pkce";
const COOKIE = "Path=/; HttpOnly; Secure; SameSite=Lax";
function cookies(req) { return Object.fromEntries((req.headers.cookie || "").split(";").map(x => x.trim()).filter(Boolean).map(x => { const i=x.indexOf("="); try { return [x.slice(0,i), decodeURIComponent(x.slice(i+1))]; } catch { return [x.slice(0,i), ""]; } })); }
function setSession(res, data) {
  const age = Math.max(60, Number(data.expires_in || 3600));
  res.setHeader("Set-Cookie", [
    `${ACCESS}=${encodeURIComponent(data.access_token)}; ${COOKIE}; Max-Age=${age}`,
    `${REFRESH}=${encodeURIComponent(data.refresh_token)}; ${COOKIE}; Max-Age=5184000`
  ]);
}
function clearSession(res) { res.setHeader("Set-Cookie", [`${ACCESS}=; ${COOKIE}; Max-Age=0`, `${REFRESH}=; ${COOKIE}; Max-Age=0`]); }
function setPkce(res, verifier) { res.setHeader("Set-Cookie", PKCE+"="+encodeURIComponent(verifier)+"; "+COOKIE+"; Max-Age=86400"); }
function appendCookie(res, value) { const current=res.getHeader("Set-Cookie"); const list=Array.isArray(current)?current:current?[current]:[]; res.setHeader("Set-Cookie",[...list,value]); }
function clearPkce(res) { appendCookie(res, PKCE+"=; "+COOKIE+"; Max-Age=0"); }
function redirect(res, location) { res.statusCode=303; res.setHeader("Location",location); res.setHeader("Cache-Control","no-store"); res.setHeader("Referrer-Policy","no-referrer"); res.end(); }
function sameOrigin(req) {
  const origin=req.headers.origin;
  if (!origin) return false;
  const host=req.headers.host;
  const proto=(req.headers["x-forwarded-proto"] || "https").split(",")[0].trim();
  return origin === `${proto}://${host}`;
}
function send(res,status,data) { res.statusCode=status; res.setHeader("Content-Type","application/json; charset=utf-8"); res.setHeader("Cache-Control","no-store"); res.end(JSON.stringify(data)); }
async function readBody(req) { let s=""; for await (const c of req) { s+=c; if(s.length>16384) throw Error("Request too large"); } return s ? JSON.parse(s) : {}; }
async function supa(path, method, body, token) {
  const { supabaseUrl, supabasePublishableKey } = getSupabaseConfig();
  const headers={apikey:supabasePublishableKey,"Content-Type":"application/json"};
  if(token) headers.Authorization="Bearer "+token;
  const r=await fetch(supabaseUrl+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  const raw=await r.text(); let data={}; try { data=raw?JSON.parse(raw):{}; } catch {}
  return {ok:r.ok,status:r.status,data};
}
module.exports=async function handler(req,res) {
  try { getSupabaseConfig(); } catch { return send(res,503,{error:"Service configuration unavailable"}); }
  res.setHeader("Vary","Origin");
  const action=String(req.query.action||"");
  if(req.method==="OPTIONS"){res.statusCode=204;return res.end();}
  if(action==="callback" && req.method==="GET") {
    const code=typeof req.query.code==="string"?req.query.code:"";
    const verifier=cookies(req)[PKCE];
    if(!/^[A-Za-z0-9._~-]{10,512}$/.test(code) || !verifier || verifier.length<43 || verifier.length>128) { clearPkce(res); return redirect(res,"/?auth=error"); }
    const exchanged=await supa("/auth/v1/token?grant_type=pkce","POST",{auth_code:code,code_verifier:verifier});
    if(!exchanged.ok || !exchanged.data.access_token || !exchanged.data.refresh_token) { clearPkce(res); return redirect(res,"/?auth=error"); }
    setSession(res,exchanged.data); clearPkce(res); return redirect(res,"/?auth=confirmed");
  }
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
    const verifier=crypto.randomBytes(32).toString("base64url");
    const challenge=crypto.createHash("sha256").update(verifier).digest("base64url");
    const redirectTo=new URL("/api/auth?action=callback",req.headers.origin).toString();
    const r=await supa("/auth/v1/signup?redirect_to="+encodeURIComponent(redirectTo),"POST",{email:body.email,password:body.password,code_challenge:challenge,code_challenge_method:"s256"});
    if(!r.ok) { clearPkce(res); return send(res,r.status,{error:r.data.msg||r.data.message||"Signup failed"}); }
    if(r.data.access_token && r.data.refresh_token) { setSession(res,r.data); clearPkce(res); }
    else setPkce(res,verifier);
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
    let token=c[ACCESS];
    let revoked=token?await supa("/auth/v1/logout","POST",{},token):null;
    if((!revoked || !revoked.ok) && c[REFRESH]) {
      const renewed=await supa("/auth/v1/token?grant_type=refresh_token","POST",{refresh_token:c[REFRESH]});
      if(renewed.ok && renewed.data.access_token) { token=renewed.data.access_token; revoked=await supa("/auth/v1/logout","POST",{},token); }
    }
    clearSession(res); return send(res,200,{ok:true,revoked:!!(revoked && revoked.ok)});
  }
  return send(res,404,{error:"Unknown action"});
};

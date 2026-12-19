"use strict";
const { getSupabaseConfig } = require("../config.js");
const ACCESS="zyntra_at", REFRESH="zyntra_rt", COOKIE="Path=/; HttpOnly; Secure; SameSite=Lax";
const TABLES=new Set(["my_provider_profiles","my_service_listings"]);
const RPCS=new Set(["submit_listing_report","moderate_directory_entity","moderation_queue","moderation_audit_queue","resolve_listing_report"]);
function parseCookies(req) { return Object.fromEntries((req.headers.cookie || "").split(";").map(x => x.trim()).filter(Boolean).map(x => { const i=x.indexOf("="); try { return [x.slice(0,i), decodeURIComponent(x.slice(i+1))]; } catch { return [x.slice(0,i), ""]; } })); }
function sameOrigin(req){const origin=req.headers.origin,host=req.headers.host,proto=(req.headers["x-forwarded-proto"]||"https").split(",")[0].trim();return !!origin&&origin===proto+"://"+host}
function clearCookies(res){res.setHeader("Set-Cookie",[ACCESS+"=; "+COOKIE+"; Max-Age=0",REFRESH+"=; "+COOKIE+"; Max-Age=0"])}
function send(res,status,data){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(data))}
async function body(req){let s="";for await(const c of req){s+=c;if(s.length>65536)throw Error("too large")}return s?JSON.parse(s):{}}
async function refresh(c,res,config){if(!c[REFRESH])return null;const r=await fetch(config.supabaseUrl+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:config.supabasePublishableKey,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:c[REFRESH]})});if(!r.ok)return null;const d=await r.json();const age=Math.max(60,Number(d.expires_in||3600));res.setHeader("Set-Cookie",[`${ACCESS}=${encodeURIComponent(d.access_token)}; ${COOKIE}; Max-Age=${age}`,`${REFRESH}=${encodeURIComponent(d.refresh_token)}; ${COOKIE}; Max-Age=5184000`]);return d.access_token}
module.exports=async function handler(req,res){
 let config;try{config=getSupabaseConfig()}catch{return send(res,503,{error:"Service configuration unavailable"})}
 const c=parseCookies(req), table=String(req.query.table||""), rpc=String(req.query.rpc||"");
 if(req.method==="OPTIONS"){res.statusCode=204;return res.end()}
 if(req.method!=="GET"&&!sameOrigin(req))return send(res,403,{error:"Invalid request origin"});
 if(!c[ACCESS]&&!c[REFRESH])return send(res,401,{error:"Authentication required"});
 let refreshed=false;
 let token=c[ACCESS];
 if(!token&&c[REFRESH]){token=await refresh(c,res,config);refreshed=!!token;}
 if(!token){if(c[REFRESH])clearCookies(res);return send(res,401,{error:"Session expired"});}
 let path,method=req.method,payload;
 try{
  if(rpc){if(method!=="POST"||!RPCS.has(rpc))return send(res,404,{error:"Operation not allowed"});payload=await body(req);path="/rest/v1/rpc/"+rpc;}
  else{
   if(!TABLES.has(table)||!["GET","POST","PATCH"].includes(method))return send(res,404,{error:"Resource not allowed"});
   const params=new URLSearchParams();
   for(const [k,v] of Object.entries(req.query)){if(k==="table"||k==="rpc"||typeof v!=="string")continue;if(!["select","order","limit","provider_id","id","in"].includes(k))return send(res,400,{error:"Query parameter not allowed"});if(k==="provider_id"||k==="id")params.set(k,"eq."+v);else if(k==="in")params.set("provider_id","in."+v);else params.set(k,v);}
   path="/rest/v1/"+table+(params.size?"?"+params.toString():"");
   if(method!=="GET")payload=await body(req);
  }
 }catch{return send(res,400,{error:"Invalid request"})}
 async function call(access){const h={apikey:config.supabasePublishableKey,Authorization:"Bearer "+access,"Content-Type":"application/json",Prefer:"return=representation"};return fetch(config.supabaseUrl+path,{method,headers:h,body:payload===undefined?undefined:JSON.stringify(payload)})}
 let r=await call(token);
 if(r.status===401&&!refreshed){
  const next=await refresh(c,res,config);
  if(next){refreshed=true;token=next;r=await call(token)}else clearCookies(res);
 } else if(r.status===401&&refreshed) clearCookies(res);
 const raw=await r.text();let result=null;try{result=raw?JSON.parse(raw):null}catch{result={error:"Invalid upstream response"}}
 return send(res,r.status,r.ok?{data:result,error:null}:{data:null,error:{message:result?.message||result?.hint||"Database request failed",code:result?.code||null}});
};

"use strict";
const {getNeonConfig,requestOrigin,sameOrigin}=require("../neon-config.js");
const SESSION="zyntra_neon_session",UPSTREAM="__Secure-neon-auth.session_token",COOKIE="Path=/; HttpOnly; Secure; SameSite=Lax";
const TABLES=new Set(["my_provider_profiles","my_service_listings"]);
const RPCS=new Set(["submit_listing_report","moderate_directory_entity","moderation_queue","moderation_audit_queue","resolve_listing_report"]);
function cookies(req){return Object.fromEntries(String(req.headers.cookie||"").split(";").map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf("=");try{return [x.slice(0,i),decodeURIComponent(x.slice(i+1))]}catch{return [x.slice(0,i),""]}}))}
function clear(res){res.setHeader("Set-Cookie",SESSION+"=; "+COOKIE+"; Max-Age=0")}
function send(res,status,data){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(data))}
async function readBody(req){let s="";for await(const c of req){s+=c;if(s.length>65536)throw Error("Request too large")}return s?JSON.parse(s):{}}
async function getJwt(config,origin,session){
 const r=await fetch(config.authBaseUrl+"/get-session",{headers:{Origin:origin,Accept:"application/json",Cookie:UPSTREAM+"="+encodeURIComponent(session)},redirect:"manual"});
 if(!r.ok)return null;const jwt=r.headers.get("set-auth-jwt");if(jwt&&jwt.length<8192)return jwt.trim();
 const d=await r.json().catch(()=>({}));const token=d.session?.access_token||d.access_token;return typeof token==="string"&&token.length<8192?token:null;
}
module.exports=async function handler(req,res){
 let config;try{config=getNeonConfig()}catch{return send(res,503,{error:"Neon service configuration unavailable"})}
 if(req.method==="OPTIONS"){res.statusCode=204;return res.end()}
 if(req.method!=="GET"&&!sameOrigin(req))return send(res,403,{error:"Invalid request origin"});
 const session=cookies(req)[SESSION];if(!session)return send(res,401,{error:"Authentication required"});
 let jwt;try{jwt=await getJwt(config,requestOrigin(req),session)}catch{return send(res,502,{error:"Authentication service unavailable"})}
 if(!jwt){clear(res);return send(res,401,{error:"Session expired"})}
 const table=String(req.query.table||""),rpc=String(req.query.rpc||"");let path,method=req.method,payload;
 try{
  if(rpc){if(method!=="POST"||!RPCS.has(rpc))return send(res,404,{error:"Operation not allowed"});payload=await readBody(req);path="/rpc/"+rpc}
  else{
   if(!TABLES.has(table)||!["GET","POST","PATCH"].includes(method))return send(res,404,{error:"Resource not allowed"});
   const params=new URLSearchParams();for(const [k,v] of Object.entries(req.query)){if(k==="table"||k==="rpc"||typeof v!=="string")continue;if(!["select","order","limit","provider_id","id","in"].includes(k))return send(res,400,{error:"Query parameter not allowed"});if(k==="provider_id"||k==="id")params.set(k,"eq."+v);else if(k==="in")params.set("provider_id","in."+v);else params.set(k,v)}
   path="/"+table+(params.size?"?"+params.toString():"");if(method!=="GET")payload=await readBody(req);
  }
 }catch{return send(res,400,{error:"Invalid request"})}
 const headers={Authorization:"Bearer "+jwt,"Content-Type":"application/json",Prefer:"return=representation"};
 let upstream;try{upstream=await fetch(config.dataApiUrl+path,{method,headers,body:payload===undefined?undefined:JSON.stringify(payload)})}catch{return send(res,502,{error:"Database service unavailable"})}
 const raw=await upstream.text();let result=null;try{result=raw?JSON.parse(raw):null}catch{result={message:"Invalid database response"}}
 return send(res,upstream.status,upstream.ok?{data:result,error:null}:{data:null,error:{message:result?.message||result?.hint||"Database request failed",code:result?.code||null}});
};
module.exports.getJwt=getJwt;

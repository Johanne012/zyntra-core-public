"use strict";
const {getNeonConfig,requestOrigin}=require("../neon-config.js");
const TABLES=new Set(["directory_categories","directory_listings"]);
function send(res,status,data){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control",status===200?"public, max-age=30, stale-while-revalidate=60":"no-store");res.setHeader("X-Content-Type-Options","nosniff");res.end(JSON.stringify(data))}
async function anonymousToken(config,origin,signal){
 const options={headers:{Origin:origin,Accept:"application/json"},redirect:"manual"};
 if(signal)options.signal=signal;
 const r=await fetch(config.authBaseUrl+"/token/anonymous",options);
 if(!r.ok)throw Error("Anonymous token unavailable");
 const header=r.headers.get("set-auth-jwt");if(header&&header.length<8192)return header.trim();
 const d=await r.json().catch(()=>({}));const token=d.token||d.access_token||d.data?.token||d.data?.access_token;
 if(typeof token!=="string"||token.length>8192)throw Error("Anonymous token missing");
 return token;
}
module.exports=async function handler(req,res){
 if(req.method!=="GET")return send(res,405,{error:"Method not allowed"});
 let config;try{config=getNeonConfig()}catch{return send(res,503,{error:"Neon service configuration unavailable"})}
 const table=String(req.query.table||"");if(!TABLES.has(table))return send(res,404,{error:"Resource not allowed"});
 const params=new URLSearchParams();
 for(const [k,v] of Object.entries(req.query)){if(k==="table"||typeof v!=="string")continue;if(!["select","order","limit"].includes(k))return send(res,400,{error:"Query parameter not allowed"});params.set(k,v)}
 try{
  const origin=requestOrigin(req),jwt=await anonymousToken(config,origin);
  const upstream=await fetch(config.dataApiUrl+"/"+table+(params.size?"?"+params.toString():""),{headers:{Authorization:"Bearer "+jwt,Accept:"application/json"}});
  const raw=await upstream.text();let data=null;try{data=raw?JSON.parse(raw):null}catch{data={message:"Invalid database response"}}
  if(!upstream.ok)return send(res,upstream.status,{error:data?.message||"Directory request failed"});
  return send(res,200,data);
 }catch{return send(res,502,{error:"Public directory service unavailable"})}
};
module.exports.anonymousToken=anonymousToken;

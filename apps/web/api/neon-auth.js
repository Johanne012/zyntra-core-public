"use strict";
const {getNeonConfig,requestOrigin,sameOrigin}=require("../neon-config.js");
const SESSION="zyntra_neon_session",UPSTREAM="__Secure-neon-auth.session_token",COOKIE="Path=/; HttpOnly; Secure; SameSite=Lax";
function parseCookies(req){return Object.fromEntries(String(req.headers.cookie||"").split(";").map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf("=");try{return [x.slice(0,i),decodeURIComponent(x.slice(i+1))]}catch{return [x.slice(0,i),""]}}))}
function setCookie(res,value){res.setHeader("Set-Cookie",SESSION+"="+encodeURIComponent(value)+"; "+COOKIE+"; Max-Age=2592000")}
function clearCookie(res){res.setHeader("Set-Cookie",SESSION+"=; "+COOKIE+"; Max-Age=0")}
function send(res,status,data){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.setHeader("X-Content-Type-Options","nosniff");res.end(JSON.stringify(data))}
async function readBody(req){let s="";for await(const c of req){s+=c;if(s.length>16384)throw Error("Request too large")}return s?JSON.parse(s):{}}
function getSetCookies(response){if(typeof response.headers.getSetCookie==="function")return response.headers.getSetCookie();const one=response.headers.get("set-cookie");return one?[one]:[]}
function sessionCookie(response){for(const line of getSetCookies(response)){const m=line.match(/(?:^|,\s*)__Secure-neon-auth\.session_token=([^;]+)/);if(m){let value=m[1];try{value=decodeURIComponent(value)}catch{}return value}}return null}
async function upstream(config,path,method,body,origin,cookie){
 const headers={Origin:origin,Accept:"application/json"};if(body!==undefined)headers["Content-Type"]="application/json";if(cookie)headers.Cookie=UPSTREAM+"="+encodeURIComponent(cookie);
 const response=await fetch(config.authBaseUrl+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:"manual"});
 const raw=await response.text();let data={};try{data=raw?JSON.parse(raw):{}}catch{}
 return {response,data};
}
module.exports=async function handler(req,res){
 let config;try{config=getNeonConfig()}catch{return send(res,503,{error:"Neon service configuration unavailable"})}
 const action=String(req.query.action||"");if(req.method==="OPTIONS"){res.statusCode=204;return res.end()}
 const session=parseCookies(req)[SESSION]||"";
 if(action==="session"&&req.method==="GET"){
  if(!session)return send(res,200,{user:null});
  try{const r=await upstream(config,"/get-session","GET",undefined,requestOrigin(req),session);if(!r.response.ok){clearCookie(res);return send(res,200,{user:null})}return send(res,200,{user:r.data.user||r.data.session?.user||null})}
  catch{return send(res,502,{error:"Authentication service unavailable"})}
 }
 if(!sameOrigin(req))return send(res,403,{error:"Invalid request origin"});
 if(req.method!=="POST")return send(res,405,{error:"Method not allowed"});
 let body;try{body=await readBody(req)}catch{return send(res,400,{error:"Invalid request"})}
 try{
  if(action==="signup"||action==="login"){
   if(typeof body.email!=="string"||typeof body.password!=="string"||body.password.length<8)return send(res,400,{error:"Invalid credentials"});
   const payload=action==="signup"?{email:body.email,password:body.password,name:(typeof body.name==="string"&&body.name.trim())||body.email.split("@")[0],callbackURL:requestOrigin(req)+"/?auth=confirmed"}:{email:body.email,password:body.password};
   const r=await upstream(config,action==="signup"?"/sign-up/email":"/sign-in/email","POST",payload,requestOrigin(req));
   if(!r.response.ok)return send(res,r.response.status,{error:r.data.message||r.data.error||"Authentication failed"});
   const token=sessionCookie(r.response);if(token)setCookie(res,token);else if(action==="login")return send(res,502,{error:"Authentication session cookie missing"});
   return send(res,200,{user:r.data.user||r.data.session?.user||null,authenticated:!!token});
  }
  if(action==="resend-verification"){
   if(typeof body.email!=="string"||!body.email.includes("@"))return send(res,400,{error:"Invalid email"});
   const r=await upstream(config,"/email-otp/send-verification-otp","POST",{email:body.email,type:"email-verification"},requestOrigin(req));
   if(!r.response.ok)return send(res,r.response.status,{error:r.data.message||r.data.error||"Could not send verification code"});
   return send(res,200,{ok:true});
  }
  if(action==="verify-email"){
   if(typeof body.email!=="string"||!body.email.includes("@")||typeof body.otp!=="string"||!/^\\d{6}$/.test(body.otp))return send(res,400,{error:"Invalid verification code"});
   const r=await upstream(config,"/email-otp/verify-email","POST",{email:body.email,otp:body.otp},requestOrigin(req));
   if(!r.response.ok)return send(res,r.response.status,{error:r.data.message||r.data.error||"Email verification failed"});
   const token=sessionCookie(r.response);if(token)setCookie(res,token);
   const user=r.data.user||r.data.session?.user||null;
   return send(res,200,{ok:true,user,authenticated:!!token});
  }
  if(action==="logout"){let revoked=false;if(session){const r=await upstream(config,"/sign-out","POST",{},requestOrigin(req),session);revoked=r.response.ok}clearCookie(res);return send(res,200,{ok:true,revoked})}
  return send(res,404,{error:"Unknown action"});
 }catch{return send(res,502,{error:"Authentication service unavailable"})}
};
module.exports.parseCookies=parseCookies;
module.exports.sessionCookie=sessionCookie;

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { Readable } from "node:stream";
const require=createRequire(import.meta.url);
process.env.SUPABASE_URL="https://unit-test.supabase.co";
process.env.SUPABASE_PUBLISHABLE_KEY="sb_publishable_unit_test_key";
const configHandler=require("../api/config.js");
const auth=require("../api/auth.js");
const data=require("../api/data.js");
function request(method,query={},headers={},payload){
 const req=Readable.from(payload===undefined?[]:[Buffer.from(JSON.stringify(payload))]);
 req.method=method;req.query=query;req.headers=headers;return req;
}
function response(){
 const headers={};
 return {headers,statusCode:200,body:"",setHeader(k,v){headers[k]=v;},getHeader(k){return headers[k];},end(v=""){this.body=v;}};
}
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json"}});}
const originalFetch=globalThis.fetch;
try {
 {
  const res=response();
  await configHandler(request("GET"),res);
  assert.equal(res.statusCode,200);
  assert.ok(res.body.includes("https://unit-test.supabase.co"));
  assert.ok(res.body.includes("sb_publishable_unit_test_key"));
  assert.ok(res.headers["Content-Type"].includes("application/javascript"));
  assert.equal(res.headers["Cache-Control"],"no-store");
 }
 let calls=[];
 globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({access_token:"access-test-token",refresh_token:"refresh-test-token",expires_in:3600,user:{id:"user-1",email:"test@example.com"}});};
 {
  const res=response();
  await auth(request("POST",{action:"login"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https"}, {email:"test@example.com",password:"long-password"}),res);
  assert.equal(res.statusCode,200);
  const cookies=res.headers["Set-Cookie"];
  assert.equal(cookies.length,2);
  assert.ok(cookies.every(x=>/HttpOnly/.test(x)&&/Secure/.test(x)&&/SameSite=Lax/.test(x)));
  assert.doesNotMatch(res.body,/access-test-token|refresh-test-token/);
 }
 {
  calls=[];
  const res=response();
  await auth(request("POST",{action:"login"},{origin:"https://attacker.example",host:"preview.example","x-forwarded-proto":"https"},{email:"test@example.com",password:"long-password"}),res);
  assert.equal(res.statusCode,403);assert.equal(calls.length,0);
 }
 {
  calls=[];
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({user:{id:"user-2",email:"new@example.com"}});};
  const res=response();
  await auth(request("POST",{action:"signup"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https"},{email:"new@example.com",password:"long-password"}),res);
  assert.equal(res.statusCode,200);
  const pkce=res.headers["Set-Cookie"];
  assert.match(pkce,/zyntra_pkce=.*HttpOnly; Secure; SameSite=Lax; Max-Age=86400/);
  const verifier=decodeURIComponent(pkce.match(/zyntra_pkce=([^;]+)/)[1]);
  const sent=JSON.parse(calls[0].options.body);
  assert.equal(sent.code_challenge,createHash("sha256").update(verifier).digest("base64url"));
  assert.equal(sent.code_challenge_method,"s256");
  const signupUrl=new URL(calls[0].url);
  const callbackUrl=new URL(signupUrl.searchParams.get("redirect_to"));
  assert.equal(callbackUrl.pathname,"/api/auth");
  assert.equal(callbackUrl.searchParams.get("action"),"callback");
 }
 {
  calls=[];
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({access_token:"access-callback",refresh_token:"refresh-callback",expires_in:3600});};
  const verifier="a".repeat(43),res=response();
  await auth(request("GET",{action:"callback",code:"one-time-auth-code"},{cookie:"zyntra_pkce="+verifier}),res);
  assert.equal(res.statusCode,303);assert.equal(res.headers.Location,"/?auth=confirmed");
  const cookies=res.headers["Set-Cookie"];
  assert.equal(cookies.length,3);
  assert.ok(cookies.some(x=>x.startsWith("zyntra_at=")&&/HttpOnly/.test(x)));
  assert.ok(cookies.some(x=>x.startsWith("zyntra_rt=")&&/HttpOnly/.test(x)));
  assert.ok(cookies.some(x=>x.startsWith("zyntra_pkce=")&&/Max-Age=0/.test(x)));
  assert.match(calls[0].url,/grant_type=pkce/);
  assert.deepEqual(JSON.parse(calls[0].options.body),{auth_code:"one-time-auth-code",code_verifier:verifier});
 }
 {
  calls=[];
  let step=0;
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});step++;if(step===1)return json({error:"expired"},401);if(step===2)return json({access_token:"access-rotated",refresh_token:"refresh-rotated",expires_in:3600});return json({id:"user-3",email:"refresh@example.com"});};
  const res=response();
  await auth(request("GET",{action:"session"},{cookie:"zyntra_at=expired; zyntra_rt=old-refresh"}),res);
  assert.equal(res.statusCode,200);
  assert.equal(JSON.parse(res.body).user.id,"user-3");
  assert.equal(calls.length,3);
  assert.match(calls[1].url,/grant_type=refresh_token/);
  assert.equal(res.headers["Set-Cookie"].length,2);
 }
 {
  calls=[];
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({profiles:[],listings:[],reports:[]});};
  const res=response();
  await data(request("POST",{rpc:"moderation_queue"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https",cookie:"zyntra_at=valid-access"},{p_limit:50}),res);
  assert.equal(res.statusCode,200);
  assert.ok(calls[0].url.includes("/rest/v1/rpc/moderation_queue"));
  assert.equal(calls[0].options.headers.Authorization,"Bearer valid-access");
  assert.deepEqual(JSON.parse(calls[0].options.body),{p_limit:50});
  assert.deepEqual(JSON.parse(res.body).data,{profiles:[],listings:[],reports:[]});
 }
 {
  calls=[];
  let step=0;
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});step++;if(step===1)return json({access_token:"access-fresh",refresh_token:"refresh-rotated",expires_in:3600});return json({message:"token rejected"},401);};
  const res=response();
  await data(request("GET",{table:"my_provider_profiles"},{cookie:"zyntra_rt=refresh-original"}),res);
  assert.equal(res.statusCode,401);
  assert.equal(calls.length,2,"a rotated refresh token must not be reused");
  assert.match(calls[0].url,/grant_type=refresh_token/);
  assert.ok(res.headers["Set-Cookie"].every(x=>/Max-Age=0/.test(x)));
 }
 {
  calls=[];
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({ok:true});};
  const res=response();
  await auth(request("POST",{action:"logout"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https",cookie:"zyntra_at=valid-access"}),res);
  assert.equal(res.statusCode,200);
  assert.ok(calls[0].url.includes("/auth/v1/logout"));
  assert.ok(res.headers["Set-Cookie"].every(x=>/Max-Age=0/.test(x)));
 }
 {
  calls=[];
  let step=0;
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});step++;if(step===1)return json({error:"expired"},401);if(step===2)return json({access_token:"access-new",refresh_token:"refresh-new",expires_in:3600});return json({},200);};
  const res=response();
  await auth(request("POST",{action:"logout"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https",cookie:"zyntra_at=expired; zyntra_rt=refresh-old"},{}),res);
  assert.equal(res.statusCode,200);
  assert.equal(calls.length,3);
  assert.match(calls[1].url,/grant_type=refresh_token/);
  assert.match(calls[2].url,/auth\/v1\/logout/);
  assert.equal(JSON.parse(res.body).revoked,true);
  assert.ok(res.headers["Set-Cookie"].every(x=>/Max-Age=0/.test(x)));
 }
 {
  globalThis.fetch=async()=>json({user:null});
  const res=response();
  await auth(request("GET",{action:"session"},{cookie:"zyntra_at=%E0%A4%A"}),res);
  assert.equal(res.statusCode,200);
  assert.equal(JSON.parse(res.body).user,null);
 }
 {
  const res=response();
  await data(request("GET",{table:"my_provider_profiles"},{cookie:"zyntra_at=%E0%A4%A"}),res);
  assert.equal(res.statusCode,401);
 }
} finally { globalThis.fetch=originalFetch; }
console.log("BFF runtime flow tests passed.");

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { Readable } from "node:stream";
const require=createRequire(import.meta.url);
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
  const signupUrl=new URL(calls[0].url);
  const callbackUrl=new URL(signupUrl.searchParams.get("redirect_to"));
  assert.equal(callbackUrl.pathname,"/api/auth");
  assert.equal(callbackUrl.searchParams.get("action"),"callback");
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
  assert.match(calls[0].url,/api\/auth\?action=callback/);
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
  const res=response();
  await data(request("GET",{table:"my_provider_profiles"},{cookie:""}),res);
  assert.equal(res.statusCode,401);
 }
} finally { globalThis.fetch=originalFetch; }
console.log("BFF runtime flow tests passed.");

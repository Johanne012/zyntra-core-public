import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Readable } from "node:stream";
const require=createRequire(import.meta.url);
process.env.NEON_AUTH_BASE_URL="https://auth.example.neon.tech/zyntra/auth";
process.env.NEON_DATA_API_URL="https://data.example.neon.tech/zyntra/rest/v1";
const auth=require("../api/neon-auth.js"),data=require("../api/neon-data.js"),directory=require("../api/directory.js");
function req(method,query={},headers={},payload){const r=Readable.from(payload===undefined?[]:[Buffer.from(JSON.stringify(payload))]);r.method=method;r.query=query;r.headers=headers;return r}
function res(){const headers={};return {headers,statusCode:200,body:"",setHeader(k,v){headers[k]=v},getHeader(k){return headers[k]},end(v=""){this.body=v}}}
function json(value,status=200,headers={}){return new Response(JSON.stringify(value),{status,headers})}
const originalFetch=globalThis.fetch;
try{
 let calls=[];
 globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({user:{id:"user-1",email:"test@example.com"}},200,{"set-cookie":"__Secure-neon-auth.session_token=session%3Aopaque; Path=/; HttpOnly; Secure; SameSite=None"})};
 {
  const out=res();await auth(req("POST",{action:"login"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https"},{email:"test@example.com",password:"strong-password"}),out);
  assert.equal(out.statusCode,200);assert.match(out.headers["Set-Cookie"],/^zyntra_neon_session=session%3Aopaque;/);assert.match(out.headers["Set-Cookie"],/HttpOnly/);assert.match(out.headers["Set-Cookie"],/Secure/);assert.match(out.headers["Set-Cookie"],/SameSite=Lax/);assert.doesNotMatch(out.body,/session%3Aopaque/);
  assert.match(calls[0].url,/\/sign-in\/email$/);assert.equal(calls[0].options.headers.Origin,"https://preview.example");
 }
 {
  calls=[];const out=res();await auth(req("POST",{action:"login"},{origin:"https://attacker.example",host:"preview.example","x-forwarded-proto":"https"},{email:"x@example.com",password:"strong-password"}),out);
  assert.equal(out.statusCode,403);assert.equal(calls.length,0);
 }
 {
  calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({session:{id:"s1"},user:{id:"user-2",email:"signed@example.com"}})};
  const out=res();await auth(req("GET",{action:"session"},{host:"preview.example","x-forwarded-proto":"https",cookie:"zyntra_neon_session=session%3Aopaque"}),out);
  assert.equal(out.statusCode,200);assert.equal(JSON.parse(out.body).user.id,"user-2");assert.equal(calls[0].options.headers.Cookie,"__Secure-neon-auth.session_token=session%3Aopaque");
 }
 {
  calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});if(String(url).includes("/get-session"))return json({session:{user:{id:"u1"}}},200,{"set-auth-jwt":"signed.jwt.token"});return json([{id:"p1"}])};
  const out=res();await data(req("GET",{table:"my_provider_profiles",select:"id,display_name",limit:"10"},{host:"preview.example","x-forwarded-proto":"https",cookie:"zyntra_neon_session=session123"}),out);
  assert.equal(out.statusCode,200);assert.deepEqual(JSON.parse(out.body).data,[{id:"p1"}]);assert.equal(calls.length,2);assert.equal(calls[1].options.headers.Authorization,"Bearer signed.jwt.token");assert.match(calls[1].url,/my_provider_profiles\?select=id%2Cdisplay_name&limit=10/);
 }
 {
  calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({session:{user:{id:"u1"}}},200,{"set-auth-jwt":"jwt"})};
  const out=res();await data(req("POST",{table:"unauthorized_table"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https",cookie:"zyntra_neon_session=s"},{x:1}),out);
  assert.equal(out.statusCode,404);assert.equal(calls.length,1);
 }
 {
  calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});if(String(url).includes("/token/anonymous"))return json({token:"anonymous.jwt"});return json([{id:"category-1"}])};
  const out=res();await directory(req("GET",{table:"directory_categories",select:"id,slug",order:"display_order.asc"},{host:"preview.example","x-forwarded-proto":"https"}),out);
  assert.equal(out.statusCode,200);assert.deepEqual(JSON.parse(out.body),[{id:"category-1"}]);assert.equal(calls.length,2);assert.equal(calls[1].options.headers.Authorization,"Bearer anonymous.jwt");
 }
 {
  calls=[];globalThis.fetch=async()=>json({token:"anon"});
  const out=res();await directory(req("GET",{table:"directory_categories",select:"*",foo:"bar"},{host:"preview.example","x-forwarded-proto":"https"}),out);
  assert.equal(out.statusCode,400);
 }
 {
  calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({user:{id:"verified-user",email:"verify@example.com"}},200,{"set-cookie":"__Secure-neon-auth.session_token=verified%3Aopaque; Path=/; HttpOnly; Secure; SameSite=None"})};
  const out=res();await auth(req("POST",{action:"verify-email"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https"},{email:"verify@example.com",otp:"123456"}),out);
  assert.equal(out.statusCode,200);assert.match(calls[0].url,/\/email-otp\/verify-email$/);assert.match(out.headers["Set-Cookie"],/^zyntra_neon_session=/);assert.equal(JSON.parse(out.body).user.id,"verified-user");
 }
 {
  calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({ok:true})};
  const out=res();await auth(req("POST",{action:"verify-email"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https"},{email:"verify@example.com",otp:"12345"}),out);
  assert.equal(out.statusCode,400);assert.equal(calls.length,0);
 }
 {
  calls=[];globalThis.fetch=async(url,options)=>{calls.push({url:String(url),options});return json({ok:true})};
  const out=res();await auth(req("POST",{action:"resend-verification"},{origin:"https://preview.example",host:"preview.example","x-forwarded-proto":"https"},{email:"verify@example.com"}),out);
  assert.equal(out.statusCode,200);assert.match(calls[0].url,/\/email-otp\/send-verification-otp$/);assert.equal(JSON.parse(calls[0].options.body).type,"email-verification");
 }
}finally{globalThis.fetch=originalFetch}
console.log("Neon BFF runtime tests passed.");

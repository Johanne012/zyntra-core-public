import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require=createRequire(import.meta.url);
const health=require("../api/health.js");
const originalFetch=globalThis.fetch;
const originalAuth=process.env.NEON_AUTH_BASE_URL;
const originalData=process.env.NEON_DATA_API_URL;
const req=(method="GET")=>({method,headers:{host:"preview.example","x-forwarded-proto":"https"}});
function res(){return{headers:{},statusCode:200,body:"",setHeader(k,v){this.headers[k]=v},end(v=""){this.body=v}}}
function json(value,status=200){return new Response(JSON.stringify(value),{status})}

test("health endpoint reports readiness without leaking dependencies",async()=>{
  process.env.NEON_AUTH_BASE_URL="https://auth.example.neon.tech/zyntra/auth";
  process.env.NEON_DATA_API_URL="https://data.example.neon.tech/zyntra/rest/v1";
  try{
    let calls=[];
    globalThis.fetch=async(url,options)=>{
      calls.push({url:String(url),options});
      if(String(url).endsWith("/token/anonymous"))return json({token:"anonymous.jwt"});
      return json([{id:"category-1"}]);
    };
    const ok=res();
    await health(req(),ok);
    assert.equal(ok.statusCode,200);
    assert.deepEqual(JSON.parse(ok.body),{status:"ok"});
    assert.equal(ok.headers["Cache-Control"],"no-store");
    assert.equal(calls.length,2);
    assert.match(calls[1].url,/directory_categories\?select=id&limit=1$/);
    assert.equal(calls[1].options.headers.Authorization,"Bearer anonymous.jwt");
    assert.doesNotMatch(ok.body,/neon|database|token|example/i);

    globalThis.fetch=async()=>{throw new Error("private upstream detail")};
    const down=res();
    await health(req(),down);
    assert.equal(down.statusCode,503);
    assert.deepEqual(JSON.parse(down.body),{status:"not_ready"});
    assert.doesNotMatch(down.body,/private upstream detail/);

    const method=res();
    await health(req("POST"),method);
    assert.equal(method.statusCode,405);
    assert.deepEqual(JSON.parse(method.body),{status:"method_not_allowed"});
  }finally{
    globalThis.fetch=originalFetch;
    if(originalAuth===undefined)delete process.env.NEON_AUTH_BASE_URL;else process.env.NEON_AUTH_BASE_URL=originalAuth;
    if(originalData===undefined)delete process.env.NEON_DATA_API_URL;else process.env.NEON_DATA_API_URL=originalData;
  }
});

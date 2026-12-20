import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Readable } from "node:stream";
const require=createRequire(import.meta.url);
const handlers=[require("../api/auth.js"),require("../api/data.js"),require("../api/config.js")];
for(const handler of handlers){
 const req=Readable.from([]);req.method="GET";req.query={};req.headers={};
 const headers={};const res={statusCode:200,setHeader(k,v){headers[k]=v},end(v=""){this.body=v}};
 await handler(req,res);
 assert.equal(res.statusCode,410);
 assert.equal(headers["Cache-Control"],"no-store");
 assert.match(res.body,/disabled|Object\.freeze/);
}
console.log("Legacy Supabase API routes are disabled.");

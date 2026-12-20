"use strict";
function parseEndpoint(value,label,path){
 if(typeof value!=="string"||!value.trim())throw new Error(label+" is required");
 let u;try{u=new URL(value)}catch{throw new Error(label+" must be a valid URL")}
 if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash)throw new Error(label+" must be HTTPS without credentials, query, or fragment");
 if(u.pathname.replace(/\/+$/,"")!==path)throw new Error(label+" has an unexpected path");
 return u.toString().replace(/\/+$/,"");
}
function getNeonConfig(env=process.env){
 return Object.freeze({authBaseUrl:parseEndpoint(env.NEON_AUTH_BASE_URL,"NEON_AUTH_BASE_URL","/zyntra/auth"),dataApiUrl:parseEndpoint(env.NEON_DATA_API_URL,"NEON_DATA_API_URL","/zyntra/rest/v1")});
}
function requestOrigin(req){
 const host=req.headers.host,proto=String(req.headers["x-forwarded-proto"]||"https").split(",")[0].trim();
 if(!host||!/^[a-z0-9.-]+(?::\d{1,5})?$/i.test(host)||!["https","http"].includes(proto))throw new Error("Invalid request host");
 return proto+"://"+host;
}
function sameOrigin(req){try{return typeof req.headers.origin==="string"&&req.headers.origin===requestOrigin(req)}catch{return false}}
module.exports={getNeonConfig,parseEndpoint,requestOrigin,sameOrigin};

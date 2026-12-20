"use strict";
const {getNeonConfig,requestOrigin}=require("../neon-config.js");
const {anonymousToken}=require("./directory.js");

function send(res,status,body){
  res.statusCode=status;
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  res.end(JSON.stringify(body));
}

module.exports=async function handler(req,res){
  if(req.method!=="GET")return send(res,405,{status:"method_not_allowed"});
  let config,origin;
  try{
    config=getNeonConfig();
    origin=requestOrigin(req);
  }catch{
    return send(res,503,{status:"not_ready"});
  }
  try{
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),4000);
    try{
      const token=await anonymousToken(config,origin,controller.signal);
      const response=await fetch(config.dataApiUrl+"/directory_categories?select=id&limit=1",{
        headers:{Authorization:"Bearer "+token,Accept:"application/json"},
        signal:controller.signal
      });
      if(!response.ok)return send(res,503,{status:"not_ready"});
      const data=await response.json();
      if(!Array.isArray(data))return send(res,503,{status:"not_ready"});
      return send(res,200,{status:"ok"});
    }finally{
      clearTimeout(timeout);
    }
  }catch{
    return send(res,503,{status:"not_ready"});
  }
};

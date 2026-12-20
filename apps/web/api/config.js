"use strict";
module.exports=function handler(req,res){
 res.statusCode=410;
 res.setHeader("Content-Type","application/javascript; charset=utf-8");
 res.setHeader("Cache-Control","no-store");
 res.end("window.ZYNTRA_CONFIG = Object.freeze({});");
};

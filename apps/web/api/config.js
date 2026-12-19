"use strict";
const { getSupabaseConfig } = require("../config.js");

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end("/* Method not allowed */");
    return;
  }
  let config;
  try { config = getSupabaseConfig(); }
  catch {
    res.statusCode = 503;
    res.end("window.ZYNTRA_CONFIG = Object.freeze({});");
    return;
  }
  res.statusCode = 200;
  res.end("window.ZYNTRA_CONFIG = Object.freeze(" + JSON.stringify(config) + ");");
};

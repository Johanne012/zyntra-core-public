"use strict";

function parseHttpsUrl(value, label, expectedPath) {
  if (typeof value !== "string" || !value.trim()) throw new Error(label + " is required");
  let parsed;
  try { parsed = new URL(value); } catch { throw new Error(label + " must be a valid URL"); }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error(label + " must be an HTTPS URL without credentials, query, or fragment");
  }
  if (parsed.pathname.replace(/\/+$/, "") !== expectedPath) {
    throw new Error(label + " has an unexpected path");
  }
  return parsed.toString().replace(/\/+$/, "");
}

function getNeonConfig(env = process.env) {
  const authBaseUrl = parseHttpsUrl(env.NEON_AUTH_BASE_URL, "NEON_AUTH_BASE_URL", "/zyntra/auth");
  const dataApiUrl = parseHttpsUrl(env.NEON_DATA_API_URL, "NEON_DATA_API_URL", "/zyntra/rest/v1");
  return Object.freeze({ authBaseUrl, dataApiUrl });
}

module.exports = { getNeonConfig, parseHttpsUrl };

"use strict";
import test from "node:test";
import assert from "node:assert/strict";
import config from "../neon-config.js";
const { getNeonConfig, parseHttpsUrl } = config;

const valid = {
  NEON_AUTH_BASE_URL: "https://auth.example.neon.tech/zyntra/auth",
  NEON_DATA_API_URL: "https://data.example.neon.tech/zyntra/rest/v1"
};

test("accepts the dedicated Neon Auth and Data API endpoints", () => {
  const config = getNeonConfig(valid);
  assert.equal(config.authBaseUrl, valid.NEON_AUTH_BASE_URL);
  assert.equal(config.dataApiUrl, valid.NEON_DATA_API_URL);
  assert.equal(Object.isFrozen(config), true);
});

test("rejects missing Neon endpoint configuration", () => {
  assert.throws(() => getNeonConfig({}), /NEON_AUTH_BASE_URL is required/);
  assert.throws(() => getNeonConfig({ ...valid, NEON_DATA_API_URL: "" }), /NEON_DATA_API_URL is required/);
});

test("rejects non-HTTPS endpoints", () => {
  assert.throws(() => parseHttpsUrl("http://auth.example.neon.tech/zyntra/auth", "AUTH", "/zyntra/auth"), /HTTPS/);
});

test("rejects credentials, query strings, and fragments", () => {
  for (const url of [
    "https://user:pass@auth.example.neon.tech/zyntra/auth",
    "https://auth.example.neon.tech/zyntra/auth?token=secret",
    "https://auth.example.neon.tech/zyntra/auth#fragment"
  ]) {
    assert.throws(() => parseHttpsUrl(url, "AUTH", "/zyntra/auth"), /HTTPS URL/);
  }
});

test("rejects a wrong database or service path", () => {
  assert.throws(() => parseHttpsUrl("https://auth.example.neon.tech/other/auth", "AUTH", "/zyntra/auth"), /unexpected path/);
  assert.throws(() => parseHttpsUrl("https://data.example.neon.tech/zyntra/rest", "DATA", "/zyntra/rest/v1"), /unexpected path/);
});

test("rejects malformed URLs", () => {
  assert.throws(() => parseHttpsUrl("not a url", "AUTH", "/zyntra/auth"), /valid URL/);
});

import assert from "node:assert/strict";

const authBase = process.env.NEON_AUTH_BASE_URL;
const dataApi = process.env.NEON_DATA_API_URL;
const origin = process.env.NEON_TEST_ORIGIN;
for (const [name, value] of [["NEON_AUTH_BASE_URL", authBase], ["NEON_DATA_API_URL", dataApi], ["NEON_TEST_ORIGIN", origin]]) {
  assert.ok(value, name + " is required");
}
const auth = new URL(authBase);
const api = new URL(dataApi);
assert.equal(auth.protocol, "https:");
assert.equal(api.protocol, "https:");
assert.equal(auth.pathname, "/zyntra/auth");
assert.equal(api.pathname, "/zyntra/rest/v1");

const tokenResponse = await fetch(authBase + "/token/anonymous", {
  headers: { Origin: origin, Accept: "application/json" },
  redirect: "manual"
});
assert.equal(tokenResponse.status, 200, "Neon anonymous token endpoint must return HTTP 200");
let token = tokenResponse.headers.get("set-auth-jwt");
if (!token) {
  const body = await tokenResponse.json();
  token = body.token || body.access_token || body.data?.token || body.data?.access_token;
}
assert.equal(typeof token, "string", "Neon anonymous JWT must be present");
assert.ok(token.length > 100 && token.length < 8192, "Neon anonymous JWT length must be plausible");

for (const table of ["directory_categories", "directory_listings"]) {
  const response = await fetch(dataApi + "/" + table + "?select=*&limit=1", {
    headers: { Origin: origin, Authorization: "Bearer " + token, Accept: "application/json" }
  });
  assert.equal(response.status, 200, "Anonymous Data API read failed for " + table + ": HTTP " + response.status);
  const rows = await response.json();
  assert.ok(Array.isArray(rows), "Anonymous Data API response must be an array for " + table);
  process.stdout.write(table + ": HTTP 200; rows=" + rows.length + "\\n");
}
process.stdout.write("Neon live anonymous Auth + Data API smoke test passed.\n");

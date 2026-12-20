import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const read = (name) => readFileSync(resolve(here, "..", name), "utf8");
const html = read("index.html");
const app = read("app.js");
const moderationHtml = read("moderation.html");
const moderation = read("moderation.js");
const css = read("styles.css");

test("public directory has labeled controls and a skip-navigation target", () => {
  assert.match(html, /<a class="skip-link" href="#main-content">/);
  assert.match(html, /<main id="main-content" tabindex="-1">/);
  assert.match(html, /<html lang="ar" dir="rtl">/);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  assert.equal(ids.size, [...html.matchAll(/\bid="([^"]+)"/g)].length, "static element IDs must be unique");
  for (const [, target] of html.matchAll(/<label\s+for="([^"]+)"/g)) {
    assert.ok(ids.has(target), "label target must exist: " + target);
  }
  assert.match(html, /id="search-input"/);
  assert.match(html, /id="category-filter"/);
  assert.match(html, /id="country-filter"/);
  assert.match(html, /id="status-message"[^>]*aria-live="polite"/);
});

test("generated report controls have explicit accessible label associations", () => {
  assert.match(app, /reason\.id="report-reason-"/);
  assert.match(app, /reasonLabel\.htmlFor=reason\.id/);
  assert.match(app, /details\.id="report-details-"/);
  assert.match(app, /detailLabel\.htmlFor=details\.id/);
  assert.match(app, /reportStatus\.setAttribute\("aria-live","polite"\)/);
});

test("moderation page exposes skip navigation and dynamic controls have names", () => {
  assert.match(moderationHtml, /href="#main-content"/);
  assert.match(moderationHtml, /id="main-content"[^>]*tabindex="-1"/);
  assert.match(moderation, /n\.setAttribute\("aria-label",t\("note"\)\)/);
});

test("styles provide visible keyboard focus, reduced-motion support and compact mobile navigation", () => {
  assert.match(css, /:focus-visible\{outline:var\(--focus-ring\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /max-width:380px/);
  assert.match(css, /\.skip-link:focus/);
});

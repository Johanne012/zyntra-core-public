import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => readFileSync(resolve(root, name), "utf8");
const html = read("index.html");
const moderationHtml = read("moderation.html");
const app = read("app.js");
const moderation = read("moderation.js");
const css = read("styles.css");

function ids(source) {
  return [...source.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
}

function assertLabelTargets(source, name) {
  const allIds = ids(source);
  const duplicates = allIds.filter((id, i) => allIds.indexOf(id) !== i);
  assert.deepEqual(duplicates, [], name + " must not contain duplicate IDs");
  for (const [, target] of source.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["'][^>]*>/gi)) {
    assert.ok(allIds.includes(target), name + " label target is missing: " + target);
  }
}

test("directory page has a valid skip link and main landmark", () => {
  assert.match(html, /<a[^>]+class=["']skip-link["'][^>]+href=["']#main-content["']/i);
  assert.match(html, /<main[^>]+id=["']main-content["'][^>]*tabindex=["']-1["']/i);
});

test("moderation page has a valid skip link and main landmark", () => {
  assert.match(moderationHtml, /<a[^>]+class=["']skip-link["'][^>]+href=["']#main-content["']/i);
  assert.match(moderationHtml, /<main[^>]+id=["']main-content["']/i);
});

test("all static label references resolve to unique control IDs", () => {
  assertLabelTargets(html, "directory page");
  assertLabelTargets(moderationHtml, "moderation page");
});

test("dynamic listing report controls have explicit label associations and live feedback", () => {
  assert.match(app, /reasonLabel\.htmlFor=reason\.id/);
  assert.match(app, /detailsLabel\.htmlFor=details\.id|detailLabel\.htmlFor=details\.id/);
  assert.match(app, /reportStatus\.setAttribute\(["']aria-live["'],["']polite["']\)/);
  assert.match(app, /reportStatus\.setAttribute\(["']aria-atomic["'],["']true["']\)/);
});

test("moderation note controls have accessible names", () => {
  assert.match(moderation, /n\.setAttribute\(["']aria-label["'],t\(["']note["']\)\)/);
});

test("focus visibility, skip link visibility, and reduced motion are defined", () => {
  assert.match(css, /:focus-visible\s*\{/);
  assert.match(css, /\.skip-link:focus\s*\{/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

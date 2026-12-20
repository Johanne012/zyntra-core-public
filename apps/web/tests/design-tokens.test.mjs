import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, "../styles.css"), "utf8");

test("directory design tokens are centralized and consumed", () => {
  for (const token of [
    "--color-ink", "--color-lime", "--color-text", "--color-muted",
    "--color-surface", "--color-canvas", "--color-border",
    "--radius-control", "--radius-card", "--radius-panel", "--focus-ring"
  ]) {
    assert.match(css, new RegExp(token + ":"));
  }
  assert.match(css, /background:var\(--color-canvas\)/);
  assert.match(css, /background:var\(--color-ink\)/);
  assert.match(css, /outline:var\(--focus-ring\)/);
  assert.match(css, /border-radius:var\(--radius-control\)/);
});

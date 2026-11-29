import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const root = process.cwd();
const round = Number(process.env.REVIEW_ROUND || 1);
const output = join(root, "review", `round-${round}`);
const port = Number(process.env.REVIEW_PORT || 3100);
const base = `http://127.0.0.1:${port}/lab/`;

function reviewViewports() {
  if (process.env.REVIEW_VIEWPORTS) {
    return process.env.REVIEW_VIEWPORTS.split(",").map((value) => {
      const match = /^([1-9]\d*)x([1-9]\d*)$/.exec(value.trim());
      assert.ok(match, `Invalid review viewport "${value}". Use widthxheight, such as 1280x720.`);
      return { width: Number(match[1]), height: Number(match[2]) };
    });
  }
  if (process.env.REVIEW_WIDTHS) {
    const widths = process.env.REVIEW_WIDTHS.split(",").map(Number).filter((width) => Number.isInteger(width) && width > 0);
    assert.ok(widths.length, "REVIEW_WIDTHS must contain at least one valid width.");
    return widths.map((width) => ({ width, height: width <= 768 ? 844 : 900 }));
  }
  return [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 1366, height: 768 }];
}

async function checkHome(page, { width, height }) {
  const size = `${width}x${height}`;
  const workbench = page.getByRole("region", { name: "Working stack", exact: true });
  const log = workbench.getByRole("log");
  assert.ok(await log.evaluate((element) => element.scrollHeight <= element.clientHeight), `AgriNexus results are clipped at ${size}`);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `Home overflows at ${size}`);

  if (width >= 1000) {
    const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
    const panel = await workbench.boundingBox();
    const input = await workbench.getByRole("textbox").boundingBox();
    assert.ok(heading && panel && input, `Home heading or terminal is missing at ${size}`);
    assert.ok(panel.x >= heading.x + heading.width,
      `Terminal must sit to the right of the Home heading at ${size}`);
    if (height >= 600) {
      assert.ok(panel.y >= heading.y, `Terminal sits too high at ${size}`);
      assert.ok(input.y + input.height <= height, `Terminal input falls below the first viewport at ${size}`);
    }
  }
}

async function waitForServer(url) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Server did not become ready at ${url}`);
}

async function main() {
  const viewports = reviewViewports();
  await mkdir(output, { recursive: true });
  const server = spawn(process.execPath, ["scripts/static-server.mjs", "--port", String(port)], { cwd: root, stdio: "inherit" });
  let browser;
  try {
    await waitForServer(base);
    browser = await chromium.launch({ channel: "chromium", headless: true });
    for (const viewport of viewports) {
      const { width, height } = viewport;
      for (const view of (process.env.REVIEW_VIEWS || "home,projects,about,contact").split(",")) {
        const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
        await page.goto(view === "home" ? base : `${base}?view=${view}`);
        await page.getByRole("button", { name: "Start", exact: true }).click();
        await page.getByRole("navigation", { name: "Primary navigation" }).waitFor();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(2200);
        const suffix = process.env.REVIEW_VIEWPORTS ? `${width}x${height}` : width;
        await page.screenshot({ path: join(output, `${view}-${suffix}.png`), fullPage: false });
        if (view === "home") {
          await page.evaluate(() => document.fonts.ready);
          await checkHome(page, viewport);
        }
        await page.close();
      }
    }
    const notes = join(output, "notes.md");
    if (!existsSync(notes)) await writeFile(notes, `# Review round ${round}\n\n- Lighting: pending critique.\n- Atmosphere: pending critique.\n- Materials: pending critique.\n- Composition: pending critique.\n- Typography/UI: pending critique.\n\nLargest gap to fix next: pending.\n`);
  } finally {
    await browser?.close();
    server.kill("SIGTERM");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

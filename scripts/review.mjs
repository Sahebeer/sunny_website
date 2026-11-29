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
const widths = (process.env.REVIEW_WIDTHS || "1440,390").split(",").map(Number).filter((width) => Number.isFinite(width) && width > 0);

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
  await mkdir(output, { recursive: true });
  const server = spawn(process.execPath, ["scripts/static-server.mjs", "--port", String(port)], { cwd: root, stdio: "inherit" });
  let browser;
  try {
    await waitForServer(base);
    browser = await chromium.launch({ channel: "chromium", headless: true });
    for (const width of widths) {
      for (const view of (process.env.REVIEW_VIEWS || "home,projects,about,contact").split(",")) {
        const page = await browser.newPage({ viewport: { width, height: width <= 768 ? 844 : 900 }, deviceScaleFactor: 1 });
        await page.goto(view === "home" ? base : `${base}?view=${view}`);
        await page.getByRole("button", { name: "Start", exact: true }).click();
        await page.getByRole("navigation", { name: "Primary navigation" }).waitFor();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(2200);
        await page.screenshot({ path: join(output, `${view}-${width}.png`), fullPage: false });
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

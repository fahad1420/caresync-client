import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
const password = "Test" + crypto.randomUUID();
Object.assign(process.env, {
  WEB: "http://localhost:3000",
  API: "http://localhost:4000",
  PORT: "4000",
  JWT_SECRET: crypto.randomUUID(),
  DEMO_PASSWORD: password,
  ADMIN_PASSWORD: password,
});
const { server, cluster } = await import("../caresync-server/dist/demo.js");
const { client } = await import("../caresync-server/dist/db.js");
const next = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3000"],
  { stdio: ["ignore", "pipe", "inherit"] },
);
let browser;
try {
  await once(next.stdout, "data");
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const p = await browser.newPage();
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const width of [375, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/doctors",
      "/login",
      "/register",
      "/ai-assistant",
      "/departments",
      "/clinics",
      "/how-it-works",
      "/about",
    ]) {
      await p.goto(process.env.WEB + path);
      if (["/", "/doctors"].includes(path))
        await p
          .getByText("View availability", { exact: false })
          .first()
          .waitFor();
      if (path === "/" && [375, 1440].includes(width))
        await p.screenshot({ path: "screenshots/home-" + width + ".png" });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + width,
      );
    }
    console.log("viewport passed", width);
  }
  await p.goto(process.env.WEB + "/login");
  await p.waitForTimeout(400);
  await p.getByLabel("Toggle theme").click();
  await p.getByLabel("Email").fill("patient@caresync.com");
  await p.getByLabel("Password").fill(password);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForURL("**/dashboard/patient");
  await p.reload();
  await p.getByText("Welcome, Demo Patient").waitFor();
  assert.ok(
    await p.evaluate(() => document.documentElement.classList.contains("dark")),
  );
  await p.goto(process.env.WEB + "/doctors");
  await p.getByText("View availability", { exact: false }).first().click();
  await p.getByText("Online ·", { exact: false }).first().click();
  await p.getByText("Review consultation").waitFor();
  assert.deepEqual(errors, []);
  console.log("session and theme passed");
} finally {
  await browser?.close();
  next.kill();
  server.close();
  await client.close();
  await cluster.stop();
}

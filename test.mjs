import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
const password = "Test" + crypto.randomUUID();
Object.assign(process.env, {
  CARESYNC_TEST: "1",
  WEB: "http://localhost:3310",
  API: "http://localhost:4410",
  PORT: "4410",
  JWT_SECRET: crypto.randomUUID(),
  DEMO_PASSWORD: password,
  ADMIN_PASSWORD: password,
});
const { server, cluster } = await import("../caresync-server/dist/demo.js");
const { client } = await import("../caresync-server/dist/db.js");
const next = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3310"],
  { stdio: ["ignore", "pipe", "inherit"] },
);
let browser;
try {
  await once(next.stdout, "data");
  browser = await chromium.launch({
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  if (process.env.REVIEW_ONLY) {
    await (await import("./review.mjs")).review(browser, password, client);
  } else {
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
        if (
          process.env.CAPTURE_SCREENSHOTS &&
          path === "/" &&
          [375, 1440].includes(width)
        )
          await p.screenshot({ path: "screenshots/home-" + width + ".png" });
        if (path === "/doctors") {
          assert.equal(
            await p
              .getByText("Search and filters", { exact: true })
              .filter({ visible: true })
              .count(),
            width < 768 ? 1 : 0,
          );
          assert.equal(
            await p.getByRole("button", { name: "Apply filters" }).count(),
            width < 768 ? 0 : 1,
          );
        }
        if (width === 375 && path === "/doctors") {
          await p.getByRole("button", { name: "Search and filters" }).click();
          await p.getByRole("dialog").getByLabel("City").fill("Dhaka");
          await p.getByRole("dialog").getByText("Apply filters").click();
          await p.waitForURL(/city=Dhaka/);
          await p
            .getByText("View availability", { exact: false })
            .first()
            .waitFor();
        }
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          path + width,
        );
      }
      console.log("viewport passed", width);
    }
    await p.goto(process.env.WEB + "/doctors");
    await p.getByText("View availability", { exact: false }).first().click();
    await p.locator('a[href^="/booking/"]').first().click();
    const booking = p.url();
    await p.getByText("Sign in to continue", { exact: false }).click();
    await p.waitForURL("**/login?**");
    await p.waitForTimeout(400);
    await p.getByLabel("Toggle theme").click();
    await p.getByLabel("Email").fill("patient@caresync.com");
    await p.getByLabel("Password").fill(password);
    await p.getByRole("button", { name: "Sign in" }).click();
    await p.waitForURL(booking);
    await p.getByText("Review consultation").waitFor();
    await p.goto(process.env.WEB + "/dashboard/patient");
    await p.reload();
    await p.getByText("Welcome, Demo Patient").waitFor();
    assert.ok(
      await p.evaluate(() =>
        document.documentElement.classList.contains("dark"),
      ),
    );
    await p.goto(process.env.WEB + "/doctors");
    await p.getByText("View availability", { exact: false }).first().click();
    await p.getByRole("button", { name: "In person", exact: true }).click();
    await p.locator('a[href^="/booking/"]').first().waitFor();
    assert.equal(
      await p
        .locator('a[href^="/booking/"]')
        .filter({ hasText: "Online" })
        .count(),
      0,
    );
    await p.getByRole("button", { name: "Online", exact: true }).click();
    await p
      .getByRole("button", { name: "Save specialist", exact: true })
      .click();
    await p.getByRole("dialog").getByText("Continue").click();
    await p
      .getByRole("button", { name: "Remove favorite", exact: true })
      .waitFor();
    const profile = p.url();
    await p.goto(process.env.WEB + "/dashboard/patient");
    await p.reload();
    assert.equal(
      await p
        .getByText("View availability", { exact: false })
        .first()
        .getAttribute("href", { timeout: 8000 }),
      new URL(profile).pathname,
    );
    await p
      .getByRole("button", { name: "Remove favorite", exact: true })
      .click();
    await p.getByRole("dialog").getByText("Continue").click();
    await p.getByText("No saved specialists yet").waitFor();
    await p.reload();
    await p.getByText("No saved specialists yet").waitFor();
    console.log("PASS saved doctor survives refresh and removal persists");
    await p.goto(profile);
    await p.getByText("Online ·", { exact: false }).first().click();
    await p.getByText("Review consultation").waitFor();
    // Verify that browser return paths cannot settle or cancel an unpaid hold.
    const hold = await p.request.post(process.env.WEB + "/api/appointments", {
      headers: { origin: process.env.WEB },
      data: { slot: new URL(p.url()).pathname.split("/").pop() },
    });
    assert.equal(hold.status(), 200);
    const { id } = await hold.json();
    await p.goto(process.env.WEB + "/payment/success?booking=" + id);
    await p.getByText("Awaiting payment verification").waitFor();
    assert.equal(await p.getByText("Download receipt").count(), 0);
    await p.goto(process.env.WEB + "/payment/cancel?booking=" + id);
    await p.getByText("Cancel reservation", { exact: true }).click();
    await p.getByRole("dialog").getByText("Continue", { exact: true }).click();
    await p.getByText("Your reservation was cancelled.").waitFor();
    console.log(
      "PASS Stripe return cannot verify payment, explicit cancellation releases reservation",
    );
    await (
      await import("./video-test.mjs")
    ).videoTest(browser, p, password, client);
    assert.deepEqual(errors, []);
    console.log("session and theme passed");
  }
} finally {
  await browser?.close();
  next.kill();
  server.close();
  await client.close();
  await cluster.stop();
}

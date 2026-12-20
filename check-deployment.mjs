import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = new URL(process.argv[2]);
assert.equal(base.protocol, "https:");
assert.equal(base.origin, process.argv[2]);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const page = await browser.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.name));
  const health = await page.request.get(base.origin + "/api/health", {
    timeout: 90000,
  });
  assert.equal(health.status(), 200);
  assert.equal((await health.json()).ok, true);
  const catalog = await page.request.get(base.origin + "/api/doctors?limit=1");
  assert.equal(catalog.status(), 200);
  assert.ok((await catalog.json()).items.length);
  for (const path of ["appointments", "admin/overview", "slots"])
    assert.equal(
      (await page.request.get(base.origin + "/api/" + path)).status(),
      401,
    );
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/login",
      "/register",
      "/clinics",
      "/departments",
      "/doctors",
      "/contact",
      "/ai-assistant",
      "/how-it-works",
      "/about",
      "/dashboard/patient",
      "/dashboard/operator",
      "/dashboard/admin",
    ]) {
      const response = await page.goto(base.origin + path, {
        waitUntil: "domcontentloaded",
      });
      assert.equal(response.status(), 200, path);
      if (path.startsWith("/dashboard"))
        await page.getByText("Sign in to continue", { exact: false }).waitFor();
      if (path === "/doctors")
        await page
          .getByText("View availability", { exact: false })
          .first()
          .waitFor();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " " + width,
      );
    }
    console.log("PASS public and signed-out routes", width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

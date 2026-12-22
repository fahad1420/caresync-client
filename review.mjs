import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";

export async function review(browser, password, client) {
  const origin = process.env.WEB;
  const problems = new Set(),
    links = new Set();
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(9000);
  // External maps are outside this isolated functional test.
  await page.route("https://www.openstreetmap.org/**", (route) =>
    route.fulfill({ status: 200, body: "" }),
  );
  let route = "";
  page.on("pageerror", () => problems.add(route + " page error"));
  page.on("console", (m) => {
    if (
      m.type() === "error" &&
      route !== "/missing" &&
      !m.text().includes("401")
    )
      problems.add(route + " " + m.text().slice(0, 95));
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && ![401, 404].includes(r.status()))
      problems.add(route + " HTTP " + r.status());
  });
  async function inspect(path, ready) {
    route = path;
    const response = await page.goto(origin + path, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(response.status(), path === "/missing" ? 404 : 200, path);
    if (ready)
      await page
        .locator("main")
        .getByText(ready, { exact: false })
        .first()
        .waitFor();
    await page.locator("main").waitFor();
    await page.waitForLoadState("load");
    await page.waitForTimeout(350);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode().catch(() => {});
        }),
      );
    });
    if (
      await page.evaluate(() =>
        Array.from(document.images).some((i) => !i.naturalWidth),
      )
    )
      problems.add(path + " image");
    for (const link of await page
      .locator("a[href]:not([href^='#'])")
      .evaluateAll((as) => as.map((a) => a.href)))
      if (link.startsWith(locationRoot())) links.add(link.split("#")[0]);
    for (const theme of ["light", "dark"]) {
      await page.evaluate(
        (t) => document.documentElement.classList.toggle("dark", t === "dark"),
        theme,
      );
      for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            ),
        );
        if (
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          problems.add(path + " overflow " + width);
        if (path === "/") {
          const separated = await page.evaluate(() => {
            const photo = document.querySelector(".hero img").getBoundingClientRect();
            return [...document.querySelectorAll(".hero form, .hero form button, .hero input")].every(el => {
              const box = el.getBoundingClientRect();
              return box.right <= photo.left || box.bottom <= photo.top;
            });
          });
          if (!separated) problems.add("Hero search overlaps image at " + width);
        }
      }
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      for (const v of result.violations)
        problems.add(
          path + " " + theme + " " + v.id + " " + v.nodes[0].target.join(" "),
        );
    }
    if (process.env.UI_CAPTURE)
      await page.screenshot({
        path: "review-output/" + path.replaceAll("/", "-") + ".png",
      });
  }
  function locationRoot() {
    return origin + "/";
  }
  try {
    for (const path of [
      "/",
      "/doctors",
      "/login",
      "/register",
      "/departments",
      "/clinics",
      "/how-it-works",
      "/ai-assistant",
      "/about",
      "/payment/success",
      "/payment/fail",
      "/payment/cancel",
      "/missing",
      "/contact",
    ])
      await inspect(
        path,
        path === "/" || path === "/doctors" ? "View availability" : null,
      );
    await page.locator("input[name=name]").fill("Demo Tester");
    await page.locator("input[name=email]").fill("support-test@example.org");
    await page.locator("input[name=subject]").fill("Synthetic support check");
    await page.locator("textarea[name=message]").fill("Testing a demo visit");
    await page.getByText("Send ticket").click();
    await page.getByText("Ticket saved").waitFor();
    assert.equal(
      await client
        .db()
        .collection("supportTickets")
        .countDocuments({ subject: "Synthetic support check" }),
      1,
    );
    const d = await client.db().collection("doctors").findOne({ active: true });
    const s = await client.db().collection("slots").findOne({ doctor: d.id });
    await inspect("/doctors/" + d.id, "Available consultations");
    for (const [name, role, ready] of [
      ["patient", "patient", "Saved specialists"],
      ["doctor", "operator", "Add availability"],
      ["admin", "admin", "Doctor applications"],
    ]) {
      await ctx.clearCookies();
      const login = await page.request.post(origin + "/api/auth/login", {
        headers: { origin },
        data: { email: name + "@caresync.com", password },
      });
      assert.equal(login.status(), 200);
      await inspect("/dashboard/" + role, ready);
      await page.reload();
      await page.getByText(ready).first().waitFor();
      if (role === "patient") {
        // Exercise the anonymized Google display name without touching account data.
        const pattern = "**/api/me?optional=1";
        await page.route(pattern, async route => {
          const response = await route.fetch();
          const user = await response.json();
          await route.fulfill({ response, json: { ...user, name: "Demo patient abc123" } });
        });
        await page.reload();
        await page.getByRole("heading", { name: "Your care overview" }).waitFor();
        const trigger = page.locator(".account-trigger");
        assert.equal(await trigger.locator(".account-label").innerText(), "My account");
        for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
          await page.setViewportSize({ width, height: 900 });
          assert.ok(await trigger.evaluate(el => {
            const badge = el.querySelector("small").getBoundingClientRect();
            const label = el.querySelector(".account-label").getBoundingClientRect();
            return Math.abs(badge.y + badge.height / 2 - label.y - label.height / 2) < 2 &&
              badge.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth;
          }), "Account alignment at " + width);
        }
        await trigger.click();
        assert.equal(await page.getByText("Demo patient abc123", { exact: true }).count(), 0);
        await page.unroute(pattern);
        await inspect("/profile", "Profile settings");
        await inspect("/booking/" + s.id, "Reserve & continue");
      }
      if (role === "admin") {
        await page.getByText("Support tickets").click();
        await page.getByText(/Synthetic support check/).waitFor();
        await page.locator("header details").first().locator("summary").click();
        await page.getByRole("button", { name: "Logout" }).click();
        await page.getByText("Signed out successfully").waitFor();
        assert.equal(
          (await page.request.get(origin + "/api/me")).status(),
          401,
        );
      }
    }
    for (const url of links) {
      const response = await page.request.get(url);
      if (!response.ok()) problems.add("Broken " + new URL(url).pathname);
    }
    console.log(
      "UI review: 20 routes, 7 widths, 2 themes, " +
        links.size +
        " internal links, contact to admin inbox, dashboard reloads",
    );
    console.log("Findings", Array.from(problems));
    assert.equal(problems.size, 0);
  } finally {
    await ctx.close();
  }
}

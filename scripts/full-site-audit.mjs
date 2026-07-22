import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173/";
const screenshotDir = "/private/tmp/adminpanel-full-site-audit";

function expect(condition, message, details) {
  if (!condition) {
    const suffix = details ? `\n${JSON.stringify(details, null, 2)}` : "";
    throw new Error(`${message}${suffix}`);
  }
}

async function pageReport(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const offscreen = [...document.body.querySelectorAll("*")]
      .map((node) => {
        const rect = node.getBoundingClientRect();
        const style = window.getComputedStyle(node);
        return {
          tag: node.tagName,
          cls: String(node.className || ""),
          text: (node.textContent || "").trim().slice(0, 80),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          display: style.display,
          position: style.position
        };
      })
      .filter((item) => item.display !== "none" && item.position !== "fixed" && item.width > 0 && (item.left < -1 || item.right > vw + 1))
      .slice(0, 16);

    return {
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      bodyOverflow: document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth,
      htmlScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      offscreen
    };
  });
}

async function assertNoOverflow(page, label) {
  const report = await pageReport(page);
  expect(!report.bodyOverflow && report.offscreen.length === 0, `${label} has horizontal overflow`, report);
}

async function visible(page, name) {
  return page.getByText(name, { exact: true }).first().isVisible();
}

const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
});

try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const consoleIssues = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) consoleIssues.push(`${message.type()}: ${message.text()}`);
  });

  await page.goto(baseUrl);
  await page.getByRole("heading", { name: "Admin Dashboard" }).waitFor();
  await expect(await page.getByRole("button", { name: /Create Customer/ }).count() === 0, "Main dashboard should not expose Create Customer");
  await assertNoOverflow(page, "Main dashboard 1920");

  await page.getByRole("button", { name: "Open quick menu" }).click();
  await expect(await page.getByText("Quick Menu", { exact: true }).isVisible(), "Quick menu did not open");
  await page.locator(".actionPanel").getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("heading", { name: "Settings" }).waitFor();
  await assertNoOverflow(page, "Settings opened from quick menu");

  await page.getByRole("button", { name: "Open notifications" }).click();
  await expect(await page.getByText("5 approvals pending", { exact: true }).isVisible(), "Notifications panel did not open");
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: "Open messages" }).click();
  await expect(await page.getByText("Compose message", { exact: true }).isVisible(), "Messages panel did not open");
  await page.getByRole("button", { name: "Close panel" }).click();

  const sections = [
    ["Dashboard", "Admin Dashboard"],
    ["Customers", "All Customers (6)"],
    ["Investors", "Investor Dashboard"],
    ["Vendors", "Vendor Dashboard"],
    ["Events", "Events Dashboard"],
    ["Settings", "Settings"]
  ];

  for (const [buttonName, headingName] of sections) {
    await page.getByRole("button", { name: buttonName, exact: true }).first().click();
    await page.getByText(headingName, { exact: true }).first().waitFor();
    await assertNoOverflow(page, `${buttonName} section 1920`);
  }

  await page.getByRole("button", { name: "Customers", exact: true }).click();
  await page.getByRole("heading", { name: "All Customers (6)" }).waitFor();
  await page.getByRole("button", { name: "Mark Stage Complete" }).click();
  await expect(await page.getByText(/moved to Event Confirmed|moved to/i).first().isVisible(), "Customer journey action did not produce feedback");
  await page.getByRole("button", { name: "Quotation & Approvals" }).click();
  await expect(await page.getByText(/Quotation|Design|Event plan/).first().isVisible(), "Customer approvals tab did not render");
  await page.getByRole("button", { name: "Communications" }).click();
  await expect(await page.getByText(/WhatsApp|Email|Call/).first().isVisible(), "Customer communications tab did not render");
  await assertNoOverflow(page, "Customer interactions 1920");
  await page.screenshot({ path: `${screenshotDir}/customers-1920.png`, fullPage: true });

  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.locator('[data-settings-card="Roles & Permissions"]').getByLabel("Active Role").selectOption("Finance Admin");
  await expect(await visible(page, "Finance Admin"), "Role setting did not update");
  await page.locator('[data-settings-card="Business Rules"]').getByLabel("Referral Reward Percent").fill("7");
  await expect(await page.getByText("7% customer referral incentive", { exact: true }).isVisible(), "Referral reward rule did not update");
  await page.locator('[data-settings-card="Business Rules"]').getByLabel("Minimum Advance Percent").fill("25");
  await expect(await page.getByText("25% advance gate before auto-confirmation", { exact: true }).isVisible(), "Advance rule did not update");
  await page.locator('[data-settings-card="Notifications"]').getByLabel("Cadence").selectOption("Instant alerts");
  await expect(await visible(page, "Instant alerts"), "Notification cadence did not update");
  await page.getByLabel("Payment reminders").uncheck();
  await expect(await page.getByText("Payment reminders disabled", { exact: true }).isVisible(), "Notification toggle did not update");
  await page.getByLabel("Add Template").fill("Settlement approval template");
  await page.getByRole("button", { name: "Add Template" }).click();
  await expect(await visible(page, "Settlement approval template"), "Template creation did not update settings");
  await page.getByLabel("Density").selectOption("Compact");
  await expect(await page.getByLabel("Density").inputValue() === "Compact", "Dashboard density did not update");
  await page.getByRole("button", { name: "Run Audit Check" }).first().click();
  await expect(await visible(page, "Configuration audit passed"), "Settings audit check did not append history");
  await page.getByRole("button", { name: "Save Settings" }).first().click();
  await expect(await visible(page, "Settings saved by Aarav Mehta"), "Settings save did not append audit history");
  await page.getByRole("button", { name: "Reset Defaults" }).click();
  await expect(await visible(page, "Settings reset to defaults"), "Settings reset did not append audit history");
  await assertNoOverflow(page, "Settings interactions 1920");
  await page.screenshot({ path: `${screenshotDir}/settings-1920.png`, fullPage: true });

  expect(consoleIssues.length === 0, "Console warnings/errors were emitted", consoleIssues);
  await page.close();

  const tablet = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  await tablet.goto(baseUrl);
  for (const [buttonName, headingName] of sections) {
    await tablet.getByRole("button", { name: buttonName, exact: true }).first().click();
    await tablet.getByText(headingName, { exact: true }).first().waitFor();
    await assertNoOverflow(tablet, `${buttonName} section 1360`);
  }
  await tablet.screenshot({ path: `${screenshotDir}/dashboard-1360.png`, fullPage: true });
  await tablet.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(baseUrl);
  for (const [buttonName, headingName] of [["Dashboard", "Admin Dashboard"], ["Customers", "All Customers (6)"], ["Settings", "Settings"]]) {
    await mobile.getByRole("button", { name: buttonName, exact: true }).first().click();
    await mobile.getByText(headingName, { exact: true }).first().waitFor();
    await assertNoOverflow(mobile, `${buttonName} section mobile`);
  }
  await mobile.screenshot({ path: `${screenshotDir}/mobile-390.png`, fullPage: true });
  await mobile.close();

  console.log(JSON.stringify({ ok: true, screenshots: screenshotDir }, null, 2));
} finally {
  await browser.close();
}

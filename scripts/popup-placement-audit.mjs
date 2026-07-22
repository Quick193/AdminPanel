import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173/";
const screenshotDir = "/private/tmp/adminpanel-popup-placement-audit";

function expect(condition, message, details) {
  if (!condition) {
    const suffix = details ? `\n${JSON.stringify(details, null, 2)}` : "";
    throw new Error(`${message}${suffix}`);
  }
}

async function measure(page, triggerSelector) {
  return page.evaluate((selector) => {
    const trigger = document.querySelector(selector);
    const panel = document.querySelector(".actionPanel");
    const triggerRect = trigger?.getBoundingClientRect();
    const panelRect = panel?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      viewport: { width: vw, height: vh },
      trigger: triggerRect && {
        left: Math.round(triggerRect.left),
        right: Math.round(triggerRect.right),
        top: Math.round(triggerRect.top),
        bottom: Math.round(triggerRect.bottom)
      },
      panel: panelRect && {
        left: Math.round(panelRect.left),
        right: Math.round(panelRect.right),
        top: Math.round(panelRect.top),
        bottom: Math.round(panelRect.bottom),
        width: Math.round(panelRect.width),
        height: Math.round(panelRect.height)
      },
      overlay: Boolean(document.querySelector(".panelOverlay"))
    };
  }, triggerSelector);
}

function assertAnchored(report, label) {
  expect(report.overlay, `${label}: overlay missing`, report);
  expect(report.trigger && report.panel, `${label}: missing trigger or panel`, report);
  expect(report.panel.left >= 0 && report.panel.right <= report.viewport.width, `${label}: panel horizontal overflow`, report);
  expect(report.panel.top >= 0 && report.panel.bottom <= report.viewport.height, `${label}: panel vertical overflow`, report);
  const verticalGap = Math.abs(report.panel.top - report.trigger.bottom);
  const horizontalDistance = Math.min(
    Math.abs(report.panel.left - report.trigger.left),
    Math.abs(report.panel.right - report.trigger.right)
  );
  expect(verticalGap <= 14 || horizontalDistance <= 20, `${label}: panel is not visually anchored to trigger`, report);
}

const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(baseUrl);
  await page.getByRole("heading", { name: "Admin Dashboard" }).waitFor();

  await page.getByRole("button", { name: "Open quick menu" }).click();
  assertAnchored(await measure(page, 'button[aria-label="Open quick menu"]'), "Quick menu");
  await page.screenshot({ path: `${screenshotDir}/quick-anchored.png`, fullPage: false });
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "Open notifications" }).click();
  assertAnchored(await measure(page, 'button[aria-label="Open notifications"]'), "Notifications");
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "Open messages" }).click();
  assertAnchored(await measure(page, 'button[aria-label="Open messages"]'), "Messages");
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "Customers", exact: true }).click();
  await page.getByRole("heading", { name: "All Customers (6)" }).waitFor();
  await page.locator(".rowMenuButton").first().click();
  assertAnchored(await measure(page, ".rowMenuButton"), "Customer row actions");
  await page.screenshot({ path: `${screenshotDir}/customer-row-anchored.png`, fullPage: false });
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "More customer actions" }).click();
  assertAnchored(await measure(page, 'button[aria-label="More customer actions"]'), "Customer detail actions");
  await page.screenshot({ path: `${screenshotDir}/customer-detail-anchored.png`, fullPage: false });

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(baseUrl);
  await mobile.getByRole("button", { name: "Open quick menu" }).click();
  const mobileReport = await mobile.evaluate(() => {
    const panel = document.querySelector(".actionPanel")?.getBoundingClientRect();
    return panel && {
      left: Math.round(panel.left),
      right: Math.round(panel.right),
      bottom: Math.round(panel.bottom),
      width: Math.round(panel.width),
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight
    };
  });
  expect(mobileReport.left >= 0 && mobileReport.right <= mobileReport.viewportWidth && mobileReport.bottom <= mobileReport.viewportHeight, "Mobile bottom sheet outside viewport", mobileReport);
  await mobile.screenshot({ path: `${screenshotDir}/quick-mobile.png`, fullPage: false });
  await mobile.close();
  await page.close();

  console.log(JSON.stringify({ ok: true, screenshots: screenshotDir }, null, 2));
} finally {
  await browser.close();
}

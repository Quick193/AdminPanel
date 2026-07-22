import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173/";
const screenshotDir = "/private/tmp/adminpanel-popup-audit";

function expect(condition, message, details) {
  if (!condition) {
    const suffix = details ? `\n${JSON.stringify(details, null, 2)}` : "";
    throw new Error(`${message}${suffix}`);
  }
}

async function popupReport(page) {
  return page.evaluate(() => {
    const overlay = document.querySelector(".panelOverlay");
    const panel = document.querySelector(".actionPanel");
    const panelRect = panel?.getBoundingClientRect();
    const buttons = [...(panel?.querySelectorAll(".panelActionGrid button") || [])].map((button) => {
      const rect = button.getBoundingClientRect();
      return {
        text: button.textContent.trim(),
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height)
      };
    });
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      hasOverlay: Boolean(overlay),
      hasPanel: Boolean(panel),
      ariaModal: panel?.getAttribute("aria-modal"),
      panel: panelRect && {
        left: Math.round(panelRect.left),
        right: Math.round(panelRect.right),
        top: Math.round(panelRect.top),
        bottom: Math.round(panelRect.bottom),
        width: Math.round(panelRect.width),
        height: Math.round(panelRect.height)
      },
      viewport: { width: vw, height: vh },
      insideViewport: panelRect ? panelRect.left >= 0 && panelRect.right <= vw && panelRect.top >= 0 && panelRect.bottom <= vh : false,
      buttonColumns: new Set(buttons.map((button) => button.left)).size,
      buttons
    };
  });
}

async function assertPopupHealthy(page, label, expectedColumns) {
  const report = await popupReport(page);
  expect(report.hasOverlay, `${label}: overlay missing`, report);
  expect(report.hasPanel, `${label}: panel missing`, report);
  expect(report.ariaModal === "true", `${label}: aria-modal missing`, report);
  expect(report.insideViewport, `${label}: panel outside viewport`, report);
  if (expectedColumns) {
    expect(report.buttonColumns === expectedColumns, `${label}: action layout has wrong column count`, report);
  }
}

async function closeByBackdrop(page) {
  await page.mouse.click(450, 560);
  await expect(await page.locator(".actionPanel").count() === 0, "Backdrop click did not close popup");
}

const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const issues = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) issues.push(`${message.type()}: ${message.text()}`);
  });

  await page.goto(baseUrl);
  await page.getByRole("heading", { name: "Admin Dashboard" }).waitFor();

  await page.getByRole("button", { name: "Open quick menu" }).click();
  await assertPopupHealthy(page, "Quick menu desktop", 2);
  await page.screenshot({ path: `${screenshotDir}/quick-desktop.png`, fullPage: false });
  await closeByBackdrop(page);

  await page.getByRole("button", { name: "Open notifications" }).click();
  await assertPopupHealthy(page, "Notifications desktop");
  await page.keyboard.press("Escape");
  await expect(await page.locator(".actionPanel").count() === 0, "Escape did not close notifications");

  await page.getByRole("button", { name: "Open messages" }).click();
  await assertPopupHealthy(page, "Messages desktop");
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "Open account menu" }).last().click();
  await assertPopupHealthy(page, "Account desktop", 2);
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "Customers", exact: true }).click();
  await page.getByRole("heading", { name: "All Customers (6)" }).waitFor();
  await page.locator(".rowMenuButton").first().click();
  await assertPopupHealthy(page, "Customer actions desktop", 2);
  await page.screenshot({ path: `${screenshotDir}/customer-actions-desktop.png`, fullPage: false });
  await page.getByRole("button", { name: "Approvals", exact: true }).click();
  await page.getByRole("button", { name: "Quotation & Approvals" }).waitFor();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(baseUrl);
  await mobile.getByRole("button", { name: "Open quick menu" }).click();
  await assertPopupHealthy(mobile, "Quick menu mobile", 1);
  await mobile.screenshot({ path: `${screenshotDir}/quick-mobile.png`, fullPage: false });
  await mobile.getByRole("button", { name: "Close panel" }).click();
  await mobile.getByRole("button", { name: "Customers", exact: true }).click();
  await mobile.getByRole("heading", { name: "All Customers (6)" }).waitFor();
  await mobile.getByRole("button", { name: "More customer actions" }).click();
  await assertPopupHealthy(mobile, "Customer actions mobile", 1);
  await mobile.screenshot({ path: `${screenshotDir}/customer-actions-mobile.png`, fullPage: false });
  await mobile.close();

  expect(issues.length === 0, "Console warnings/errors were emitted", issues);
  await page.close();

  console.log(JSON.stringify({ ok: true, screenshots: screenshotDir }, null, 2));
} finally {
  await browser.close();
}

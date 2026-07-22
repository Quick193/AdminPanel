import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173/";
const screenshotDir = "/private/tmp/adminpanel-vendors-audit";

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
          cls: node.className,
          text: (node.textContent || "").trim().slice(0, 70),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          display: style.display,
          position: style.position
        };
      })
      .filter((item) => item.display !== "none" && item.position !== "fixed" && item.width > 0 && (item.left < -1 || item.right > vw + 1))
      .slice(0, 12);

    return {
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      bodyOverflow: document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth,
      htmlScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      offscreen
    };
  });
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
  await page.getByRole("button", { name: "Vendors", exact: true }).click();
  await expect(await page.getByRole("heading", { name: "Vendor Dashboard" }).isVisible(), "Vendor dashboard did not render");
  let report = await pageReport(page);
  expect(!report.bodyOverflow && report.offscreen.length === 0, "Vendor dashboard has wide desktop overflow", report);
  await page.screenshot({ path: `${screenshotDir}/vendors-wide-1920.png`, fullPage: true });

  const create = page.getByRole("button", { name: "Create Vendor" });
  await create.click();
  await expect(await page.getByRole("heading", { name: "Lotus Logistics" }).count() === 0, "Blank vendor form should not create a record");

  const form = page.locator(".vendorCreatePanel form");
  await form.getByLabel("Vendor Name", { exact: true }).fill("Lotus Logistics");
  await form.getByLabel("Contact Person", { exact: true }).fill("Anil Desai");
  await form.getByLabel("Mobile Number", { exact: true }).fill("+91 90000 99001");
  await form.getByLabel("Email Address", { exact: true }).fill("ops@lotuslogistics.in");
  await form.getByLabel("Address", { exact: true }).fill("Vikhroli, Mumbai");
  await form.getByLabel("GST Number", { exact: true }).fill("27AABCL9901L1Z8");
  await form.locator("select").nth(0).selectOption("Transportation");
  await form.getByLabel("Bank Details", { exact: true }).fill("SBI - 9988");
  await create.click();

  await expect(await page.getByRole("heading", { name: "Lotus Logistics" }).isVisible(), "Created vendor was not selected");
  await expect(await page.getByText(/VEN-2024-0211/).first().isVisible(), "Unique vendor ID was not generated");
  await expect(await page.getByText("Active").first().isVisible(), "New vendor should start Active");

  await page.locator(".eventInfoGrid").getByLabel("Vendor Name").fill("Lotus Logistics India");
  await expect(await page.getByRole("heading", { name: "Lotus Logistics India" }).isVisible(), "Vendor master edit did not update name");
  await page.getByRole("button", { name: "Add Category" }).click();
  await expect(await page.locator(".recordGrid").getByText("Accommodation").isVisible(), "New vendor category was not added");

  await page.getByRole("button", { name: "Mark Preferred" }).click();
  await expect(await page.getByText("Preferred").first().isVisible(), "Preferred status did not update");
  await page.getByRole("button", { name: "Blacklist", exact: true }).click();
  await expect(await page.getByText("Blacklisted").first().isVisible(), "Blacklist status did not update");

  await page.getByRole("button", { name: "Allocation" }).click();
  const recommendationPanel = page.locator(".eventCollection").filter({ hasText: "Vendor Recommendations" });
  await expect(await recommendationPanel.getByText(/Royal Decor Studio/).isVisible(), "Recommendation engine did not show ranked preferred vendors");
  await expect(await recommendationPanel.getByText(/Pixel Frame Films/).count() === 0, "Blacklisted vendors should not be recommended");
  await page.getByRole("button", { name: "Override With Top Recommendation" }).click();
  await expect(await page.getByRole("heading", { name: "Royal Decor Studio" }).isVisible(), "Manual recommendation override did not select top vendor");
  await page.locator(".eventCollection").filter({ hasText: "Event Allocation" }).getByRole("button", { name: "Assign", exact: true }).click();
  await expect(await page.getByText(/Conflict Review/).isVisible(), "Overlapping event assignment warning was not recorded");

  await page.getByRole("button", { name: "Payments" }).click();
  await page.getByRole("button", { name: "Add Expense" }).click();
  await expect(await page.getByText(/vendor-invoice.pdf/).isVisible(), "Vendor expense or bill was not recorded");
  await page.getByRole("button", { name: "Add Payment" }).click();
  await expect(await page.getByText(/REF-001/).isVisible(), "Vendor payment installment was not recorded");
  await page.getByRole("button", { name: "Generate Reminder" }).click();
  await expect(await page.getByText(/REMINDER/).isVisible(), "Payment reminder was not generated");

  await page.getByRole("button", { name: "Feedback" }).click();
  await page.getByRole("button", { name: "Submit Feedback" }).click();
  await expect(await page.locator(".eventCollection").filter({ hasText: "Historical Feedback" }).getByText(/Reliable delivery and responsive coordination./).isVisible(), "Vendor feedback was not submitted");
  await expect(await page.getByText(/Average rating:/).isVisible(), "Average vendor rating was not visible");

  await page.getByRole("button", { name: "Reports" }).click();
  for (const reportName of ["Vendor Master Report", "Vendor Performance Report", "Vendor Payment Report", "Event-wise Vendor Cost Report", "Preferred Vendor Report"]) {
    await expect(await page.getByText(reportName, { exact: true }).isVisible(), `${reportName} missing`);
  }

  await page.getByRole("button", { name: "Audit" }).click();
  await expect(await page.getByText(/Event assignment:/).isVisible(), "Vendor notification history missing assignment");
  await expect(await page.getByText(/All assignments audited/).isVisible(), "Vendor audit compliance notes missing");

  report = await pageReport(page);
  expect(!report.bodyOverflow && report.offscreen.length === 0, "Vendor interactions caused overflow", report);
  expect(consoleIssues.length === 0, "Console warnings/errors were emitted", consoleIssues);
  await page.screenshot({ path: `${screenshotDir}/vendors-interactions-1920.png`, fullPage: true });
  await page.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(baseUrl);
  await mobile.getByRole("button", { name: "Vendors", exact: true }).click();
  await mobile.waitForSelector(".vendorDashboard");
  const mobileReport = await pageReport(mobile);
  expect(!mobileReport.bodyOverflow && mobileReport.offscreen.length === 0, "Vendors mobile has overflow", mobileReport);
  await mobile.screenshot({ path: `${screenshotDir}/vendors-mobile-390.png`, fullPage: true });
  await mobile.close();

  console.log(JSON.stringify({ ok: true, screenshots: screenshotDir }, null, 2));
} finally {
  await browser.close();
}

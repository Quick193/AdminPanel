import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173/";
const screenshotDir = "/private/tmp/adminpanel-investors-audit";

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
  await page.getByRole("button", { name: "Investors", exact: true }).click();
  await expect(await page.getByRole("heading", { name: "Investor Dashboard" }).isVisible(), "Investor dashboard did not render");
  let report = await pageReport(page);
  expect(!report.bodyOverflow && report.offscreen.length === 0, "Investor dashboard has wide desktop overflow", report);
  await page.screenshot({ path: `${screenshotDir}/investors-wide-1920.png`, fullPage: true });

  const create = page.getByRole("button", { name: "Create Investor" });
  await create.click();
  await expect(await page.getByRole("heading", { name: "BluePeak Capital" }).count() === 0, "Blank investor form should not create a record");

  const form = page.locator(".investorCreatePanel form");
  await form.getByLabel("Investor Name", { exact: true }).fill("BluePeak Capital");
  await form.getByLabel("Contact Person", { exact: true }).fill("Maya Shah");
  await form.getByLabel("Email", { exact: true }).fill("maya@bluepeak.in");
  await form.getByLabel("Phone", { exact: true }).fill("+91 90000 77889");
  await form.getByLabel("Committed Capital", { exact: true }).fill("3500000");
  await form.getByLabel("Source", { exact: true }).fill("Partner introduction");
  await form.getByLabel("Follow-up Date", { exact: true }).fill("2026-07-01");
  await create.click();

  await expect(await page.getByRole("heading", { name: "BluePeak Capital" }).isVisible(), "Created investor was not selected");
  await expect(await page.getByText(/INV-2024-1004/).first().isVisible(), "Unique investor ID was not generated");
  await expect(await page.getByText("Prospect").first().isVisible(), "New investor should start as Prospect");

  await page.locator(".eventInfoGrid").getByLabel("Committed Capital").fill("4000000");
  await expect(await page.getByText(/₹40,00,000/).first().isVisible(), "Investor committed capital did not update");

  await page.getByRole("button", { name: "Verify KYC" }).first().click();
  await expect(await page.getByText("Active").first().isVisible(), "KYC verification did not activate investor");
  await expect(await page.getByText(/Verified KYC/).first().isVisible(), "KYC status did not update");

  await page.getByRole("button", { name: "Allocations" }).click();
  await page.locator(".eventCollection").filter({ hasText: "Event Contributions" }).getByRole("button", { name: "Allocate" }).click();
  await expect(await page.getByText(/Rohit & Priya Wedding - ₹2,50,000 - Funded - Pending/).isVisible(), "Investor contribution allocation did not register");
  await page.getByRole("button", { name: "Add Referral" }).click();
  await expect(await page.getByText("New investor-sourced lead").isVisible(), "Investor referral was not added");
  await page.getByRole("button", { name: "Log Communication" }).click();
  await expect(await page.getByText("Follow-up discussion logged").isVisible(), "Investor communication was not logged");

  await page.getByRole("button", { name: "Settlements" }).click();
  await expect(await page.getByText(/Pending Settlement/).first().isVisible(), "Settlement summary is missing");
  await page.getByRole("button", { name: "Process Settlement" }).first().click();
  await expect(await page.getByText(/Rohit & Priya Wedding: Post-event settlement - Settled/).isVisible(), "Settlement did not update contribution status");
  await expect(await page.getByText(/Settlement payout/).isVisible(), "Settlement payout was not recorded");

  await page.getByRole("button", { name: "Records" }).click();
  await page.getByLabel("Upload Document").fill("bluepeak-kyc.pdf");
  await page.getByRole("button", { name: "Upload Document" }).click();
  await expect(await page.getByText("bluepeak-kyc.pdf").isVisible(), "Investor document upload did not register");
  await page.getByLabel("Add Communication").fill("Reviewed Q3 investment mandate");
  await page.getByRole("button", { name: "Add Communication" }).click();
  await expect(await page.getByText("Reviewed Q3 investment mandate").isVisible(), "Investor communication record did not update");
  await page.getByLabel("Add Note").fill("Prefers corporate events above ₹10L revenue");
  await page.getByRole("button", { name: "Add Note" }).click();
  await expect(await page.getByText("Prefers corporate events above ₹10L revenue").isVisible(), "Investor note did not update");

  report = await pageReport(page);
  expect(!report.bodyOverflow && report.offscreen.length === 0, "Investor interactions caused overflow", report);
  expect(consoleIssues.length === 0, "Console warnings/errors were emitted", consoleIssues);
  await page.screenshot({ path: `${screenshotDir}/investors-interactions-1920.png`, fullPage: true });
  await page.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(baseUrl);
  await mobile.getByRole("button", { name: "Investors", exact: true }).click();
  await mobile.waitForSelector(".investorDashboard");
  const mobileReport = await pageReport(mobile);
  expect(!mobileReport.bodyOverflow && mobileReport.offscreen.length === 0, "Investors mobile has overflow", mobileReport);
  await mobile.screenshot({ path: `${screenshotDir}/investors-mobile-390.png`, fullPage: true });
  await mobile.close();

  console.log(JSON.stringify({ ok: true, screenshots: screenshotDir }, null, 2));
} finally {
  await browser.close();
}

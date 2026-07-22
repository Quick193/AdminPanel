import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173/";
const screenshotDir = "/private/tmp/adminpanel-customer-audit";

async function pageReport(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const bad = [...document.body.querySelectorAll("*")]
      .map((node) => {
        const rect = node.getBoundingClientRect();
        const style = window.getComputedStyle(node);
        return {
          tag: node.tagName,
          cls: node.className,
          text: (node.textContent || "").trim().slice(0, 60),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          display: style.display,
          position: style.position
        };
      })
      .filter((item) => item.display !== "none" && item.position !== "fixed" && item.width > 0 && (item.left < -1 || item.right > vw + 1))
      .slice(0, 10);

    return {
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      bodyOverflow: document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth,
      htmlScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      offscreen: bad
    };
  });
}

function expect(condition, message, details) {
  if (!condition) {
    const suffix = details ? `\n${JSON.stringify(details, null, 2)}` : "";
    throw new Error(`${message}${suffix}`);
  }
}

async function clickByText(page, text) {
  await page.getByRole("button", { name: text }).first().click();
}

const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
});
const results = [];

try {
  const desktopSizes = [
    { width: 1536, height: 920 },
    { width: 1360, height: 900 },
    { width: 1280, height: 900 },
    { width: 1100, height: 850 }
  ];

  for (const size of desktopSizes) {
    const page = await browser.newPage({ viewport: size });
    await page.goto(baseUrl);
    await clickByText(page, "Customers");
    await page.waitForSelector(".customerPanel");
    const report = await pageReport(page);
    expect(!report.bodyOverflow, `Customers page has horizontal overflow at ${report.viewport}`, report);
    expect(report.offscreen.length === 0, `Customers page has offscreen elements at ${report.viewport}`, report);
    await page.screenshot({ path: `${screenshotDir}/customers-${size.width}.png`, fullPage: true });
    results.push({ name: `layout-${size.width}`, report });
    await page.close();
  }

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const consoleIssues = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) consoleIssues.push(`${message.type()}: ${message.text()}`);
  });
  await page.goto(baseUrl);
  const dashboardReport = await pageReport(page);
  expect(!dashboardReport.bodyOverflow && dashboardReport.offscreen.length === 0, "Main dashboard has overflow", dashboardReport);
  await expect(await page.locator("text=Create Customer").count() === 0, "Create Customer should not be on main dashboard");
  await expect(await page.locator(".shortcut").count() === 0, "Search shortcut chip should be removed");
  await expect(await page.locator(".sectionCard").count() === 4, "Main dashboard should show four section cards");

  for (const section of [
    ["Investors", "Investor Dashboard"],
    ["Vendors", "Vendor Dashboard"],
    ["Events", "Events Dashboard"]
  ]) {
    await page.locator(".sectionCard").filter({ has: page.getByRole("heading", { name: section[0], exact: true }) }).click();
    await expect(await page.getByRole("heading", { name: section[1] }).isVisible(), `${section[0]} dashboard card did not navigate`);
    await page.getByRole("button", { name: "Dashboard" }).click();
  }

  await page.getByRole("button", { name: "Settings" }).click();
  await expect(await page.getByRole("heading", { name: "Settings" }).isVisible(), "Settings sidebar button did not navigate");
  await page.getByRole("button", { name: "Dashboard" }).click();

  await page.getByRole("button", { name: "Open quick menu" }).click();
  await expect(await page.getByRole("dialog", { name: "Quick menu" }).isVisible(), "Quick menu did not open");
  await page.locator(".actionPanel").getByRole("button", { name: "Customers", exact: true }).click();
  await expect(await page.getByRole("heading", { name: "All Customers (6)" }).isVisible(), "Quick menu Customers action did not navigate");
  await page.getByRole("button", { name: "Dashboard" }).click();

  await page.getByRole("button", { name: "Open notifications" }).click();
  await expect(await page.getByRole("dialog", { name: "Notifications" }).isVisible(), "Notifications panel did not open");
  await page.getByRole("button", { name: /Mark all read/ }).click();
  await expect(await page.getByRole("status").filter({ hasText: "Notifications marked as read" }).isVisible(), "Notification action did not confirm");

  await page.getByRole("button", { name: "Open messages" }).click();
  await expect(await page.getByRole("dialog", { name: "Messages" }).isVisible(), "Messages panel did not open");
  await page.getByRole("button", { name: /Compose message/ }).click();
  await expect(await page.getByRole("status").filter({ hasText: "New customer message composer opened" }).isVisible(), "Compose message action did not confirm");

  await page.locator(".miniAvatar").click();
  await expect(await page.getByRole("dialog", { name: "Account menu" }).isVisible(), "Top account menu did not open");
  await page.getByRole("button", { name: "Session Status" }).click();
  await expect(await page.getByRole("status").filter({ hasText: "signed in as Aarav Mehta" }).isVisible(), "Account action did not confirm");

  await page.locator(".sidebarFoot .profile").click();
  await expect(await page.getByRole("dialog", { name: "Account menu" }).isVisible(), "Sidebar account menu did not open");
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: /Customer approvals/ }).click();
  await expect(await page.getByRole("heading", { name: "All Customers (6)" }).isVisible(), "Priority Customer approvals did not open Customers");
  await expect(await page.getByText("Quotation Q-248").isVisible(), "Priority Customer approvals did not open approvals");

  await page.getByRole("button", { name: "Dashboard" }).click();
  await page.getByRole("button", { name: /Event changes/ }).click();
  await expect(await page.getByRole("status").filter({ hasText: "event change requests" }).isVisible(), "Priority Event changes did not confirm");

  await page.getByRole("button", { name: "Dashboard" }).click();
  await page.getByRole("button", { name: /Payments/ }).click();
  await expect(await page.getByRole("status").filter({ hasText: "payment tracking" }).isVisible(), "Priority Payments did not confirm");

  await page.getByRole("button", { name: "Dashboard" }).click();
  await page.getByRole("button", { name: /Follow-ups/ }).click();
  await expect(await page.getByRole("status").filter({ hasText: "follow-ups" }).isVisible(), "Priority Follow-ups did not confirm");

  await page.getByRole("button", { name: "Dashboard" }).click();
  await page.screenshot({ path: `${screenshotDir}/main-dashboard-1280.png`, fullPage: true });
  results.push({ name: "main-dashboard", report: dashboardReport });

  await page.locator(".sectionCard", { hasText: "Customers" }).click();
  await page.waitForSelector(".customerPanel");
  await expect(await page.getByRole("heading", { name: "All Customers (6)" }).isVisible(), "Customer list did not load from dashboard card");

  await page.locator(".searchBox input").fill("Ananya");
  await expect(await page.getByRole("heading", { name: "All Customers (1)" }).isVisible(), "Search did not filter to one customer");
  await expect(await page.getByRole("heading", { name: "Ananya & Karan Verma" }).isVisible(), "Search did not select matching customer");

  await page.getByRole("button", { name: /Clear/ }).click();
  await expect(await page.getByRole("heading", { name: "All Customers (6)" }).isVisible(), "Clear filters did not restore all customers");

  await page.locator("select").selectOption("Instagram");
  await expect(await page.getByRole("heading", { name: "All Customers (1)" }).isVisible(), "Source filter did not filter customers");
  await page.getByRole("button", { name: /Clear/ }).click();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export visible customers" }).click()
  ]);
  expect((await download.suggestedFilename()) === "customers.csv", "Export did not create customers.csv");

  await page.getByRole("button", { name: "Edit customer" }).click();
  await expect(await page.getByRole("dialog", { name: /Edit/ }).isVisible(), "Edit customer button did not open a panel");
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: "Email customer" }).click();
  await expect(await page.getByRole("dialog", { name: /Email/ }).isVisible(), "Email customer button did not open a panel");
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: "Call customer" }).click();
  await expect(await page.getByRole("dialog", { name: /Call/ }).isVisible(), "Call customer button did not open a panel");
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: "More customer actions" }).click();
  await expect(await page.getByRole("dialog", { name: /actions/ }).isVisible(), "More customer actions did not open a panel");
  await page.getByRole("button", { name: "Change Request" }).click();
  await expect(await page.getByRole("status").filter({ hasText: "Change request created" }).isVisible(), "Customer action panel button did not confirm");

  await page.getByRole("button", { name: "Select Rohit & Priya Sharma" }).click();
  await expect(await page.getByRole("heading", { name: "Rohit & Priya Sharma" }).isVisible(), "Customer row selection did not update the detail panel");
  await page.getByRole("button", { name: "Open actions for Rohit & Priya Sharma" }).click();
  await expect(await page.getByRole("dialog", { name: "Rohit & Priya Sharma actions" }).isVisible(), "Customer row three-dot menu did not open");
  await page.getByRole("button", { name: "Upgrade Package" }).click();
  await expect(await page.getByRole("status").filter({ hasText: "Package upgrade task created" }).isVisible(), "Customer row action did not confirm");

  await clickByText(page, "Quotation & Approvals");
  await expect(await page.getByText("Quotation Q-248").isVisible(), "Approvals tab did not show approval history");
  await clickByText(page, "Communications");
  await expect(await page.getByText("Sent revised quotation and stage decor deck.").isVisible(), "Communications tab did not show communication history");
  await clickByText(page, "Event History");
  await page.getByRole("button", { name: "View Details" }).first().click();
  await expect(await page.getByRole("status").filter({ hasText: "Opened previous event details" }).isVisible(), "View Details button gave no feedback");

  const beforeStage = await page.locator(".journeyFooter").textContent();
  await page.getByRole("button", { name: "Mark Stage Complete" }).click();
  const afterStage = await page.locator(".journeyFooter").textContent();
  expect(beforeStage !== afterStage, "Mark Stage Complete did not advance the journey");

  await page.locator("textarea").fill("Playwright customer audit note");
  await page.getByRole("button", { name: "Add Note" }).click();
  await expect(await page.getByText("Playwright customer audit note").isVisible(), "Add Note did not add the note");

  await page.getByRole("button", { name: /Referred By/ }).click();
  await expect(await page.getByRole("dialog", { name: "Referral Source" }).isVisible(), "Referred By tile did not open details");
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: /Referrals Made/ }).click();
  await expect(await page.getByRole("dialog", { name: "Referrals Made" }).isVisible(), "Referrals Made tile did not open details");
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: /Rewards Earned/ }).click();
  await expect(await page.getByRole("dialog", { name: "Referral Rewards" }).isVisible(), "Rewards Earned tile did not open details");
  await page.getByRole("button", { name: "Close panel" }).click();
  await page.getByRole("button", { name: /Payment Status/ }).click();
  await expect(await page.getByRole("dialog", { name: "Referral Payment" }).isVisible(), "Payment Status tile did not open details");
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "1" }).click();
  await expect(await page.getByRole("status").filter({ hasText: "page 1 of 1" }).isVisible(), "Pagination current page did not confirm");

  await page.getByRole("button", { name: "Create Customer" }).click();
  await expect(await page.getByRole("heading", { name: "All Customers (7)" }).isVisible(), "Create Customer did not add a customer");
  await expect(await page.getByRole("heading", { name: "New Customer" }).isVisible(), "Create Customer did not select the new customer");

  const interactiveReport = await pageReport(page);
  expect(!interactiveReport.bodyOverflow && interactiveReport.offscreen.length === 0, "Customer interactions caused overflow", interactiveReport);
  await page.screenshot({ path: `${screenshotDir}/customers-interactions-1280.png`, fullPage: true });
  results.push({ name: "interactions", report: interactiveReport });
  expect(consoleIssues.length === 0, "Console warnings/errors were emitted", consoleIssues);
  await page.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(baseUrl);
  await clickByText(mobile, "Customers");
  await mobile.waitForSelector(".customerCards");
  const mobileReport = await pageReport(mobile);
  const mobileFacts = await mobile.evaluate(() => ({
    tableVisible: window.getComputedStyle(document.querySelector(".table")).display !== "none",
    cards: document.querySelectorAll(".customerCard").length,
    createWidth: Math.round(document.querySelector(".primaryButton").getBoundingClientRect().width)
  }));
  expect(!mobileReport.bodyOverflow && mobileReport.offscreen.length === 0, "Mobile Customers page has overflow", { mobileReport, mobileFacts });
  expect(!mobileFacts.tableVisible && mobileFacts.cards >= 6, "Mobile Customers page did not switch to cards", mobileFacts);
  await mobile.screenshot({ path: `${screenshotDir}/customers-mobile-390.png`, fullPage: true });
  results.push({ name: "mobile", report: mobileReport, facts: mobileFacts });
  await mobile.close();

  console.log(JSON.stringify({ ok: true, screenshots: screenshotDir, results }, null, 2));
} finally {
  await browser.close();
}

import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:5173/";
const screenshotDir = "/private/tmp/adminpanel-events-audit";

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
  const wide = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await wide.goto(baseUrl);
  await wide.getByRole("button", { name: "Events", exact: true }).click();
  await expect(await wide.getByRole("heading", { name: "Events Dashboard" }).isVisible(), "Events dashboard did not render on wide desktop");
  let wideReport = await pageReport(wide);
  expect(!wideReport.bodyOverflow && wideReport.offscreen.length === 0, "Events dashboard has wide desktop overflow", wideReport);
  await wide.screenshot({ path: `${screenshotDir}/events-wide-1920.png`, fullPage: true });
  await wide.close();

  const page = await browser.newPage({ viewport: { width: 1440, height: 920 } });
  const consoleIssues = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) consoleIssues.push(`${message.type()}: ${message.text()}`);
  });

  await page.goto(baseUrl);
  await page.getByRole("button", { name: "Events", exact: true }).click();
  await expect(await page.getByRole("heading", { name: "Events Dashboard" }).isVisible(), "Events dashboard did not render");

  let report = await pageReport(page);
  expect(!report.bodyOverflow && report.offscreen.length === 0, "Events dashboard has desktop overflow", report);
  await page.screenshot({ path: `${screenshotDir}/events-initial-1440.png`, fullPage: true });

  const createButton = page.getByRole("button", { name: /Create Draft Event/ });
  await createButton.click();
  await expect(await page.getByRole("heading", { name: "Acme Leadership Summit" }).count() === 0, "Mandatory blank create form should not create an event");

  const form = page.locator(".eventForm");
  await form.getByLabel("Event Name", { exact: true }).fill("Acme Leadership Summit");
  await form.locator("select").nth(0).selectOption("CUST-2024-1046");
  await form.locator("select").nth(1).selectOption("Corporate Event");
  await form.getByLabel("Event Date", { exact: true }).fill("2024-09-20");
  await form.getByLabel("Venue", { exact: true }).fill("Grand Hyatt Mumbai");
  await form.getByLabel("Estimated Revenue", { exact: true }).fill("2000000");
  await form.getByLabel("Estimated Budget", { exact: true }).fill("1500000");
  await createButton.click();

  await expect(await page.getByRole("heading", { name: "Acme Leadership Summit" }).isVisible(), "Created event was not selected");
  await expect(await page.getByText(/EVT-2024-0506/).first().isVisible(), "Unique event ID was not generated");
  await expect(await page.getByText("Draft").first().isVisible(), "New event should start as Draft");
  const createdCardText = await page.locator(".eventListItem.selected").textContent();
  await expect(createdCardText.includes("Neha Kapoor"), "Created event is not associated with selected customer", { createdCardText });

  await page.locator(".eventInfoGrid").getByLabel("Event Name").fill("Acme Leadership Summit 2024");
  await expect(await page.getByRole("heading", { name: "Acme Leadership Summit 2024" }).isVisible(), "Draft event details did not update");

  await page.getByRole("button", { name: "Finance" }).click();
  await page.getByLabel("Add Quotation").fill("2000000");
  await page.getByRole("button", { name: "Add Quotation" }).click();
  await expect(await page.getByText(/Q-1 v1 - ₹20,00,000 - Pending/).isVisible(), "Quotation version history did not add quotation");

  await page.getByRole("button", { name: "Approve Quote" }).click();
  await expect(await page.getByText(/Approved/).first().isVisible(), "Quotation approval did not register");
  await expect(await page.getByText("Draft").first().isVisible(), "Event should not confirm before 20% advance");

  await page.getByRole("button", { name: "Add Payment" }).click();
  await expect(await page.getByText("Confirmed").first().isVisible(), "Event did not auto-confirm after approved quote and 20% advance");

  await page.getByRole("button", { name: "People" }).click();
  await page.locator(".eventCollection").filter({ hasText: "Supporting Staff" }).getByRole("button", { name: "Add" }).click();
  await expect(await page.getByText(/Operations Lead - Pending/).isVisible(), "Supporting staff was not assigned");
  await page.locator(".eventCollection").filter({ hasText: "Vendors" }).getByRole("button", { name: "Add" }).click();
  await expect(await page.getByText(/Royal Decor Studio - Pending/).isVisible(), "Vendor was not assigned");
  await page.locator(".eventCollection").filter({ hasText: "Investors" }).getByRole("button", { name: "Add" }).click();
  await expect(await page.getByText(/Apex Growth Partners - ₹2,50,000 - Committed/).isVisible(), "Investor contribution was not assigned");

  await page.getByRole("button", { name: "Finance" }).click();
  await page.getByRole("button", { name: "Add Expense" }).click();
  await expect(await page.getByText(/Vendor: New expense - ₹50,000 - receipt.pdf/).isVisible(), "Expense with receipt was not recorded");
  await expect(await page.getByText(/Total Expenses/).first().isVisible(), "Total event expenses are not visible");

  await page.getByRole("button", { name: "Work" }).click();
  await page.getByLabel("Add Task").fill("Confirm stage layout");
  await page.getByRole("button", { name: "Add Task" }).click();
  await expect(await page.getByText(/Confirm stage layout/).isVisible(), "Task was not created");
  await page.getByRole("button", { name: "Complete First Task" }).click();
  await expect(await page.getByText(/Confirm stage layout - .* - Completed/).isVisible(), "Task completion status was not updated");
  await page.getByLabel("Add Milestone").fill("Venue walkthrough complete");
  await page.getByRole("button", { name: "Add Milestone" }).click();
  await expect(await page.getByText(/Venue walkthrough complete/).isVisible(), "Milestone was not created");
  await page.getByRole("button", { name: "Complete First Milestone" }).click();
  await expect(await page.getByText(/Done - Venue walkthrough complete/).isVisible(), "Milestone completion status was not updated");

  await page.getByRole("button", { name: "Overview" }).click();
  await page.getByLabel("Upload Document").fill("summit-brief.pdf");
  await page.getByRole("button", { name: "Upload Document" }).click();
  await expect(await page.getByText("summit-brief.pdf").isVisible(), "Document upload/manage action did not register");

  await page.getByRole("button", { name: "Lifecycle" }).click();
  await page.locator("textarea").fill("Excellent execution and smooth corporate guest handling.");
  await page.getByRole("button", { name: "Save Feedback" }).click();
  await expect(await page.locator(".recordGrid").getByText(/Excellent execution/).isVisible(), "Feedback was not saved");
  await page.getByRole("button", { name: "Mark Completed" }).click();
  await expect(await page.getByText("Completed").first().isVisible(), "Event was not marked completed");
  await page.getByRole("button", { name: "Reports" }).click();
  await expect(await page.getByText(/Corporate investor repayment eligibility:/).isVisible(), "Corporate 45-day repayment report is missing");
  await expect(await page.getByText(/Net Profit \/ Loss/).isVisible(), "Financial summary page is missing net profit/loss");
  await expect(await page.getByText(/Post-event Settlements/).isVisible(), "Post-event settlement processing section is missing");
  await page.getByRole("button", { name: "Process Settlements" }).click();
  await expect(await page.getByText(/Investor: Apex Growth Partners - Settled/).isVisible(), "Investor settlement processing did not update status");

  await page.getByRole("button", { name: "Lifecycle" }).click();
  await page.getByRole("button", { name: "Archive Event" }).click();
  await expect(await page.getByText("Archived").first().isVisible(), "Archive completed event did not work");

  await page.getByRole("button", { name: /Neha Kapoor Annual Day/ }).click();
  await page.getByRole("button", { name: "Lifecycle" }).click();
  await page.getByRole("button", { name: "Cancel Event" }).click();
  await expect(await page.getByRole("status").filter({ hasText: "Cancellation reason is mandatory" }).isVisible(), "Cancel should require a reason");
  await page.getByPlaceholder("Mandatory cancellation reason").fill("Client postponed budget approval.");
  await page.getByRole("button", { name: "Cancel Event" }).click();
  await expect(await page.getByText("Cancelled").first().isVisible(), "Cancellation did not update status");
  await expect(await page.getByText("Client postponed budget approval.").isVisible(), "Cancellation reason was not retained");

  report = await pageReport(page);
  expect(!report.bodyOverflow && report.offscreen.length === 0, "Events interactions caused overflow", report);
  expect(consoleIssues.length === 0, "Console warnings/errors were emitted", consoleIssues);
  await page.screenshot({ path: `${screenshotDir}/events-interactions-1440.png`, fullPage: true });
  await page.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(baseUrl);
  await mobile.getByRole("button", { name: "Events", exact: true }).click();
  await mobile.waitForSelector(".eventsDashboard");
  const mobileReport = await pageReport(mobile);
  expect(!mobileReport.bodyOverflow && mobileReport.offscreen.length === 0, "Events mobile has overflow", mobileReport);
  await mobile.screenshot({ path: `${screenshotDir}/events-mobile-390.png`, fullPage: true });
  await mobile.close();

  console.log(JSON.stringify({ ok: true, screenshots: screenshotDir }, null, 2));
} finally {
  await browser.close();
}

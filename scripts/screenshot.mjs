import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto("http://localhost:3002");
await page.waitForLoadState("networkidle");
await new Promise((r) => setTimeout(r, 1500));

// Default state — general selected
await page.screenshot({ path: "screenshot-purpose-default.png" });

// Click "코드 생성"
await page.locator("button").filter({ hasText: "코드 생성" }).click();
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: "screenshot-purpose-code.png" });

// Click "마케팅·카피"
await page.locator("button").filter({ hasText: "마케팅" }).click();
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: "screenshot-purpose-marketing.png" });

// Mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.goto("http://localhost:3002");
await mobile.waitForLoadState("networkidle");
await new Promise((r) => setTimeout(r, 1200));
await mobile.screenshot({ path: "screenshot-purpose-mobile.png" });

await browser.close();
console.log("Done");

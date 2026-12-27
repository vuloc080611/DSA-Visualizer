import { test, expect } from "@playwright/test";

test.describe("DSA Visualizer E2E", () => {
  test("home page loads cleanly and filters algorithms by search query", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await expect(page.getByText("Next.js 16").first()).toBeVisible();
    await expect(page.getByText(/37 thuật toán/i).first()).toBeVisible();

    const searchInput = page.getByPlaceholder("Tìm kiếm thuật toán...");
    await expect(searchInput).toBeVisible();
    await searchInput.fill("Quick Sort");

    await expect(page.locator('a[href="/visualizer/quick-sort"]').first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("entry lesson is unlocked and sequential lock protects later lessons", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // Entry lesson 00.1 is always unlocked
    await page.goto("/learn/course-intro");
    await expect(page.getByRole("button", { name: /1\. Lý thuyết/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /2\. Xem & Thử Demo/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /3\. Thực hành Quiz/i })).toBeVisible();

    // Toggle syllabus sidebar
    await page.getByRole("button", { name: "Khóa học", exact: true }).click();
    await page.getByRole("button", { name: /1\. Lý thuyết/i }).click();

    // Later lesson without prior progress shows sequential lock card
    await page.goto("/visualizer/bubble-sort");
    await expect(page.getByText("Bài học đang bị khóa")).toBeVisible();
    await expect(page.getByRole("link", { name: /Học bài tiếp theo cần Pass/i })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("unlocked visualizer supports playback, keyboard steps, stage tabs, and Challenge Mode", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      window.localStorage.setItem("dsa_completed_algorithms", JSON.stringify(["bubble-sort"]));
    });

    await page.goto("/visualizer/bubble-sort");

    // Verify step counter starts at Bước 1
    await expect(page.getByText(/Bước\s*1\s*\//)).toBeVisible();

    // Step forward via button -> Bước 2
    await page.locator('button[title="Bước kế tiếp"]').click();
    await expect(page.getByText(/Bước\s*2\s*\//)).toBeVisible();

    // Step forward via keyboard ArrowRight -> Bước 3
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText(/Bước\s*3\s*\//)).toBeVisible();

    // Step back via button -> Bước 2
    await page.locator('button[title="Bước trước đó"]').click();
    await expect(page.getByText(/Bước\s*2\s*\//)).toBeVisible();

    // Reset via button -> Bước 1
    await page.locator('button[title="Quay về bước đầu tiên"]').click();
    await expect(page.getByText(/Bước\s*1\s*\//)).toBeVisible();

    // Switch to Challenge Mode and back to Auto Visualizer
    await page.getByRole("button", { name: /Tự giải bằng tay \(Challenge\)/i }).click();
    await expect(page.getByRole("button", { name: /Mô phỏng tự động/i })).toBeVisible();
    await page.getByRole("button", { name: /Mô phỏng tự động/i }).click();
    await expect(page.locator('button[title="Bước kế tiếp"]')).toBeVisible();

    // Switch learning stage tabs
    await page.getByRole("button", { name: /1\. Lý thuyết/i }).click();
    await page.getByRole("button", { name: /3\. Thực hành Quiz/i }).click();
    await page.getByRole("button", { name: /2\. Xem & Thử Demo/i }).click();

    expect(pageErrors).toEqual([]);
  });

  test("live code playground and core secondary routes render without runtime errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    for (const route of ["/playground", "/compare", "/roadmap", "/cheatsheet"]) {
      const response = await page.goto(route);
      expect(response?.status(), `Expected 200 OK for ${route}`).toBe(200);
      await expect(page.locator("body")).not.toBeEmpty();
    }

    expect(pageErrors).toEqual([]);
  });

  test("cheatsheet and roadmap respect light theme without dark-only backgrounds", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("theme", "light");
    });

    for (const route of ["/cheatsheet", "/roadmap"]) {
      await page.goto(route);
      await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
      const wrapperBg = await page.locator("div.min-h-screen").first().evaluate((el) => {
        return window.getComputedStyle(el).backgroundColor;
      });
      // Must not be dark slate-950 rgb(2, 6, 23) in light mode
      expect(wrapperBg, `Expected light background on ${route}`).not.toBe("rgb(2, 6, 23)");
    }
  });
});

import { test, expect } from "@playwright/test";

test.describe("DSA Visualizer E2E", () => {
  test("home page loads cleanly and filters algorithms by search query", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await expect(page.getByRole("link", { name: "Xem Quick Sort chạy" })).toBeVisible();
    await expect(page.getByText(/37 thuật toán/i).first()).toBeVisible();

    const searchInput = page.getByPlaceholder("Tìm kiếm thuật toán...");
    await expect(searchInput).toBeVisible();
    await searchInput.fill("Quick Sort");

    await expect(page.locator('a[href="/visualizer/quick-sort"]').first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("course suggests lesson order but lets learners skip ahead", async ({ page }) => {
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

    // A later course lesson suggests the earlier one first, and can be skipped
    await page.goto("/learn/bubble-sort");
    await expect(page.getByText("Chưa tới bài này")).toBeVisible();
    await expect(page.getByRole("link", { name: /Học tiếp: 00\.1/ })).toBeVisible();
    await page.getByRole("button", { name: "Bỏ qua, xem luôn" }).click();
    await expect(page.getByRole("button", { name: /2\. Xem & Thử Demo/i })).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("every algorithm page opens for a first-time visitor", async ({ page }) => {
    for (const id of ["quick-sort", "dijkstra", "knapsack-01", "segment-tree"]) {
      await page.goto(`/visualizer/${id}`);
      await expect(page.getByText(/Bước\s*1\s*\//)).toBeVisible();
    }
  });

  test("visualizer supports playback, keyboard steps, stage tabs, and Challenge Mode", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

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

  test("search ignores Vietnamese diacritics and spacing", async ({ page }) => {
    await page.goto("/");
    const search = page.getByPlaceholder("Tìm kiếm thuật toán...");
    const cards = page.locator('#algorithms a[href^="/visualizer/"]');

    await search.fill("quicksort");
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveAttribute("href", "/visualizer/quick-sort");

    await search.fill("sap xep");
    await expect(page.locator('#algorithms a[href="/visualizer/merge-sort"]')).toBeVisible();
  });

  test("search dialog opens with Ctrl+K and Enter goes to the first result", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Xem Quick Sort chạy" })).toBeVisible();
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Tìm kiếm thuật toán" });
    await dialog.getByRole("textbox").fill("tim kiem nhi phan");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/visualizer\/binary-search$/);
  });

  test("playback shortcuts leave browser and button keys alone", async ({ page }) => {
    await page.goto("/visualizer/quick-sort");
    await expect(page.getByText(/Bước\s*1\s*\//)).toBeVisible();

    const reloadPrevented = await page.evaluate(() => {
      const event = new KeyboardEvent("keydown", {
        key: "r",
        code: "KeyR",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      document.body.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(reloadPrevented).toBe(false);

    // Space presses the focused button, and does not also start playback
    await page.locator('button[title="Bước kế tiếp"]').focus();
    await page.keyboard.press("Space");
    await expect(page.getByText(/Bước\s*2\s*\//)).toBeVisible();
    await page.waitForTimeout(900);
    await expect(page.getByText(/Bước\s*2\s*\//)).toBeVisible();
  });

  for (const width of [1024, 1200, 1280, 1366]) {
    test(`header fits at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 768 });
      await page.goto("/");
      const header = page.locator("header");
      for (const name of ["Thuật toán", "Khóa học", "So sánh", "Playground", "Mã nguồn trên GitHub"]) {
        const control = header.getByRole("link", { name, exact: true });
        await expect(control).toBeVisible();
        const box = await control.boundingBox();
        expect(box!.x + box!.width, name).toBeLessThanOrEqual(width);
      }
    });
  }
});

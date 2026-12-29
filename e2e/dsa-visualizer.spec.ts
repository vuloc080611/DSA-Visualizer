import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { PLAYGROUND_CHALLENGES } from "../lib/playground/presets";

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

  test("a shared visualizer link restores input and step", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/visualizer/quick-sort");
    await page.getByRole("button", { name: "Tùy chỉnh mảng..." }).click();
    await page.getByPlaceholder("Ví dụ: 35, 12, 89").fill("9, 4, 7, 1");
    await page.getByRole("button", { name: "Áp dụng dữ liệu" }).click();
    const next = page.locator('button[title="Bước kế tiếp"]');
    await next.click();
    await next.click();
    await page.getByRole("button", { name: /^Chia sẻ/ }).click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(link).search).toBe("?a=9,4,7,1&step=3");

    await page.goto("/cheatsheet");
    await page.goto(link);
    await expect(page.getByText(/Bước\s*3\s*\//)).toBeVisible();

    // New input starts from the beginning again
    await page.getByRole("button", { name: "Ngẫu nhiên" }).click();
    await expect(page.getByText(/Bước\s*1\s*\//)).toBeVisible();
  });

  test("the home page button starts Quick Sort playing", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Xem Quick Sort chạy" }).click();
    await expect(page.getByRole("button", { name: "Tạm dừng" }).first()).toBeVisible();
    await expect(page.getByText(/Bước\s*[3-9]\s*\//)).toBeVisible();
  });

  test("a graph typed by the learner runs, explains mistakes and survives sharing", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/visualizer/bellman-ford");
    await page.getByRole("button", { name: /Nhập đồ thị của bạn/ }).click();
    const edges = page.getByLabel("Danh sách cạnh");
    await expect(edges).toHaveValue(/^S A 6/);

    await edges.fill("A B 1\nB C x");
    await page.getByRole("button", { name: "Vẽ và chạy" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Dòng 2" })).toBeVisible();

    await edges.fill("A B 1\nB A -2");
    await page.getByLabel("Đỉnh bắt đầu").selectOption("B");
    await page.getByRole("button", { name: "Vẽ và chạy" }).click();
    await expect(edges).toBeHidden();

    await page.getByRole("button", { name: /^Chia sẻ/ }).click();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toContain("?g=A.B.1_B.A.-2&s=B");
    await page.goto(link);
    const timeline = page.getByRole("slider", { name: "Bước đang xem" });
    await expect(timeline).toHaveAttribute("max", /[1-9]/); // steps exist only once the page is interactive
    await timeline.press("End");
    await expect(page.getByText(/CÓ CHU TRÌNH ÂM/).first()).toBeVisible();
  });

  test("a tree can be built from the learner's own numbers", async ({ page }) => {
    await page.goto("/visualizer/bst");
    await page.getByRole("button", { name: /Tùy chỉnh dãy số cây/ }).click();
    await page.getByLabel(/Các số chèn vào cây/).fill("8 3 10");
    await page.getByRole("button", { name: "Áp dụng dữ liệu" }).click();
    await page.getByRole("button", { name: /Tiếp:/ }).click();
    await expect(page.getByText("Bắt đầu chèn giá trị 8 vào cây BST.").first()).toBeVisible();
  });

  test("code stays in step with the animation and the language is remembered", async ({ page }) => {
    await page.goto("/visualizer/bubble-sort?a=3,1,2&step=3");
    const active = page.locator("[data-active-line]");
    await expect(active).toContainText("int tmp = arr[j];");
    await page.getByRole("button", { name: "Python", exact: true }).click();
    await expect(active).toContainText("arr[j], arr[j + 1] = arr[j + 1], arr[j]");
    await page.goto("/visualizer/quick-sort");
    await expect(active).toContainText("def quick_sort");
  });

  test("presentation mode hides the site, follows the keyboard and leaves with Escape", async ({ page }) => {
    await page.goto("/visualizer/quick-sort");
    await page.getByRole("button", { name: "Trình chiếu toàn màn hình" }).click();
    const stage = page.getByRole("region", { name: /^Trình chiếu/ });
    await expect(stage).toBeVisible();
    await expect(page.locator("body > header")).toBeHidden();
    await expect(stage.getByText(/^1\/\d+$/)).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(stage.getByText(/^2\/\d+$/)).toBeVisible();
    await page.keyboard.press("c");
    await expect(stage.getByRole("region", { name: /^Code/ })).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(stage).toBeHidden();
    await expect(page.locator("body > header")).toBeVisible();
    await expect(page.getByText(/BƯỚC 2 \/|Bước 2 \//i).first()).toBeVisible();
  });

  test("opening a link deep into custom data does not count as having finished", async ({ page }) => {
    await page.goto("/visualizer/bst?a=1,2,3,4,5,6,7,8,9,10,11,12&step=70");
    await expect(page.getByText(/70 \/ 108/).first()).toBeVisible();
    const stored = await page.evaluate(() => JSON.stringify(localStorage));
    expect(stored).not.toContain('demoCompleted\\\":true');
  });

  for (const theme of ["light", "dark"] as const) {
    for (const path of ["/", "/visualizer/quick-sort", "/visualizer/bfs", "/learn", "/compare", "/playground", "/roadmap", "/cheatsheet"]) {
      test(`no serious accessibility problems on ${path} (${theme})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        // Text that is still fading in has no meaningful contrast yet.
        await page.waitForFunction(() =>
          document.getAnimations().every((a) => a.effect?.getComputedTiming().iterations === Infinity || a.playState !== "running")
        );
        const { violations } = await new AxeBuilder({ page }).analyze();
        const serious = violations
          .filter((v) => v.impact === "critical" || v.impact === "serious")
          .map((v) => `${v.id} ×${v.nodes.length}: ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ""}`);
        expect(serious).toEqual([]);
      });
    }
  }

  test("sitemap, robots and link previews are served", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/visualizer/quick-sort</loc>");
    expect((await request.get("/robots.txt")).ok()).toBe(true);
    const html = await (await request.get("/visualizer/quick-sort")).text();
    const image = html.match(/og:image" content="([^"]+)"/)![1].replace(/&amp;/g, "&");
    const preview = await request.get(new URL(image).pathname);
    expect(preview.headers()["content-type"]).toBe("image/png");
  });

  test.describe("code playground isolation", () => {
    const shareUrl = (code: string) =>
      `/playground#share=${Buffer.from(JSON.stringify({ mode: "array", code })).toString("base64")}`;
    const run = (page: Page) => page.getByRole("button", { name: /Chạy & Mô phỏng/ }).click();

    test("a shared link waits for the reader and keeps their own draft", async ({ page }) => {
      const draft = { mode: "array", presetId: "bubble-sort", code: "function run(a) { return a; } // mine", input: {} };
      await page.goto("/playground");
      await page.evaluate((d) => localStorage.setItem("dsa_pg_draft_v2", JSON.stringify(d)), draft);

      await page.goto("/cheatsheet");
      await page.goto(shareUrl(`function run(a, viz) { console.log("ran-shared"); viz(a); }`));
      await expect(page.getByText("Đây là code người khác chia sẻ.")).toBeVisible();
      await page.waitForTimeout(1200);
      await expect(page.getByText("ran-shared", { exact: true })).toHaveCount(0);
      expect(await page.evaluate(() => localStorage.getItem("dsa_pg_draft_v2"))).toContain("// mine");

      await run(page);
      await expect(page.getByText("ran-shared", { exact: true }).first()).toBeVisible();

      await page.getByRole("button", { name: "Về bài của tôi" }).click();
      await expect(page.locator("textarea").first()).toHaveValue(/\/\/ mine/);
      expect(page.url()).not.toContain("#share");
    });

    test("user code cannot reach the page, storage or network", async ({ page }) => {
      await page.goto(
        shareUrl(`function run(a, viz) {
          const g = (function () {}).constructor("return this")();
          const seen = ["document", "localStorage", "fetch", "XMLHttpRequest", "indexedDB", "importScripts", "postMessage"]
            .map((k) => k + ":" + typeof g[k]).join(" ");
          console.log(seen);
          console.log("proto:" + typeof Object.getPrototypeOf(Object.getPrototypeOf(g)).fetch);
          viz(a);
        }`)
      );
      await run(page);
      await expect(
        page.getByText(
          "document:undefined localStorage:undefined fetch:undefined XMLHttpRequest:undefined indexedDB:undefined importScripts:undefined postMessage:undefined"
        ).first()
      ).toBeVisible();
      await expect(page.getByText("proto:undefined").first()).toBeVisible();
    });

    test("lesson judge, bug hunt and benchmark still report results", async ({ page }) => {
      await page.goto("/visualizer/linear-search");
      await page.getByRole("button", { name: /4\. Code & Chấm bài/ }).click();
      await page.locator("textarea").fill(
        "function linearSearch(arr, target) { for (let i = 0; i < arr.length; i++) if (arr[i] === target) return i; return -1; }"
      );
      await page.getByRole("button", { name: "Chạy Test Cases" }).click();
      await expect(page.getByText("Đã Pass Test Cases")).toBeVisible();

      await page.goto("/playground");
      await page.getByRole("button", { name: /Benchmark Big-O/ }).click();
      await page.getByRole("button", { name: /Chạy Benchmark/ }).click();
      await expect(page.getByText("N = 150").first()).toBeVisible();

      await page.getByRole("button", { name: /Săn Bug/ }).click();
      await page.getByRole("button", { name: /Kiểm tra Test Cases/ }).click();
      const bugTask = PLAYGROUND_CHALLENGES.find((t) => t.kind === "bug-hunt")!;
      await expect(page.getByText(bugTask.testCases[0].name).first()).toBeVisible();
    });

    test("runaway recursion is stopped while the page stays usable", async ({ page }) => {
      await page.goto(
        shareUrl(`function fib(n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
        function run(a, viz) { viz(a); return fib(70); }`)
      );
      await run(page);
      await page.getByRole("button", { name: /Thư viện/ }).click({ timeout: 1500 });
      await page.keyboard.press("Escape");
      await expect(page.getByText(/Đã dừng vì code chạy quá lâu/).first()).toBeVisible({ timeout: 8000 });
    });
  });
});

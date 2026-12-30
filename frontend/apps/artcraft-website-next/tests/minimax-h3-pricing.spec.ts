import { expect, test } from "@playwright/test";

test("H3 requires a current quote and a separate Generate click after login", async ({ page }) => {
  let loggedIn = false;
  const submissions: Record<string, unknown>[] = [];
  await page.route("**/v1/**", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    if (path === "/v1/login") loggedIn = true;
    if (path === "/v1/omni_gen/cost/video") {
      const settings = req.postDataJSON();
      expect(settings.model).toBe("minimax_h3");
      expect(settings).not.toHaveProperty("prompt");
      return route.fulfill({ json: { success: true, cost_in_credits: loggedIn ? 124 : 125 } });
    }
    if (path === "/v1/omni_gen/generate/video") {
      submissions.push(req.postDataJSON());
      return route.fulfill({ json: { success: true, inference_job_token: "jinf_fixture" } });
    }
    return route.fulfill({ json: { success: true, logged_in: loggedIn } });
  });
  await page.goto("/minimax-h3", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: /Generate.*125 credits/ })).toBeVisible();
  await expect(page).not.toHaveTitle(/free/i);
  await page.getByPlaceholder("Describe the video you want to generate…").fill("A lighthouse");
  await page.getByRole("button", { name: /Generate.*125 credits/ }).click();
  await page.getByRole("button", { name: /Already have an account/ }).click();
  await page.locator("#gate-login-user").fill("local@example.test");
  await page.locator("#gate-login-password").fill("fixture-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  const generate = page.getByRole("button", { name: /Generate.*124 credits/ });
  await expect(generate).toBeEnabled();
  expect(submissions).toHaveLength(0);
  await generate.click();
  await expect.poll(() => submissions.length).toBe(1);
  expect(submissions[0]).toMatchObject({
    model: "minimax_h3", prompt: "A lighthouse", resolution: "two_k", duration_seconds: 10,
  });
});

test("H3 cannot submit on a missing or stale estimate, including the keyboard shortcut", async ({ page }) => {
  let attempts = 0;
  let submissions = 0;
  await page.route("**/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/v1/omni_gen/generate/video") submissions++;
    if (path === "/v1/omni_gen/cost/video") {
      const duration = route.request().postDataJSON().duration_seconds;
      if (duration === 10) return route.fulfill({ json: { success: true, cost_in_credits: 125 } });
      attempts++;
      return route.fulfill({ json: attempts === 1
        ? { success: true }
        : { success: true, cost_in_credits: 63 } });
    }
    return route.fulfill({ json: { success: true, logged_in: true, user: { username: "fixture" } } });
  });
  await page.goto("/minimax-h3", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: /Generate.*125 credits/ })).toBeVisible();
  const prompt = page.getByPlaceholder("Describe the video you want to generate…");
  await prompt.fill("A lighthouse");
  await expect(page.getByRole("button", { name: /Generate.*125 credits/ })).toBeEnabled();
  await page.locator("#h3-duration").click();
  await page.getByRole("option", { name: "5s", exact: true }).click();
  await expect(page.getByText(/Price unavailable/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Generate", exact: true })).toBeDisabled();
  await prompt.press("Control+Enter");
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.getByRole("button", { name: /Generate.*63 credits/ })).toBeEnabled();
  expect(submissions).toBe(0);
});

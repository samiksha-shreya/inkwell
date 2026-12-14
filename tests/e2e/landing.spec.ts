import { expect, test } from "@playwright/test";

test("a visitor can try the page, then open a demo without an account", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Write it together." })).toBeVisible();

  const editor = page.getByLabel("Try the editor");
  await page.getByRole("button", { name: "Resolve" }).click({ timeout: 20_000 });
  await expect(editor).toContainText("from 7:30 pm");
  await editor.getByText("Friday dinner").click();
  await page.keyboard.type("Hi ");
  await expect(editor).toContainText("Hi ");

  await page.getByRole("tab", { name: /Shared with me/ }).click();
  await page.getByRole("button", { name: "Open Studio handbook in the demo" }).click();
  await expect(page.getByText("View only")).toBeVisible();

  // It's an ordinary workspace: documents can be opened, edited and saved.
  await page.getByRole("link", { name: "Back to documents" }).click();
  await page.getByRole("link", { name: "Open Spring launch plan" }).click();
  await expect(page.getByRole("button", { name: "Comments (1 open)" })).toBeVisible();
  await page.getByLabel("Document body").getByText("Press kit").click();
  await page.keyboard.type("!");
  await expect(page.getByTestId("save-status")).toHaveText("Saved");
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { name: "Make your first page." })).toBeVisible();
});

test("the history example plays by itself and can be dragged", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider");
  await slider.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect(slider).toHaveValue("4", { timeout: 12_000 });
  await slider.fill("0");
  await expect(page.getByText("We are writing to inform you")).toBeVisible();
});

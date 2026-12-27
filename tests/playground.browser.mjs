import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { preview as servePreview } from "vite";

let browser;
before(async () => {
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
});

async function preview(t, path = "index.html", width = 1280, engine = browser) {
  const context = await engine.newContext({ viewport: { width, height: 844 }, offline: true });
  t.after(async () => context.close());
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  await page.goto(new URL("../dist/preview/" + path, import.meta.url).href);
  return page;
}

test("a shared view and its notes remain tied to the selected example after a reload", async (t) => {
  const page = await preview(t);
  await page.getByRole("button", { name: "Escuro", exact: true }).click();
  await page.getByLabel("Tema da prévia").selectOption("tide");
  await page.getByRole("button", { name: "Sem permissão" }).click();
  await page.getByRole("button", { name: "Notas do cenário" }).click();
  const note = page.getByRole("dialog").getByRole("textbox");
  await note.fill("Compare denied access");
  await page.reload();
  const control = page
    .frameLocator("iframe")
    .getByRole("switch", { name: "Show task progress cards" });
  await control.waitFor({ state: "attached" });
  assert.equal(await control.isDisabled(), true);
  await page.getByRole("button", { name: "Notas do cenário" }).click();
  assert.equal(await note.inputValue(), "Compare denied access");
  await page.getByRole("button", { name: "Concluir" }).click();
  await page.getByRole("button", { name: "Padrão" }).click();
  await page.getByRole("button", { name: "Notas do cenário" }).click();
  assert.equal(await note.inputValue(), "");
});

test("session actions stay inside the narrow viewport and return focus on dismissal", async (t) => {
  const page = await preview(t, "canvas.html?f=30", 320);
  const trigger = page.getByRole("button", { name: /^Open session menu: Family trip/ });
  await trigger.focus();
  await trigger.press("Enter");
  const menu = page.getByRole("menu", { name: /^Open session menu: Family trip/ });
  await menu.waitFor();
  await menu.evaluate(async (el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const rect = await menu.boundingBox();
  assert.ok(rect && rect.x >= 0 && rect.x + rect.width <= page.viewportSize().width);
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "hidden" });
  assert.ok(await trigger.evaluate((el) => el === document.activeElement));
  await trigger.press("Enter");
  await menu.waitFor();
  await page.keyboard.press("r");
  await page.getByRole("dialog", { name: "Rename session" }).waitFor();
});

test("retry restores the unavailable setting and only reports success after the save", async (t) => {
  const page = await preview(t, "canvas.html?f=42&state=2");
  const toggle = page.getByRole("switch", { name: "Decision assistance" });
  const retry = page.getByRole("button", { name: "Retry" });
  await retry.waitFor();
  assert.equal(await toggle.count(), 0);
  await retry.click();
  await page.getByText("Saving…", { exact: true }).waitFor();
  assert.equal(await retry.isDisabled(), true);
  assert.equal(await toggle.getAttribute("aria-disabled"), "true");
  await page.getByText("Saved", { exact: true }).waitFor();
  assert.equal(await toggle.isChecked(), true);
  assert.equal(await toggle.isEnabled(), true);
});

async function webkitPreview(t, path) {
  const web = await webkit.launch();
  t.after(() => web.close());
  return preview(t, path, 400, web);
}

test("WebKit lets the keyboard change a question answer after a pointer selection", async (t) => {
  const page = await webkitPreview(t, "canvas.html?f=34&state=2");
  await page.getByRole("radio", { name: /Summary/ }).click();
  await page.keyboard.press("ArrowDown");
  await page.getByRole("button", { name: "Submit" }).click();
  await page.getByText(/Full report · Preview only/).waitFor();
});

test("WebKit restores keyboard access to the button after cancelling a rename by pointer", async (t) => {
  const page = await webkitPreview(t, "canvas.html?f=21&state=1");
  const opener = page.getByRole("button", { name: "Rename project" });
  await opener.click();
  await page.getByRole("textbox").fill("Unconfirmed change");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(await page.getByRole("status").textContent(), "Release notes");
  assert.ok(await opener.evaluate((el) => el === document.activeElement));
});

test("a single pointer click completes a decision above the resting phone composer", async (t) => {
  const page = await preview(t, "canvas.html?f=34", 400);
  await page.getByRole("button", { name: "Allow once", exact: true }).click();
  await page.getByRole("button", { name: "Next request" }).click();
  await page.getByRole("button", { name: "Deny" }).click();
  await page.getByRole("button", { name: "Reset" }).waitFor();
});

test("opening the component library keeps the current screen and its unsent draft", async (t) => {
  const page = await preview(t, "index.html#screen=sessions");
  const app = page.frameLocator("iframe");
  await app.getByRole("link", { name: "New session" }).click();
  const input = app.getByRole("textbox", { name: "Chat composer" });
  await input.fill("Draft for this session");
  await page.getByRole("button", { name: "Playground", exact: true }).click();
  await page.getByRole("button", { name: "Prévia", exact: true }).waitFor();
  await page.getByRole("button", { name: "Telas", exact: true }).click();
  assert.equal(await input.inputValue(), "Draft for this session");
  assert.equal(await page.getByRole("button", { name: "Copiar link do cenário" }).count(), 0);
});

for (const [path, file] of [
  ["screens.html#screen=chat&case=file", "Release notes.md"],
  ["canvas.html?f=35&state=1", "notes.md"],
]) {
  test("Escape returns focus to the attachment that opened " + file, async (t) => {
    const page = await preview(t, path);
    const open = page.getByRole("button", { name: "Open " + file + " in the side panel" });
    await open.press("Enter");
    const close = page.getByRole("button", { name: "Close panel" });
    await close.waitFor();
    assert.ok(await close.evaluate((el) => el === document.activeElement));
    await page.keyboard.press("Escape");
    await close.waitFor({ state: "hidden" });
    assert.ok(await open.evaluate((el) => el === document.activeElement));
  });
}

test("a completed retry survives cancelling an automation edit", async (t) => {
  const page = await preview(t, "canvas.html?f=40&state=2");
  await page.getByRole("button", { name: "Run now" }).click();
  const completed = page.getByRole("button", { name: /^Completed/ });
  await completed.waitFor();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await completed.waitFor();
});

test("the most recent session stays visible after filtering, without a broken share link", async (t) => {
  const page = await preview(t, "canvas.html?f=30");
  await page.getByRole("link", { name: "New session" }).click();
  await page.getByRole("dialog").getByRole("textbox").fill("Review the design");
  await page.getByRole("button", { name: "Create" }).click();
  const trigger = page.getByRole("button", { name: "Open session menu: Review the design" });
  await trigger.click();
  assert.ok(await page.getByRole("menuitem", { name: "Copy link" }).isDisabled());
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByText("More", { exact: true }).click();
  await page.getByLabel("Updated within").fill("1");
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("button", { name: /^Open session menu:/ }).count(), 1);
  assert.ok(await trigger.isVisible());
});

test("WebKit opens the chat model picker with one click from an empty mobile draft", async (t) => {
  const page = await webkitPreview(t, "screens.html#screen=chat");
  await page.getByRole("textbox", { name: "Chat composer" }).focus();
  await page.getByRole("button", { name: /^Chat model:/ }).click();
  await page.getByRole("combobox", { name: "Search models" }).waitFor();
});

test("the sandboxed Workboard can load fonts from a static preview without cross-origin headers", async (t) => {
  const server = await servePreview({
    configFile: false,
    build: { outDir: "dist/preview" },
    preview: { host: "127.0.0.1", port: 0, cors: false },
  });
  t.after(() => server.close());
  const page = await browser.newPage();
  t.after(() => page.close());
  const port = server.httpServer.address().port;
  await page.goto(`http://127.0.0.1:${port}/canvas.html?f=41`);
  const panel = page.frameLocator("iframe[title=Workboard]").locator(".workboard-board").first();
  await panel.waitFor({ timeout: 5000 });
  const fonts = await panel.evaluate(async (board) => {
    const loaded = await board.ownerDocument.fonts.ready;
    return [...loaded].filter((font) => font.status === "loaded").length;
  });
  assert.ok(fonts > 0);
});

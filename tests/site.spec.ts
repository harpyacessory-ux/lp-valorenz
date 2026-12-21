import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("página completa, SEO, links internos e ausência de erros de execução", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/Valorenz.*B2B/);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".solution-card")).toHaveCount(4);
  const badAnchors = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute("href")!)
        .filter((href) => !document.getElementById(href.slice(1))),
    );
  expect(badAnchors).toEqual([]);
  expect(
    await page
      .locator('script[type="application/ld+json"]')
      .evaluate((el) => JSON.parse(el.textContent || "{}")["@graph"].length),
  ).toBe(2);
  expect(
    await page.locator('link[rel="canonical"]').getAttribute("href"),
  ).toMatch(/^https:\/\//);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(page.locator(".cookie-banner")).toBeHidden();
  expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
  expect(errors).toEqual([]);
});

test("FAQ e navegação móvel funcionam com teclado", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await expect(page.locator("#mobile-nav")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-nav")).toBeHidden();
    await page.getByRole("button", { name: "Abrir menu" }).click();
    await page
      .locator("#mobile-nav")
      .getByRole("link", { name: "Soluções" })
      .click();
    await expect(page.locator("#mobile-nav")).toBeHidden();
    await expect(page).toHaveURL(/#solucoes$/);
  }
  const question = page.locator(".faq-list details").first();
  await question.locator("summary").click();
  await expect(question).toHaveAttribute("open", "");
  await expect(question.locator("p")).toBeVisible();
});

test("formulário exige consentimento e prepara mensagem sem declarar envio", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    (window as any).__opened = [];
    (window as any).__events = [];
    window.open = ((url: string) => {
      (window as any).__opened.push(url);
      return null;
    }) as typeof window.open;
    document.addEventListener("valorenz:conversion", (event: any) =>
      (window as any).__events.push(event.detail),
    );
  });
  await page.getByLabel("Seu nome").fill("Pessoa de Teste");
  await page.getByLabel("Empresa", { exact: false }).fill("Empresa de Teste");
  await page.getByLabel("E-mail profissional").fill("teste@example.com");
  await page
    .getByLabel("Qual é o principal desafio?")
    .fill("Avaliar novos segmentos industriais.");
  await page.getByRole("button", { name: "Continuar no WhatsApp" }).click();
  expect(await page.evaluate(() => (window as any).__opened.length)).toBe(0);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continuar no WhatsApp" }).click();
  const url = new URL(await page.evaluate(() => (window as any).__opened[0]));
  expect(url.origin + url.pathname).toBe("https://wa.me/5511910819952");
  expect(url.searchParams.get("text")).toContain("Pessoa de Teste");
  expect(url.searchParams.get("text")).toContain(
    "Avaliar novos segmentos industriais.",
  );
  await expect(page.getByRole("status")).toContainText(
    "Confirme o envio no WhatsApp",
  );
  await expect(page.getByRole("status").getByRole("link")).toHaveAttribute(
    "href",
    url.href,
  );
  const tracked = await page.evaluate(() => (window as any).__events);
  expect(tracked).toContainEqual({
    event: "contact_form_whatsapp_open",
    channel: "whatsapp",
  });
  expect(JSON.stringify(tracked)).not.toContain("teste@example.com");
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test("solução escolhida é levada ao contato sem sobrescrever mensagem", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Conversar sobre diagnóstico" }).click();
  await expect(page.getByLabel("Qual é o principal desafio?")).toHaveValue(
    /diagnóstico/,
  );
  await page
    .getByLabel("Qual é o principal desafio?")
    .fill("Minha mensagem deve ser preservada.");
  await page.getByRole("link", { name: "Explorar oportunidades" }).click();
  await expect(page.getByLabel("Qual é o principal desafio?")).toHaveValue(
    "Minha mensagem deve ser preservada.",
  );
});

test("política de privacidade acessível e análise WCAG das páginas", async ({
  page,
}) => {
  for (const path of ["/", "/privacidade"]) {
    await page.goto(path);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
  await expect(
    page.getByRole("heading", { name: "Política de Privacidade", exact: true }),
  ).toBeVisible();
});

test("layout sem rolagem horizontal em telas compactas", async ({ page }) => {
  for (const width of [320, 375, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `overflow em ${width}px`,
    ).toBe(true);
  }
});

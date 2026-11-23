import { test, expect } from '@playwright/test';

const base = '';

test('catalogue photos and descriptions open the corresponding product', async ({ page }) => {
  await page.goto(`${base}/ru/products/veymur/`);
  await page.locator('.cookie-close').click();
  const product = page.locator('.product-item').first();
  const href = await product.locator('.product-item__link').getAttribute('href');
  for (const target of ['figure', 'p']) {
    await page.goto(`${base}/ru/products/veymur/`);
    const area = page.locator(`.product-item ${target}`).first();
    await area.scrollIntoViewIfNeeded();
    const bounds = await area.boundingBox();
    await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator('main h1')).toBeVisible();
    expect(
      await page
        .locator('.breadcrumbs')
        .evaluate((element) => element.scrollWidth <= element.clientWidth)
    ).toBe(true);
  }
});

test('product answers animate reversibly with the icon on the right', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/ru/products/veymur/veymur-mct-oil/');
  await page.locator('.cookie-close').click();
  const question = page.locator('.product-detail__question').first();
  const summary = question.locator('summary');
  const icon = question.locator('.product-detail__question-icons');
  const heading = await summary.locator('h3').boundingBox();
  const iconBounds = await icon.boundingBox();
  expect(iconBounds.x).toBeGreaterThan(heading.x + heading.width);
  await summary.click();
  await expect(summary).toHaveAttribute('aria-expanded', 'true');
  await expect
    .poll(() => icon.evaluate((el) => getComputedStyle(el).transform))
    .toBe('matrix(0.707107, 0.707107, -0.707107, 0.707107, 0, 0)');
  // Closing must retain the content long enough to animate it, and a fresh
  // activation must reverse it rather than being ignored until it finishes.
  await summary.click();
  await expect(summary).toHaveAttribute('aria-expanded', 'false');
  await summary.click();
  await expect(summary).toHaveAttribute('aria-expanded', 'true');
  await expect(question).toHaveAttribute('open', '');
  await expect
    .poll(() =>
      question.locator('.product-detail__answer').evaluate((el) => el.getAnimations().length)
    )
    .toBe(0);
  await summary.click();
  await expect(question).not.toHaveAttribute('open');
  await expect.poll(() => icon.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await summary.press('Enter');
  await expect(question).toHaveAttribute('open', '');
  expect(
    await question.locator('.product-detail__answer').evaluate((el) => el.getAnimations().length)
  ).toBe(0);
});

test('product questions expand with keyboard and keep one answer open', async ({ page }) => {
  for (const product of [
    'substrates/grow-bag',
    'substrates/open-top-grow-bag',
    'veymur/veymur-mct-oil'
  ]) {
    await page.goto(`/ru/products/${product}/`);
    const cookie = page.locator('.cookie-close');
    if (await cookie.isVisible()) await cookie.click();
    const questions = page.locator('.product-detail__question');
    await expect(questions).toHaveCount(3);
    await expect(page.locator('.product-detail__question[open]')).toHaveCount(0);
    const first = questions.first();
    const second = questions.nth(1);
    await first.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
    await expect(first.locator('.product-detail__answer')).toBeVisible();
    await second.locator('summary').click();
    await expect(first).not.toHaveAttribute('open');
    await expect(second).toHaveAttribute('open', '');
    await second.locator('summary').click();
    await expect(second).not.toHaveAttribute('open');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
  }
});

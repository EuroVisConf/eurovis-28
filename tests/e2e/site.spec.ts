import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('primary journeys work on desktop and mobile', async ({ page }) => {
  await page.goto('./');
  await expect(
    page.getByRole('heading', { level: 1, name: 'EuroVis 2028' }),
  ).toBeVisible();
  await expect(page.getByText('Paris, France').first()).toBeVisible();
  await expect(page.getByText('Dates to be announced').first()).toBeVisible();

  if (await page.getByText('Menu', { exact: true }).isVisible()) {
    await page.getByText('Menu', { exact: true }).click();
    await page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: 'Important dates' })
      .click();
  } else {
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByText('Submit', { exact: true })
      .click();
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: 'Important dates' })
      .click();
  }
  await expect(page).toHaveURL(/submit\/important-dates\/$/);
  await expect(
    page.getByRole('heading', { name: 'Exact dates' }),
  ).toBeVisible();

  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});

test('the compact homepage exposes the source template download', async ({
  page,
  request,
}) => {
  await page.goto('./');
  const download = page
    .getByRole('link', { name: 'Download website template (.zip)' })
    .first();
  await expect(download).toHaveAttribute('download', '');
  const href = await download.getAttribute('href');
  expect(href).toMatch(/\/assets\/downloads\/eurovis-template\.zip$/);
  const response = await request.get(href!);
  expect(response.ok()).toBe(true);
  expect((await response.body()).subarray(0, 2).toString()).toBe('PK');
});

test('the header keeps the template download unmistakable', async ({
  page,
  request,
}) => {
  await page.goto('./');
  const download = page.locator('.template-download');
  await expect(download).toBeVisible();
  await expect(download).toHaveAccessibleName(
    'Download website template (.zip)',
  );
  await expect(download).toHaveAttribute('download', '');
  const href = await download.getAttribute('href');
  expect(href).toMatch(/\/assets\/downloads\/eurovis-template\.zip$/);
  expect((await request.get(href!)).ok()).toBe(true);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    ),
  ).toBe(false);
  const downloadEvent = page.waitForEvent('download');
  await download.click();
  await downloadEvent;
  await expect(page.locator('body')).not.toHaveClass(/is-navigating/);
});

test('the homepage gives partners an honest pending region', async ({
  page,
}) => {
  await page.goto('./');
  await expect(
    page.getByRole('heading', { name: 'Partners & sponsors' }),
  ).toBeVisible();
  await expect(page.getByText('Partners will be announced.')).toBeVisible();
  await expect(page.getByText('Example partner')).toHaveCount(0);
});

test('the community footer emphasizes reviewer guidance and conduct', async ({
  page,
}) => {
  await page.goto('./');
  const footer = page.locator('footer');
  await expect(
    footer.getByRole('heading', { name: 'Community standards' }),
  ).toBeVisible();
  await expect(
    footer.getByRole('link', { name: 'Reviewer guidelines' }),
  ).toBeVisible();
  await expect(
    footer.getByRole('link', { name: 'Code of conduct' }),
  ).toBeVisible();
  await expect(
    footer.getByRole('link', { name: /Download website template/ }),
  ).toHaveCount(0);
});

test('the mobile menu becomes a full-screen focus-contained sheet', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeVisible();
  const navigation = page.getByRole('navigation', {
    name: 'Mobile navigation',
  });
  const box = await navigation.boundingBox();
  expect(box).toMatchObject({ x: 0, y: 0, width: 320, height: 800 });
  await expect(page.locator('.template-download')).toBeVisible();
  await page.getByRole('button', { name: 'Close menu' }).focus();
  await page.keyboard.type('chicken');
  await expect(page.getByRole('dialog', { name: 'Chicken run' })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test('published pages have no serious automated accessibility violations', async ({
  page,
}) => {
  await page.goto('./calls/');
  // Axe and Playwright may resolve structurally different Page augmentations.
  const axePage = page as unknown as ConstructorParameters<
    typeof AxeBuilder
  >[0]['page'];
  const results = await new AxeBuilder({ page: axePage }).analyze();
  expect(
    results.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);
});

test('missing content and missing routes explain what happened', async ({
  page,
}) => {
  await page.goto('./program/');
  await expect(page.getByText('The program is taking shape')).toBeVisible();

  const response = await page.goto('./this-page-does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'dataset',
  );
});

test('previous editions pair a responsive map with the complete archive', async ({
  page,
}, testInfo) => {
  await page.goto('./about/');
  await page.getByRole('link', { name: 'Previous editions' }).click();
  await expect(page).toHaveURL(/about\/archive\/$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Previous EuroVis editions' }),
  ).toBeVisible();
  await expect(page.locator('.edition-row')).toHaveCount(38);
  expect(
    await page.locator('.archive-map .land-shape').count(),
  ).toBeGreaterThan(20);
  if (testInfo.project.name === 'chromium') {
    const stageBox = await page.locator('.map-stage').boundingBox();
    const mapBox = await page.locator('.map-plot').boundingBox();
    expect(stageBox).not.toBeNull();
    expect(mapBox).not.toBeNull();
    expect(Math.abs(stageBox!.width - mapBox!.width)).toBeLessThan(1);
  }
  const isMobile = testInfo.project.name === 'mobile-320';
  const vienna = isMobile
    ? page.locator('.city-index a[href="#edition-2012"]')
    : page.locator('.markers a[href="#edition-2012"]');
  await expect(vienna).toBeVisible();
  await vienna.focus();
  if (!isMobile) {
    const tooltip = page.locator('.marker-tooltip[data-host="vienna-austria"]');
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText('Vienna, Austria');
    await expect(tooltip).toContainText('EuroVis 2012');
    await expect(tooltip).toContainText('VisSym 1999');
    await expect(tooltip).toContainText('Click for archive details');
  }
  await vienna.press('Enter');
  await expect(page.locator('#edition-2012')).toBeFocused();
  await expect(page.getByText('Archived site').first()).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test('track comparison exposes complete reference context', async ({
  page,
}) => {
  await page.goto('./calls/');
  await expect(page.locator('.comparison tbody tr')).toHaveCount(7);
  await expect(page.locator('.status-key .edition-pill')).toHaveCount(2);
  await expect(page.locator('.comparison tbody .edition-pill')).toHaveCount(7);
  await expect(
    page.getByRole('link', { name: 'Panels & tutorials' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Workshops' }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Dirk Bartz Prize' }).first(),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Panels & tutorials' }).click();
  await expect(
    page.getByText('Previous-edition planning context; not a current call.'),
  ).toBeVisible();
});

test('the signature chicken runner can be discovered, played, and dismissed', async ({
  page,
}) => {
  await page.goto('./');
  await page.keyboard.type('chicken');
  const game = page.getByRole('dialog', { name: 'Chicken run' });
  await expect(game).toBeVisible();
  await expect(game.getByText(/serious research expedition/)).toBeVisible();
  await expect(game.getByRole('button', { name: 'Start game' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(
    game.getByRole('img', { name: /tiny running chicken/ }),
  ).toBeVisible();
  await expect(game.locator('.runner-entity').first()).toBeVisible({
    timeout: 2_500,
  });
  await expect(game.locator('.runner-entity').first()).toHaveCSS(
    'position',
    'absolute',
  );
  await page.keyboard.press('Escape');
  await expect(game).toBeHidden();
});

test('the chicken discovery never intercepts editable controls', async ({
  page,
}) => {
  await page.goto('./');
  await page.evaluate(() => {
    const input = document.createElement('input');
    input.setAttribute('aria-label', 'Test notes');
    document.body.prepend(input);
  });
  const input = page.getByRole('textbox', { name: 'Test notes' });
  await input.pressSequentially('chicken');
  await input.press('Space');
  await expect(input).toHaveValue('chicken ');
  await expect(page.getByRole('dialog', { name: 'Chicken run' })).toBeHidden();

  await page.evaluate(() => {
    const editable = document.createElement('div');
    editable.contentEditable = 'plaintext-only';
    editable.setAttribute('role', 'textbox');
    editable.setAttribute('aria-label', 'Editable notes');
    document.body.prepend(editable);
  });
  const editable = page.getByRole('textbox', { name: 'Editable notes' });
  await editable.pressSequentially('chicken');
  await expect(page.getByRole('dialog', { name: 'Chicken run' })).toBeHidden();
});

test('reduced motion keeps the chicken runner user-stepped', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.keyboard.type('chicken');
  await page.keyboard.press('Space');
  const player = page.locator('[data-player]');
  const firstPosition = await player.getAttribute('style');
  await page.waitForTimeout(100);
  expect(await player.getAttribute('style')).toBe(firstPosition);
  await page.keyboard.press('ArrowRight');
  expect(await player.getAttribute('style')).toBe(firstPosition);
  await page.keyboard.press('Space');
  expect(await player.getAttribute('style')).not.toBe(firstPosition);
});

test('the running chicken uses a Parisian gait without disturbing reduced motion', async ({
  page,
}) => {
  await page.goto('./');
  await page.keyboard.type('chicken');
  await expect(page.locator('.paris-landmarks')).toBeVisible();
  const gait = page.locator('.chicken-gait');
  await expect(gait).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: 'Start game' }).click();
  await expect(page.locator('[data-chicken-runner]')).toHaveAttribute(
    'data-mode',
    'running',
  );
  await expect(gait).toHaveCSS('animation-name', 'chicken-gait');

  await page.getByRole('button', { name: 'Close chicken run' }).click();
  await expect(page.locator('[data-chicken-runner]')).toHaveAttribute(
    'data-mode',
    'paused',
  );
  await page.keyboard.type('chicken');
  await page.getByRole('button', { name: 'Start game' }).click();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(gait).toHaveCSS('animation-name', 'none');
});

test('essential conference information works without JavaScript', async ({
  browser,
}) => {
  const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4321/';
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  await page.goto('./');
  await expect(
    page.getByRole('heading', { level: 1, name: 'EuroVis 2028' }),
  ).toBeVisible();
  await expect(page.getByText('Dates to be announced').first()).toBeVisible();
  await expect(
    page
      .getByRole('link', { name: 'Download website template (.zip)' })
      .first(),
  ).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByText('Menu', { exact: true }).click();
  await expect(
    page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: 'Reviewer guidelines' }),
  ).toBeVisible();
  await context.close();
});

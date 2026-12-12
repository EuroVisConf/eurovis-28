import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('primary journeys work on desktop and mobile', async ({ page }) => {
  await page.goto('./');
  await expect(
    page.getByRole('heading', { level: 1, name: 'EuroVis 2028' }),
  ).toBeVisible();
  await expect(page.getByText('29 May–2 June 2028').first()).toBeVisible();
  await expect(
    page
      .getByText('International Conference Center of Sorbonne Université')
      .first(),
  ).toBeVisible();

  if (await page.getByText('Menu', { exact: true }).isVisible()) {
    await page.getByText('Menu', { exact: true }).click();
    await page
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: 'Important dates' })
      .click();
  } else {
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .locator('summary', { hasText: /^Submit$/ })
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

test('the footer exposes the website source download', async ({
  page,
  request,
}) => {
  await page.goto('./');
  const download = page.getByRole('link', {
    name: 'Download website source (.zip)',
  });
  await expect(download).toHaveAttribute('download', '');
  const href = await download.getAttribute('href');
  expect(href).toMatch(/\/assets\/downloads\/eurovis-template\.zip$/);
  const response = await request.get(href!);
  expect(response.ok()).toBe(true);
  expect((await response.body()).subarray(0, 2).toString()).toBe('PK');
});

test('the header Template button points to the LaTeX author template', async ({
  page,
}) => {
  await page.goto('./');
  const template = page.locator('.template-download');
  await expect(template).toBeVisible();
  // Until the zip is in public/assets the button explains it is coming soon.
  await expect(template).toHaveAccessibleName(
    /LaTeX author template|Download the LaTeX author template \(\.zip\)/,
  );
  const href = await template.getAttribute('href');
  expect(href).toMatch(
    /(\/guidelines\/authors\/#latex-template|eurovis28-latex-template\.zip)$/,
  );
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    ),
  ).toBe(false);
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
  // Recent Chromium exposes <summary> as part of a "group", not a button,
  // so target the disclosure toggle directly.
  const menu = page.locator('.mobile-nav > summary');
  await menu.click();
  await expect(menu.getByText('Close menu')).toBeVisible();
  const navigation = page.getByRole('navigation', {
    name: 'Mobile navigation',
  });
  const box = await navigation.boundingBox();
  expect(box).toMatchObject({ x: 0, y: 0, width: 320, height: 800 });
  await expect(page.locator('.template-download')).toBeVisible();
  await menu.focus();
  await page.keyboard.type('chicken');
  await expect(page.getByRole('dialog', { name: 'Chicken run' })).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(menu).toBeFocused();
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
  await expect(
    page.locator('.comparison tbody tr:not(.group-row)'),
  ).toHaveCount(7);
  await expect(page.locator('.comparison .group-row')).toHaveText([
    'Official tracks',
    'Awards & nominations',
  ]);
  await expect(page.locator('.status-key .edition-pill')).toHaveCount(2);
  await expect(page.locator('.comparison tbody .edition-pill')).toHaveCount(7);
  await expect(
    page.getByRole('link', { name: 'Panels & tutorials', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Workshops' }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Dirk Bartz Prize' }).first(),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Call for Panels & Tutorials' }).click();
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
  const baseURL =
    process.env.PLAYWRIGHT_BASE_URL ||
    `http://127.0.0.1:${process.env.PLAYWRIGHT_PORT || '4329'}/`;
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  await page.goto('./');
  await expect(
    page.getByRole('heading', { level: 1, name: 'EuroVis 2028' }),
  ).toBeVisible();
  await expect(page.getByText('29 May–2 June 2028').first()).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Download website source (.zip)' }),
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

test('pages carry link-preview metadata and the home page event data', async ({
  page,
  request,
}) => {
  await page.goto('./');
  const content = (selector: string) =>
    page.locator(selector).getAttribute('content');
  expect(await content('meta[property="og:type"]')).toBe('website');
  expect(await content('meta[property="og:title"]')).toBe('EuroVis 2028');
  expect(await content('meta[name="twitter:card"]')).toBe(
    'summary_large_image',
  );
  const image = await content('meta[property="og:image"]');
  expect(image).toMatch(/^https?:\/\/.+\/brand\/social-card\.png$/);
  const imagePath = new URL(image!).pathname;
  expect((await request.get(new URL(imagePath, page.url()).href)).ok()).toBe(
    true,
  );
  const event = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ??
      '{}',
  );
  expect(event).toMatchObject({ '@type': 'Event', startDate: '2028-05-29' });

  await page.goto('./news/welcome/');
  expect(await content('meta[property="og:type"]')).toBe('article');
  expect(await content('meta[property="og:url"]')).toMatch(
    /\/news\/welcome\/$/,
  );
});

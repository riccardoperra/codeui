// Run after pnpm --filter @codeui/docs-demos... run build.
// Load the shipped ES modules in a browser so Node globals cannot hide bundle errors.
import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '../..');
const pages = path.join(root, 'apps/docs/content/docs/(kit)/components');
const client = path.join(root, 'packages/docs-demos/dist/client');
const demos = globSync('*.mdx', { cwd: pages }).sort().flatMap(file => {
  const source = readFileSync(path.join(pages, file), 'utf8');
  const section = source.split(/^## Live demo\s*$/m)[1]?.split(/^## /m)[0];
  if (section === undefined) return [];
  const name = section.match(/<SolidDemo name="([^"]+)"/)?.[1];
  if (!name) throw new Error(`${file} has no live demo`);
  return name;
});
if (!demos.length) throw new Error('No component demos found');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const problems = new Set();
  page.on('pageerror', error => problems.add(error.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'https://demos.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><link rel="stylesheet" href="/demos.css">
        <style>
          body { margin: 0; font: 14px/1.4 system-ui; }
          main { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr)); gap: 16px; padding: 16px; }
          main > div { min-width: 0; padding: 16px; }
        </style><main></main>`,
    });
    // The Image demo requests a missing file to show its fallback.
    if (!/\.(js|css)$/.test(url.pathname)) return route.fulfill({ status: 404 });
    return route.fulfill({ path: path.join(client, path.basename(url.pathname)) });
  });
  await page.goto('https://demos.test/');
  await page.evaluate(async names => {
    const { mount } = await import('/client.js');
    for (const name of names) {
      const el = document.createElement('div');
      el.dataset.demo = name;
      if (name === 'dropdown-picker/basic') el.dataset.densityDemo = 'true';
      document.querySelector('main').append(el);
      try {
        await mount(name, el);
      } catch (error) {
        throw new Error(`${name} failed to mount. ${error}`);
      }
    }
  }, demos);

  for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]]) {
    await page.setViewportSize({ width, height });
    for (const theme of ['dark', 'light']) {
      const overflow = await page.evaluate(async mode => {
        document.documentElement.dataset.cuiTheme = mode;
        await new Promise(requestAnimationFrame);
        return Array.from(document.querySelectorAll('main > [data-demo]'))
          .filter(el => el.scrollWidth > el.clientWidth + 1)
          .map(el => el.dataset.demo);
      }, theme);
      for (const name of overflow) problems.add(`${name} overflows at ${width}px in ${theme} mode`);
    }
  }
  // A local preview must include its portal without resizing adjacent controls.
  const picker = page.locator('[data-demo="dropdown-picker/basic"]');
  const sibling = page.locator('[data-demo="button/basic"] button');
  const height = el => el.offsetHeight;
  const original = await sibling.evaluate(height);
  for (const [density, expected] of [['compact', 32], ['touch', 40]]) {
    await picker.evaluate((el, value) => { el.dataset.cuiDensity = value; }, density);
    const trigger = picker.locator('button');
    await trigger.click();
    const row = page.getByRole('option', { name: 'English', exact: true }).first();
    await row.waitFor({ timeout: 3000 });
    if (await row.evaluate(height) !== expected || await trigger.evaluate(height) !== expected)
      problems.add(`DropdownPicker trigger and popup should both use ${density} density`);
    if (await sibling.evaluate(height) !== original) problems.add('Density escaped the picker demo');
    await page.keyboard.press('Escape');
    await row.waitFor({ state: 'hidden', timeout: 3000 });
  }
  if (problems.size) throw new Error([...problems].join('\n'));
  console.log(`Rendered ${demos.length} live demos in both themes at three widths.`);
} finally {
  await browser.close();
}

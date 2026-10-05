#!/usr/bin/env node
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PROFILE_DIR = path.join(__dirname, '.zoominfo-profile');
const URL_FILE = path.join(__dirname, 'search-url.txt');
const DOWNLOAD_DIR = path.join(os.homedir(), 'Downloads');
const LOGIN_TIMEOUT_MS = 10 * 60 * 1000;
const DOWNLOAD_TIMEOUT_MS = 15 * 60 * 1000;

function parseArgs(argv) {
  const opts = { count: 100, page: 1, url: null, browser: 'chrome' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--count') opts.count = parseInt(argv[++i], 10);
    else if (a === '--page') opts.page = parseInt(argv[++i], 10);
    else if (a === '--browser') opts.browser = argv[++i];
    else if (!a.startsWith('--')) opts.url = a;
  }
  if (!opts.url && fs.existsSync(URL_FILE)) opts.url = fs.readFileSync(URL_FILE, 'utf8').trim();
  if (!opts.url) {
    console.error('No search URL. Pass it as an argument or paste it into search-url.txt.');
    process.exit(1);
  }
  return opts;
}

// The search lives in the hash as ?query=<url-encoded base64 JSON>; rewrite page size and page.
function withPaging(url, perPage, page) {
  const m = url.match(/([?&]query=)([^&]+)/);
  if (!m) return url;
  try {
    const q = JSON.parse(Buffer.from(decodeURIComponent(m[2]), 'base64').toString('utf8'));
    q.filters = { ...q.filters, rpp: perPage, page };
    const encoded = encodeURIComponent(Buffer.from(JSON.stringify(q)).toString('base64'));
    return url.replace(m[0], m[1] + encoded);
  } catch {
    return url;
  }
}

async function firstVisible(locators, timeout = 0) {
  const deadline = Date.now() + timeout;
  do {
    for (const loc of locators) {
      const el = loc.first();
      if (await el.isVisible().catch(() => false)) return el;
    }
    if (timeout) await new Promise((r) => setTimeout(r, 500));
  } while (Date.now() < deadline);
  return null;
}

async function clickFirst(locators, label, timeout = 5000) {
  const el = await firstVisible(locators, timeout);
  if (!el) {
    console.log(`  Could not find "${label}".`);
    return false;
  }
  await el.click();
  console.log(`  Clicked ${label}.`);
  return true;
}

async function selectedCount(page) {
  const text = await page.locator('body').innerText().catch(() => '');
  const m = text.match(/([\d,]+)\s+(?:(?:records?|contacts?|people)\s+)?selected/i);
  return m ? parseInt(m[1].replace(/,/g, ''), 10) : null;
}

function locators(page) {
  return {
    selectAll: [
      page.getByRole('checkbox', { name: /select (all|page)/i }),
      page.locator('thead [role="checkbox"], thead input[type="checkbox"]'),
      page.locator('[role="columnheader"] [role="checkbox"], [role="columnheader"] input[type="checkbox"]'),
      page.locator('[data-automation-id*="select-all" i], [data-testid*="select-all" i]'),
    ],
    selectPageMenuItem: [
      page.getByRole('menuitem', { name: /select (this|current) page/i }),
      page.getByText(/^select (this|current) page$/i),
    ],
    nextPage: [
      page.getByRole('button', { name: /^next( page)?$/i }),
      page.locator('button[aria-label*="next" i]:not([disabled])'),
    ],
    exportButton: [
      page.getByRole('button', { name: /^\s*export\b/i }),
      page.locator('[data-automation-id*="export" i], [data-testid*="export" i]'),
    ],
    csvOption: [
      page.getByRole('radio', { name: /csv/i }),
      page.getByRole('menuitem', { name: /csv/i }),
      page.getByText(/^(export (to )?)?csv$/i),
    ],
    confirmExport: [
      page.getByRole('dialog').getByRole('button', { name: /^(export|download|continue|confirm)\b/i }),
      page.locator('[role="dialog"] button:has-text("Export")'),
    ],
  };
}

async function waitForResults(page, targetUrl) {
  console.log('Waiting for the search results. Log in in the browser window if ZoomInfo asks.');
  const deadline = Date.now() + LOGIN_TIMEOUT_MS;
  let lastNav = Date.now();
  while (Date.now() < deadline) {
    const url = page.url();
    if (/results\/person/.test(url) && (await firstVisible(locators(page).selectAll))) return;
    const onLogin = /login|signin|sso|okta|auth|mfa|verify/i.test(url);
    if (!onLogin && !/results\/person/.test(url) && Date.now() - lastNav > 15000) {
      await page.goto(targetUrl).catch(() => {});
      lastNav = Date.now();
    }
    await page.waitForTimeout(2000);
  }
  throw new Error('Timed out waiting for the search results to load.');
}

async function selectContacts(page, target) {
  const L = locators(page);
  for (let i = 0; i < Math.ceil(target / 25); i++) {
    if (!(await clickFirst(L.selectAll, 'select-all checkbox'))) return;
    await page.waitForTimeout(500);
    const menuItem = await firstVisible(L.selectPageMenuItem);
    if (menuItem) await menuItem.click();
    await page.waitForTimeout(1000);

    const count = await selectedCount(page);
    console.log(`  Selected so far: ${count ?? 'unknown'}`);
    if (count === null || count >= target) return;
    if (!(await clickFirst(L.nextPage, 'next page'))) return;
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1500);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const targetUrl = withPaging(opts.url, Math.min(opts.count, 100), opts.page);
  fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });

  const launchOpts = {
    headless: false,
    acceptDownloads: true,
    viewport: null,
    ignoreDefaultArgs: ['--enable-automation'],
  };
  let context;
  try {
    context = await chromium.launchPersistentContext(PROFILE_DIR, {
      ...launchOpts,
      ...(opts.browser === 'chrome' ? { channel: 'chrome' } : {}),
    });
  } catch (err) {
    if (opts.browser !== 'chrome') throw err;
    console.log('Google Chrome not found, falling back to Playwright Chromium.');
    context = await chromium.launchPersistentContext(PROFILE_DIR, launchOpts);
  }

  let resolveSaved;
  const saved = new Promise((r) => (resolveSaved = r));
  const watch = (p) =>
    p.on('download', async (download) => {
      const ext = path.extname(download.suggestedFilename()) || '.csv';
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const dest = path.join(DOWNLOAD_DIR, `zoominfo-contacts-${stamp}${ext}`);
      await download.saveAs(dest);
      resolveSaved(dest);
    });
  context.pages().forEach(watch);
  context.on('page', watch);

  const page = context.pages()[0] || (await context.newPage());
  await page.goto(targetUrl);
  await waitForResults(page, targetUrl);
  await page.waitForTimeout(2000);

  console.log(`Selecting ${opts.count} contacts...`);
  await selectContacts(page, opts.count);

  console.log('Exporting...');
  const L = locators(page);
  if (await clickFirst(L.exportButton, 'Export')) {
    await page.waitForTimeout(1500);
    const csv = await firstVisible(L.csvOption, 2000);
    if (csv) await csv.click();
    await clickFirst(L.confirmExport, 'export confirmation');
  }

  console.log(
    '\nIf anything above said "Could not find", finish that step yourself in the browser window.\n' +
      'Any file you download from that window is saved to ~/Downloads. Waiting up to 15 minutes...'
  );
  let timer;
  const dest = await Promise.race([
    saved,
    new Promise((r) => (timer = setTimeout(() => r(null), DOWNLOAD_TIMEOUT_MS))),
  ]);
  clearTimeout(timer);
  if (dest) {
    const rows = path.extname(dest) === '.csv' ? fs.readFileSync(dest, 'utf8').trim().split('\n').length - 1 : null;
    console.log(`\nSaved ${dest}${rows !== null ? ` (${rows} rows)` : ''}`);
  } else {
    console.log('\nNo download arrived. Large exports may be emailed or listed under Exports in ZoomInfo.');
  }
  await context.close();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

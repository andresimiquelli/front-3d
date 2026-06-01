import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const edgePath = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const outputDir = new URL('../artifacts/', import.meta.url);
await mkdir(outputDir, { recursive: true });

async function canvasStats(page) {
  const dataUrl = await page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const canvas = document.querySelector('canvas');
    return canvas?.toDataURL('image/png') ?? '';
  });

  const buffer = Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
  const png = PNG.sync.read(buffer);
  const colors = new Set();
  let brightPixels = 0;
  let nonBlackPixels = 0;

  for (let index = 0; index < png.data.length; index += 4) {
    const r = png.data[index];
    const g = png.data[index + 1];
    const b = png.data[index + 2];
    if (r + g + b > 22) nonBlackPixels += 1;
    if (r > 100 || g > 100 || b > 100) brightPixels += 1;
    if (colors.size < 600) colors.add(`${r >> 3}-${g >> 3}-${b >> 3}`);
  }

  return { width: png.width, height: png.height, colorBuckets: colors.size, brightPixels, nonBlackPixels };
}

async function verifyViewport(browser, name, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(1600);
  const stats = await canvasStats(page);
  const screenshotPath = new URL(`${name}.png`, outputDir);
  const screenshotFile = fileURLToPath(screenshotPath);
  await page.screenshot({ path: screenshotFile });

  const clickPoints = [
    [405, 335],
    [770, 285],
    [865, 390],
    [505, 290],
    [675, 355],
  ];

  let label = null;
  for (const [x, y] of clickPoints) {
    await page.mouse.click(x, y);
    await page.waitForTimeout(350);
    label = await page.evaluate(() => {
      const text = document.body.innerText;
      if (text.includes('Centro Paulista de IA')) return 'Centro Paulista de IA';
      if (text.includes('Torre AeroMobilidade')) return 'Torre AeroMobilidade';
      if (text.includes('Instituto Verde Paulista')) return 'Instituto Verde Paulista';
      return null;
    });
    if (label) break;
  }

  await page.close();
  return { name, screenshot: screenshotFile, stats, labelFound: Boolean(label), errors };
}

const browser = await chromium.launch({
  executablePath: edgePath,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

try {
  const results = [];
  results.push(await verifyViewport(browser, 'paulista-2075-desktop', { width: 1280, height: 800 }));
  results.push(await verifyViewport(browser, 'paulista-2075-tablet', { width: 900, height: 700 }));

  await writeFile(new URL('visual-report.json', outputDir), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));

  const failed = results.some((result) => {
    const statsFailed = result.stats.colorBuckets < 80 || result.stats.brightPixels < 1000 || result.stats.nonBlackPixels < 20000;
    return statsFailed || result.errors.length > 0;
  });

  if (failed) process.exit(1);
} finally {
  await browser.close();
}

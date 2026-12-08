/*
 * Records docs/media/demo.gif: the website sandbox's Designer view at the Decide stage,
 * where "TBD" fails the approval gate and three named approvers pass it.
 *
 * Re-run after UI changes (from the repository root):
 *
 *   npm run site                     # builds site/dist
 *   node docs/media/record-demo.cjs  # serves site/dist, records, writes docs/media/demo.gif
 *
 * Needs Playwright with Chromium and ffmpeg, installed outside this repository
 * (the package has zero dependencies), for example:
 *   npm install -g playwright && npx playwright install chromium
 * If Node can't find a global Playwright, run it with NODE_PATH="$(npm root -g)".
 * The site loads its fonts from Google Fonts, so the machine needs network access.
 *
 * Playwright drives the page and records it with Chromium's screencast (lossless PNG
 * frames with timestamps) rather than recordVideo, whose lossy video blurs small text.
 * ffmpeg then turns the frames into a looping GIF with a generated palette.
 */
'use strict';

const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const DIST = path.join(ROOT, 'site', 'dist');
const OUT = path.join(__dirname, 'demo.gif');

const VIEW = { width: 948, height: 600 }; // the Designer panel is 900px wide at this width, at x = 24
const CROP = { x: 24, width: 900 };
const FPS = 12;
const APPROVERS = ['Maya Cohen', 'Noa Levi', 'Amir Katz']; // product, design, engineering, as in examples/checkout

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('site/dist is missing. Run `npm run site` first.');
  process.exit(1);
}

const TYPES = { '.html': 'text/html', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const file = path.join(DIST, url === '/' ? 'index.html' : url);
    if (!file.startsWith(DIST)) { res.writeHead(403); return res.end(); }
    fs.readFile(file, (err, body) => {
      if (err) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(body);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** Screencast frames as PNG files, each with the time it was painted. */
async function startRecording(page, dir) {
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  const writes = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const file = path.join(dir, `frame-${String(frames.length).padStart(5, '0')}.png`);
    frames.push({ file, time: metadata.timestamp });
    writes.push(fs.promises.writeFile(file, Buffer.from(data, 'base64')));
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: VIEW.width, maxHeight: VIEW.height, everyNthFrame: 1 });
  return async function stop() {
    await cdp.send('Page.stopScreencast');
    await Promise.all(writes);
    return frames;
  };
}

// A visible pointer: screen recordings don't show the mouse.
const CURSOR = `
  (() => {
    const c = document.createElement('div');
    c.id = 'demo-cursor';
    Object.assign(c.style, {
      position: 'fixed', left: '0', top: '0', width: '18px', height: '18px', margin: '-9px 0 0 -9px',
      borderRadius: '50%', background: 'rgba(214, 31, 105, 0.35)', border: '2px solid #d61f69',
      zIndex: 99999, pointerEvents: 'none', transform: 'translate(560px, 300px)',
      transition: 'transform 350ms cubic-bezier(.4,0,.2,1), scale 120ms ease',
    });
    document.body.appendChild(c);
  })();
`;

async function main() {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'd2s-demo-'));
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: VIEW, colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(CURSOR);

  const panel = (sel) => page.locator(`#dz ${sel}`);
  const scrollTo = (y, smooth) => page.evaluate(([y, smooth]) => window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'instant' }), [y, smooth]);
  const dzTop = () => page.evaluate(() => document.getElementById('dz').getBoundingClientRect().top + window.scrollY);
  const scrollToApprovals = async () => {
    const y = await page.evaluate(() => {
      const actions = document.querySelector('#dz .dz-actions').getBoundingClientRect();
      return window.scrollY + actions.bottom - window.innerHeight + 24;
    });
    await scrollTo(y, true);
    await page.waitForTimeout(600);
  };
  const cursorTo = async (locator) => {
    const b = await locator.boundingBox();
    await page.evaluate(([x, y]) => {
      document.getElementById('demo-cursor').style.transform = `translate(${x}px, ${y}px)`;
    }, [b.x + Math.min(b.width / 2, 60), b.y + b.height / 2]);
    await page.waitForTimeout(380);
  };
  const press = async (locator) => {
    await cursorTo(locator);
    await page.evaluate(() => { document.getElementById('demo-cursor').style.scale = '0.7'; });
    await page.waitForTimeout(120);
    await locator.click();
    await page.evaluate(() => { document.getElementById('demo-cursor').style.scale = '1'; });
  };

  // Off camera: walk the sample exploration to Decide and fill its fields, except Approved by.
  for (let i = 0; i < 3; i++) {
    await panel('.dz-example').click();
    await panel('.dz-next').click();
  }
  await panel('.dz-example').click();
  await scrollTo(await dzTop(), false);
  await page.evaluate(() => {
    if (document.activeElement) document.activeElement.blur();
    // Hide setup's "Filled 3 empty fields" notice; the next render draws the notice again.
    document.querySelector('#dz .dz-notice').hidden = true;
  });
  await page.waitForTimeout(300);

  // On camera.
  const stop = await startRecording(page, tmp);
  await page.waitForTimeout(200);
  const start = Date.now() / 1000;

  // 1. The exploration at Decide.
  await page.waitForTimeout(800);

  // 2. Scroll to Approved by, type TBD, press Next stage.
  const approvals = panel('.field:has(.approvals)');
  const names = panel('.approval-row input');
  await scrollToApprovals();
  await press(names.nth(0));
  await names.nth(0).pressSequentially('TBD', { delay: 120 });
  await page.waitForTimeout(300);
  await press(panel('.dz-next'));

  // 3. The gate fails and the message appears under the field. Keep the field in view.
  await page.waitForTimeout(150);
  await scrollToApprovals();
  await approvals.locator('.issue').first().waitFor();
  await cursorTo(approvals.locator('.issue').first());
  await page.waitForTimeout(2200);

  // 4. Replace TBD and name the other two approvers.
  await press(names.nth(0));
  await page.keyboard.press('ControlOrMeta+A');
  await page.waitForTimeout(200);
  for (let i = 0; i < APPROVERS.length; i++) {
    if (i) await press(names.nth(i));
    await names.nth(i).pressSequentially(APPROVERS[i], { delay: 55 });
    await page.waitForTimeout(120);
  }
  // The form got shorter once the message cleared: bring the buttons back into place.
  await scrollToApprovals();

  // 5. Next stage again: the gate passes and the decision is logged.
  await press(panel('.dz-next'));
  await page.waitForTimeout(100);
  await scrollTo(await dzTop(), false);
  await page.evaluate(() => {
    const n = document.querySelector('#dz .dz-notice').getBoundingClientRect();
    document.getElementById('demo-cursor').style.transform = `translate(${n.x + 380}px, ${n.y + n.height / 2 + 30}px)`;
  });
  await panel('.dz-notice.ok').waitFor();
  await page.waitForTimeout(2300);
  const end = Date.now() / 1000;

  const frames = (await stop()).filter((f) => f.time <= end);
  await browser.close();
  server.close();

  // Frames arrive only when the page changes: give each one its time on screen.
  const shown = frames.filter((f, i) => i === frames.length - 1 || frames[i + 1].time > start);
  let list = 'ffconcat version 1.0\n';
  shown.forEach((f, i) => {
    const from = Math.max(f.time, start);
    const to = i + 1 < shown.length ? shown[i + 1].time : end;
    list += `file '${f.file}'\nduration ${Math.max(to - from, 0.001).toFixed(3)}\n`;
  });
  list += `file '${shown[shown.length - 1].file}'\n`; // the concat demuxer drops the last entry's duration otherwise
  const listFile = path.join(tmp, 'frames.txt');
  fs.writeFileSync(listFile, list);

  // Crop to the Designer panel and make the GIF with a palette generated from these frames.
  const filters = `crop=${CROP.width}:${VIEW.height}:${CROP.x}:0,fps=${FPS}`;
  const input = ['-f', 'concat', '-safe', '0', '-i', listFile];
  const palette = path.join(tmp, 'palette.png');
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...input, '-vf', `${filters},palettegen=max_colors=256:stats_mode=diff`, palette]);
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...input, '-i', palette,
    '-lavfi', `${filters}[x];[x][1:v]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', OUT]);
  fs.rmSync(tmp, { recursive: true, force: true });
  const kb = Math.round(fs.statSync(OUT).size / 1024);
  console.log(`Wrote ${path.relative(ROOT, OUT)}: ${(end - start).toFixed(1)}s, ${CROP.width}x${VIEW.height}, ${kb} kB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

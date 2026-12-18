import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHROME_BIN = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
  '.txt': 'text/plain'
};

const capturedSubmissions = [];

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (req.method === 'POST' && urlPath === '/mock-gas') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        const parsed = JSON.parse(body);
        capturedSubmissions.push(parsed);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, submissionId: 'TIA-MOCK1234', sheet: 'Registrations', welcomeEmailSent: true }));
      });
      return;
    }
    const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const filePath = path.join(ROOT, rel);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function launchCdp() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tia-e2e-'));
  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank'
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );

  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
    let buf = '';
    chrome.stderr.on('data', (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
  });

  const listUrl = wsUrl.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*/, '/json/list');
  const targets = await (await fetch(listUrl)).json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));

  let msgId = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method) {
      events.push(msg);
    }
  });

  const cdp = (method, params = {}) => {
    const id = ++msgId;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  };

  const evalJs = async (expression) => {
    const res = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text);
    }
    return res.result?.value;
  };

  const gotoAndReady = async (url) => {
    await cdp('Page.navigate', { url });
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      const ready = await evalJs(`document.readyState === 'complete' && Boolean(document.querySelector('#site-footer footer'))`).catch(() => false);
      if (ready) return;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`Timed out waiting for ready state on ${url}`);
  };

  return {
    cdp,
    evalJs,
    gotoAndReady,
    events,
    close: async () => {
      ws.close();
      chrome.kill();
      await new Promise((r) => setTimeout(r, 400));
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true });
      } catch (_err) {
        /* Ignore transient Windows file lock on cleanup */
      }
    }
  };
}

test('End-to-end layout, security, navigation, and modal verification across all pages', { skip: !fs.existsSync(CHROME_BIN) }, async () => {
  const server = await startStaticServer();
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await launchCdp();

  try {
    await browser.cdp('Page.enable');
    await browser.cdp('Runtime.enable');
    await browser.cdp('Network.enable');

    const pages = ['index.html', 'about.html', 'courses.html', 'team.html', 'impact.html', 'partnerships.html', 'contact.html'];
    const viewports = [
      { name: 'desktop-1440', width: 1440, height: 900, mobile: false },
      { name: 'desktop-1240', width: 1240, height: 800, mobile: false },
      { name: 'laptop-1150', width: 1150, height: 800, mobile: false },
      { name: 'tablet-768', width: 768, height: 1024, mobile: false },
      { name: 'mobile-430', width: 430, height: 932, mobile: true },
      { name: 'mobile-375', width: 375, height: 812, mobile: true },
      { name: 'mobile-320', width: 320, height: 568, mobile: true }
    ];

    for (const p of pages) {
      browser.events.length = 0;
      await browser.cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      await browser.gotoAndReady(`${baseUrl}/${p}`);

      const exceptions = browser.events.filter((e) => e.method === 'Runtime.exceptionThrown');
      assert.equal(exceptions.length, 0, `${p} threw runtime exceptions`);

      const failedRequests = browser.events.filter((e) => e.method === 'Network.loadingFailed' && !e.params.canceled);
      assert.equal(failedRequests.length, 0, `${p} had failed network requests`);

      const externalFontOrIconReqs = browser.events.filter(
        (e) =>
          e.method === 'Network.requestWillBeSent' &&
          /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net/.test(e.params?.request?.url || '')
      );
      assert.equal(externalFontOrIconReqs.length, 0, `${p} attempted external CDN font/icon requests`);

      const cspViolations = browser.events.filter(
        (e) => e.method === 'Runtime.consoleAPICalled' && JSON.stringify(e.params).includes('Content Security Policy')
      );
      assert.equal(cspViolations.length, 0, `${p} triggered CSP violation`);

      const fontCheck = await browser.evalJs(`(async () => {
        await document.fonts.ready;
        return {
          montserrat: document.fonts.check('700 16px Montserrat'),
          roboto: document.fonts.check('400 16px Roboto'),
          bi: document.fonts.check('16px bootstrap-icons')
        };
      })()`);
      assert.equal(fontCheck.montserrat, true, `${p} Montserrat local font not loaded`);
      assert.equal(fontCheck.roboto, true, `${p} Roboto local font not loaded`);
      assert.equal(fontCheck.bi, true, `${p} bootstrap-icons local font not loaded`);

      for (const vp of viewports) {
        await browser.cdp('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile });
        await new Promise((r) => setTimeout(r, 120));
        const res = await browser.evalJs(`(() => ({
          docOverflow: document.documentElement.scrollWidth > window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          wrappedNav: Array.from(document.querySelectorAll('.nav-links a')).filter(a => a.getClientRects().length > 1).length,
          brandTruncated: (() => {
            const b = document.querySelector('.site-header .brand-name');
            return b ? b.scrollWidth > b.clientWidth + 1 : false;
          })(),
          sub16Inputs: Array.from(document.querySelectorAll('.search-pill input, .form-control')).filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && parseFloat(getComputedStyle(el).fontSize) < 16;
          }).length,
          emptyImgs: Array.from(document.querySelectorAll('img')).filter(i => !i.getAttribute('src')).length
        }))()`);
        assert.equal(res.docOverflow, false, `${p} overflowed horizontally at ${vp.name} (${res.scrollWidth} > ${res.innerWidth})`);
        assert.equal(res.wrappedNav, 0, `${p} had wrapped desktop nav links at ${vp.name}`);
        assert.equal(res.brandTruncated, false, `${p} truncated brand Est. 2020 text at ${vp.name}`);
        if (vp.mobile) {
          assert.equal(res.sub16Inputs, 0, `${p} has inputs < 16px at ${vp.name} (triggers iOS auto-zoom)`);
        }
        assert.equal(res.emptyImgs, 0, `${p} had empty img src at ${vp.name}`);
      }
    }

    // Functional tests on index.html
    await browser.cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await browser.gotoAndReady(`${baseUrl}/index.html`);

    const indexChecks = await browser.evalJs(`(async () => {
      const estText = document.querySelector('.site-header .brand-est')?.textContent?.trim();
      const initialCards = document.querySelectorAll('#home-courses-grid .course-card').length;
      const search = document.getElementById('hero-course-search');
      search.value = 'Cyber';
      search.dispatchEvent(new Event('input', { bubbles: true }));
      const cyberCards = document.querySelectorAll('#home-courses-grid .course-card').length;
      const feedbackVisible = document.getElementById('hero-search-feedback').classList.contains('visible');
      document.getElementById('hero-search-clear').click();
      document.getElementById('home-show-more-courses').click();
      const expandedCards = document.querySelectorAll('#home-courses-grid .course-card').length;

      // Modal preselection isolation check
      document.querySelector('[data-open-enroll][data-course]').click();
      const preselected = document.getElementById('enroll-course').value;
      document.getElementById('close-enroll-modal').click();
      document.querySelector('.btn-start-desktop[data-open-enroll]').click();
      const clearedOnGenericOpen = document.getElementById('enroll-course').value;

      // Invalid submission check (whitespace / invalid email)
      document.getElementById('enroll-fullname').value = '   ';
      document.getElementById('enroll-phone').value = '123';
      document.getElementById('enroll-email').value = 'bad-email';
      document.getElementById('enroll-location').value = 'Kano';
      document.getElementById('enroll-course').value = 'Web Development';
      document.getElementById('tia-enroll-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      const errBannerVisible = document.getElementById('enroll-form-errors').classList.contains('visible');
      const blockedInvalidConfirm = !document.getElementById('enroll-confirmation').classList.contains('visible');

      // Valid submission check
      document.getElementById('enroll-fullname').value = 'Amina Yusuf';
      document.getElementById('enroll-phone').value = '+2348012345678';
      document.getElementById('enroll-email').value = 'amina@example.com';
      document.getElementById('enroll-location').value = 'Nigeria, Kano State';
      document.getElementById('tia-enroll-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      for (let i = 0; i < 40; i++) {
        if (document.getElementById('enroll-confirmation').classList.contains('visible')) break;
        await new Promise((r) => setTimeout(r, 25));
      }
      const confirmVisible = document.getElementById('enroll-confirmation').classList.contains('visible');
      const fallbackStatusOk = document.getElementById('enroll-backend-status').classList.contains('fallback');
      const waHref = document.getElementById('confirm-whatsapp-link').getAttribute('href');
      document.getElementById('close-enroll-modal').click();

      // Theme toggle check
      document.querySelector('[data-theme-toggle]').click();
      const darkApplied = document.documentElement.getAttribute('data-theme') === 'dark';
      document.querySelector('[data-theme-toggle]').click();
      const lightRestored = !document.documentElement.hasAttribute('data-theme');

      return {
        estText,
        initialCards,
        cyberCards,
        feedbackVisible,
        expandedCards,
        preselected,
        clearedOnGenericOpen,
        errBannerVisible,
        blockedInvalidConfirm,
        confirmVisible,
        fallbackStatusOk,
        waHref,
        darkApplied,
        lightRestored
      };
    })()`);

    assert.equal(indexChecks.estText, 'Est. 2020');
    assert.equal(indexChecks.initialCards, 8);
    assert.equal(indexChecks.cyberCards, 1);
    assert.equal(indexChecks.feedbackVisible, true);
    assert.equal(indexChecks.expandedCards, 12);
    assert.equal(indexChecks.preselected, 'Graphic Design & Brand Identity');
    assert.equal(indexChecks.clearedOnGenericOpen, '');
    assert.equal(indexChecks.errBannerVisible, true);
    assert.equal(indexChecks.blockedInvalidConfirm, true);
    assert.equal(indexChecks.confirmVisible, true);
    assert.equal(indexChecks.fallbackStatusOk, true);
    assert.ok(indexChecks.waHref.startsWith('https://wa.me/2349121524809?text='));
    assert.equal(indexChecks.darkApplied, true);
    assert.equal(indexChecks.lightRestored, true);

    // Backend POST test against same-origin mock endpoint
    capturedSubmissions.length = 0;
    const savedBackendRes = await browser.evalJs(`(async () => {
      TIA_CONFIG.formEndpoint = '${baseUrl}/mock-gas';
      document.querySelector('.btn-start-desktop[data-open-enroll]').click();
      document.getElementById('enroll-fullname').value = 'Musa Bello';
      document.getElementById('enroll-phone').value = '+2349121524809';
      document.getElementById('enroll-email').value = 'musa@example.com';
      document.getElementById('enroll-location').value = 'Nigeria, Kano State';
      document.getElementById('enroll-course').value = 'Graphic Design & Brand Identity';
      document.getElementById('tia-enroll-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      for (let i = 0; i < 40; i++) {
        if (document.getElementById('enroll-confirmation').classList.contains('visible')) break;
        await new Promise((r) => setTimeout(r, 50));
      }
      const savedClass = document.getElementById('enroll-backend-status').classList.contains('saved');
      const statusText = document.getElementById('enroll-backend-status').textContent;
      const leadText = document.getElementById('enroll-confirm-lead').textContent;
      document.getElementById('close-enroll-modal').click();
      TIA_CONFIG.formEndpoint = '';
      return { savedClass, statusText, leadText };
    })()`);
    assert.equal(savedBackendRes.savedClass, true);
    assert.match(savedBackendRes.statusText, /TIA-MOCK1234/);
    assert.match(savedBackendRes.statusText, /Welcome Email sent/);
    assert.match(savedBackendRes.leadText, /Welcome Email/);
    assert.equal(capturedSubmissions.length, 1);
    assert.equal(capturedSubmissions[0].formType, 'registration');
    assert.equal(capturedSubmissions[0].course, 'Graphic Design & Brand Identity');

    // Invalid ?cat= fallback test on courses.html
    await browser.gotoAndReady(`${baseUrl}/courses.html?cat=NonExistentCategory`);
    const fallbackCount = await browser.evalJs(`document.querySelectorAll('#all-courses-grid .course-card').length`);
    assert.equal(fallbackCount, 12, 'Invalid ?cat query should gracefully fall back to All (12 courses)');

    // Team count & portrait loading verification
    await browser.gotoAndReady(`${baseUrl}/team.html`);
    const teamResult = await browser.evalJs(`(async () => {
      const cards = document.querySelectorAll('.team-card').length;
      const imgs = Array.from(document.querySelectorAll('.team-avatar img'));
      imgs.forEach((im) => { im.loading = 'eager'; im.scrollIntoView(); });
      await Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((res) => { im.onload = res; im.onerror = res; })));
      const loaded = imgs.filter((im) => im.complete && im.naturalWidth > 0).length;
      return { cards, imgCount: imgs.length, loaded };
    })()`);
    assert.equal(teamResult.cards, 11);
    assert.equal(teamResult.imgCount, 11);
    assert.equal(teamResult.loaded, 11, 'All 11 team portraits must load with naturalWidth > 0');

    // Mobile drawer open + Escape accessibility verification
    await browser.cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    await browser.gotoAndReady(`${baseUrl}/index.html`);
    const drawerState = await browser.evalJs(`(() => {
      const btn = document.getElementById('open-mobile-menu');
      const drawer = document.getElementById('mobile-drawer');
      const closedInert = drawer.hasAttribute('inert') && drawer.getAttribute('aria-hidden') === 'true';
      btn.click();
      const openState = drawer.classList.contains('open') && !drawer.hasAttribute('inert') && drawer.getAttribute('aria-hidden') === 'false';
      drawer.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      const closedAfterEsc = !drawer.classList.contains('open') && drawer.hasAttribute('inert') && drawer.getAttribute('aria-hidden') === 'true';
      return { closedInert, openState, closedAfterEsc };
    })()`);
    assert.deepEqual(drawerState, { closedInert: true, openState: true, closedAfterEsc: true });

    // Contact inquiry form validation & submission
    await browser.cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await browser.gotoAndReady(`${baseUrl}/contact.html`);
    const contactFlow = await browser.evalJs(`(async () => {
      document.getElementById('contact-name').value = 'Musa Abubakar';
      document.getElementById('contact-phone').value = '+2349121524809';
      document.getElementById('contact-email').value = 'musa@example.com';
      document.getElementById('contact-subject').value = 'Cohort Dates';
      document.getElementById('contact-message').value = 'Please share the next schedule.';
      document.getElementById('contact-inquiry-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      for (let i = 0; i < 40; i++) {
        if (document.getElementById('contact-confirmation').classList.contains('visible')) break;
        await new Promise((r) => setTimeout(r, 50));
      }
      const shown = document.getElementById('contact-confirmation').classList.contains('visible');
      const wa = document.querySelector('#contact-confirmation [data-inquiry-wa]').getAttribute('href');
      return { shown, waOk: wa.startsWith('https://wa.me/2349121524809?text=') };
    })()`);
    assert.deepEqual(contactFlow, { shown: true, waOk: true });

    // Direct file:// preview check under CSP meta tag
    const fileUrl = pathToFileURL(path.join(ROOT, 'index.html')).href;
    await browser.gotoAndReady(fileUrl);
    const fileMode = await browser.evalJs(`({
      cards: document.querySelectorAll('#home-courses-grid .course-card').length,
      header: Boolean(document.querySelector('.site-header')),
      bg: getComputedStyle(document.body).backgroundColor
    })`);
    assert.equal(fileMode.cards, 8, 'file:// preview should render 8 initial course cards');
    assert.equal(fileMode.header, true, 'file:// preview should render header');
    assert.equal(fileMode.bg, 'rgb(249, 250, 252)', 'file:// preview should load CSS canvas color');
  } finally {
    await browser.close();
    server.close();
  }
});

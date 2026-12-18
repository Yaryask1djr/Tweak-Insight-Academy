import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');
const HTML_FILES = [
  'index.html',
  'about.html',
  'courses.html',
  'team.html',
  'impact.html',
  'partnerships.html',
  'contact.html',
  '404.html'
];

test('All HTML pages exist and enforce security/accessibility baseline tags', () => {
  for (const file of HTML_FILES) {
    const fullPath = path.join(ROOT, file);
    assert.ok(fs.existsSync(fullPath), `Missing ${file}`);
    const html = fs.readFileSync(fullPath, 'utf8');

    assert.match(html, /name="viewport"\s+content="width=device-width, initial-scale=1\.0, viewport-fit=cover"/, `${file} missing responsive viewport-fit=cover tag`);
    assert.match(html, /http-equiv="Content-Security-Policy"/, `${file} missing CSP meta`);
    assert.match(html, /name="referrer"\s+content="strict-origin-when-cross-origin"/, `${file} missing Referrer-Policy`);
    assert.match(html, /property="og:title"/, `${file} missing og:title`);
    assert.match(html, /property="og:image"\s+content="assets\/images\/tia-og-banner\.png"/, `${file} missing og:image`);
    if (file !== '404.html') {
      assert.match(html, /property="og:description"/, `${file} missing og:description`);
      assert.match(html, /name="twitter:card"\s+content="summary_large_image"/, `${file} missing twitter:card`);
    }
    assert.match(html, /<script src="js\/theme-init\.js"><\/script>/, `${file} missing theme-init.js`);
    assert.match(html, /href="#main-content" class="skip-link"/, `${file} missing skip link`);
    assert.match(html, /<main id="main-content">/, `${file} missing #main-content landmark`);
    assert.match(html, /href="assets\/vendor\/fonts\/fonts\.css"/, `${file} missing local fonts.css`);
    assert.match(html, /href="assets\/vendor\/bootstrap-icons\/bootstrap-icons\.min\.css"/, `${file} missing local bootstrap-icons`);
    assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net/, `${file} still references external font/icon CDNs`);

    // Check every target="_blank" has noopener noreferrer
    const blankMatches = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)];
    for (const m of blankMatches) {
      assert.match(m[0], /rel="[^"]*noopener[^"]*noreferrer[^"]*"/, `Unsafe target="_blank" in ${file}: ${m[0]}`);
    }

    // Check static images have explicit width and height
    const imgMatches = [...html.matchAll(/<img\b[^>]*>/g)];
    for (const m of imgMatches) {
      assert.match(m[0], /\bwidth="\d+"/, `Missing width attribute on img in ${file}: ${m[0]}`);
      assert.match(m[0], /\bheight="\d+"/, `Missing height attribute on img in ${file}: ${m[0]}`);
    }
  }
});

test('data.js invariants match Tweak Insights Academy requirements', () => {
  const code = fs.readFileSync(path.join(ROOT, 'js/data.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(
    `${code}\nthis.__EXPORT = { TIA_CONFIG, TIA_COURSES, TIA_TEAM, TIA_APPROACH, TIA_FAQS };`,
    ctx
  );

  const { TIA_CONFIG, TIA_COURSES, TIA_TEAM, TIA_APPROACH, TIA_FAQS } = ctx.__EXPORT;
  assert.equal(TIA_CONFIG.brandName, 'Tweak Insights Academy');
  assert.equal(TIA_CONFIG.tagline, 'LEARN | CREATE | GROW');
  assert.equal(TIA_CONFIG.founded, 2020);
  assert.equal(TIA_CONFIG.learnersTrained, '15,000+');
  assert.equal(TIA_CONFIG.location, 'Kano State, Nigeria');
  assert.equal(TIA_CONFIG.email, 'abdulmuminaboki54@gmail.com');
  assert.deepEqual(Array.from(TIA_CONFIG.phones), ['+234 912 152 4809', '+234 906 692 9110']);

  assert.equal(TIA_CONFIG.socialLinks.length, 5);
  for (const s of TIA_CONFIG.socialLinks) {
    assert.equal(s.url, '', `Expected empty verified-pending URL for ${s.id}`);
  }

  assert.equal(TIA_COURSES.length, 12);
  const ids = new Set(TIA_COURSES.map((c) => c.id));
  assert.equal(ids.size, 12);

  assert.equal(TIA_TEAM.length, 11);
  assert.equal(TIA_TEAM.filter((m) => m.tier === 'leadership').length, 3);
  assert.equal(TIA_TEAM.filter((m) => m.tier === 'instructor').length, 8);
  assert.ok(TIA_TEAM.some((m) => m.name === 'Sunusi Ibrahim Aboki'));
  assert.ok(TIA_TEAM.some((m) => m.name === 'Musbahu Abdullahi Iliyasu'));
  for (const member of TIA_TEAM) {
    assert.ok(member.photo && member.photo.startsWith('assets/images/team/'), `Missing photo path for ${member.id}`);
    assert.ok(fs.existsSync(path.join(ROOT, member.photo)), `Missing portrait file ${member.photo}`);
  }

  assert.equal(TIA_APPROACH.length, 6);
  assert.ok(TIA_FAQS.length >= 6);
  assert.equal(typeof TIA_CONFIG.formEndpoint, 'string');
});

test('Google Apps Script backend defines all 3 sheets, formula guard, locking, and welcome email', () => {
  const gs = fs.readFileSync(path.join(ROOT, 'backend/google-apps-script.gs'), 'utf8');
  assert.match(gs, /Registrations/);
  assert.match(gs, /Partnerships/);
  assert.match(gs, /Inquiries/);
  assert.match(gs, /LockService\.getScriptLock/);
  assert.match(gs, /function safeCell/);
  assert.match(gs, /function doPost/);
  assert.match(gs, /TIA_EMAIL_CONFIG/);
  assert.match(gs, /function sendWelcomeEmail/);
  assert.match(gs, /function escapeEmailHtml/);
  assert.match(gs, /MailApp\.sendEmail/);
  assert.match(gs, /welcomeEmailSent/);
});

test('Operational config files, OG banner, 96px logo, and deploy exclusions exist', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'robots.txt')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/images/tia-og-banner.png')));
  const logo96Path = path.join(ROOT, 'assets/images/tia-logo-96.webp');
  assert.ok(fs.existsSync(logo96Path));
  assert.ok(fs.statSync(logo96Path).size < 10240, 'tia-logo-96.webp should stay under 10 KB');

  const vercelIgnore = fs.readFileSync(path.join(ROOT, '.vercelignore'), 'utf8');
  assert.match(vercelIgnore, /tests/);
  assert.match(vercelIgnore, /Tweak Insights Academy logo\.webp/);
  assert.match(vercelIgnore, /Tweak Insights Academy bod\.webp/);
  assert.ok(fs.existsSync(path.join(ROOT, 'scripts/build-dist.mjs')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/vendor/fonts/fonts.css')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/vendor/bootstrap-icons/bootstrap-icons.min.css')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2')));
  const fontsCss = fs.readFileSync(path.join(ROOT, 'assets/vendor/fonts/fonts.css'), 'utf8');
  for (const m of fontsCss.matchAll(/url\(([^)]+)\)/g)) {
    const fileRef = m[1].replace(/['"]/g, '');
    assert.ok(fs.existsSync(path.join(ROOT, 'assets/vendor/fonts', fileRef)), `Missing local font file ${fileRef}`);
  }
  const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const headers = vercel.headers?.[0]?.headers || [];
  const keys = new Set(headers.map((h) => h.key));
  assert.ok(keys.has('X-Content-Type-Options'));
  assert.ok(keys.has('X-Frame-Options'));
  assert.ok(keys.has('Referrer-Policy'));
});


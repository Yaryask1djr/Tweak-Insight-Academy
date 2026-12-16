/**
 * Tweak Insights Academy (TIA) — Interactive Logic & Shared Components
 * Works cleanly over HTTP and local file:// preview with zero build tools.
 */

(function () {
  'use strict';

  const NAV_ITEMS = [
    { href: 'index.html', label: 'Home' },
    { href: 'about.html', label: 'About Us' },
    { href: 'courses.html', label: 'Our Courses' },
    { href: 'team.html', label: 'Our Team' },
    { href: 'impact.html', label: 'Projects & Impact' },
    { href: 'partnerships.html', label: 'Partnerships' },
    { href: 'contact.html', label: 'Contact Us' }
  ];

  function getCurrentPage() {
    const path = window.location.pathname.split('/').pop();
    return path && path.endsWith('.html') ? path : 'index.html';
  }

  /* ------------------------------------------------------------------------
     Security, Storage & Validation Helpers
  ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeExternalUrl(rawUrl) {
    const candidate = String(rawUrl ?? '').trim();
    if (!candidate) return '';
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
      return '';
    } catch (_err) {
      return '';
    }
  }

  function safeGetStorage(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_err) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (_err) {
      /* Ignore storage quota or restricted context errors */
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function isValidPhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 16;
  }

  async function submitToBackend(payload) {
    const endpoint = sanitizeExternalUrl(TIA_CONFIG.formEndpoint);
    if (!endpoint) {
      return { saved: false, reason: 'unconfigured' };
    }

    const timeoutMs = Number(TIA_CONFIG.formTimeoutMs) || 9000;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      });
      if (!response.ok) {
        return { saved: false, reason: 'http', status: response.status };
      }
      const data = await response.json().catch(() => ({}));
      if (data && data.ok) {
        return {
          saved: true,
          submissionId: String(data.submissionId || ''),
          sheet: String(data.sheet || ''),
          welcomeEmailSent: Boolean(data.welcomeEmailSent)
        };
      }
      return { saved: false, reason: 'server', error: data && data.error ? String(data.error) : '' };
    } catch (_err) {
      return { saved: false, reason: 'network' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function applySubmissionStatus(pillEl, leadEl, result, itemLabel) {
    if (!pillEl) return;
    if (result.saved) {
      const refText = result.submissionId ? ` (Ref: ${result.submissionId})` : '';
      const emailNote = result.welcomeEmailSent ? ' & Welcome Email sent to your inbox' : '';
      pillEl.className = 'submit-status-pill saved';
      pillEl.innerHTML = `<i class="bi bi-cloud-check-fill" aria-hidden="true"></i><span>Saved to TIA Admissions Sheet${escapeHtml(emailNote)}${escapeHtml(refText)}</span>`;
      if (leadEl) {
        leadEl.innerHTML = result.welcomeEmailSent
          ? `Your ${escapeHtml(itemLabel)} is confirmed, and an automated <strong>Welcome Email</strong> with onboarding instructions has been sent to your email address. You can also tap <strong>Continue on WhatsApp</strong> below.`
          : `Your ${escapeHtml(itemLabel)} has been recorded. You can also tap <strong>Continue on WhatsApp</strong> below for immediate chat support.`;
      }
    } else if (result.reason === 'unconfigured') {
      pillEl.className = 'submit-status-pill fallback';
      pillEl.innerHTML = `<i class="bi bi-info-circle-fill" aria-hidden="true"></i><span>Ready for WhatsApp / Email delivery (Sheet endpoint pending URL)</span>`;
      if (leadEl) {
        leadEl.innerHTML = `Your details are ready. Tap <strong>Continue on WhatsApp</strong> or <strong>Send via Email</strong> below to deliver your ${escapeHtml(itemLabel)} directly to Tweak Insights Academy.`;
      }
    } else {
      pillEl.className = 'submit-status-pill warning';
      pillEl.innerHTML = `<i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i><span>Cloud save unreachable right now — send via WhatsApp or Email below</span>`;
      if (leadEl) {
        leadEl.innerHTML = `We could not reach the registration server right now. Please tap <strong>Continue on WhatsApp</strong> or <strong>Send via Email</strong> below so we receive your ${escapeHtml(itemLabel)} immediately.`;
      }
    }
  }

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
  }

  /* ------------------------------------------------------------------------
     Toast Notification Helper
  ------------------------------------------------------------------------ */
  function showToast(message) {
    let toast = document.getElementById('tia-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'tia-toast';
      toast.className = 'toast-notice';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = String(message || '');
    toast.classList.add('visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     Theme (Light / Dark) Toggle
  ------------------------------------------------------------------------ */
  function initTheme() {
    const saved = safeGetStorage('tia-theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    syncThemeIcons();
  }

  function syncThemeIcons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
      }
    });
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    if (next === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    safeSetStorage('tia-theme', next);
    syncThemeIcons();
  }

  /* ------------------------------------------------------------------------
     Shared Header + Accessible Mobile Drawer
  ------------------------------------------------------------------------ */
  function renderHeader() {
    const mount = document.getElementById('site-header');
    if (!mount) return;

    const current = getCurrentPage();
    const navLinksHtml = NAV_ITEMS.map((item) => {
      const isCurrent = item.href === current;
      const active = isCurrent ? 'active' : '';
      const currentAttr = isCurrent ? 'aria-current="page"' : '';
      return `<li><a href="${escapeHtml(item.href)}" class="${active}" ${currentAttr}>${escapeHtml(item.label)}</a></li>`;
    }).join('');

    const waInfoUrl = `https://wa.me/${encodeURIComponent(TIA_CONFIG.whatsappPrimary)}?text=${encodeURIComponent(
      'Hello Tweak Insights Academy, I would like to learn more about your courses.'
    )}`;

    mount.innerHTML = `
      <header class="site-header">
        <div class="container nav-inner">
          <a href="index.html" class="brand-lockup" aria-label="Tweak Insights Academy Home">
            <img src="assets/images/tia-logo-96.webp" alt="Tweak Insights Academy Logo" class="brand-logo-img" width="96" height="96" decoding="async" />
            <div class="brand-text">
              <span class="brand-name">${escapeHtml(TIA_CONFIG.brandName)} <sub class="brand-est">Est. ${escapeHtml(TIA_CONFIG.founded)}</sub></span>
              <span class="brand-tagline">${escapeHtml(TIA_CONFIG.tagline)}</span>
            </div>
          </a>

          <nav aria-label="Primary Navigation">
            <ul class="nav-links">
              ${navLinksHtml}
            </ul>
          </nav>

          <div class="nav-actions">
            <button type="button" class="icon-circle-btn" data-theme-toggle aria-label="Toggle Dark or Light Theme" aria-pressed="false" title="Toggle Theme">
              <i class="bi bi-moon-stars-fill" aria-hidden="true"></i>
            </button>
            <button type="button" class="btn btn-navy btn-sm btn-start-desktop" data-open-enroll>
              Start Learning
            </button>
            <button type="button" class="hamburger-btn" id="open-mobile-menu" aria-label="Open Navigation Menu" aria-controls="mobile-drawer" aria-expanded="false">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>

      <nav class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation" aria-hidden="true" inert>
        <div class="mobile-drawer-head">
          <a href="index.html" class="brand-lockup">
            <img src="assets/images/tia-logo-96.webp" alt="TIA Logo" class="brand-logo-img" width="96" height="96" decoding="async" />
            <div class="brand-text">
              <span class="brand-name">${escapeHtml(TIA_CONFIG.brandName)} <sub class="brand-est">Est. ${escapeHtml(TIA_CONFIG.founded)}</sub></span>
              <span class="brand-tagline">${escapeHtml(TIA_CONFIG.tagline)}</span>
            </div>
          </a>
          <button type="button" class="modal-close" id="close-mobile-menu" aria-label="Close Menu">
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <ul class="mobile-drawer-links">
          ${navLinksHtml}
        </ul>

        <div class="mobile-drawer-cta">
          <strong style="font-family: Montserrat, sans-serif;">Ready to learn digital skills?</strong>
          <p style="font-size: 0.86rem; color: var(--text-muted);">
            Join 15,000+ learners across Nigeria using smartphones or computers.
          </p>
          <button type="button" class="btn btn-primary" data-open-enroll>
            <i class="bi bi-mortarboard-fill" aria-hidden="true"></i> Start Learning
          </button>
          <a href="${escapeHtml(waInfoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
            <i class="bi bi-whatsapp" aria-hidden="true"></i> Chat on WhatsApp
          </a>
        </div>
      </nav>
    `;

    syncThemeIcons();

    const drawer = document.getElementById('mobile-drawer');
    const openBtn = document.getElementById('open-mobile-menu');
    const closeBtn = document.getElementById('close-mobile-menu');

    function openDrawer() {
      if (!drawer) return;
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      drawer.removeAttribute('inert');
      openBtn?.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      setTimeout(() => closeBtn?.focus(), 60);
    }

    function closeDrawer(restoreFocus) {
      if (!drawer) return;
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      drawer.setAttribute('inert', '');
      openBtn?.setAttribute('aria-expanded', 'false');
      if (!document.getElementById('enroll-modal')?.classList.contains('open')) {
        document.body.style.overflow = '';
      }
      if (restoreFocus) {
        openBtn?.focus();
      }
    }

    openBtn?.addEventListener('click', openDrawer);
    closeBtn?.addEventListener('click', () => closeDrawer(true));

    drawer?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
      } else if (e.key === 'Tab' && drawer.classList.contains('open')) {
        const focusable = getFocusableElements(drawer);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    drawer?.querySelectorAll('a, [data-open-enroll]').forEach((el) => {
      el.addEventListener('click', () => closeDrawer(false));
    });

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });
  }

  /* ------------------------------------------------------------------------
     Social Links Helper (Verified-only policy + Safe URL Validation)
  ------------------------------------------------------------------------ */
  function buildSocialButtonsHtml() {
    return TIA_CONFIG.socialLinks
      .map((social) => {
        const safeUrl = sanitizeExternalUrl(social.url);
        const safeName = escapeHtml(social.name);
        const safeIcon = escapeHtml(social.icon);
        if (safeUrl) {
          return `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" aria-label="${safeName}" title="${safeName}">
            <i class="bi ${safeIcon}" aria-hidden="true"></i>
          </a>`;
        }
        return `<button type="button" class="social-icon-btn pending" data-pending-social="${safeName}" aria-label="${safeName} (Verified link coming soon)" title="${safeName} — Verified link coming soon">
          <i class="bi ${safeIcon}" aria-hidden="true"></i>
        </button>`;
      })
      .join('');
  }

  /* ------------------------------------------------------------------------
     Shared Footer + Floating WhatsApp Pill
  ------------------------------------------------------------------------ */
  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;

    const waUrl = `https://wa.me/${encodeURIComponent(TIA_CONFIG.whatsappPrimary)}?text=${encodeURIComponent(
      'Hello Tweak Insights Academy, I would like to make an inquiry.'
    )}`;

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand-lockup" style="margin-bottom: 14px;">
                <img src="assets/images/tia-logo-96.webp" alt="TIA Logo" class="brand-logo-img" width="96" height="96" decoding="async" />
                <div class="brand-text">
                  <span class="brand-name" style="color: #ffffff;">${escapeHtml(TIA_CONFIG.brandName)} <sub class="brand-est">Est. ${escapeHtml(TIA_CONFIG.founded)}</sub></span>
                  <span class="brand-tagline">${escapeHtml(TIA_CONFIG.tagline)}</span>
                </div>
              </div>
              <p style="font-size: 0.9rem; color: #c7cde8; max-width: 340px;">
                Established in ${escapeHtml(TIA_CONFIG.founded)} in ${escapeHtml(TIA_CONFIG.location)}. Equipping students, youth, women, and entrepreneurs with practical digital skills—with over ${escapeHtml(TIA_CONFIG.learnersTrained)} learners trained.
              </p>
              <div class="social-grid" aria-label="Official Social Media Channels">
                ${buildSocialButtonsHtml()}
              </div>
              <p class="social-note">Official social profile links are verified directly by TIA before connecting.</p>
            </div>

            <div>
              <h2 class="footer-heading">Explore TIA</h2>
              <ul class="footer-links">
                <li><a href="index.html">Home</a></li>
                <li><a href="about.html">About Us</a></li>
                <li><a href="courses.html">Our Courses</a></li>
                <li><a href="team.html">Our Team</a></li>
                <li><a href="impact.html">Projects &amp; Impact</a></li>
                <li><a href="partnerships.html">Partnerships</a></li>
                <li><a href="contact.html">Contact Us</a></li>
              </ul>
            </div>

            <div>
              <h2 class="footer-heading">Core Training Areas</h2>
              <ul class="footer-links">
                <li><a href="courses.html?cat=Design%20%26%20Media">Graphic Design &amp; UI/UX</a></li>
                <li><a href="courses.html?cat=Design%20%26%20Media">Video Editing &amp; Motion</a></li>
                <li><a href="courses.html?cat=Tech%20%26%20Development">Web Development</a></li>
                <li><a href="courses.html?cat=Data%20%26%20AI">Data Science &amp; AI Tools</a></li>
                <li><a href="courses.html?cat=Digital%20Literacy%20%26%20Growth">Digital Marketing</a></li>
                <li><a href="courses.html?cat=Design%20%26%20Media">Smartphone Content Creation</a></li>
              </ul>
            </div>

            <div>
              <h2 class="footer-heading">Contact &amp; Admissions</h2>
              <ul class="footer-contact-list">
                <li>
                  <span class="footer-contact-badge" aria-hidden="true"><i class="bi bi-telephone-fill"></i></span>
                  <div>
                    <a href="tel:+2349121524809">+234 912 152 4809</a><br />
                    <a href="tel:+2349066929110">+234 906 692 9110</a>
                  </div>
                </li>
                <li>
                  <span class="footer-contact-badge" aria-hidden="true"><i class="bi bi-envelope-fill"></i></span>
                  <a href="mailto:${escapeHtml(TIA_CONFIG.email)}">${escapeHtml(TIA_CONFIG.email)}</a>
                </li>
                <li>
                  <span class="footer-contact-badge" aria-hidden="true"><i class="bi bi-geo-alt-fill"></i></span>
                  <span>${escapeHtml(TIA_CONFIG.location)}</span>
                </li>
              </ul>
              <div style="margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px;">
                <button type="button" class="btn btn-gold btn-sm" data-open-enroll>Enroll Now</button>
                <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">
                  <i class="bi bi-whatsapp" aria-hidden="true"></i> WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} ${escapeHtml(TIA_CONFIG.brandName)} (TIA). All rights reserved.</span>
            <span><strong>${escapeHtml(TIA_CONFIG.tagline)}</strong> &bull; ${escapeHtml(TIA_CONFIG.motto)}</span>
          </div>
        </div>
      </footer>

      <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="floating-whatsapp" aria-label="Chat with Tweak Insights Academy on WhatsApp">
        <i class="bi bi-whatsapp" aria-hidden="true"></i>
        <span>Chat on WhatsApp</span>
      </a>
    `;

    mount.querySelectorAll('[data-pending-social]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-pending-social');
        showToast(`Verified ${name} link will be connected soon. Reach us via WhatsApp or email!`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Shared In-Site Enrollment & Registration Modal
  ------------------------------------------------------------------------ */
  function renderEnrollModal() {
    let mount = document.getElementById('site-modals');
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'site-modals';
      document.body.appendChild(mount);
    }

    const courseOptions = TIA_COURSES.map(
      (c) => `<option value="${escapeHtml(c.title)}">${escapeHtml(c.title)} (${escapeHtml(c.device)})</option>`
    ).join('');

    mount.innerHTML = `
      <div class="modal-backdrop" id="enroll-modal" role="dialog" aria-modal="true" aria-labelledby="enroll-modal-title" aria-hidden="true">
        <div class="modal-dialog">
          <div class="modal-header">
            <div>
              <span class="section-eyebrow" style="margin-bottom: 4px;">${escapeHtml(TIA_CONFIG.tagline)}</span>
              <h2 id="enroll-modal-title" style="font-size: 1.45rem;">Course Registration &amp; Inquiry</h2>
              <p style="font-size: 0.88rem; color: var(--text-muted); margin-top: 4px;">
                Fill in your details below to prepare your registration with Tweak Insights Academy.
              </p>
            </div>
            <button type="button" class="modal-close" id="close-enroll-modal" aria-label="Close Registration Form">
              <i class="bi bi-x-lg" aria-hidden="true"></i>
            </button>
          </div>

          <div class="form-error-banner" id="enroll-form-errors" role="alert"></div>

          <form id="tia-enroll-form" novalidate>
            <div class="form-grid">
              <div class="form-group full">
                <label for="enroll-fullname">Full Name *</label>
                <input type="text" id="enroll-fullname" name="fullName" class="form-control" placeholder="e.g., Amina Yusuf" autocomplete="name" required />
              </div>

              <div class="form-group">
                <label for="enroll-phone">Phone / WhatsApp Number *</label>
                <input type="tel" id="enroll-phone" name="phone" class="form-control" placeholder="e.g., +234 800 000 0000" autocomplete="tel" required />
              </div>

              <div class="form-group">
                <label for="enroll-email">Email Address *</label>
                <input type="email" id="enroll-email" name="email" class="form-control" placeholder="you@example.com" autocomplete="email" required />
              </div>

              <div class="form-group full">
                <label for="enroll-location">Country and State *</label>
                <input type="text" id="enroll-location" name="location" class="form-control" placeholder="e.g., Nigeria, Kano State" required />
              </div>

              <div class="form-group full">
                <label for="enroll-course">Preferred Course *</label>
                <select id="enroll-course" name="course" class="form-control" required>
                  <option value="">-- Select a training programme --</option>
                  ${courseOptions}
                </select>
              </div>

              <div class="form-group full">
                <label>Learning Experience *</label>
                <div class="radio-pills">
                  <label class="radio-pill-label">
                    <input type="radio" name="experience" value="Beginner" checked />
                    <span>Beginner (Starting fresh)</span>
                  </label>
                  <label class="radio-pill-label">
                    <input type="radio" name="experience" value="Experienced" />
                    <span>Experienced (Looking to upskill)</span>
                  </label>
                </div>
              </div>
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; align-items: center; justify-content: space-between;">
              <span style="font-size: 0.8rem; color: var(--text-soft);">
                Need instant help? <a href="https://wa.me/${encodeURIComponent(TIA_CONFIG.whatsappPrimary)}" target="_blank" rel="noopener noreferrer" style="color: var(--whatsapp); font-weight: 600;">Chat on WhatsApp</a>
              </span>
              <button type="submit" class="btn btn-primary">
                <i class="bi bi-check2-circle" aria-hidden="true"></i> Submit Registration
              </button>
            </div>
          </form>

          <div class="confirmation-box" id="enroll-confirmation" tabindex="-1">
            <div class="confirm-check" aria-hidden="true"><i class="bi bi-check-lg"></i></div>
            <h3 style="font-size: 1.35rem; margin-bottom: 8px;">Registration Received!</h3>
            <div class="submit-status-pill fallback" id="enroll-backend-status" role="status"></div>
            <p id="enroll-confirm-lead" style="font-size: 0.92rem; color: var(--text-muted); margin-top: 6px;">
              Your details are ready. Tap <strong>Continue on WhatsApp</strong> or <strong>Send via Email</strong> below to deliver your registration directly to Tweak Insights Academy.
            </p>
            <div class="confirm-summary" id="confirm-summary-details"></div>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
              <a href="#" id="confirm-whatsapp-link" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
                <i class="bi bi-whatsapp" aria-hidden="true"></i> Continue on WhatsApp
              </a>
              <a href="#" id="confirm-email-link" class="btn btn-soft">
                <i class="bi bi-envelope" aria-hidden="true"></i> Send via Email
              </a>
              <button type="button" class="btn btn-soft" id="enroll-copy-btn">
                <i class="bi bi-clipboard" aria-hidden="true"></i> Copy Details
              </button>
              <button type="button" class="btn btn-outline" id="enroll-another-btn">Register Another</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const modal = document.getElementById('enroll-modal');
    const dialog = modal?.querySelector('.modal-dialog');
    const closeBtn = document.getElementById('close-enroll-modal');
    const form = document.getElementById('tia-enroll-form');
    const errBanner = document.getElementById('enroll-form-errors');
    const confirmBox = document.getElementById('enroll-confirmation');
    const backendStatusEl = document.getElementById('enroll-backend-status');
    const confirmLeadEl = document.getElementById('enroll-confirm-lead');
    const summaryEl = document.getElementById('confirm-summary-details');
    const waLink = document.getElementById('confirm-whatsapp-link');
    const emailLink = document.getElementById('confirm-email-link');
    const copyBtn = document.getElementById('enroll-copy-btn');
    const resetBtn = document.getElementById('enroll-another-btn');

    let lastFocusedElement = null;
    let lastFormattedMessage = '';
    let isSubmitting = false;

    function clearFormErrors() {
      if (errBanner) {
        errBanner.textContent = '';
        errBanner.classList.remove('visible');
      }
      form?.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
    }

    function openModal(preselectedCourse, triggerEl) {
      lastFocusedElement = triggerEl || document.activeElement;
      form.reset();
      clearFormErrors();
      form.style.display = 'block';
      confirmBox.classList.remove('visible');

      const select = document.getElementById('enroll-course');
      if (select) {
        select.value = preselectedCourse || '';
      }
      if (dialog) dialog.scrollTop = 0;

      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      setTimeout(() => document.getElementById('enroll-fullname')?.focus(), 60);
    }

    function closeModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
      lastFocusedElement = null;
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-enroll]');
      if (trigger) {
        e.preventDefault();
        openModal(trigger.getAttribute('data-course') || '', trigger);
      }
    });

    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    modal?.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        e.preventDefault();
        closeModal();
      } else if (e.key === 'Tab' && modal.classList.contains('open')) {
        const focusable = getFocusableElements(dialog);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    resetBtn?.addEventListener('click', () => {
      form.reset();
      clearFormErrors();
      form.style.display = 'block';
      confirmBox.classList.remove('visible');
      document.getElementById('enroll-fullname')?.focus();
    });

    copyBtn?.addEventListener('click', async () => {
      if (!lastFormattedMessage) return;
      try {
        await navigator.clipboard.writeText(lastFormattedMessage);
        showToast('Registration details copied to clipboard.');
      } catch (_err) {
        showToast('Copy unavailable here — please use Continue on WhatsApp or Email.');
      }
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      clearFormErrors();

      const fullNameEl = document.getElementById('enroll-fullname');
      const phoneEl = document.getElementById('enroll-phone');
      const emailEl = document.getElementById('enroll-email');
      const locationEl = document.getElementById('enroll-location');
      const courseEl = document.getElementById('enroll-course');

      const fullName = fullNameEl.value.trim();
      const phone = phoneEl.value.trim();
      const email = emailEl.value.trim();
      const location = locationEl.value.trim();
      const course = courseEl.value.trim();
      const experience = String(new FormData(form).get('experience') || 'Beginner').trim();

      const issues = [];
      if (fullName.length < 2) {
        issues.push('Please enter your full name.');
        fullNameEl.classList.add('invalid');
      }
      if (!isValidPhone(phone)) {
        issues.push('Please enter a valid phone or WhatsApp number (7–16 digits).');
        phoneEl.classList.add('invalid');
      }
      if (!isValidEmail(email)) {
        issues.push('Please enter a valid email address.');
        emailEl.classList.add('invalid');
      }
      if (location.length < 2) {
        issues.push('Please enter your Country and State.');
        locationEl.classList.add('invalid');
      }
      if (!course) {
        issues.push('Please select your preferred course.');
        courseEl.classList.add('invalid');
      }

      if (issues.length) {
        errBanner.textContent = issues[0];
        errBanner.classList.add('visible');
        form.querySelector('.invalid')?.focus();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="bi bi-hourglass-split" aria-hidden="true"></i> Submitting...';
      }

      const backendResult = await submitToBackend({
        formType: 'registration',
        fullName,
        phone,
        email,
        location,
        course,
        experience,
        sourcePage: getCurrentPage()
      });

      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }

      applySubmissionStatus(backendStatusEl, confirmLeadEl, backendResult, 'registration');

      summaryEl.innerHTML = `
        <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
        <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Country &amp; State:</strong> ${escapeHtml(location)}</p>
        <p><strong>Preferred Course:</strong> ${escapeHtml(course)}</p>
        <p><strong>Learning Experience:</strong> ${escapeHtml(experience)}</p>
      `;

      lastFormattedMessage =
        `Hello Tweak Insights Academy! I would like to register for a course:\n` +
        `• Name: ${fullName}\n` +
        `• Phone/WhatsApp: ${phone}\n` +
        `• Email: ${email}\n` +
        `• Location: ${location}\n` +
        `• Preferred Course: ${course}\n` +
        `• Experience Level: ${experience}` +
        (backendResult.submissionId ? `\n• Ref ID: ${backendResult.submissionId}` : '');

      waLink.href = `https://wa.me/${encodeURIComponent(TIA_CONFIG.whatsappPrimary)}?text=${encodeURIComponent(lastFormattedMessage)}`;
      emailLink.href = `mailto:${TIA_CONFIG.email}?subject=${encodeURIComponent('TIA Course Registration: ' + course)}&body=${encodeURIComponent(lastFormattedMessage)}`;

      form.style.display = 'none';
      confirmBox.classList.add('visible');
      if (dialog) dialog.scrollTop = 0;
      confirmBox.focus();
    });
  }

  /* ------------------------------------------------------------------------
     Course Card Builder & Catalog Controllers
  ------------------------------------------------------------------------ */
  function createCourseCardHtml(course) {
    const outcomesHtml = course.outcomes
      .slice(0, 3)
      .map((item) => `<li><i class="bi bi-check-circle-fill" aria-hidden="true"></i>${escapeHtml(item)}</li>`)
      .join('');

    return `
      <article class="course-card">
        <div class="course-banner accent-${escapeHtml(course.accent)}">
          <span class="course-badge-pill">${escapeHtml(course.badge)}</span>
          <i class="bi ${escapeHtml(course.icon)} course-banner-icon" aria-hidden="true"></i>
        </div>
        <div class="course-body">
          <div class="course-meta">
            <span><i class="bi bi-bar-chart-fill" style="color: var(--gold-text);" aria-hidden="true"></i> ${escapeHtml(course.level)}</span>
            <span class="device-tag">${escapeHtml(course.device)}</span>
          </div>
          <h3 class="course-title">${escapeHtml(course.title)}</h3>
          <p class="course-summary">${escapeHtml(course.summary)}</p>
          <ul class="course-outcomes">
            ${outcomesHtml}
          </ul>
          <div class="course-footer">
            <span style="font-size: 0.78rem; color: var(--text-soft);">${escapeHtml(course.format)}</span>
            <button type="button" class="btn btn-primary btn-sm" data-open-enroll data-course="${escapeHtml(course.title)}">
              Enroll Now
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function initCourseCatalog(options) {
    const grid = document.getElementById(options.gridId);
    if (!grid) return;

    const searchInput = document.getElementById(options.searchInputId);
    const clearBtn = document.getElementById(options.clearBtnId);
    const categoryContainer = document.getElementById(options.categoryContainerId);
    const deviceSelect = document.getElementById(options.deviceSelectId);
    const showMoreBtn = document.getElementById(options.showMoreBtnId);
    const emptyState = document.getElementById(options.emptyStateId);
    const countLabel = document.getElementById(options.countLabelId);
    const feedbackEl = document.getElementById(options.feedbackId);

    const categories = ['All', ...new Set(TIA_COURSES.map((c) => c.category))];
    const urlParams = new URLSearchParams(window.location.search);
    const requestedCat = urlParams.get('cat') || 'All';

    let activeCategory = categories.includes(requestedCat) ? requestedCat : 'All';
    let searchQuery = (urlParams.get('q') || '').trim();
    let activeDevice = 'All';
    let expanded = Boolean(options.showAllByDefault);

    if (searchInput && searchQuery) {
      searchInput.value = searchQuery;
      clearBtn?.classList.add('visible');
    }

    function renderCategoryPills() {
      if (!categoryContainer) return;
      categoryContainer.innerHTML = categories
        .map(
          (cat) =>
            `<button type="button" class="filter-pill ${cat === activeCategory ? 'active' : ''}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        )
        .join('');
    }

    renderCategoryPills();

    categoryContainer?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      activeCategory = btn.getAttribute('data-category') || 'All';
      renderCategoryPills();
      render();
    });

    searchInput?.addEventListener('input', () => {
      searchQuery = searchInput.value.trim();
      clearBtn?.classList.toggle('visible', searchQuery.length > 0);
      render();
    });

    clearBtn?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      searchQuery = '';
      clearBtn.classList.remove('visible');
      render();
      searchInput?.focus();
    });

    deviceSelect?.addEventListener('change', () => {
      activeDevice = deviceSelect.value;
      render();
    });

    showMoreBtn?.addEventListener('click', () => {
      expanded = !expanded;
      render();
    });

    emptyState?.querySelector('[data-reset-filters]')?.addEventListener('click', () => {
      activeCategory = 'All';
      activeDevice = 'All';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (deviceSelect) deviceSelect.value = 'All';
      clearBtn?.classList.remove('visible');
      renderCategoryPills();
      render();
    });

    function render() {
      const q = searchQuery.toLowerCase();
      const filtered = TIA_COURSES.filter((c) => {
        const matchesCat = activeCategory === 'All' || c.category === activeCategory;
        const matchesDevice =
          activeDevice === 'All' ||
          (activeDevice === 'Smartphone' && c.device.toLowerCase().includes('smartphone')) ||
          (activeDevice === 'PC' && c.device.toLowerCase().includes('pc'));
        const matchesSearch =
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.outcomes.some((o) => o.toLowerCase().includes(q));
        return matchesCat && matchesDevice && matchesSearch;
      });

      const limit =
        !expanded && !q && activeCategory === 'All' && options.initialLimit
          ? options.initialLimit
          : filtered.length;
      const visible = filtered.slice(0, limit);

      grid.innerHTML = visible.map(createCourseCardHtml).join('');
      if (emptyState) {
        emptyState.style.display = filtered.length === 0 ? 'block' : 'none';
      }
      if (countLabel) {
        countLabel.textContent = `Showing ${visible.length} of ${filtered.length} matching courses`;
      }
      if (feedbackEl) {
        if (q) {
          feedbackEl.classList.add('visible');
          feedbackEl.innerHTML =
            filtered.length > 0
              ? `<span>Found <strong>${filtered.length}</strong> matching course${filtered.length === 1 ? '' : 's'}</span> <a href="#courses">Jump to results &darr;</a>`
              : `<span>No courses matched "<strong>${escapeHtml(searchQuery)}</strong>"</span>`;
        } else {
          feedbackEl.classList.remove('visible');
          feedbackEl.innerHTML = '';
        }
      }
      if (showMoreBtn) {
        if (filtered.length <= (options.initialLimit || 999) || q || activeCategory !== 'All') {
          showMoreBtn.style.display = 'none';
        } else {
          showMoreBtn.style.display = 'inline-flex';
          showMoreBtn.textContent = expanded ? 'Show Fewer Courses' : `Show All ${filtered.length} Courses`;
        }
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
     Team Cards Builder (Photo-Ready Avatar Cards)
  ------------------------------------------------------------------------ */
  function createTeamCardHtml(member) {
    const safePhoto = member.photo ? escapeHtml(member.photo) : '';
    const avatarContent = safePhoto
      ? `<img src="${safePhoto}" alt="${escapeHtml(member.name)}" width="256" height="256" loading="lazy" decoding="async" />`
      : `<span>${escapeHtml(member.initials)}</span>`;

    return `
      <article class="team-card">
        <div class="team-avatar theme-${escapeHtml(member.theme)}" data-member-id="${escapeHtml(member.id)}">
          ${avatarContent}
        </div>
        <h3 class="team-name">${escapeHtml(member.name)}</h3>
        <span class="team-role">${escapeHtml(member.role)}</span>
        <p class="team-specialty">${escapeHtml(member.specialty)}</p>
        <p class="team-bio">${escapeHtml(member.bio)}</p>
      </article>
    `;
  }

  function renderTeamSections() {
    const leadershipMount = document.getElementById('team-leadership-grid');
    const instructorsMount = document.getElementById('team-instructors-grid');
    const homePreviewMount = document.getElementById('home-team-preview');

    if (leadershipMount) {
      leadershipMount.innerHTML = TIA_TEAM.filter((m) => m.tier === 'leadership')
        .map(createTeamCardHtml)
        .join('');
    }
    if (instructorsMount) {
      instructorsMount.innerHTML = TIA_TEAM.filter((m) => m.tier === 'instructor')
        .map(createTeamCardHtml)
        .join('');
    }
    if (homePreviewMount) {
      homePreviewMount.innerHTML = TIA_TEAM.slice(0, 3).map(createTeamCardHtml).join('');
    }
  }

  /* ------------------------------------------------------------------------
     Home Page Showcase Tabs, Approach, Testimonials & FAQ
  ------------------------------------------------------------------------ */
  function initHeroShowcase() {
    const tabs = document.querySelectorAll('.showcase-tab-btn');
    const panels = document.querySelectorAll('.showcase-panel');
    if (!tabs.length) return;

    let currentIndex = 0;
    let timer = null;

    function activate(idx) {
      currentIndex = idx;
      tabs.forEach((t, i) => {
        const selected = i === idx;
        t.classList.toggle('active', selected);
        t.setAttribute('aria-selected', String(selected));
      });
      panels.forEach((p, i) => {
        const selected = i === idx;
        p.classList.toggle('active', selected);
        p.hidden = !selected;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
        activate(idx);
      });
    });

    activate(0);

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      timer = setInterval(() => {
        activate((currentIndex + 1) % tabs.length);
      }, 5200);
    }
  }

  function renderHomeSections() {
    const approachMount = document.getElementById('approach-grid');
    if (approachMount) {
      approachMount.innerHTML = TIA_APPROACH.map(
        (item) => `
          <article class="step-card">
            <span class="step-badge">${escapeHtml(item.step)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
          </article>
        `
      ).join('');
    }

    const audienceMount = document.getElementById('audience-chips');
    if (audienceMount) {
      audienceMount.innerHTML = TIA_TARGET_AUDIENCE.map(
        (item) => `<span class="audience-chip">${escapeHtml(item)}</span>`
      ).join('');
    }

    const testimonialsMount = document.getElementById('testimonials-track');
    if (testimonialsMount) {
      testimonialsMount.innerHTML = TIA_TESTIMONIALS.map(
        (t) => `
          <article class="testimonial-card">
            <div>
              <div class="testimonial-stars" aria-label="5 out of 5 stars">
                <i class="bi bi-star-fill" aria-hidden="true"></i>
                <i class="bi bi-star-fill" aria-hidden="true"></i>
                <i class="bi bi-star-fill" aria-hidden="true"></i>
                <i class="bi bi-star-fill" aria-hidden="true"></i>
                <i class="bi bi-star-fill" aria-hidden="true"></i>
              </div>
              <p class="testimonial-quote" style="margin-top: 12px;">"${escapeHtml(t.quote)}"</p>
            </div>
            <div class="testimonial-author">
              <span class="avatar-badge">${escapeHtml(t.initials)}</span>
              <div>
                <strong style="display: block; font-size: 0.92rem;">${escapeHtml(t.name)}</strong>
                <span style="font-size: 0.8rem; color: var(--text-soft);">${escapeHtml(t.role)}</span>
              </div>
            </div>
          </article>
        `
      ).join('');
    }

    const faqMount = document.getElementById('faq-list');
    if (faqMount) {
      faqMount.innerHTML = TIA_FAQS.map(
        (faq, idx) => `
          <div class="faq-item ${idx === 0 ? 'open' : ''}">
            <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
              <span>${escapeHtml(faq.question)}</span>
              <span class="faq-icon" aria-hidden="true"><i class="bi bi-plus-lg"></i></span>
            </button>
            <div class="faq-answer">${escapeHtml(faq.answer)}</div>
          </div>
        `
      ).join('');

      faqMount.addEventListener('click', (e) => {
        const trigger = e.target.closest('.faq-trigger');
        if (!trigger) return;
        const item = trigger.parentElement;
        const isOpen = item.classList.toggle('open');
        trigger.setAttribute('aria-expanded', String(isOpen));
      });
    }
  }

  /* ------------------------------------------------------------------------
     Subpage Renderers (Impact, Partnerships, Contact Inquiry Forms)
  ------------------------------------------------------------------------ */
  function renderImpactAndPartnerships() {
    const impactMount = document.getElementById('impact-cards-grid');
    if (impactMount) {
      impactMount.innerHTML = TIA_IMPACT_HIGHLIGHTS.map(
        (item) => `
          <article class="info-card">
            <span class="section-eyebrow">${escapeHtml(item.tag)}</span>
            <h3 style="margin-bottom: 10px;">${escapeHtml(item.title)}</h3>
            <p style="font-weight: 700; color: var(--gold-text); margin-bottom: 10px;">${escapeHtml(item.metric)}</p>
            <p style="color: var(--text-muted); margin-bottom: 16px;">${escapeHtml(item.summary)}</p>
            <ul class="checklist">
              ${item.highlights.map((h) => `<li><i class="bi bi-check-circle-fill" aria-hidden="true"></i><span>${escapeHtml(h)}</span></li>`).join('')}
            </ul>
          </article>
        `
      ).join('');
    }

    const partnerAreasMount = document.getElementById('partnership-areas-grid');
    if (partnerAreasMount) {
      partnerAreasMount.innerHTML = TIA_PARTNERSHIP_AREAS.map(
        (area) => `
          <article class="info-card">
            <div class="info-card-icon"><i class="bi ${escapeHtml(area.icon)}" aria-hidden="true"></i></div>
            <h3 style="margin-bottom: 8px; font-size: 1.08rem;">${escapeHtml(area.title)}</h3>
            <p style="color: var(--text-muted); font-size: 0.92rem;">${escapeHtml(area.text)}</p>
          </article>
        `
      ).join('');
    }

    const whyPartnerMount = document.getElementById('why-partner-list');
    if (whyPartnerMount) {
      whyPartnerMount.innerHTML = TIA_WHY_PARTNER.map(
        (reason) => `<li><i class="bi bi-patch-check-fill" aria-hidden="true"></i><span>${escapeHtml(reason)}</span></li>`
      ).join('');
    }

    const socialSlotMount = document.getElementById('contact-social-slots');
    if (socialSlotMount) {
      socialSlotMount.innerHTML = buildSocialButtonsHtml();
      socialSlotMount.querySelectorAll('[data-pending-social]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.getAttribute('data-pending-social');
          showToast(`Verified ${name} profile link coming soon. Use WhatsApp or email in the meantime.`);
        });
      });
    }
  }

  function initInquiryForm(formId, confirmId, labelPrefix, formType) {
    const form = document.getElementById(formId);
    const confirm = document.getElementById(confirmId);
    if (!form || !confirm) return;

    const resetBtn = confirm.querySelector('[data-inquiry-reset]');
    const statusPill = confirm.querySelector('[data-inquiry-status]');
    const leadEl = confirm.querySelector('[data-inquiry-lead]');
    let isSubmitting = false;

    resetBtn?.addEventListener('click', () => {
      form.style.display = 'block';
      confirm.classList.remove('visible');
    });

    form.setAttribute('novalidate', '');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));

      const requiredControls = Array.from(form.querySelectorAll('[required]'));
      for (const field of requiredControls) {
        const val = String(field.value || '').trim();
        if (!val) {
          field.classList.add('invalid');
          field.focus();
          showToast('Please complete all required fields.');
          return;
        }
        if (field.type === 'email' && !isValidEmail(val)) {
          field.classList.add('invalid');
          field.focus();
          showToast('Please enter a valid email address.');
          return;
        }
        if (field.type === 'tel' && !isValidPhone(val)) {
          field.classList.add('invalid');
          field.focus();
          showToast('Please enter a valid phone or WhatsApp number.');
          return;
        }
      }

      const data = new FormData(form);
      const entries = [];
      const payload = { formType, sourcePage: getCurrentPage() };
      data.forEach((value, key) => {
        const clean = String(value).trim();
        entries.push(`${key}: ${clean}`);
        if (key === 'Contact Name') payload.contactName = clean;
        else if (key === 'Organization') payload.organization = clean;
        else if (key === 'Email') payload.email = clean;
        else if (key === 'Phone/WhatsApp') payload.phone = clean;
        else if (key === 'Collaboration Type') payload.collaborationType = clean;
        else if (key === 'Proposal Summary') payload.proposalSummary = clean;
        else if (key === 'Full Name') payload.fullName = clean;
        else if (key === 'Subject') payload.subject = clean;
        else if (key === 'Message') payload.message = clean;
      });

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="bi bi-hourglass-split" aria-hidden="true"></i> Sending...';
      }

      const backendResult = await submitToBackend(payload);

      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }

      applySubmissionStatus(statusPill, leadEl, backendResult, labelPrefix.toLowerCase());

      const text =
        `Hello Tweak Insights Academy (${labelPrefix}):\n` +
        entries.join('\n') +
        (backendResult.submissionId ? `\nRef ID: ${backendResult.submissionId}` : '');
      const waBtn = confirm.querySelector('[data-inquiry-wa]');
      const mailBtn = confirm.querySelector('[data-inquiry-mail]');
      if (waBtn) {
        waBtn.href = `https://wa.me/${encodeURIComponent(TIA_CONFIG.whatsappPrimary)}?text=${encodeURIComponent(text)}`;
      }
      if (mailBtn) {
        mailBtn.href = `mailto:${TIA_CONFIG.email}?subject=${encodeURIComponent('TIA ' + labelPrefix)}&body=${encodeURIComponent(text)}`;
      }
      form.style.display = 'none';
      confirm.classList.add('visible');
    });
  }

  /* ------------------------------------------------------------------------
     Boot
  ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderHeader();
    renderFooter();
    renderEnrollModal();
    initHeroShowcase();
    renderHomeSections();
    renderTeamSections();
    renderImpactAndPartnerships();

    initCourseCatalog({
      gridId: 'home-courses-grid',
      searchInputId: 'hero-course-search',
      clearBtnId: 'hero-search-clear',
      feedbackId: 'hero-search-feedback',
      categoryContainerId: 'home-course-categories',
      showMoreBtnId: 'home-show-more-courses',
      emptyStateId: 'home-courses-empty',
      initialLimit: 8
    });

    initCourseCatalog({
      gridId: 'all-courses-grid',
      searchInputId: 'courses-page-search',
      clearBtnId: 'courses-page-clear',
      categoryContainerId: 'courses-page-categories',
      deviceSelectId: 'courses-device-filter',
      emptyStateId: 'courses-page-empty',
      countLabelId: 'courses-count-label',
      showAllByDefault: true
    });

    initInquiryForm('partnership-inquiry-form', 'partnership-confirmation', 'Partnership Inquiry', 'partnership');
    initInquiryForm('contact-inquiry-form', 'contact-confirmation', 'General Contact Inquiry', 'contact');
  });
})();

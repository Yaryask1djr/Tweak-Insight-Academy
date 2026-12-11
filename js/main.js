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
     Toast Notification Helper
  ------------------------------------------------------------------------ */
  function showToast(message) {
    let toast = document.getElementById('tia-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'tia-toast';
      toast.className = 'toast-notice';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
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
    const saved = localStorage.getItem('tia-theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    syncThemeIcons();
  }

  function syncThemeIcons() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('[data-theme-toggle] i').forEach((icon) => {
      icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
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
    localStorage.setItem('tia-theme', next);
    syncThemeIcons();
  }

  /* ------------------------------------------------------------------------
     Shared Header + Mobile Drawer
  ------------------------------------------------------------------------ */
  function renderHeader() {
    const mount = document.getElementById('site-header');
    if (!mount) return;

    const current = getCurrentPage();
    const navLinksHtml = NAV_ITEMS.map((item) => {
      const active = item.href === current ? 'active' : '';
      return `<li><a href="${item.href}" class="${active}">${item.label}</a></li>`;
    }).join('');

    mount.innerHTML = `
      <header class="site-header">
        <div class="container nav-inner">
          <a href="index.html" class="brand-lockup" aria-label="Tweak Insights Academy Home">
            <img src="assets/images/tia-logo.webp" alt="Tweak Insights Academy Logo" class="brand-logo-img" />
            <div class="brand-text">
              <span class="brand-name">${TIA_CONFIG.brandName}</span>
              <span class="brand-tagline">${TIA_CONFIG.tagline}</span>
            </div>
          </a>

          <ul class="nav-links" aria-label="Primary Navigation">
            ${navLinksHtml}
          </ul>

          <div class="nav-actions">
            <button type="button" class="icon-circle-btn" data-theme-toggle aria-label="Toggle Dark or Light Theme" title="Toggle Theme">
              <i class="bi bi-moon-stars-fill"></i>
            </button>
            <button type="button" class="btn btn-navy btn-sm btn-start-desktop" data-open-enroll>
              Start Learning
            </button>
            <button type="button" class="hamburger-btn" id="open-mobile-menu" aria-label="Open Navigation Menu" aria-expanded="false">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>

      <nav class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation">
        <div class="mobile-drawer-head">
          <a href="index.html" class="brand-lockup">
            <img src="assets/images/tia-logo.webp" alt="TIA Logo" class="brand-logo-img" />
            <div class="brand-text">
              <span class="brand-name">${TIA_CONFIG.brandName}</span>
              <span class="brand-tagline">${TIA_CONFIG.tagline}</span>
            </div>
          </a>
          <button type="button" class="modal-close" id="close-mobile-menu" aria-label="Close Menu">
            <i class="bi bi-x-lg"></i>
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
            <i class="bi bi-mortarboard-fill"></i> Start Learning
          </button>
          <a href="https://wa.me/${TIA_CONFIG.whatsappPrimary}?text=${encodeURIComponent('Hello Tweak Insights Academy, I would like to learn more about your courses.')}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
            <i class="bi bi-whatsapp"></i> Chat on WhatsApp
          </a>
        </div>
      </nav>
    `;

    syncThemeIcons();

    const drawer = document.getElementById('mobile-drawer');
    const openBtn = document.getElementById('open-mobile-menu');
    const closeBtn = document.getElementById('close-mobile-menu');

    if (openBtn && drawer) {
      openBtn.addEventListener('click', () => {
        drawer.classList.add('open');
        openBtn.setAttribute('aria-expanded', 'true');
      });
    }

    if (closeBtn && drawer) {
      closeBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
        if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      });
    }

    drawer?.querySelectorAll('a, [data-open-enroll]').forEach((el) => {
      el.addEventListener('click', () => {
        drawer.classList.remove('open');
        if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });
  }

  /* ------------------------------------------------------------------------
     Social Links Helper (Verified-only policy)
  ------------------------------------------------------------------------ */
  function buildSocialButtonsHtml() {
    return TIA_CONFIG.socialLinks
      .map((social) => {
        if (social.url && social.url.trim() !== '') {
          return `<a href="${social.url}" target="_blank" rel="noopener noreferrer" class="social-icon-btn" aria-label="${social.name}" title="${social.name}">
            <i class="bi ${social.icon}"></i>
          </a>`;
        }
        return `<button type="button" class="social-icon-btn pending" data-pending-social="${social.name}" aria-label="${social.name} (Verified link coming soon)" title="${social.name} — Verified link coming soon">
          <i class="bi ${social.icon}"></i>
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

    const waUrl = `https://wa.me/${TIA_CONFIG.whatsappPrimary}?text=${encodeURIComponent('Hello Tweak Insights Academy, I would like to make an inquiry.')}`;

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand-lockup" style="margin-bottom: 14px;">
                <img src="assets/images/tia-logo.webp" alt="TIA Logo" class="brand-logo-img" />
                <div class="brand-text">
                  <span class="brand-name" style="color: #ffffff;">${TIA_CONFIG.brandName}</span>
                  <span class="brand-tagline">${TIA_CONFIG.tagline}</span>
                </div>
              </div>
              <p style="font-size: 0.9rem; color: #c7cde8; max-width: 340px;">
                Established in ${TIA_CONFIG.founded} in Kano State, Nigeria. Equipping students, youth, women, and entrepreneurs with practical digital skills—with over ${TIA_CONFIG.learnersTrained} learners trained.
              </p>
              <div class="social-grid" aria-label="Official Social Media Channels">
                ${buildSocialButtonsHtml()}
              </div>
              <p class="social-note">Official social profile links are verified directly by TIA before connecting.</p>
            </div>

            <div>
              <h4 class="footer-heading">Explore TIA</h4>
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
              <h4 class="footer-heading">Core Training Areas</h4>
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
              <h4 class="footer-heading">Contact &amp; Admissions</h4>
              <ul class="footer-contact-list">
                <li>
                  <span class="footer-contact-badge"><i class="bi bi-telephone-fill"></i></span>
                  <div>
                    <a href="tel:+2349121524809">+234 912 152 4809</a><br />
                    <a href="tel:+2349066929110">+234 906 692 9110</a>
                  </div>
                </li>
                <li>
                  <span class="footer-contact-badge"><i class="bi bi-envelope-fill"></i></span>
                  <a href="mailto:${TIA_CONFIG.email}">${TIA_CONFIG.email}</a>
                </li>
                <li>
                  <span class="footer-contact-badge"><i class="bi bi-geo-alt-fill"></i></span>
                  <span>${TIA_CONFIG.location}</span>
                </li>
              </ul>
              <div style="margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px;">
                <button type="button" class="btn btn-orange btn-sm" data-open-enroll>Enroll Now</button>
                <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">
                  <i class="bi bi-whatsapp"></i> WhatsApp
                </a>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${new Date().getFullYear()} ${TIA_CONFIG.brandName} (TIA). All rights reserved.</span>
            <span><strong>${TIA_CONFIG.tagline}</strong> &bull; ${TIA_CONFIG.motto}</span>
          </div>
        </div>
      </footer>

      <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="floating-whatsapp" aria-label="Chat with Tweak Insights Academy on WhatsApp">
        <i class="bi bi-whatsapp"></i>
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
      (c) => `<option value="${c.title}">${c.title} (${c.device})</option>`
    ).join('');

    mount.innerHTML = `
      <div class="modal-backdrop" id="enroll-modal" role="dialog" aria-modal="true" aria-labelledby="enroll-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <div>
              <span class="section-eyebrow" style="margin-bottom: 4px;">${TIA_CONFIG.tagline}</span>
              <h2 id="enroll-modal-title" style="font-size: 1.45rem;">Course Registration &amp; Inquiry</h2>
              <p style="font-size: 0.88rem; color: var(--text-muted); margin-top: 4px;">
                Fill in your details below to register with Tweak Insights Academy.
              </p>
            </div>
            <button type="button" class="modal-close" id="close-enroll-modal" aria-label="Close Registration Form">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <form id="tia-enroll-form">
            <div class="form-grid">
              <div class="form-group full">
                <label for="enroll-fullname">Full Name *</label>
                <input type="text" id="enroll-fullname" name="fullName" class="form-control" placeholder="e.g., Amina Yusuf" required />
              </div>

              <div class="form-group">
                <label for="enroll-phone">Phone / WhatsApp Number *</label>
                <input type="tel" id="enroll-phone" name="phone" class="form-control" placeholder="e.g., +234 800 000 0000" required />
              </div>

              <div class="form-group">
                <label for="enroll-email">Email Address *</label>
                <input type="email" id="enroll-email" name="email" class="form-control" placeholder="you@example.com" required />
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
                Need instant help? <a href="https://wa.me/${TIA_CONFIG.whatsappPrimary}" target="_blank" rel="noopener noreferrer" style="color: var(--whatsapp); font-weight: 600;">Chat on WhatsApp</a>
              </span>
              <button type="submit" class="btn btn-primary">
                <i class="bi bi-check2-circle"></i> Submit Registration
              </button>
            </div>
          </form>

          <div class="confirmation-box" id="enroll-confirmation">
            <div class="confirm-check"><i class="bi bi-check-lg"></i></div>
            <h3 style="font-size: 1.35rem; margin-bottom: 8px;">Registration Received!</h3>
            <p style="font-size: 0.92rem; color: var(--text-muted);">
              Thank you for choosing <strong>Tweak Insights Academy</strong>. Continue with our admissions team on WhatsApp to confirm your cohort schedule and onboarding.
            </p>
            <div class="confirm-summary" id="confirm-summary-details"></div>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
              <a href="#" id="confirm-whatsapp-link" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
                <i class="bi bi-whatsapp"></i> Continue on WhatsApp
              </a>
              <a href="#" id="confirm-email-link" class="btn btn-soft">
                <i class="bi bi-envelope"></i> Send via Email
              </a>
              <button type="button" class="btn btn-outline" id="enroll-another-btn">Register Another</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const modal = document.getElementById('enroll-modal');
    const closeBtn = document.getElementById('close-enroll-modal');
    const form = document.getElementById('tia-enroll-form');
    const confirmBox = document.getElementById('enroll-confirmation');
    const summaryEl = document.getElementById('confirm-summary-details');
    const waLink = document.getElementById('confirm-whatsapp-link');
    const emailLink = document.getElementById('confirm-email-link');
    const resetBtn = document.getElementById('enroll-another-btn');

    function openModal(preselectedCourse) {
      form.style.display = 'block';
      confirmBox.classList.remove('visible');
      const select = document.getElementById('enroll-course');
      if (preselectedCourse && select) {
        select.value = preselectedCourse;
      }
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => document.getElementById('enroll-fullname')?.focus(), 80);
    }

    function closeModal() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-enroll]');
      if (trigger) {
        e.preventDefault();
        openModal(trigger.getAttribute('data-course') || '');
      }
    });

    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal();
    });

    resetBtn?.addEventListener('click', () => {
      form.reset();
      form.style.display = 'block';
      confirmBox.classList.remove('visible');
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const fullName = String(data.get('fullName') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const email = String(data.get('email') || '').trim();
      const location = String(data.get('location') || '').trim();
      const course = String(data.get('course') || '').trim();
      const experience = String(data.get('experience') || 'Beginner').trim();

      summaryEl.innerHTML = `
        <p><strong>Full Name:</strong> ${escapeHtml(fullName)}</p>
        <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Country &amp; State:</strong> ${escapeHtml(location)}</p>
        <p><strong>Preferred Course:</strong> ${escapeHtml(course)}</p>
        <p><strong>Learning Experience:</strong> ${escapeHtml(experience)}</p>
      `;

      const message =
        `Hello Tweak Insights Academy! I just submitted my course registration:\n` +
        `• Name: ${fullName}\n` +
        `• Phone/WhatsApp: ${phone}\n` +
        `• Email: ${email}\n` +
        `• Location: ${location}\n` +
        `• Preferred Course: ${course}\n` +
        `• Experience Level: ${experience}`;

      waLink.href = `https://wa.me/${TIA_CONFIG.whatsappPrimary}?text=${encodeURIComponent(message)}`;
      emailLink.href = `mailto:${TIA_CONFIG.email}?subject=${encodeURIComponent('TIA Course Registration: ' + course)}&body=${encodeURIComponent(message)}`;

      form.style.display = 'none';
      confirmBox.classList.add('visible');
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     Course Card Builder & Catalog Controllers
  ------------------------------------------------------------------------ */
  function createCourseCardHtml(course) {
    const outcomesHtml = course.outcomes
      .slice(0, 3)
      .map((item) => `<li><i class="bi bi-check-circle-fill"></i>${escapeHtml(item)}</li>`)
      .join('');

    return `
      <article class="course-card">
        <div class="course-banner accent-${course.accent}">
          <span class="course-badge-pill">${escapeHtml(course.badge)}</span>
          <i class="bi ${course.icon} course-banner-icon"></i>
        </div>
        <div class="course-body">
          <div class="course-meta">
            <span><i class="bi bi-bar-chart-fill" style="color: var(--orange);"></i> ${escapeHtml(course.level)}</span>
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

    const urlParams = new URLSearchParams(window.location.search);
    let activeCategory = urlParams.get('cat') || 'All';
    let searchQuery = urlParams.get('q') || '';
    let activeDevice = 'All';
    let expanded = Boolean(options.showAllByDefault);

    if (searchInput && searchQuery) {
      searchInput.value = searchQuery;
      clearBtn?.classList.add('visible');
    }

    const categories = ['All', ...new Set(TIA_COURSES.map((c) => c.category))];
    if (categoryContainer) {
      categoryContainer.innerHTML = categories
        .map(
          (cat) =>
            `<button type="button" class="filter-pill ${cat === activeCategory ? 'active' : ''}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        )
        .join('');

      categoryContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-category]');
        if (!btn) return;
        activeCategory = btn.getAttribute('data-category');
        categoryContainer.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        render();
      });
    }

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

      const limit = !expanded && !q && activeCategory === 'All' && options.initialLimit ? options.initialLimit : filtered.length;
      const visible = filtered.slice(0, limit);

      grid.innerHTML = visible.map(createCourseCardHtml).join('');
      if (emptyState) {
        emptyState.style.display = filtered.length === 0 ? 'block' : 'none';
      }
      if (countLabel) {
        countLabel.textContent = `Showing ${visible.length} of ${filtered.length} matching courses`;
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
    const avatarContent = member.photo
      ? `<img src="${escapeHtml(member.photo)}" alt="${escapeHtml(member.name)}" loading="lazy" />`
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
    let paused = false;

    function activate(idx) {
      currentIndex = idx;
      tabs.forEach((t, i) => t.classList.toggle('active', i === idx));
      panels.forEach((p, i) => p.classList.toggle('active', i === idx));
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        paused = true;
        activate(idx);
      });
    });

    setInterval(() => {
      if (!paused) {
        activate((currentIndex + 1) % tabs.length);
      }
    }, 5200);
  }

  function renderHomeSections() {
    const approachMount = document.getElementById('approach-grid');
    if (approachMount) {
      approachMount.innerHTML = TIA_APPROACH.map(
        (item) => `
          <article class="step-card">
            <span class="step-badge">${item.step}</span>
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
                <i class="bi bi-star-fill"></i>
                <i class="bi bi-star-fill"></i>
                <i class="bi bi-star-fill"></i>
                <i class="bi bi-star-fill"></i>
                <i class="bi bi-star-fill"></i>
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
              <span class="faq-icon"><i class="bi bi-plus-lg"></i></span>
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
            <p style="font-weight: 700; color: var(--orange); margin-bottom: 10px;">${escapeHtml(item.metric)}</p>
            <p style="color: var(--text-muted); margin-bottom: 16px;">${escapeHtml(item.summary)}</p>
            <ul class="checklist">
              ${item.highlights.map((h) => `<li><i class="bi bi-check-circle-fill"></i><span>${escapeHtml(h)}</span></li>`).join('')}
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
            <div class="info-card-icon"><i class="bi ${area.icon}"></i></div>
            <h3 style="margin-bottom: 8px; font-size: 1.08rem;">${escapeHtml(area.title)}</h3>
            <p style="color: var(--text-muted); font-size: 0.92rem;">${escapeHtml(area.text)}</p>
          </article>
        `
      ).join('');
    }

    const whyPartnerMount = document.getElementById('why-partner-list');
    if (whyPartnerMount) {
      whyPartnerMount.innerHTML = TIA_WHY_PARTNER.map(
        (reason) => `<li><i class="bi bi-patch-check-fill"></i><span>${escapeHtml(reason)}</span></li>`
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

  function initInquiryForm(formId, confirmId, labelPrefix) {
    const form = document.getElementById(formId);
    const confirm = document.getElementById(confirmId);
    if (!form || !confirm) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const entries = [];
      data.forEach((value, key) => {
        entries.push(`${key}: ${String(value).trim()}`);
      });
      const text = `Hello Tweak Insights Academy (${labelPrefix}):\n` + entries.join('\n');
      const waBtn = confirm.querySelector('[data-inquiry-wa]');
      const mailBtn = confirm.querySelector('[data-inquiry-mail]');
      if (waBtn) {
        waBtn.href = `https://wa.me/${TIA_CONFIG.whatsappPrimary}?text=${encodeURIComponent(text)}`;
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

    // Home catalog preview (shows 8 initially, expands to all 12)
    initCourseCatalog({
      gridId: 'home-courses-grid',
      searchInputId: 'hero-course-search',
      clearBtnId: 'hero-search-clear',
      categoryContainerId: 'home-course-categories',
      showMoreBtnId: 'home-show-more-courses',
      emptyStateId: 'home-courses-empty',
      initialLimit: 8
    });

    // Dedicated Our Courses page (shows all 12 + device filter)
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

    initInquiryForm('partnership-inquiry-form', 'partnership-confirmation', 'Partnership Inquiry');
    initInquiryForm('contact-inquiry-form', 'contact-confirmation', 'General Contact Inquiry');
  });
})();

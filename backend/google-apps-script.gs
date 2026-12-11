/**
 * Tweak Insights Academy (TIA) — Google Sheets Form Backend + Automated Welcome Email
 * Deploy as a Google Apps Script Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Handles:
 *   - registration (Course Enrollment Modal -> Welcome Email + Admin Alert)
 *   - partnership  (Partnerships Inquiry Form -> Acknowledgment + Admin Alert)
 *   - contact      (Contact Us Inquiry Form -> Acknowledgment + Admin Alert)
 */

var TIA_EMAIL_CONFIG = {
  adminEmail: 'abdulmuminaboki54@gmail.com',
  senderName: 'Tweak Insights Academy (TIA)',
  tagline: 'LEARN | CREATE | GROW',
  nextCohortLabel: 'Next Cohort Onboarding: Weekly rolling admissions — our team confirms your live class schedule & group link on WhatsApp.',
  whatsappLink: 'https://wa.me/2349121524809',
  whatsappNumbers: '+234 912 152 4809 / +234 906 692 9110',
  location: 'Kano State, Nigeria',
  sendStudentWelcome: true,
  sendAdminAlert: true
};

var TIA_SHEETS = {
  registration: {
    name: 'Registrations',
    headers: [
      'Timestamp',
      'Submission ID',
      'Full Name',
      'Phone / WhatsApp',
      'Email',
      'Country & State',
      'Preferred Course',
      'Experience Level',
      'Source Page'
    ]
  },
  partnership: {
    name: 'Partnerships',
    headers: [
      'Timestamp',
      'Submission ID',
      'Contact Name',
      'Organization',
      'Email',
      'Phone / WhatsApp',
      'Collaboration Type',
      'Proposal Summary',
      'Source Page'
    ]
  },
  contact: {
    name: 'Inquiries',
    headers: [
      'Timestamp',
      'Submission ID',
      'Full Name',
      'Phone / WhatsApp',
      'Email',
      'Subject',
      'Message',
      'Source Page'
    ]
  }
};

/**
 * Neutralize leading formula characters (=, +, -, @, tab, CR) so untrusted
 * user inputs cannot trigger Google Sheets / CSV formula execution.
 */
function safeCell(value, maxLen) {
  var limit = maxLen || 2000;
  var str = String(value === null || value === undefined ? '' : value)
    .replace(/\r/g, ' ')
    .trim();
  if (str.length > limit) {
    str = str.slice(0, limit);
  }
  if (/^[=+\-@\t]/.test(str)) {
    str = "'" + str;
  }
  return str;
}

function escapeEmailHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getOrCreateSheet(spreadsheet, spec) {
  var sheet = spreadsheet.getSheetByName(spec.name);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(spec.name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(spec.headers);
    sheet.getRange(1, 1, 1, spec.headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function buildRow(formType, data, timestamp, submissionId) {
  var sourcePage = safeCell(data.sourcePage, 120);

  if (formType === 'registration') {
    return [
      timestamp,
      submissionId,
      safeCell(data.fullName, 160),
      safeCell(data.phone, 40),
      safeCell(data.email, 180),
      safeCell(data.location, 180),
      safeCell(data.course, 180),
      safeCell(data.experience, 40),
      sourcePage
    ];
  }

  if (formType === 'partnership') {
    return [
      timestamp,
      submissionId,
      safeCell(data.contactName, 160),
      safeCell(data.organization, 200),
      safeCell(data.email, 180),
      safeCell(data.phone, 40),
      safeCell(data.collaborationType, 180),
      safeCell(data.proposalSummary, 2000),
      sourcePage
    ];
  }

  return [
    timestamp,
    submissionId,
    safeCell(data.fullName, 160),
    safeCell(data.phone, 40),
    safeCell(data.email, 180),
    safeCell(data.subject, 220),
    safeCell(data.message, 2000),
    sourcePage
  ];
}

function buildBrandedEmailHtml(title, badgeText, bodyHtml) {
  return (
    '<div style="font-family:Arial,Helvetica,sans-serif;background:#f4f6fa;padding:24px;color:#1e293b;">' +
      '<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dfe4ed;">' +
        '<div style="background:#081833;padding:22px 26px;border-bottom:4px solid #e2b83b;color:#ffffff;">' +
          '<div style="font-size:11px;font-weight:bold;letter-spacing:1.4px;color:#e2b83b;text-transform:uppercase;">' +
            escapeEmailHtml(TIA_EMAIL_CONFIG.tagline) +
          '</div>' +
          '<h1 style="margin:6px 0 0;font-size:20px;color:#ffffff;">' + escapeEmailHtml(title) + '</h1>' +
          '<span style="display:inline-block;margin-top:8px;padding:4px 10px;border-radius:999px;background:rgba(226,184,59,0.18);border:1px solid #e2b83b;color:#f5d76e;font-size:12px;font-weight:bold;">' +
            escapeEmailHtml(badgeText) +
          '</span>' +
        '</div>' +
        '<div style="padding:24px 26px;font-size:14px;line-height:1.65;">' +
          bodyHtml +
        '</div>' +
        '<div style="background:#081833;color:#cbd5e1;padding:16px 26px;font-size:12px;text-align:center;">' +
          '<strong style="color:#e2b83b;">' + escapeEmailHtml(TIA_EMAIL_CONFIG.senderName) + '</strong> &bull; ' +
          escapeEmailHtml(TIA_EMAIL_CONFIG.location) + '<br/>' +
          'WhatsApp / Phone: ' + escapeEmailHtml(TIA_EMAIL_CONFIG.whatsappNumbers) + ' &bull; ' +
          escapeEmailHtml(TIA_EMAIL_CONFIG.adminEmail) +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

function sendWelcomeEmail(formType, payload, submissionId) {
  if (!TIA_EMAIL_CONFIG.sendStudentWelcome) {
    return false;
  }

  var recipient = String(payload.email || '').trim();
  if (!recipient) {
    return false;
  }

  var subject = '';
  var plainBody = '';
  var innerHtml = '';
  var title = 'Welcome to Tweak Insights Academy';

  if (formType === 'registration') {
    var fullName = String(payload.fullName || 'Learner').trim();
    var course = String(payload.course || 'Digital Skills Programme').trim();
    var experience = String(payload.experience || 'Beginner').trim();
    var location = String(payload.location || '').trim();
    var phone = String(payload.phone || '').trim();
    var waDirect =
      TIA_EMAIL_CONFIG.whatsappLink +
      '?text=' +
      encodeURIComponent(
        'Hello TIA Admissions! My registration ID is ' +
          submissionId +
          ' (' +
          fullName +
          ' — ' +
          course +
          ').'
      );

    subject = 'Welcome to Tweak Insights Academy (TIA) — ' + course + ' [' + submissionId + ']';
    plainBody =
      'Hello ' + fullName + ',\n\n' +
      'Welcome to Tweak Insights Academy (TIA) — LEARN | CREATE | GROW!\n\n' +
      'We have received your course registration:\n' +
      '- Reference ID: ' + submissionId + '\n' +
      '- Preferred Course: ' + course + '\n' +
      '- Experience Level: ' + experience + '\n' +
      '- Location: ' + location + '\n' +
      '- Phone / WhatsApp: ' + phone + '\n\n' +
      'NEXT STEPS & ONBOARDING:\n' +
      '1. ' + TIA_EMAIL_CONFIG.nextCohortLabel + '\n' +
      '2. Prepare your smartphone or laptop for practical hands-on tutorials.\n' +
      '3. Tap here to connect with our admissions desk on WhatsApp: ' + waDirect + '\n\n' +
      'Warm regards,\n' +
      TIA_EMAIL_CONFIG.senderName + '\n' +
      TIA_EMAIL_CONFIG.location + ' | ' + TIA_EMAIL_CONFIG.whatsappNumbers;

    innerHtml =
      '<p>Hello <strong>' + escapeEmailHtml(fullName) + '</strong>,</p>' +
      '<p>Thank you for registering with <strong>Tweak Insights Academy (TIA)</strong>. We are excited to help you build practical digital skills to <strong>Learn, Create, and Grow</strong>.</p>' +
      '<div style="background:#f9fafc;border:1px solid #dfe4ed;border-left:4px solid #e2b83b;border-radius:10px;padding:14px 16px;margin:16px 0;">' +
        '<div style="font-weight:bold;color:#081833;margin-bottom:6px;">Your Registration Summary</div>' +
        '<div><strong>Reference ID:</strong> ' + escapeEmailHtml(submissionId) + '</div>' +
        '<div><strong>Preferred Course:</strong> ' + escapeEmailHtml(course) + '</div>' +
        '<div><strong>Experience Level:</strong> ' + escapeEmailHtml(experience) + '</div>' +
        '<div><strong>Location:</strong> ' + escapeEmailHtml(location) + '</div>' +
      '</div>' +
      '<div style="background:#fbf6e6;border:1px solid #e2b83b;border-radius:10px;padding:14px 16px;margin:16px 0;">' +
        '<div style="font-weight:bold;color:#081833;margin-bottom:6px;">Next Cohort &amp; Onboarding Instructions</div>' +
        '<ol style="margin:6px 0 0 18px;padding:0;">' +
          '<li>' + escapeEmailHtml(TIA_EMAIL_CONFIG.nextCohortLabel) + '</li>' +
          '<li>Make sure your <strong>smartphone or computer</strong> has internet access for online tutorials and practical assignments.</li>' +
          '<li>Message our admissions team directly on WhatsApp with your Reference ID <strong>' + escapeEmailHtml(submissionId) + '</strong> to complete onboarding.</li>' +
        '</ol>' +
      '</div>' +
      '<p style="text-align:center;margin:22px 0 8px;">' +
        '<a href="' + escapeEmailHtml(waDirect) + '" style="display:inline-block;background:#15803d;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;">Continue Onboarding on WhatsApp</a>' +
      '</p>';
  } else if (formType === 'partnership') {
    var contactName = String(payload.contactName || 'Partner').trim();
    var org = String(payload.organization || '').trim();
    var collab = String(payload.collaborationType || '').trim();
    title = 'Partnership Inquiry Received';
    subject = 'Partnership Inquiry Received — Tweak Insights Academy [' + submissionId + ']';
    plainBody =
      'Hello ' + contactName + ',\n\n' +
      'Thank you for reaching out regarding a partnership with Tweak Insights Academy (TIA).\n' +
      'Reference ID: ' + submissionId + '\n' +
      'Organization: ' + org + '\n' +
      'Focus Area: ' + collab + '\n\n' +
      'Our leadership team will review your proposal and follow up shortly.\n' +
      'Direct contact: ' + TIA_EMAIL_CONFIG.whatsappNumbers + ' | ' + TIA_EMAIL_CONFIG.adminEmail;

    innerHtml =
      '<p>Hello <strong>' + escapeEmailHtml(contactName) + '</strong>,</p>' +
      '<p>Thank you for contacting <strong>Tweak Insights Academy (TIA)</strong> regarding a strategic partnership' +
      (org ? ' on behalf of <strong>' + escapeEmailHtml(org) + '</strong>' : '') + '.</p>' +
      '<div style="background:#f9fafc;border:1px solid #dfe4ed;border-left:4px solid #e2b83b;border-radius:10px;padding:14px 16px;margin:16px 0;">' +
        '<div><strong>Reference ID:</strong> ' + escapeEmailHtml(submissionId) + '</div>' +
        '<div><strong>Collaboration Focus:</strong> ' + escapeEmailHtml(collab) + '</div>' +
      '</div>' +
      '<p>Our institutional partnerships desk will review your proposal and respond promptly. For urgent discussions, contact us on WhatsApp: <strong>' + escapeEmailHtml(TIA_EMAIL_CONFIG.whatsappNumbers) + '</strong>.</p>';
  } else {
    var inquirer = String(payload.fullName || 'Friend').trim();
    var subj = String(payload.subject || 'General Inquiry').trim();
    title = 'We Received Your Message';
    subject = 'Message Received — Tweak Insights Academy [' + submissionId + ']';
    plainBody =
      'Hello ' + inquirer + ',\n\n' +
      'Thank you for contacting Tweak Insights Academy (TIA).\n' +
      'Reference ID: ' + submissionId + '\n' +
      'Topic: ' + subj + '\n\n' +
      'Our support team will get back to you shortly.\n' +
      'WhatsApp: ' + TIA_EMAIL_CONFIG.whatsappNumbers;

    innerHtml =
      '<p>Hello <strong>' + escapeEmailHtml(inquirer) + '</strong>,</p>' +
      '<p>Thank you for reaching out to <strong>Tweak Insights Academy (TIA)</strong> regarding <strong>' + escapeEmailHtml(subj) + '</strong>.</p>' +
      '<p>Your inquiry has been logged under Reference ID <strong>' + escapeEmailHtml(submissionId) + '</strong>, and our team will reply soon.</p>';
  }

  MailApp.sendEmail({
    to: recipient,
    subject: subject,
    body: plainBody,
    htmlBody: buildBrandedEmailHtml(title, 'Ref: ' + submissionId, innerHtml),
    name: TIA_EMAIL_CONFIG.senderName,
    replyTo: TIA_EMAIL_CONFIG.adminEmail
  });

  return true;
}

function sendAdminNotification(formType, payload, submissionId) {
  if (!TIA_EMAIL_CONFIG.sendAdminAlert || !TIA_EMAIL_CONFIG.adminEmail) {
    return false;
  }

  var replyEmail = String(payload.email || '').trim();
  var lines = ['New ' + formType.toUpperCase() + ' submission (' + submissionId + '):', ''];
  for (var key in payload) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      lines.push(key + ': ' + String(payload[key] === null || payload[key] === undefined ? '' : payload[key]));
    }
  }

  MailApp.sendEmail({
    to: TIA_EMAIL_CONFIG.adminEmail,
    subject: '[TIA Website] New ' + formType + ' (' + submissionId + ')',
    body: lines.join('\n'),
    name: TIA_EMAIL_CONFIG.senderName,
    replyTo: replyEmail || TIA_EMAIL_CONFIG.adminEmail
  });

  return true;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse({
    ok: true,
    service: 'Tweak Insights Academy Form Backend',
    status: 'ready'
  });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return jsonResponse({ ok: false, error: 'Server busy. Please retry.' });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Empty request payload.' });
    }

    var payload = JSON.parse(e.postData.contents);
    var formType = String(payload.formType || '').toLowerCase();
    var spec = TIA_SHEETS[formType];
    if (!spec) {
      return jsonResponse({ ok: false, error: 'Unsupported formType.' });
    }

    var email = String(payload.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return jsonResponse({ ok: false, error: 'Invalid email address.' });
    }

    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = getOrCreateSheet(spreadsheet, spec);
    var timestamp = new Date().toISOString();
    var submissionId = 'TIA-' + Utilities.getUuid().slice(0, 8).toUpperCase();
    var row = buildRow(formType, payload, timestamp, submissionId);

    sheet.appendRow(row);

    var welcomeEmailSent = false;
    var adminNotified = false;
    try {
      welcomeEmailSent = sendWelcomeEmail(formType, payload, submissionId);
    } catch (_mailErr) {
      welcomeEmailSent = false;
    }
    try {
      adminNotified = sendAdminNotification(formType, payload, submissionId);
    } catch (_adminErr) {
      adminNotified = false;
    }

    return jsonResponse({
      ok: true,
      submissionId: submissionId,
      sheet: spec.name,
      timestamp: timestamp,
      welcomeEmailSent: welcomeEmailSent,
      adminNotified: adminNotified
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Unexpected server error.'
    });
  } finally {
    lock.releaseLock();
  }
}

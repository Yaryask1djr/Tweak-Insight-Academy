/**
 * Tweak Insights Academy (TIA) — Google Sheets Form Backend
 * Deploy as a Google Apps Script Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Handles:
 *   - registration (Course Enrollment Modal)
 *   - partnership  (Partnerships Inquiry Form)
 *   - contact      (Contact Us Inquiry Form)
 */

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

    // Basic server-side validation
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

    return jsonResponse({
      ok: true,
      submissionId: submissionId,
      sheet: spec.name,
      timestamp: timestamp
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

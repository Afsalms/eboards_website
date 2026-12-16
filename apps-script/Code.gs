/**
 * e-boards enquiry form → Google Sheet (+ email alert)
 *
 * Setup (full steps in README.md):
 * 1. Create a Google Sheet, open Extensions → Apps Script, paste this file.
 * 2. Set NOTIFY_EMAIL below. Run setup() once and allow the permissions.
 * 3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * 4. Copy the Web app URL into FORM_ENDPOINT in js/main.js.
 */

var SHEET_NAME = 'Enquiries';
var NOTIFY_EMAIL = 'eboardsply@gmail.com'; // leave '' to switch off email alerts
var HEADERS = ['Received at', 'Enquiry type', 'Name', 'Phone', 'Email', 'Site city', 'Variant', 'Message', 'Page', 'Browser', 'Status'];
var FIELDS = ['enquiry_type', 'name', 'phone', 'email', 'city', 'variant', 'message', 'page', 'user_agent'];
var MAX_LEN = 2000;

/** Run once from the editor: creates the tab, header row and formatting. */
function setup() {
  var sheet = getSheet_();
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#0B0A08').setFontColor('#C9A84C');
  sheet.setColumnWidth(8, 360);
  var status = SpreadsheetApp.newDataValidation().requireValueInList(['New', 'Called', 'Quoted', 'Won', 'Lost'], true).build();
  sheet.getRange(2, HEADERS.length, sheet.getMaxRows() - 1, 1).setDataValidation(status);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var p = (e && e.parameter) || {};
    if (p.website) return json_({ ok: true });                 // honeypot: bots fill it
    if (!clean_(p.name) || !clean_(p.phone)) return json_({ ok: false, error: 'missing fields' });

    lock.waitLock(10000);
    var sheet = getSheet_();
    var row = [new Date()].concat(FIELDS.map(function (k) { return clean_(p[k]); })).concat(['New']);
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      var plain = function (v) { return String(v || '').replace(/^'/, ''); };
      var lines = HEADERS.slice(1, 8).map(function (h, i) { return h + ': ' + (plain(row[i + 1]) || '-'); });
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: isEmail_(row[4]) ? row[4] : NOTIFY_EMAIL,
        subject: 'New e-boards enquiry: ' + plain(row[1]) + ' — ' + plain(row[2]),
        body: lines.join('\n') + '\n\nSheet: ' + SpreadsheetApp.getActive().getUrl()
      });
    }
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/** Opening the URL in a browser shows this; handy to check the deployment. */
function doGet() {
  return json_({ ok: true, service: 'e-boards enquiries' });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActive();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  return sheet;
}

/** Trim, cap length, and stop text being read as a spreadsheet formula. */
function clean_(v) {
  v = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  if (v.length > MAX_LEN) v = v.slice(0, MAX_LEN);
  if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
  return v;
}

function isEmail_(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '')); }

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

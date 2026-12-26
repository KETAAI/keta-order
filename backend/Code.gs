/**
 * KETA ORDER – receives orders from the order page and writes them into the events sheet.
 * Lives inside the spreadsheet "עריכת סרטונים KETA" (Extensions → Apps Script), as its OWN file
 * next to the existing scripts. Do not replace them. Every name here starts with ko_/KO_ so it cannot
 * collide with other code; only doGet/doPost keep their required names.
 * Deploy as a web app: Execute as "Me", Who has access "Anyone".
 */
var KO_LOG_TAB = '_הזמנות KETA ORDER';
var KO_MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
var KO_DAILY_MAX = 60;                 // beyond this nothing more is written that day (a flood, not customers)
var KO_DAILY_AUTO_LIMIT = 10;          // orders per day that go straight to production; the rest wait for approval
var KO_SOURCE_COL = 16;                // column P: "מקור"
var KO_NOTE_COL = 11;                  // column K: free notes
var KO_PHOTO_FOLDER = 'KETA Save the Date';   // private Drive folder; the production system moves the files to the couple's Dropbox folder
var KO_KEY = '__KEY__';                // lets the production system collect the photos; filled in only in the copy that is pasted, never in a repository
var KO_FILE_MAX = 6000000;             // bytes per file
var KO_FILES_PER_ORDER = 30;
var KO_FILES_PER_DAY = 400;
var KO_FILE_NAME = /^(?:(?:brideFace|brideSmile|brideBody|groomFace|groomSmile|groomBody|both|dog)-[1-4]\.jpg|voice-(?:groom|bride)\.[a-z0-9]{2,4})$/;

function doGet() {
  return ko_json({ ok: true, service: 'KETA ORDER' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var o = JSON.parse(e.postData.contents);
    if (o && o.file) return ko_json(ko_savePhoto(o.file, lock));
    if (o && o.collect) return ko_json(ko_collect(o.collect));
    lock.waitLock(20000);
    var problem = ko_validate(o);
    if (problem) return ko_json({ ok: false, error: problem });
    if (o.hp) return ko_json({ ok: true });                       // honeypot: pretend success, store nothing

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var n = ko_countToday();
    if (n > KO_DAILY_MAX) return ko_json({ ok: false, error: 'busy' });
    var over = n > KO_DAILY_AUTO_LIMIT;
    var status = o.std ? 'ממתין לאישור שלך (Save the Date)' : over ? 'ממתין לאישור (תקרה יומית)' : 'חדש';     // a Save the Date film never starts by itself
    var placed = o.std ? ko_noteStd(ss, o) : ko_placeInMonthTab(ss, o);
    var log = ss.getSheetByName(KO_LOG_TAB);
    log.appendRow([
      Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy HH:mm:ss'),
      ko_text(o.display), ko_text(o.heName), ko_displayDate(o.date), ko_text(o.type), ko_text(o.hall), "'" + o.phone,
      ko_text(o.src + (o.srcName ? ' · ' + o.srcName : '')),
      ko_summary(o), placed.where, placed.found ? 'כן' : 'לא נמצא ביומן האירועים', '', status
    ]);
    return ko_json({ ok: true, status: status });
  } catch (err) {
    return ko_json({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function ko_json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- checks ---------- */
// What a visitor typed is always stored as text: a value that starts like a formula must never run inside the sheet.
function ko_text(x) { x = String(x || ''); return /^[\s]*[=+\-@']/.test(x) ? "'" + x : x; }
function ko_validate(o) {
  if (!o || o.v !== 1) return 'bad request';
  var s = function (x, max) { return typeof x === 'string' && x.length > 0 && x.length <= max; };
  if (!s(o.display, 80) || !s(o.type, 30) || !s(o.hall, 80) || !s(o.phone, 20) || !s(o.src, 30)) return 'missing fields';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) return 'bad date';
  var d = new Date(o.date + 'T12:00:00'), now = new Date();
  if (isNaN(d) || o.date < Utilities.formatDate(now, 'Asia/Jerusalem', 'yyyy-MM-dd') || d > new Date(now.getTime() + 3 * 366 * 86400000)) return 'bad date';
  if (JSON.stringify(o).length > 6000) return 'too long';
  if (!/^[0-9+() -]{7,20}$/.test(o.phone)) return 'bad phone';
  var opt = function (x, max) { return x === undefined || x === null || (typeof x === 'string' && x.length <= max); };
  if (!opt(o.heName, 80) || !opt(o.srcName, 80) || !opt(o.entrance, 60) || !opt(o.floor, 60)) return 'bad fields';
  if (!Array.isArray(o.pack) || !(o.extra == null || Array.isArray(o.extra)) || !(o.artists == null || Array.isArray(o.artists))) return 'bad fields';
  if (o.std && o.std.film !== undefined) {      // an order from the page as it was before the films has only a line of text
    var q = o.std, t = function (x, max) { return typeof x === 'string' && x.length <= max; };
    if (['note', 'dog', 'run'].indexOf(q.film) < 0 || !s(q.filmName, 40) || !/^[0-9a-f]{24}$/.test(q.oid) || q.ok18 !== true) return 'bad save the date';
    if (!t(q.glasses, 10) || !t(q.dogName, 40) || !t(q.heBride, 40) || !t(q.heGroom, 40) || !t(q.notes, 300)) return 'bad save the date';
    if (!Array.isArray(q.files) || q.files.length < 6 || q.files.length > KO_FILES_PER_ORDER) return 'missing photos';
    var have = ko_fileNames(q.oid);
    if (!q.files.every(function (n) { return KO_FILE_NAME.test(n) && have.indexOf(n) >= 0; })) return 'missing photos';
  }
  return '';
}

function ko_countToday() {
  var p = PropertiesService.getScriptProperties();
  var key = 'n_' + Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'yyyyMMdd');
  var n = Number(p.getProperty(key) || 0) + 1;
  p.setProperty(key, String(n));
  return n;
}

/* ---------- writing into the month tab ---------- */
function ko_tabName(iso) { return KO_MONTHS[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(2, 4); }
function ko_sheetDate(iso) { return Number(iso.slice(8, 10)) + '.' + Number(iso.slice(5, 7)); }      // 2027-01-05 -> 5.1
function ko_displayDate(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4); }

function ko_nameTokens(text) {
  return String(text || '').replace(/[&+,\/]/g, ' ').split(/\s+/)
    .map(function (t) { return t.replace(/^ו(?=.{2,})/, ''); })
    .filter(function (t) { return t.length > 1; });
}
function ko_sameCouple(orderNames, rowNames) {
  var a = ko_nameTokens(orderNames), b = ko_nameTokens(rowNames);
  if (!a.length || !b.length) return false;
  return a.every(function (t) { return b.indexOf(t) >= 0; });
}

function ko_placeInMonthTab(ss, o) {
  var name = ko_tabName(o.date), sh = ss.getSheetByName(name);
  if (!sh) return { found: false, where: 'אין לשונית "' + name + '"' };
  var last = Math.max(sh.getLastRow(), 1);
  var rows = sh.getRange(1, 1, last, 2).getDisplayValues();
  var day = ko_sheetDate(o.date), hit = 0, after = 1;
  for (var i = 1; i < rows.length; i++) {
    var d = rows[i][0].trim();
    if (d === day && !hit && o.heName && ko_sameCouple(o.heName, rows[i][1])) hit = i + 1;
    var p = d.split('.');
    if (p.length === 2 && Number(p[1]) === Number(o.date.slice(5, 7)) && Number(p[0]) <= Number(o.date.slice(8, 10))) after = i + 1;
  }
  var yn = function (k) { return o.pack.indexOf(k) >= 0 ? 'כן' : 'לא'; };
  var picks = [yn('entrance'), yn('after'), yn('artist'), yn('logo')];
  if (hit) {
    var cur = sh.getRange(hit, 4, 1, 4).getDisplayValues()[0];
    for (var c = 0; c < 4; c++) if (!cur[c]) sh.getRange(hit, 4 + c).setValue(picks[c]);      // never overwrite what is already there
    sh.getRange(hit, KO_SOURCE_COL).setValue('KETA ORDER · ' + ko_summary(o));
    return { found: true, where: name + ' · שורה ' + hit };
  }
  sh.insertRowAfter(after);
  var r = after + 1;
  sh.getRange(r, 1, 1, 7).setValues([[day, ko_text(o.heName || o.display), ko_text(o.hall)].concat(picks)]);
  sh.getRange(r, 1).setNumberFormat('@');
  sh.getRange(r, KO_NOTE_COL).setValue('לא נמצא ביומן האירועים');
  sh.getRange(r, KO_SOURCE_COL).setValue('KETA ORDER · ' + ko_summary(o));
  return { found: false, where: name + ' · שורה חדשה ' + r };
}

function ko_summary(o) {
  var parts = [];
  if (o.entrance) parts.push('כניסה: ' + o.entrance);
  if (o.floor) parts.push('רחבה: ' + o.floor);
  if (o.after && o.after.ch) parts.push('אפטר: ' + o.after.ch + ' / ' + (o.after.name || o.display) + ' / DJ ' + o.after.dj);
  (o.artists || []).forEach(function (a, i) { parts.push('אמן ' + (i + 1) + ': ' + a.ch + ' / ' + a.name); });
  if (o.logo) parts.push('לוגו: אפשרות ' + o.logo);
  if (o.std && !o.std.film) parts.push('Save the Date: סגנון עוד לא נבחר' + (o.std.line ? ' | ' + String(o.std.line).slice(0, 60) : ''));
  if (o.std && o.std.film) {
    var q = o.std;
    parts.push('Save the Date: ' + q.filmName, q.files.length + ' קבצים (תמונות' + (q.film === 'dog' ? ' והקלטות' : '') + ')', 'משקפי ראייה: ' + q.glasses);
    if (q.dogName) parts.push('הכלב: ' + q.dogName, 'בעברית: ' + q.heBride + ' ו' + q.heGroom);
    if (q.notes) parts.push('הערה: ' + q.notes.replace(/\s*[|\n]\s*/g, ' '));
    parts.push('מזהה: ' + q.oid);
  }
  if (o.extra && o.extra.length) parts.push('גם: ' + o.extra.join(', '));
  if (o.boothLead) parts.push('מתעניינים בעמדת אפטר');
  return parts.join(' | ');
}

/* ---------- Save the Date: the couple's photos ---------- */
function ko_folder(parent, name, make) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : make ? parent.createFolder(name) : null;
}
function ko_orderFolder(oid, make) {
  var root = ko_folder(DriveApp.getRootFolder(), KO_PHOTO_FOLDER, make);
  return root && ko_folder(root, oid, make);
}
function ko_fileNames(oid) {
  var f = ko_orderFolder(oid, false), out = [];
  if (f) for (var it = f.getFiles(); it.hasNext();) out.push(it.next().getName());
  return out;
}

// One file per request: {oid, name, data(base64)}. Sending the same name again replaces the earlier one.
function ko_savePhoto(f, lock) {
  if (!f || !/^[0-9a-f]{24}$/.test(f.oid) || !KO_FILE_NAME.test(f.name) || typeof f.data !== 'string') return { ok: false, error: 'bad file' };
  if (f.data.length < 200 || f.data.length > KO_FILE_MAX * 4 / 3 + 8) return { ok: false, error: 'bad size' };
  var bytes = Utilities.base64Decode(f.data), jpg = /\.jpg$/.test(f.name);
  if (jpg && !((bytes[0] & 255) === 255 && (bytes[1] & 255) === 216 && (bytes[2] & 255) === 255)) return { ok: false, error: 'not a photo' };
  lock.waitLock(20000);
  var p = PropertiesService.getScriptProperties(), key = 'f_' + Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'yyyyMMdd'), n = Number(p.getProperty(key) || 0) + 1;
  if (n > KO_FILES_PER_DAY) return { ok: false, error: 'daily limit' };
  p.setProperty(key, String(n));
  var dir = ko_orderFolder(f.oid, true), old = dir.getFilesByName(f.name), names = ko_fileNames(f.oid);
  if (names.indexOf(f.name) < 0 && names.length >= KO_FILES_PER_ORDER) return { ok: false, error: 'too many files' };
  while (old.hasNext()) old.next().setTrashed(true);
  dir.createFile(Utilities.newBlob(bytes, jpg ? 'image/jpeg' : 'application/octet-stream', f.name));
  return { ok: true };
}

// Used only by the production system: list an order's files, read one, or move the folder to Drive's trash once everything is in Dropbox.
function ko_collect(c) {
  if (KO_KEY.length < 32 || c.key !== KO_KEY || !/^[0-9a-f]{24}$/.test(c.oid)) return { ok: false, error: 'no' };
  var dir = ko_orderFolder(c.oid, false);
  if (!dir) return { ok: false, error: 'no folder' };
  if (c.done === true) { dir.setTrashed(true); return { ok: true }; }
  if (!c.name) return { ok: true, files: ko_fileNames(c.oid) };
  var it = dir.getFilesByName(String(c.name));
  return it.hasNext() ? { ok: true, data: Utilities.base64Encode(it.next().getBlob().getBytes()) } : { ok: false, error: 'no file' };
}

// If the event is already in the month tab, mark it there. Never adds a row and never touches the opener columns.
function ko_noteStd(ss, o) {
  var name = ko_tabName(o.date), sh = ss.getSheetByName(name);
  if (!sh) return { found: false, where: 'אין לשונית "' + name + '"' };
  var rows = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 2).getDisplayValues(), day = ko_sheetDate(o.date);
  for (var i = 1; i < rows.length; i++) if (rows[i][0].trim() === day && o.heName && ko_sameCouple(o.heName, rows[i][1])) {
    var c = sh.getRange(i + 1, KO_SOURCE_COL), was = String(c.getDisplayValue() || '');
    c.setValue((was ? was + ' | ' : '') + 'KETA ORDER · Save the Date' + (o.std.filmName ? ': ' + o.std.filmName : ''));
    return { found: true, where: name + ' · שורה ' + (i + 1) };
  }
  return { found: false, where: 'Save the Date, לא נוספה שורה ב' + name };
}

// Run once by hand from the editor after pasting this version, so Google asks for the permission to save photos.
function ko_allowPhotos() { ko_folder(DriveApp.getRootFolder(), KO_PHOTO_FOLDER, true); }

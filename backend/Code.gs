/**
 * KETA ORDER – receives orders from the order page and writes them into the events sheet.
 * Lives inside the spreadsheet "עריכת סרטונים KETA" (Extensions → Apps Script).
 * Deploy as a web app: Execute as "Me", Who has access "Anyone".
 */
var LOG_TAB = '_הזמנות KETA ORDER';
var MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
var DAILY_AUTO_LIMIT = 10;          // orders per day that go straight to production; the rest wait for approval
var SOURCE_COL = 16;                // column P: "מקור"
var NOTE_COL = 11;                  // column K: free notes

function doGet() {
  return json({ ok: true, service: 'KETA ORDER' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var o = JSON.parse(e.postData.contents);
    var problem = validate(o);
    if (problem) return json({ ok: false, error: problem });
    if (o.hp) return json({ ok: true });                       // honeypot: pretend success, store nothing

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var status = overDailyLimit() ? 'ממתין לאישור (תקרה יומית)' : 'חדש';
    var placed = placeInMonthTab(ss, o);
    var log = ss.getSheetByName(LOG_TAB);
    log.appendRow([
      Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy HH:mm:ss'),
      o.display, o.heName || '', displayDate(o.date), o.type, o.hall, "'" + o.phone,
      o.src + (o.srcName ? ' · ' + o.srcName : ''),
      summary(o), placed.where, placed.found ? 'כן' : 'לא נמצא ביומן האירועים', '', status
    ]);
    return json({ ok: true, status: status });
  } catch (err) {
    return json({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- checks ---------- */
function validate(o) {
  if (!o || o.v !== 1) return 'bad request';
  var s = function (x, max) { return typeof x === 'string' && x.length > 0 && x.length <= max; };
  if (!s(o.display, 80) || !s(o.type, 30) || !s(o.hall, 80) || !s(o.phone, 20) || !s(o.src, 30)) return 'missing fields';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) return 'bad date';
  var d = new Date(o.date + 'T12:00:00'), now = new Date();
  if (isNaN(d) || d < now || d > new Date(now.getTime() + 3 * 366 * 86400000)) return 'bad date';
  if (JSON.stringify(o).length > 6000) return 'too long';
  return '';
}

function overDailyLimit() {
  var p = PropertiesService.getScriptProperties();
  var key = 'n_' + Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'yyyyMMdd');
  var n = Number(p.getProperty(key) || 0) + 1;
  p.setProperty(key, String(n));
  return n > DAILY_AUTO_LIMIT;
}

/* ---------- writing into the month tab ---------- */
function tabName(iso) { return MONTHS[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(2, 4); }
function sheetDate(iso) { return Number(iso.slice(8, 10)) + '.' + Number(iso.slice(5, 7)); }      // 2027-01-05 -> 5.1
function displayDate(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4); }

function nameTokens(text) {
  return String(text || '').replace(/[&+,\/]/g, ' ').split(/\s+/)
    .map(function (t) { return t.replace(/^ו(?=.{2,})/, ''); })
    .filter(function (t) { return t.length > 1; });
}
function sameCouple(orderNames, rowNames) {
  var a = nameTokens(orderNames), b = nameTokens(rowNames);
  if (!a.length || !b.length) return false;
  return a.every(function (t) { return b.indexOf(t) >= 0; });
}

function placeInMonthTab(ss, o) {
  var name = tabName(o.date), sh = ss.getSheetByName(name);
  if (!sh) return { found: false, where: 'אין לשונית "' + name + '"' };
  var last = Math.max(sh.getLastRow(), 1);
  var rows = sh.getRange(1, 1, last, 2).getDisplayValues();
  var day = sheetDate(o.date), hit = 0, after = 1;
  for (var i = 1; i < rows.length; i++) {
    var d = rows[i][0].trim();
    if (d === day && !hit && o.heName && sameCouple(o.heName, rows[i][1])) hit = i + 1;
    var p = d.split('.');
    if (p.length === 2 && Number(p[1]) === Number(o.date.slice(5, 7)) && Number(p[0]) <= Number(o.date.slice(8, 10))) after = i + 1;
  }
  var yn = function (k) { return o.pack.indexOf(k) >= 0 ? 'כן' : 'לא'; };
  var picks = [yn('entrance'), yn('after'), yn('artist'), yn('logo')];
  if (hit) {
    var cur = sh.getRange(hit, 4, 1, 4).getDisplayValues()[0];
    for (var c = 0; c < 4; c++) if (!cur[c]) sh.getRange(hit, 4 + c).setValue(picks[c]);      // never overwrite what is already there
    sh.getRange(hit, SOURCE_COL).setValue('KETA ORDER · ' + summary(o));
    return { found: true, where: name + ' · שורה ' + hit };
  }
  sh.insertRowAfter(after);
  var r = after + 1;
  sh.getRange(r, 1, 1, 7).setValues([[day, o.heName || o.display, o.hall].concat(picks)]);
  sh.getRange(r, 1).setNumberFormat('@');
  sh.getRange(r, NOTE_COL).setValue('לא נמצא ביומן האירועים');
  sh.getRange(r, SOURCE_COL).setValue('KETA ORDER · ' + summary(o));
  return { found: false, where: name + ' · שורה חדשה ' + r };
}

function summary(o) {
  var parts = [];
  if (o.entrance) parts.push('כניסה: ' + o.entrance);
  if (o.floor) parts.push('רחבה: ' + o.floor);
  if (o.after && o.after.ch) parts.push('אפטר: ' + o.after.ch + ' / ' + (o.after.name || o.display) + ' / DJ ' + o.after.dj);
  (o.artists || []).forEach(function (a, i) { parts.push('אמן ' + (i + 1) + ': ' + a.ch + ' / ' + a.name); });
  if (o.logo) parts.push('לוגו: אפשרות ' + o.logo);
  if (o.std) parts.push('Save the Date' + (o.std.line ? ': ' + o.std.line : ''));
  if (o.extra && o.extra.length) parts.push('גם: ' + o.extra.join(', '));
  if (o.boothLead) parts.push('מתעניינים בעמדת אפטר');
  return parts.join(' | ');
}

/**
 * Dhafra7 survey: response collector.
 *
 * GENERATED FILE. Do not edit it here: change src/survey/definition.ts or
 * apps-script/template.gs, then run `npm run gen:script`.
 * Setup and update steps are in apps-script/README.md.
 */

const SCRIPT_VERSION = '__SCRIPT_VERSION__';
const SCHEMA_VERSION = __SCHEMA_VERSION__;
const QUESTIONS = __QUESTIONS__;

const RESPONSES_SHEET = 'Responses';
const FILTERED_SHEET = 'Filtered';
const SUMMARY_SHEET = 'Summary';

const MAX_BODY_CHARS = 20000;
const MAX_TEXT_CHARS = 2000;
const MAX_REQUESTS_PER_MINUTE = 120;
const LOCK_WAIT_MS = 15000;
const SUSPICIOUSLY_FAST_SECONDS = 15;
const ROWS_TO_ADD = 500;
const ALWAYS_ASKED = __ALWAYS_ASKED__;

const FIRST_COLUMNS = ['Submitted at', 'Response ID', 'Language', 'Track'];
const LAST_COLUMNS = ['Duration (seconds)', 'App version', 'Schema version', 'Flags', 'Raw answers'];

/* ---- Menu ---- */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Survey')
    .addItem('Set up sheets', 'setup')
    .addItem('Rebuild summary', 'rebuildSummary')
    .addToUi();
}

/** Run once from the editor. It asks for permission and creates the sheets. */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', book.getId());
  headersFor_(sheetNamed_(book, RESPONSES_SHEET), responseColumns_());
  headersFor_(sheetNamed_(book, FILTERED_SHEET), responseColumns_());
  rebuildSummary();
  return 'Ready';
}

/* ---- Web app ---- */

function doGet() {
  return json_({ ok: true, service: 'dhafra7-survey', version: SCRIPT_VERSION });
}

function doPost(e) {
  try {
    const body = e && e.postData && e.postData.contents;
    if (!body) return json_({ ok: false, error: 'empty' });
    if (body.length > MAX_BODY_CHARS) return json_({ ok: false, error: 'too-large' });

    const data = JSON.parse(body);
    if (typeof data !== 'object' || data === null) return json_({ ok: false, error: 'malformed' });
    if (!validId_(data.responseId)) return json_({ ok: false, error: 'malformed' });

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(LOCK_WAIT_MS)) return json_({ ok: false, error: 'busy' });
    try {
      const book = spreadsheet_();
      const responses = sheetNamed_(book, RESPONSES_SHEET);
      const filtered = sheetNamed_(book, FILTERED_SHEET);
      if (alreadyStored_(responses, data.responseId) || alreadyStored_(filtered, data.responseId)) {
        return json_({ ok: true, duplicate: true });
      }

      // Nothing is ever refused here. A suspect row goes to Filtered, because a wrongly
      // stored row takes seconds to delete and a lost response can't be recovered.
      const flags = [];
      if (data.trap) flags.push('honeypot');
      if (overRateLimit_()) flags.push('over-rate');
      const setAside = flags.length > 0;
      appendResponse_(setAside ? filtered : responses, data, flags);
      SpreadsheetApp.flush();
    } finally {
      try {
        SpreadsheetApp.flush();
      } finally {
        lock.releaseLock();
      }
    }
    return json_({ ok: true });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: 'server' });
  }
}

/* ---- Storing a response ---- */

function appendResponse_(sheet, data, flags) {
  const headers = headersFor_(sheet, responseColumns_());
  const values = valuesFor_(data, flags);
  const row = headers.map(function (header) {
    return has_(values, header) ? values[header] : '';
  });
  const target = sheet.getLastRow() + 1;
  makeRoom_(sheet, target);
  sheet.getRange(target, 1, 1, row.length).setValues([row]);
}

function valuesFor_(data, flags) {
  const answers = data.answers && typeof data.answers === 'object' ? data.answers : {};
  const language = data.language === 'ar' ? 'ar' : 'en';
  const values = {
    'Submitted at': new Date(),
    'Response ID': safeText_(data.responseId),
    Language: language,
    Track: trackOf_(answers),
    'Duration (seconds)': Number(data.durationSeconds) || 0,
    'App version': safeText_(data.appVersion, 40),
    'Schema version': Number(data.schemaVersion) || 0,
    'Raw answers': safeText_(JSON.stringify({ answers: answers, notes: data.notes }), MAX_BODY_CHARS),
  };

  if (data.schemaVersion !== SCHEMA_VERSION) flags.push('schema-mismatch');
  if (values['Duration (seconds)'] < SUSPICIOUSLY_FAST_SECONDS) flags.push('very-fast');
  ALWAYS_ASKED.forEach(function (id) {
    if (!has_(answers, id)) flags.push('missing:' + id);
  });
  const known = QUESTIONS.map(function (question) {
    return question.id;
  });
  Object.keys(answers).forEach(function (id) {
    if (known.indexOf(id) === -1) flags.push('unknown-question');
  });

  QUESTIONS.forEach(function (question) {
    if (question.kind === 'final') {
      values[question.column] = safeText_(data.notes);
      return;
    }
    if (!has_(answers, question.id)) return;
    const answer = answers[question.id] || {};
    const choices = Array.isArray(answer.choices) ? answer.choices : [];
    if (question.kind === 'scale') {
      const score = Number(choices[0]);
      if (Number.isInteger(score) && score >= question.min && score <= question.max) values[question.column] = score;
      else flags.push('bad-score:' + question.id);
      return;
    }
    if (choices.length > question.max) flags.push('too-many:' + question.id);
    const labels = choices.map(function (id) {
      if (has_(question.options, id)) return question.options[id];
      // Keep it. A flagged answer can be reviewed, a dropped one can't be recovered.
      flags.push('unknown-option:' + question.id);
      return cleanText_(id, 60);
    });
    values[question.column] = safeText_(labels.join('; '));
    if (question.allowOther && choices.indexOf('other') !== -1) values[otherColumn_(question)] = safeText_(answer.other, 300);
  });

  values.Flags = flags.join(' ');
  return values;
}

/** Which set of questions this respondent answered, from where they live, their age and whether they sell in Al Dhafra. */
function trackOf_(answers) {
  const pick = function (id) {
    const answer = answers[id];
    return answer && Array.isArray(answer.choices) ? answer.choices[0] : '';
  };
  if (pick('q2') === 'under-16') return 'Under 16';
  if (pick('q1') === 'outside-uae') return 'From abroad';
  if (pick('q3') === 'decides' || pick('q3') === 'helps') return 'Seller';
  if (pick('q1') !== 'al-dhafra') return 'Visitor';
  return pick('q2') === '16-20' || pick('q2') === '21-30' ? 'Local youth' : 'Local adult';
}

function alreadyStored_(sheet, id) {
  const last = sheet.getLastRow();
  if (last < 2) return false;
  const column = headersFor_(sheet, responseColumns_()).indexOf('Response ID') + 1;
  return Boolean(sheet.getRange(2, column, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext());
}

function validId_(id) {
  return typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9-]{7,63}$/.test(id);
}

function overRateLimit_() {
  try {
    const cache = CacheService.getScriptCache();
    const key = 'rate:' + Math.floor(Date.now() / 60000);
    const count = Number(cache.get(key) || 0) + 1;
    cache.put(key, String(count), 120);
    return count > MAX_REQUESTS_PER_MINUTE;
  } catch (error) {
    // A counter failing is no reason to lose a response.
    console.error(error);
    return false;
  }
}

function has_(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function cleanText_(value, limit) {
  if (value === undefined || value === null) return '';
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, limit || MAX_TEXT_CHARS);
}

/**
 * The leading apostrophe tells Sheets to keep this exactly as typed. Without it,
 * "3/5" becomes a date, "50%" becomes 0.5 and "=..." runs as a formula.
 */
function safeText_(value, limit) {
  const text = cleanText_(value, limit);
  return text ? "'" + text : '';
}

/* ---- Sheets ---- */

function spreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  const book = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Run setup from the script editor first.');
  return book;
}

function sheetNamed_(book, name) {
  return book.getSheetByName(name) || book.insertSheet(name);
}

function makeRoom_(sheet, lastRowNeeded) {
  const rows = sheet.getMaxRows();
  if (lastRowNeeded > rows) sheet.insertRowsAfter(rows, Math.max(ROWS_TO_ADD, lastRowNeeded - rows));
}

function otherColumn_(question) {
  return question.column + ' (other)';
}

function responseColumns_() {
  const columns = FIRST_COLUMNS.slice();
  QUESTIONS.forEach(function (question) {
    columns.push(question.column);
    if (question.allowOther) columns.push(otherColumn_(question));
  });
  return columns.concat(LAST_COLUMNS);
}

/**
 * Returns the sheet's header row, adding any missing columns on the end.
 * Existing columns never move, so a new script version can't misalign old rows
 * and anything the team adds by hand is left alone.
 */
function headersFor_(sheet, wanted) {
  const width = sheet.getLastColumn();
  const existing = width ? sheet.getRange(1, 1, 1, width).getValues()[0].map(String) : [];
  const missing = wanted.filter(function (name) {
    return existing.indexOf(name) === -1;
  });
  if (missing.length) {
    const columns = sheet.getMaxColumns();
    const needed = existing.length + missing.length;
    if (needed > columns) sheet.insertColumnsAfter(columns, needed - columns);
    sheet.getRange(1, existing.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return existing.concat(missing);
}

/* ---- Summary ---- */

/** Live formulas and a chart per question. Rerun it from the Survey menu after a schema change. */
function rebuildSummary() {
  const book = spreadsheet_();
  const responses = sheetNamed_(book, RESPONSES_SHEET);
  const headers = headersFor_(responses, responseColumns_());
  const sheet = sheetNamed_(book, SUMMARY_SHEET);
  sheet.getCharts().forEach(function (chart) {
    sheet.removeChart(chart);
  });
  sheet.clear();

  const column = function (name) {
    const letter = columnLetter_(headers.indexOf(name) + 1);
    return RESPONSES_SHEET + '!' + letter + '2:' + letter;
  };

  sheet.getRange(1, 1).setValue('Dhafra7 survey').setFontSize(14).setFontWeight('bold');
  const totals = [
    ['Responses', '=COUNTA(' + column('Response ID') + ')'],
    ['In English', '=COUNTIF(' + column('Language') + ',"en")'],
    ['In Arabic', '=COUNTIF(' + column('Language') + ',"ar")'],
    ['Set aside in ' + FILTERED_SHEET, '=COUNTA(' + FILTERED_SHEET + '!B2:B)'],
  ];
  scaleColumns_().forEach(function (name) {
    totals.push(['Average: ' + name, '=IFERROR(ROUND(AVERAGE(' + column(name) + '),2),"")']);
  });
  sheet.getRange(3, 1, totals.length, 2).setValues(totals);

  let row = 3 + totals.length + 1;
  QUESTIONS.forEach(function (question) {
    if (question.kind === 'final') return;
    const range = column(question.column);
    const labels =
      question.kind === 'scale'
        ? rangeOf_(question.min, question.max).map(String)
        : Object.keys(question.options).map(function (id) {
            return question.options[id];
          });
    sheet.getRange(row, 1).setValue(question.column).setFontWeight('bold');
    sheet.getRange(row, 2).setValue('Count').setFontWeight('bold');
    labels.forEach(function (label, i) {
      const cell = 'A' + (row + 1 + i);
      let formula = '=COUNTIF(' + range + ',' + cell + ')';
      if (question.kind === 'multi') formula = '=COUNTIF(' + range + ',"*"&' + cell + '&"*")';
      if (question.kind === 'scale') formula = '=COUNTIF(' + range + ',' + label + ')';
      // Text, so a chart treats 1 to 5 as labels and not as a second data series.
      sheet.getRange(row + 1 + i, 1, 1, 2).setValues([["'" + label, formula]]);
    });
    const chart = sheet
      .newChart()
      .setChartType(Charts.ChartType.BAR)
      .addRange(sheet.getRange(row, 1, labels.length + 1, 2))
      .setNumHeaders(1)
      .setOption('title', question.column)
      .setOption('legend', { position: 'none' })
      .setOption('width', 560)
      .setOption('height', Math.max(200, 44 * labels.length + 60))
      .setPosition(row, 4, 0, 0)
      .build();
    sheet.insertChart(chart);
    row += Math.max(labels.length + 3, Math.ceil((44 * labels.length + 80) / 21));
  });
  sheet.setColumnWidth(1, 360);
}

function scaleColumns_() {
  return QUESTIONS.filter(function (question) {
    return question.kind === 'scale';
  }).map(function (question) {
    return question.column;
  });
}

function rangeOf_(min, max) {
  const out = [];
  for (let i = min; i <= max; i++) out.push(i);
  return out;
}

function columnLetter_(index) {
  let letters = '';
  while (index > 0) {
    const rest = (index - 1) % 26;
    letters = String.fromCharCode(65 + rest) + letters;
    index = Math.floor((index - 1) / 26);
  }
  return letters;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

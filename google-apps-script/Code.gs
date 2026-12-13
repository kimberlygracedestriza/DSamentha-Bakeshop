/**
 * D' Samentha Bakeshop — holiday order form → Google Sheet
 *
 * Paste this into the Google Sheet's Extensions → Apps Script editor,
 * then deploy it as a Web app (see README.md, "Connect the order form").
 * Each website order becomes one new row in the "Orders" tab.
 */

const SHEET_NAME = 'Orders';

const HEADERS = [
  'Order ID',
  'Date Received',
  'Source',
  'Customer Name',
  'Mobile Number',
  'Email Address',
  'Flavor',
  'Size',
  'Quantity',
  'Unit Price (PHP)',
  'Total (PHP)',
  'Occasion',
  'Pickup Date',
  'Pickup Time',
  'Gift Tag Message',
  'Status'
];

// Only these values are accepted from the form.
const PRICES = { Solo: 120, Petite: 300, Grande: 600 };
const FLAVORS = ['Dark Choco', 'Salted Caramel'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);

    // Validate and recompute the price on the server so nobody can change it.
    if (FLAVORS.indexOf(data.flavor) === -1) throw new Error('Unknown flavor');
    if (!PRICES[data.size]) throw new Error('Unknown size');
    const qty = Math.max(1, Math.min(99, parseInt(data.qty, 10) || 1));
    const unit = PRICES[data.size];

    const sheet = getOrdersSheet_();
    const orderId = 'DS-' + Utilities.formatDate(new Date(), 'Asia/Manila', 'yyMMdd') + '-' +
      String(sheet.getLastRow()).padStart(3, '0');

    sheet.appendRow([
      orderId,
      Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyy-MM-dd HH:mm'),
      clean_(data.source || 'Website'),
      clean_(data.name),
      clean_(data.mobile),
      clean_(data.email),
      data.flavor,
      data.size,
      qty,
      unit,
      unit * qty,
      clean_(data.occasion),
      clean_(data.pickupDate),
      clean_(data.pickupTime),
      clean_(data.giftTag),
      'New'
    ]);

    // Optional: email the owner for every new order. Uncomment and set the address.
    // MailApp.sendEmail('owner@example.com', 'New cake order ' + orderId,
    //   data.name + ' ordered ' + qty + ' ' + data.size + ' ' + data.flavor +
    //   ' for pickup ' + data.pickupDate + ' (' + data.pickupTime + ').');

    return json_({ ok: true, orderId: orderId });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function getOrdersSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold').setBackground('#D2336E').setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    // Status dropdown for the owner to track each order.
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['New', 'Confirmed', 'Paid', 'Ready', 'Picked up', 'Cancelled'], true)
      .build();
    sheet.getRange(2, HEADERS.length, 1000, 1).setDataValidation(rule);
  } else {
    addMissingEmailColumn_(sheet);
  }
  return sheet;
}

// Sheets made before the Email Address column existed get it added after Mobile Number,
// so older rows stay lined up with the right headers.
function addMissingEmailColumn_(sheet) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  if (headers.indexOf('Email Address') !== -1) return;
  const mobileCol = headers.indexOf('Mobile Number') + 1;
  if (mobileCol < 1) return;
  sheet.insertColumnAfter(mobileCol);
  sheet.getRange(1, mobileCol + 1).setValue('Email Address')
    .setFontWeight('bold').setBackground('#D2336E').setFontColor('#FFFFFF');
}

// Keep text short and stop it from being read as a spreadsheet formula.
function clean_(value) {
  let s = String(value == null ? '' : value).trim().slice(0, 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * D' Samentha Bakeshop — holiday order form → Google Sheet
 *
 * Paste this into the Google Sheet's Extensions → Apps Script editor,
 * then deploy it as a Web app (see README.md, "Connect the order form").
 * Each website order becomes one new row in the "Orders" tab.
 */

const SHEET_NAME = 'Orders';
const PROOF_FOLDER = "D' Samentha Payment Proofs"; // Google Drive folder for payment screenshots
const MAX_PROOF_BYTES = 8 * 1024 * 1024;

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
  'Payment Method',
  'Payment Reference',
  'Payment Proof',
  'Occasion',
  'Pickup Date',
  'Pickup Time',
  'Gift Tag Message',
  'Status'
];

// Only these values are accepted from the form.
const PRICES = { Solo: 120, Petite: 300, Grande: 600 };
const FLAVORS = ['Dark Choco', 'Salted Caramel'];
const PAYMENT_METHODS = ['GCash', 'QR code', 'Cash on pickup'];
const STATUSES = ['New', 'Payment to verify', 'Pay at pickup', 'Confirmed', 'Paid', 'Ready', 'Picked up', 'Cancelled'];

/**
 * Run this once from the Apps Script editor (choose "setupSheet" next to the Run button)
 * to create the Orders tab or add any missing columns right away, without waiting for an order.
 */
function setupSheet() {
  const sheet = getOrdersSheet_();
  SpreadsheetApp.getActiveSpreadsheet().setActiveSheet(sheet);
  Logger.log('Orders tab is ready with columns: ' + HEADERS.join(', '));
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);

    // Validate and recompute the price on the server so nobody can change it.
    if (FLAVORS.indexOf(data.flavor) === -1) throw new Error('Unknown flavor');
    if (!PRICES[data.size]) throw new Error('Unknown size');
    if (PAYMENT_METHODS.indexOf(data.paymentMethod) === -1) throw new Error('Unknown payment method');
    const payAtPickup = data.paymentMethod === 'Cash on pickup';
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
      data.paymentMethod,
      payAtPickup ? '' : clean_(data.paymentReference),
      payAtPickup ? '' : saveProof_(data.paymentProof, orderId),
      clean_(data.occasion),
      clean_(data.pickupDate),
      clean_(data.pickupTime),
      clean_(data.giftTag),
      payAtPickup ? 'Pay at pickup' : 'Payment to verify'
    ]);

    // Optional: email the owner for every new order. Uncomment and set the address.
    // MailApp.sendEmail('owner@example.com', 'New cake order ' + orderId,
    //   data.name + ' ordered ' + qty + ' ' + data.size + ' ' + data.flavor +
    //   ' for pickup ' + data.pickupDate + ' (' + data.pickupTime + '). Payment: ' + data.paymentMethod + '.');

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
  } else {
    addMissingColumns_(sheet);
  }
  // Status dropdown for the owner to track each order.
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build();
  sheet.getRange(2, HEADERS.indexOf('Status') + 1, 1000, 1).setDataValidation(rule);
  return sheet;
}

// A sheet made with an older version of this script gets any new columns
// (Email Address, Payment Method, Payment Reference, Payment Proof) inserted in the right place,
// so older rows stay lined up with their headers.
function addMissingColumns_(sheet) {
  for (let i = 0; i < HEADERS.length; i++) {
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    if (headers.indexOf(HEADERS[i]) !== -1) continue;
    const prevCol = i === 0 ? 0 : headers.indexOf(HEADERS[i - 1]) + 1;
    if (prevCol === 0) sheet.insertColumnBefore(1); else sheet.insertColumnAfter(prevCol);
    sheet.getRange(1, prevCol + 1).setValue(HEADERS[i])
      .setFontWeight('bold').setBackground('#D2336E').setFontColor('#FFFFFF');
  }
}

// Saves the customer's payment screenshot to the owner's Google Drive and returns its link.
// The file stays private to the owner's Google account.
function saveProof_(proof, orderId) {
  if (!proof || !proof.data) return 'Not uploaded';
  try {
    const type = /^image\/(jpeg|png|webp)$/.test(proof.type) ? proof.type : 'image/jpeg';
    const bytes = Utilities.base64Decode(proof.data);
    if (bytes.length > MAX_PROOF_BYTES) return 'Too large, ask customer to resend';
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    const blob = Utilities.newBlob(bytes, type, orderId + '-payment.' + ext);
    return getProofFolder_().createFile(blob).getUrl();
  } catch (err) {
    return 'Upload failed, ask customer to resend';
  }
}

function getProofFolder_() {
  const found = DriveApp.getFoldersByName(PROOF_FOLDER);
  return found.hasNext() ? found.next() : DriveApp.createFolder(PROOF_FOLDER);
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

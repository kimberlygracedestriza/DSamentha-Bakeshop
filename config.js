// D' Samentha Bakeshop — site settings shared by every page.

// Google Apps Script Web app URL (see README.md → "Connect the order form").
// Leave it empty to test the order flow without saving orders.
const ORDER_SHEET_URL = 'https://script.google.com/macros/s/AKfycbyAQ_CZ8YuCJ6eLqW1aiyiJU2yOgRp--q1Xq-hPG4s2n5HtDS-veYmeoEqVteO1J5rM/exec';

// Payment details shown on the checkout page.
const PAYMENT = {
  gcashNumber: '[GCASH NUMBER]',   // e.g. '0917 123 4567'
  gcashName: '[GCASH ACCOUNT NAME]', // e.g. 'Samantha D.'
  qrImage: 'images/payment-qr.png' // replace this file with your GCash / InstaPay QR code
};

const SHOP = {
  name: "D' Samentha Bakeshop",
  address: '149 National Highway, San Pedro, Puerto Princesa, Palawan',
  hours: 'Open Mon–Fri, 8:00 AM – 6:00 PM',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=D%27+Samentha+Bakeshop+149+National+Highway+San+Pedro+Puerto+Princesa+Palawan',
  facebook: 'https://www.facebook.com/dsamentha'
};

// Keys for passing the order between pages in this browser tab.
const ORDER_KEY = 'dsamentha-order';
const CONFIRMED_KEY = 'dsamentha-confirmed';

const peso = (n) => 'PHP ' + Number(n).toLocaleString('en-PH');

function formatPickupDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function readStored(key) {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch (e) { return null; }
}

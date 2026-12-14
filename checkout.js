// D' Samentha Bakeshop — checkout (step 2 of 3). Settings live in config.js.
(function () {
  const order = readStored(ORDER_KEY);
  if (!order) {
    // Nothing to pay for: send them back to the order form.
    window.location.replace('index.html#order-form');
    return;
  }

  const form = document.getElementById('checkoutForm');
  const refField = document.querySelector('.js-ref-field');
  const refInput = document.getElementById('reference');
  const refError = document.getElementById('reference-error');
  const confirmBtn = document.getElementById('confirmBtn');
  const checkoutError = document.getElementById('checkout-error');

  const setText = (sel, text) => document.querySelectorAll(sel).forEach((el) => { el.textContent = text; });

  // Fill in the order summary.
  setText('.js-item', order.size + ' ' + order.flavor);
  setText('.js-qty', order.qty + ' × ' + peso(order.price));
  setText('.js-occasion', order.occasion);
  setText('.js-total', peso(order.total));
  setText('.js-pickup', formatPickupDate(order.pickupDate) + ', ' + order.pickupTime);
  setText('.js-name', order.name);
  setText('.js-contact', order.mobile + ' · ' + order.email);
  if (order.giftTag) {
    setText('.js-tag', '“' + order.giftTag + '”');
    document.querySelector('.js-tag-block').hidden = false;
  }

  // Payment details from config.js.
  setText('.js-gcash-number', PAYMENT.gcashNumber);
  setText('.js-gcash-name', PAYMENT.gcashName);
  document.querySelector('.js-qr').src = PAYMENT.qrImage;

  document.querySelector('[data-copy="gcash"]').addEventListener('click', async (e) => {
    try {
      await navigator.clipboard.writeText(PAYMENT.gcashNumber.replace(/\s/g, ''));
      e.target.textContent = 'Copied!';
      setTimeout(() => { e.target.textContent = 'Copy number'; }, 2000);
    } catch (err) { /* clipboard not allowed; the number is on screen */ }
  });

  function method() {
    return form.querySelector('input[name="payment"]:checked').value;
  }

  function showPanel() {
    const m = method();
    document.querySelectorAll('.pay-panel').forEach((p) => { p.hidden = p.dataset.panel !== m; });
    refField.hidden = m === 'Cash on pickup';
    refError.textContent = '';
    refInput.removeAttribute('aria-invalid');
  }
  form.addEventListener('change', showPanel);
  showPanel();

  async function sendOrder(payload) {
    if (!ORDER_SHEET_URL) {
      console.warn('ORDER_SHEET_URL is not set, so this order was not saved.', payload);
      return 'TEST-ORDER';
    }
    // text/plain keeps this a "simple" request, so Google Apps Script accepts it without a CORS preflight.
    const res = await fetch(ORDER_SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const result = await res.json();
    if (!result.ok) throw new Error(result.error || 'Order not saved');
    return result.orderId;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    checkoutError.textContent = '';
    const m = method();
    const reference = refInput.value.replace(/\s/g, '');

    if (m !== 'Cash on pickup' && !/^[A-Za-z0-9-]{6,30}$/.test(reference)) {
      refError.textContent = 'Please enter the reference number from your payment receipt.';
      refInput.setAttribute('aria-invalid', 'true');
      refInput.focus();
      return;
    }

    const payload = Object.assign({}, order, {
      paymentMethod: m,
      paymentReference: m === 'Cash on pickup' ? '' : reference
    });

    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Confirming your order…';
    let orderId;
    try {
      orderId = await sendOrder(payload);
    } catch (err) {
      console.error(err);
      checkoutError.textContent = "Sorry, we couldn't send your order. Please try again, or message us on Facebook.";
      confirmBtn.disabled = false;
      confirmBtn.textContent = 'Confirm order';
      return;
    }

    sessionStorage.setItem(CONFIRMED_KEY, JSON.stringify(Object.assign({ orderId: orderId }, payload)));
    sessionStorage.removeItem(ORDER_KEY);
    window.location.href = 'thank-you.html';
  });
})();

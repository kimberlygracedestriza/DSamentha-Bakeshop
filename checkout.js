// D' Samentha Bakeshop — checkout (step 2 of 3). Settings live in config.js.
(function () {
  const order = readStored(ORDER_KEY);
  if (!order) {
    // Nothing to pay for: send them back to the order form.
    window.location.replace('index.html#order-form');
    return;
  }

  const form = document.getElementById('checkoutForm');
  const proofFields = document.querySelector('.js-proof-fields');
  const proofInput = document.getElementById('proof');
  const proofError = document.getElementById('proof-error');
  const dropzone = document.querySelector('.js-dropzone');
  let proof = null; // { data: base64, type, name }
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
    proofFields.hidden = m === 'Cash on pickup';
    refError.textContent = '';
    refInput.removeAttribute('aria-invalid');
    proofError.textContent = '';
  }
  form.addEventListener('change', showPanel);
  showPanel();

  // Shrink the screenshot in the browser so it uploads quickly (max 1600px, JPEG).
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const max = 1600;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Not an image')); };
      img.src = url;
    });
  }

  proofInput.addEventListener('change', async () => {
    proofError.textContent = '';
    const file = proofInput.files && proofInput.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type) || file.size > 15 * 1024 * 1024) {
      proofError.textContent = 'Please choose a screenshot or photo (JPG or PNG, under 15 MB).';
      return;
    }
    try {
      const dataUrl = await compressImage(file);
      proof = { data: dataUrl.split(',')[1], type: 'image/jpeg', name: file.name };
      document.querySelector('.js-proof-img').src = dataUrl;
      setText('.js-proof-name', file.name);
      dropzone.querySelector('.dropzone-empty').hidden = true;
      dropzone.querySelector('.dropzone-preview').hidden = false;
      dropzone.classList.add('has-file');
    } catch (err) {
      proof = null;
      proofError.textContent = "We couldn't read that image. Please try another screenshot.";
    }
  });

  async function sendOrder(payload) {
    if (!ORDER_SHEET_URL) {
      console.warn('ORDER_SHEET_URL is not set, so this order was not saved.', Object.assign({}, payload, { paymentProof: payload.paymentProof ? '(image)' : null }));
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

    if (m !== 'Cash on pickup') {
      if (!proof) {
        proofError.textContent = 'Please upload a screenshot of your payment.';
        proofInput.focus();
        return;
      }
      if (reference && !/^[A-Za-z0-9-]{4,30}$/.test(reference)) {
        refError.textContent = 'Please check the reference number. Use only letters and numbers.';
        refInput.setAttribute('aria-invalid', 'true');
        refInput.focus();
        return;
      }
    }

    const payload = Object.assign({}, order, {
      paymentMethod: m,
      paymentReference: m === 'Cash on pickup' ? '' : reference
    });
    const proofForSheet = m === 'Cash on pickup' ? null : proof;

    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Confirming your order…';
    let orderId;
    try {
      orderId = await sendOrder(Object.assign({ paymentProof: proofForSheet }, payload));
    } catch (err) {
      console.error(err);
      checkoutError.textContent = "Sorry, we couldn't send your order. Please try again, or message us on Facebook.";
      confirmBtn.disabled = false;
      confirmBtn.textContent = 'Confirm order';
      return;
    }

    // The screenshot itself isn't kept in the browser, just a note that it was sent.
    sessionStorage.setItem(CONFIRMED_KEY, JSON.stringify(Object.assign({ orderId: orderId, proofUploaded: !!proofForSheet }, payload)));
    sessionStorage.removeItem(ORDER_KEY);
    window.location.href = 'thank-you.html';
  });
})();

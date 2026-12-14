// D' Samentha Bakeshop — order confirmation (step 3 of 3). Settings live in config.js.
(function () {
  const o = readStored(CONFIRMED_KEY);
  if (!o) {
    document.querySelector('.js-empty').hidden = false;
    return;
  }
  document.querySelector('.js-confirmed').hidden = false;

  const setText = (sel, text) => document.querySelectorAll(sel).forEach((el) => { el.textContent = text; });
  const show = (sel) => { document.querySelector(sel).hidden = false; };

  const firstName = (o.name || '').split(' ')[0];
  setText('.js-first-name', firstName ? ', ' + firstName : '');
  setText('.js-order-id', o.orderId || '');
  setText('.js-item', o.size + ' ' + o.flavor);
  setText('.js-qty', o.qty + ' × ' + peso(o.price));
  setText('.js-occasion', o.occasion);
  setText('.js-total', peso(o.total));
  setText('.js-payment', o.paymentMethod);
  setText('.js-pickup', formatPickupDate(o.pickupDate) + ', ' + o.pickupTime);
  setText('.js-name', o.name);
  setText('.js-contact', o.mobile + ' · ' + o.email);
  if (o.giftTag) { setText('.js-tag', '“' + o.giftTag + '”'); show('.js-tag-row'); }
  if (o.paymentReference) { setText('.js-ref', o.paymentReference); show('.js-ref-row'); }
  if (o.proofUploaded) show('.js-proof-row');

  const next = o.paymentMethod === 'Cash on pickup'
    ? 'Please bring ' + peso(o.total) + ' in cash when you pick up. We\'ll text you to confirm your order.'
    : 'We\'ll check your ' + o.paymentMethod + ' payment and text you to confirm your order.';
  setText('.js-next-step', next);
})();

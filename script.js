// D' Samentha Bakeshop — order form
(function () {
  const form = document.getElementById('orderForm');
  if (!form) return;

  const qtyEl = document.getElementById('qty');
  const sumFlavor = document.getElementById('sumFlavor');
  const sumSize = document.getElementById('sumSize');
  const sumQty = document.getElementById('sumQty');
  const sumTotal = document.getElementById('sumTotal');
  const thankYou = document.getElementById('thankYou');
  const thankText = document.getElementById('thankText');
  const dateInput = document.getElementById('date');

  const MAX_QTY = 99;
  let qty = 1;
  const peso = (n) => 'PHP ' + n.toLocaleString('en-PH');

  // Earliest pickup date: today
  const t = new Date();
  dateInput.min = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, '0'), String(t.getDate()).padStart(2, '0')].join('-');

  function current() {
    const flavor = form.querySelector('input[name="flavor"]:checked');
    const size = form.querySelector('input[name="size"]:checked');
    const price = Number(size.dataset.price);
    return { flavor: flavor.value, size: size.value, price, qty, total: price * qty };
  }

  function update() {
    const o = current();
    qtyEl.textContent = o.qty;
    sumFlavor.textContent = o.flavor;
    sumSize.textContent = o.size;
    sumQty.textContent = o.qty + ' × ' + peso(o.price);
    sumTotal.textContent = peso(o.total);
  }

  document.getElementById('qtyDown').addEventListener('click', () => { qty = Math.max(1, qty - 1); update(); });
  document.getElementById('qtyUp').addEventListener('click', () => { qty = Math.min(MAX_QTY, qty + 1); update(); });
  form.addEventListener('change', update);

  function setError(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById(id + '-error');
    err.textContent = msg || '';
    if (msg) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !msg;
  }

  function validate() {
    const name = document.getElementById('name').value.trim();
    const mobile = document.getElementById('mobile').value.replace(/[\s-]/g, '');
    const date = dateInput.value;
    let ok = true;

    ok = setError('name', name ? '' : 'Please enter your name.') && ok;
    ok = setError('mobile', /^(\+?63|0)9\d{9}$/.test(mobile) ? '' : 'Please enter a valid mobile number, e.g. 0917 123 4567.') && ok;

    let dateMsg = '';
    if (!date) dateMsg = 'Please choose a pickup date.';
    else {
      const day = new Date(date + 'T00:00:00').getDay();
      if (day === 0 || day === 6) dateMsg = "We're open Monday to Friday. Please pick a weekday.";
    }
    ok = setError('date', dateMsg) && ok;
    return ok;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      const firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }

    const o = current();
    const order = {
      ...o,
      occasion: document.getElementById('occasion').value,
      name: document.getElementById('name').value.trim(),
      mobile: document.getElementById('mobile').value.trim(),
      pickupDate: dateInput.value,
      pickupTime: document.getElementById('time').value,
      giftTag: document.getElementById('tag').value.trim()
    };

    // TODO: send `order` to the bakeshop (email service, Google Sheet, Messenger or CRM webhook).
    console.log('New order', order);

    thankText.textContent =
      'We got your order for ' + o.qty + ' ' + o.size + ' ' + o.flavor + ' (' + peso(o.total) + '). ' +
      "We'll message you shortly to confirm your pickup at 149 National Highway, San Pedro, Puerto Princesa, Palawan.";
    form.hidden = true;
    thankYou.hidden = false;
    thankYou.focus();
  });

  document.getElementById('again').addEventListener('click', () => {
    form.reset();
    qty = 1;
    ['name', 'mobile', 'date'].forEach((id) => setError(id, ''));
    update();
    thankYou.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  update();
})();

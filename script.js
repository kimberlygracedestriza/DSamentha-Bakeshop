// D' Samentha Bakeshop — order form (step 1 of 3). Settings live in config.js.

(function () {
  const form = document.getElementById('orderForm');
  if (!form) return;

  const qtyEl = document.getElementById('qty');
  const sumFlavor = document.getElementById('sumFlavor');
  const sumSize = document.getElementById('sumSize');
  const sumQty = document.getElementById('sumQty');
  const sumTotal = document.getElementById('sumTotal');
  const dateInput = document.getElementById('date');

  const MAX_QTY = 99;
  let qty = 1;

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
    const email = document.getElementById('email').value.trim();
    ok = setError('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Please enter a valid email address, e.g. juan@email.com.') && ok;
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

  // Coming back from checkout ("Edit order"): fill the form in again.
  function restore() {
    const saved = readStored(ORDER_KEY);
    if (!saved) return;
    const pick = (name, value) => {
      const el = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
      if (el) el.checked = true;
    };
    pick('flavor', saved.flavor);
    pick('size', saved.size);
    qty = saved.qty || 1;
    ['occasion', 'name', 'mobile', 'email', 'time'].forEach((id) => {
      if (saved[id] != null) document.getElementById(id).value = saved[id];
    });
    if (saved.pickupDate) dateInput.value = saved.pickupDate;
    if (saved.pickupTime) document.getElementById('time').value = saved.pickupTime;
    if (saved.giftTag) document.getElementById('tag').value = saved.giftTag;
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
      source: 'Website',
      flavor: o.flavor,
      size: o.size,
      qty: o.qty,
      price: o.price,
      total: o.total,
      occasion: document.getElementById('occasion').value,
      name: document.getElementById('name').value.trim(),
      mobile: document.getElementById('mobile').value.trim(),
      email: document.getElementById('email').value.trim(),
      pickupDate: dateInput.value,
      pickupTime: document.getElementById('time').value,
      giftTag: document.getElementById('tag').value.trim()
    };

    try {
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch (err) {
      alert('Please turn off private browsing or allow site data, then try again.');
      return;
    }
    window.location.href = 'checkout.html';
  });

  restore();
  update();
})();

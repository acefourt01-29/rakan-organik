  const NEXT_UP_MAX = 5;
  const menuOpen = document.getElementById('menuOpen');
  const menuClose = document.getElementById('menuClose');
  const mobileNav = document.getElementById('mobileNav');
  menuOpen.addEventListener('click', () => mobileNav.classList.add('open'));
  menuClose.addEventListener('click', () => mobileNav.classList.remove('open'));
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileNav.classList.remove('open')));

  const isPreorderClosed = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }) > PREORDER_LAST_DAY;
  const isPreorderProduct = p => p.group !== 'ready';

  const cart = []; // { pid, variant, qty }
  // Stock is a fixed count or a count per size. Omit it for no limit.
  function stockOf(p, v) {
    if (p.stock == null) return Infinity;
    return typeof p.stock === 'number' ? p.stock : (p.stock[v] || 0);
  }
  function inCart(pid, v) { return cart.filter(c => c.pid === pid && c.variant === v).reduce((s, c) => s + c.qty, 0); }
  const rm2 = n => "RM" + n.toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const getProduct = id => PRODUCTS.find(p => p.id === id);

  /* ---------- Render product + slider ---------- */
  const gridReady = document.getElementById('gridReady');
  const gridPre = document.getElementById('gridPre');
  PRODUCTS.forEach(p => {
    const closed = isPreorderClosed() && isPreorderProduct(p);
    const card = document.createElement('article');
    card.className = 'product-card';
    const multi = p.images.length > 1;
    const gallery = `<div class="slider light${p.jersey ? ' jersey-slider' : ''}">
        <div class="slides" tabindex="0" aria-label="${esc(p.name)} photos">${p.images.map(image => `<div class="slide"><img src="${image.src}" alt="${esc(p.name)} — ${esc(image.cap)}"><span class="cap mono">${esc(image.cap)}</span></div>`).join('')}</div>
        ${multi ? `<button type="button" class="sl-btn sl-prev" aria-label="Previous photo">‹</button>
        <button type="button" class="sl-btn sl-next" aria-label="Next photo">›</button>
        <div class="dots" aria-hidden="true">${p.images.map((_, index) => `<span class="dot${index === 0 ? ' on' : ''}"></span>`).join('')}</div>` : ''}
      </div>`;
    const hasVar = p.variants && p.variants.length;
    const opts = hasVar ? p.variants.map(v => { const f = (p.surcharge || {})[v]; return `<option value="${esc(v)}"${v === (p.variants.includes('M') ? 'M' : p.variants[0]) ? ' selected' : ''}>${esc(v)}${p.stock != null && typeof p.stock === 'object' && !p.hideStock ? ` (${p.stock[v]} left)` : ''}${f ? ` (+RM${f}/${esc(p.unit)})` : ''}</option>`; }).join('') : '';
    const chart = p.sizeChart ? `<details class="chart"><summary>View Size Chart</summary>
        <div class="size-chart"><table class="sizes sm"><thead><tr>${p.sizeChart.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${p.sizeChart.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        ${p.sizeChart.note ? `<p class="p-note" style="margin-top:10px;">${esc(p.sizeChart.note)}</p>` : ''}</details>` : '';
    card.innerHTML = `
      ${gallery}
      <div class="p-body">
        <span class="tag mono">${closed ? 'Pre-orders Closed' : esc(p.tag || '')}</span>
        <div class="p-heading">
          <h3>${esc(p.name)}</h3>
          <div class="p-price">${rm2(p.price)} <small>/ ${esc(p.unit)}</small></div>
        </div>
        ${p.desc ? `<p class="p-desc">${esc(p.desc)}</p>` : ''}
        ${p.note ? `<p class="p-note">${esc(p.note)}</p>` : ''}
        ${p.promo ? `<p class="p-note p-promo"><strong>Bundle:</strong> ${esc(p.promo)}</p>` : ''}
        ${p.stock != null && !p.hideStock ? `<p class="p-note">Stock remaining: ${typeof p.stock === 'number' ? p.stock : Object.entries(p.stock).map(([k, n]) => `${esc(k)} × ${n}`).join(' · ')}</p>` : ''}
        ${chart}
        ${closed ? `<div class="p-actions no-variant"><button type="button" class="add-cart" disabled>Pre-orders Closed</button></div>` : `<div class="p-actions${hasVar ? '' : ' no-variant'}">
          ${hasVar ? `<label class="mono">${esc(p.variantLabel || 'Option')}<select class="sel-variant">${opts}</select></label>` : ''}
          <label class="mono">Quantity<input type="number" class="sel-qty" min="1" value="1"></label>
          <button type="button" class="add-cart">Add to Cart</button>
        </div>`}
      </div>`;
    (isPreorderProduct(p) ? gridPre : gridReady).appendChild(card);
    const vSel = card.querySelector('.sel-variant'), qInp = card.querySelector('.sel-qty');
    if (p.stock != null && qInp) {
      const sync = () => { qInp.max = stockOf(p, vSel ? vSel.value : ''); };
      if (vSel) vSel.addEventListener('change', sync);
      sync();
    }

    // slider
    if (multi) {
      const slidesEl = card.querySelector('.slides');
      const dotEls = card.querySelectorAll('.dot');
      const go = dir => slidesEl.scrollBy({ left: dir * slidesEl.clientWidth, behavior: 'smooth' });
      card.querySelector('.sl-prev').addEventListener('click', () => go(-1));
      card.querySelector('.sl-next').addEventListener('click', () => go(1));
      slidesEl.addEventListener('scroll', () => {
        const i = Math.round(slidesEl.scrollLeft / slidesEl.clientWidth);
        dotEls.forEach((d, k) => d.classList.toggle('on', k === i));
      }, { passive: true });
      slidesEl.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      });
    }

    // Add to cart
    card.querySelector('.add-cart').addEventListener('click', () => {
      if (isPreorderProduct(p) && isPreorderClosed()) { showToast('Pre-orders are closed'); return; }
      const vEl = card.querySelector('.sel-variant');
      const variant = vEl ? vEl.value : '';
      let qty = parseInt(card.querySelector('.sel-qty').value, 10);
      if (!qty || qty < 1) qty = 1;
      const left = stockOf(p, variant) - inCart(p.id, variant);
      if (left <= 0) { showToast(variant ? `Size ${variant} is out of stock` : `${p.name} is out of stock`); return; }
      let extra = '';
      if (qty > left) { qty = left; extra = p.hideStock ? ' (quantity adjusted to available stock)' : ` (only ${left} left)`; }
      const found = cart.find(c => c.pid === p.id && c.variant === variant);
      if (found) found.qty += qty; else cart.push({ pid: p.id, variant, qty });
      card.querySelector('.sel-qty').value = 1;
      renderCart();
      showToast(`${p.name}${variant ? ' (' + variant + ')' : ''} added to your cart${extra}`);
    });
  });

  if (isPreorderClosed()) {
    const preorderGroup = document.getElementById('groupPre');
    preorderGroup.before(document.getElementById('groupReady'));
    preorderGroup.querySelector('.group-head p').textContent = 'Pre-orders are closed. Thanks for your support!';
    document.getElementById('heroEyebrow').textContent = 'ROC UiTM Ultra Edition · Pre-orders Closed';
    document.getElementById('closingCopy').textContent = 'Shop in-stock merch from Rakan Organik Club.';
    const closingAction = document.getElementById('closingAction');
    closingAction.textContent = 'Browse Merch';
    closingAction.href = '#merch';
  }

  // Hide empty groups
  [['groupReady', 'gridReady'], ['groupPre', 'gridPre']].forEach(([g, c]) => {
    if (!document.getElementById(c).children.length) document.getElementById(g).style.display = 'none';
  });



  (function renderActivities() {
    const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short' });
    const monthYearFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
    const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long' });
    const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const list = ACTIVITIES.map((activity, index) => {
      const startDate = toDate(activity.month ? `${activity.month}-01` : activity.start);
      const endDate = activity.month ? new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0) : toDate(activity.end);
      return { ...activity, startDate, endDate, cardId: `activity-${index}` };
    }).filter(activity => activity.endDate >= today).sort((first, second) => first.startDate - second.startDate);
    const box = document.getElementById('activityList');
    if (!list.length) {
      box.innerHTML = '<div class="trip-card"><span class="tag mono">Upcoming</span><h3>Nothing Scheduled Yet</h3><p class="desc">Follow ROC on Instagram and TikTok for the next activity announcement.</p></div>';
      return;
    }
    box.innerHTML = list.map(a => {
      const { startDate, endDate } = a;
      const range = !a.month && a.start !== a.end;
      const date = range ? dateFormat.formatRange(startDate, endDate) : dateFormat.format(startDate);
      const weekday = range ? `${weekdayFormat.format(startDate)} – ${weekdayFormat.format(endDate)}` : weekdayFormat.format(startDate);
      const dayBadge = a.month ? 'TBC' : range ? `${startDate.getDate()}–${endDate.getDate()}` : startDate.getDate();
      return `<div class="trip-card" id="${a.cardId}" tabindex="-1">
        <div class="trip-head">
          <div class="date-block"><span class="d">${dayBadge}</span><span class="m">${monthFormat.format(startDate)}</span></div>
          <div><span class="tag mono">${esc(a.tag)}</span><h3>${esc(a.name)}</h3></div>
        </div>
        <div class="hud">
          <div class="cell"><span class="k">Date</span><span class="v">${a.month ? `TBC (${monthYearFormat.format(startDate)})` : `${date} (${weekday})`}</span></div>
          ${a.location ? `<div class="cell"><span class="k">Location</span><span class="v">${esc(a.location)}</span></div>` : ''}
          ${a.time ? `<div class="cell"><span class="k">Time</span><span class="v">${esc(a.time)}</span></div>` : ''}
          ${a.flagOff ? `<div class="cell"><span class="k">Flag-off</span><span class="v">${esc(a.flagOff)}</span></div>` : ''}
          <div class="cell"><span class="k">Status</span><span class="v">${esc(a.status || 'Upcoming')}</span></div>
          ${a.distance ? `<div class="cell"><span class="k">${esc(a.distanceLabel || 'Distance')}</span><span class="v">${esc(a.distance)}</span></div>` : ''}
          ${a.format ? `<div class="cell"><span class="k">Format</span><span class="v">${esc(a.format)}</span></div>` : ''}
          ${a.details ? `<div class="cell"><span class="k">Details</span><span class="v">${esc(a.details)}</span></div>` : ''}
        </div>
        ${a.desc ? `<p class="desc">${esc(a.desc)}</p>` : ''}
        ${a.recommendedItems ? `<p class="desc"><strong class="trip-detail-label">Recommended items:</strong> ${esc(a.recommendedItems)}</p>` : ''}
        ${a.pickup ? `<p class="desc">${esc(a.pickup)}</p>` : ''}
        <div class="trip-actions">
          ${a.mapUrl ? `<a class="trip-cta trip-map" href="${esc(a.mapUrl)}" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
            ${esc(a.mapLabel || 'Open in Google Maps')}
          </a>` : ''}
          <a class="trip-cta" href="https://wa.me/${ROC_WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi ROC, I want to ask about ' + a.name)}" target="_blank" rel="noopener">Ask on WhatsApp</a>
        </div>
      </div>`;
    }).join('');
    renderNextUp(list, today, dateFormat, monthYearFormat);
  })();

  function renderNextUp(activities, today, dateFormat, monthYearFormat) {
    const year = today.getFullYear(), month = today.getMonth();
    const nextMonth = new Date(year, month + 1, 1);
    const current = activities.filter(activity => activity.startDate < nextMonth);
    const daysLeft = new Date(year, month + 1, 0).getDate() - today.getDate();
    const cutoff = new Date(year, month + 2, 1);
    const items = (daysLeft <= 7 || current.length < 3
      ? activities.filter(activity => activity.startDate < cutoff) : current).slice(0, NEXT_UP_MAX);
    if (!items.length) return;

    const strip = document.getElementById('nextUp');
    const link = strip.querySelector('.next-up-link');
    const controls = strip.querySelector('.next-up-controls');
    const count = controls.querySelector('.next-up-count');
    const announcement = strip.querySelector('.next-up-announcement');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, timer, resumeAt = 0, hovered = false, focused = false;

    function show(nextIndex, manual = false) {
      index = (nextIndex + items.length) % items.length;
      const activity = items[index];
      const days = Math.round((activity.startDate - today) / 86400000);
      const when = activity.month ? `${monthYearFormat.format(activity.startDate)} (day TBC)`
        : `${dateFormat.format(activity.startDate)} · ${days <= 0 ? 'Today' : `${days} ${days === 1 ? 'day' : 'days'} to go`}`;

      link.querySelector('.next-up-leaving')?.remove();
      const previous = link.firstElementChild;
      const animate = previous && !motion.matches;
      if (animate) {
        previous.setAttribute('aria-hidden', 'true');
        previous.className = 'next-up-item next-up-leaving';
        previous.addEventListener('animationend', () => previous.remove(), { once: true });
      } else {
        previous?.remove();
      }
      link.href = `#${activity.cardId}`;
      link.insertAdjacentHTML('beforeend', `<span class="next-up-item${animate ? ' next-up-entering' : ''}">
        <b>Next up</b> <span class="next-up-name">${esc(activity.name)}</span> <span class="next-up-when">· ${when}</span>
      </span>`);
      count.textContent = `${index + 1}/${items.length}`;
      // Keep automatic updates out of the live region.
      if (manual) announcement.textContent = `${index + 1} of ${items.length}: ${activity.name} · ${when}`;
    }

    function schedule() {
      clearTimeout(timer);
      if (hovered || focused || motion.matches) return;
      timer = setTimeout(() => {
        show(index + 1);
        schedule();
      }, Math.max(5000, resumeAt - Date.now()));
    }

    show(0);
    strip.hidden = false;
    if (items.length === 1) return;
    controls.hidden = false;
    controls.querySelectorAll('button').forEach((button, direction) => button.addEventListener('click', () => {
      resumeAt = Date.now() + 10000;
      show(index + (direction === 0 ? -1 : 1), true);
      schedule();
    }));
    strip.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') { hovered = true; schedule(); }
    });
    strip.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch') { hovered = false; schedule(); }
    });
    strip.addEventListener('focusin', () => { focused = true; schedule(); });
    strip.addEventListener('focusout', event => {
      if (!strip.contains(event.relatedTarget)) { focused = false; schedule(); }
    });
    motion.addEventListener('change', schedule);
    schedule();
  }

  let toastTimer;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- Cart ---------- */
  function getOrderBreakdown() {
    const deliveryEl = document.getElementById('fdelivery');
    const lines = cart.map(c => {
      const p = getProduct(c.pid);
      const fee = ((p.surcharge || {})[c.variant] || 0) * c.qty;
      return { p, variant: c.variant, qty: c.qty, base: p.price * c.qty, fee };
    });
    const itemsTotal = lines.reduce((s, l) => s + l.base, 0);
    const surchargeTotal = lines.reduce((s, l) => s + l.fee, 0);
    const di = DELIVERY_INFO[deliveryEl.value] || { label: deliveryEl.value, fee: 0 };
    const shippingFee = lines.length ? di.fee : 0;
    const rem = {};
    lines.forEach(l => { rem[l.p.id] = (rem[l.p.id] || 0) + l.qty; });
    const combos = [];
    COMBOS.map(c => ({ c, per: c.items.reduce((s, id) => s + getProduct(id).price, 0) - c.price }))
      .filter(x => x.per > 0)
      .sort((a, b) => b.per - a.per)
      .forEach(x => {
        const sets = Math.min(...x.c.items.map(id => rem[id] || 0));
        if (sets > 0) {
          x.c.items.forEach(id => { rem[id] -= sets; });
          combos.push({ name: x.c.name, sets, saving: sets * x.per });
        }
      });
    const comboDiscount = combos.reduce((s, c) => s + c.saving, 0);
    const grandTotal = itemsTotal + surchargeTotal + shippingFee - comboDiscount;
    return { lines, itemsTotal, surchargeTotal, combos, comboDiscount, deliveryLabel: di.label, shippingFee, grandTotal };
  }

  function summaryRow(label, value, type = 'subtle') {
    return `<div class="summary-row mono ${type}">
      <span>${esc(label)}</span><span>${esc(value)}</span>
    </div>`;
  }

  function renderCart() {
    const list = document.getElementById('cartList');
    const totalQty = cart.reduce((s, c) => s + c.qty, 0);
    document.getElementById('navCart').textContent = `Cart (${totalQty})`;
    if (cart.length) setError(list, '');
    const bar = document.getElementById('checkoutBar');
    bar.dataset.qty = totalQty;
    document.getElementById('cbCount').textContent = `${totalQty} item${totalQty === 1 ? '' : 's'}`;
    document.getElementById('cbTotal').textContent = rm2(getOrderBreakdown().grandTotal);
    syncBar();

    if (!cart.length) {
      list.innerHTML = '<div class="cart-empty">Your cart is empty. Choose an item from Merch and select “Add to Cart”.</div>';
    } else {
      list.innerHTML = cart.map((c, i) => {
        const p = getProduct(c.pid);
        const unit = p.price + ((p.surcharge || {})[c.variant] || 0);
        return `<div class="cart-row">
          <div><div class="nm">${esc(p.name)}</div>
            <div class="vr">${c.variant ? esc(p.variantLabel || 'Option') + ' ' + esc(c.variant) + ' · ' : ''}${rm2(unit)} / ${esc(p.unit)}</div></div>
          <div class="qty"><button type="button" data-act="dec" data-i="${i}" aria-label="Decrease quantity">−</button><span>${c.qty}</span><button type="button" data-act="inc" data-i="${i}" aria-label="Increase quantity">+</button></div>
          <button type="button" class="rm" data-act="del" data-i="${i}" aria-label="Remove item">✕</button>
        </div>`;
      }).join('');
    }

    const b = getOrderBreakdown();
    let html = '';
    if (!b.lines.length) {
      html += summaryRow('Your cart is empty', '');
    } else {
      b.lines.forEach(l => {
        html += summaryRow(`${l.p.name}${l.variant ? ' (' + l.variant + ')' : ''} × ${l.qty}`, rm2(l.base));
      });
      if (b.surchargeTotal > 0) {
        html += summaryRow('Extended-size surcharge', rm2(b.surchargeTotal));
      }
      b.combos.forEach(c => {
        html += summaryRow(`Bundle saving: ${c.name} × ${c.sets}`, '−' + rm2(c.saving));
      });
      if (b.shippingFee > 0) {
        html += summaryRow(`Shipping — ${b.deliveryLabel}`, rm2(b.shippingFee));
      }
    }
    html += summaryRow('Total to Pay', rm2(b.grandTotal), 'total');
    document.getElementById('summaryBody').innerHTML = html;
    document.getElementById('drawerItems').innerHTML = list.innerHTML;
    document.getElementById('drawerTotal').textContent = rm2(b.grandTotal);
    document.getElementById('drawerCheckout').hidden = !cart.length;
  }

  const cartClick = e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const i = parseInt(btn.dataset.i, 10);
    if (btn.dataset.act === 'inc') {
      const c = cart[i];
      if (inCart(c.pid, c.variant) < stockOf(getProduct(c.pid), c.variant)) c.qty += 1;
      else showToast('Not enough stock available');
    }
    if (btn.dataset.act === 'dec') cart[i].qty = Math.max(1, cart[i].qty - 1);
    if (btn.dataset.act === 'del') cart.splice(i, 1);
    const cartArea = e.currentTarget;
    const action = btn.dataset.act;
    renderCart();
    const nextControl = action === 'del'
      ? cartArea.querySelector('button[data-act="del"]')
      : cartArea.querySelector(`button[data-act="${action}"][data-i="${i}"]`);
    (nextControl || (cartArea.id === 'drawerItems' ? document.getElementById('drawerContinue') : cartArea.nextElementSibling))?.focus({ preventScroll: true });
  };
  ['cartList', 'drawerItems'].forEach(id => document.getElementById(id).addEventListener('click', cartClick));
  document.getElementById('fdelivery').addEventListener('change', event => {
    if (!event.target.value.startsWith('shipping')) setError(document.getElementById('faddr'), '');
    renderCart();
  });
  renderCart();

  document.getElementById('orderForm').addEventListener('submit', function(e){
    e.preventDefault();
    const fail = [];
    const err = (el, msg) => { setError(el, msg); if (msg) fail.push(el); };
    err(document.getElementById('cartList'), cart.length ? '' : 'Add at least one item to your cart.');
    err(document.getElementById('fname'), document.getElementById('fname').value.trim().length < 2 ? 'Please enter your full name.' : '');
    let d = document.getElementById('fphone').value.replace(/\D/g, '');
    if (d.startsWith('60')) d = d.slice(2);
    if (!d.startsWith('0')) d = '0' + d;
    err(document.getElementById('fphone'), /^01\d{8,9}$/.test(d) ? '' : 'Enter a valid Malaysian mobile number, e.g. 012-3456789.');
    const shipping = document.getElementById('fdelivery').value.startsWith('shipping');
    err(document.getElementById('faddr'), shipping && document.getElementById('faddr').value.trim().length < 10 ? 'Please enter your full shipping address.' : '');
    if (fail.length) {
      const first = fail[0];
      first.closest('.field').scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (first.focus && first.id !== 'cartList') first.focus({ preventScroll: true });
      return;
    }
    if (isPreorderClosed() && cart.some(c => isPreorderProduct(getProduct(c.pid)))) {
      for (let i = cart.length - 1; i >= 0; i--) if (isPreorderProduct(getProduct(cart[i].pid))) cart.splice(i, 1);
      renderCart();
      setError(document.getElementById('cartList'), 'UiTM Ultra jersey pre-orders have closed. Pre-order items were removed from your cart.');
      return;
    }
    const name = document.getElementById('fname').value;
    const addr = document.getElementById('faddr').value;
    const phone = document.getElementById('fphone').value;
    const b = getOrderBreakdown();

    let msg = `Hi Rakan Organik Club, I’d like to place an order.\n\nName: ${name}\n\nOrder Items:\n`;
    b.lines.forEach((l, i) => {
      msg += `${i + 1}. ${l.p.name}${l.variant ? ' — ' + (l.p.variantLabel || 'Option') + ' ' + l.variant : ''} × ${l.qty}\n`;
    });
    msg += `\nDelivery Method: ${b.shippingFee > 0 ? 'Shipping — ' : ''}${b.deliveryLabel}\n`;
    if (addr.trim() !== '') msg += `Address: ${addr}\n`;
    msg += `Phone Number: ${phone}\n\n`;
    msg += `Order Summary\n`;
    msg += `Items Subtotal: ${rm2(b.itemsTotal)}\n`;
    if (b.surchargeTotal > 0) msg += `Extended-size surcharge: ${rm2(b.surchargeTotal)}\n`;
    b.combos.forEach(c => { msg += `Bundle saving: ${c.name} × ${c.sets}: −${rm2(c.saving)}\n`; });
    if (b.shippingFee > 0) msg += `Shipping: ${rm2(b.shippingFee)}\n`;
    msg += `\nTotal to Pay: ${rm2(b.grandTotal)}\n\nPlease confirm my order. Thank you!`;

    window.open(`https://wa.me/${ROC_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  });

/* Sticky checkout bar: shown when the cart has items and the order section is off-screen. */
var orderVisible = false;
function syncBar() {
  const bar = document.getElementById('checkoutBar');
  bar.hidden = !(Number(bar.dataset.qty) > 0) || orderVisible;
}
new IntersectionObserver(es => { orderVisible = es[0].isIntersecting; syncBar(); }, { threshold: 0.15 })
  .observe(document.getElementById('tempah'));

/* Copy account number */
document.querySelectorAll('.copy-btn').forEach(btn => btn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(btn.dataset.copy); showToast('Account number copied'); }
  catch (e) { showToast('Press and hold the number to copy it'); }
}));

/* Inline form errors */
function setError(control, message) {
  const field = control.closest('.field');
  let error = field.querySelector('.field-error');
  if (!error && !message) return;
  if (!error) {
    error = document.createElement('p');
    error.id = `${control.id}-error`;
    error.className = 'field-error';
    error.setAttribute('role', 'alert');
    field.appendChild(error);
    if (control.id !== 'cartList') control.setAttribute('aria-describedby', error.id);
  }
  error.textContent = message;
  error.hidden = !message;
  if (control.id !== 'cartList') control.setAttribute('aria-invalid', String(Boolean(message)));
}
['fname', 'fphone', 'faddr'].forEach(id => document.getElementById(id).addEventListener('input', e => setError(e.target, '')));

/* Cart drawer */
const drawer = document.getElementById('cartDrawer');
['navCart', 'checkoutBar'].forEach(id => document.getElementById(id).addEventListener('click', event => {
  event.preventDefault();
  if (!drawer.open) drawer.showModal();
}));
['drawerClose', 'drawerContinue', 'drawerCheckout'].forEach(id => document.getElementById(id).addEventListener('click', () => drawer.close()));
drawer.addEventListener('click', event => {
  if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) drawer.close();
});

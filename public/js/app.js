/**
 * AURA DRIVE — Frontend Application
 * Handles: navigation, fleet rendering, booking, auth, dashboards, admin.
 */
const AURA = (() => {
  const API = '';

  /* -------------------- Utilities -------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const fmtMAD = (n) => Number(n).toLocaleString('en-US') + ' MAD';
  const todayStr = () => new Date().toISOString().split('T')[0];
  const uid = () => 'r-' + Math.random().toString(36).slice(2, 9);

  const escapeHTML = (str = '') => String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function toast(msg, type = 'info') {
    let wrap = $('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(() => t.remove(), 3900);
  }

  async function api(path, options = {}) {
    const res = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  const getSession = () => {
    try { return JSON.parse(localStorage.getItem('aura_session')); } catch { return null; }
  };
  const setSession = (session) => localStorage.setItem('aura_session', JSON.stringify(session));
  const clearSession = () => localStorage.removeItem('aura_session');
  const getUser = () => getSession()?.user || null;

  function requireAuth(redirectTo = '/login.html') {
    const user = getUser();
    if (!user) { window.location.href = redirectTo + '?next=' + encodeURIComponent(window.location.pathname + window.location.search); return null; }
    return user;
  }

  function setFeedback(el, msg, type) {
    if (!el) return;
    el.textContent = msg;
    el.className = 'form-feedback ' + (type || '');
  }

  /* -------------------- Icons (inline SVG) -------------------- */
  const icons = {
    car: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 17h-.8A1.2 1.2 0 013 15.8V13l1.6-4.2A2 2 0 016.5 7.5h11a2 2 0 011.9 1.3L21 13v2.8a1.2 1.2 0 01-1.2 1.2H19"/><path d="M8 17h8"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M6 12h12"/></svg>',
    seat: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 18V6a2 2 0 012-2h1v7h5a2 2 0 012 2v5"/><path d="M6 18h12v2H6z"/></svg>',
    fuel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 20V5a1 1 0 011-1h6a1 1 0 011 1v15"/><path d="M6 20h8"/><path d="M14 8h2l2 2v6a1.5 1.5 0 003 0v-5l-2-2"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    location: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 21s-7-6.2-7-11a7 7 0 1114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.7"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M22 16.9v3a2 2 0 01-2.18 2 19.8 19.8 0 01-8.63-3.07A19.5 19.5 0 013.17 10.8 19.8 19.8 0 01.11 2.14 2 2 0 012.09 0h3a2 2 0 012 1.72c.13 1 .37 1.98.72 2.92a2 2 0 01-.45 2.11L6.09 8a16 16 0 006.91 6.91l1.27-1.27a2 2 0 012.11-.45c.94.35 1.92.59 2.92.72A2 2 0 0122 16.9z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 4h16v16H4z" fill="none" opacity="0"/><path d="M3 6l9 7 9-7"/><rect x="3" y="5" width="18" height="14" rx="1"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>'
  };

  /* -------------------- Header / Nav -------------------- */
  function initHeader() {
    const header = $('.site-header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const toggle = $('.nav-toggle');
    const mobile = $('.mobile-nav');
    if (toggle && mobile) {
      toggle.addEventListener('click', () => {
        const open = toggle.classList.toggle('open');
        mobile.classList.toggle('open', open);
        document.body.classList.toggle('nav-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      $$('.mobile-nav a').forEach(a => a.addEventListener('click', () => {
        toggle.classList.remove('open'); mobile.classList.remove('open'); document.body.classList.remove('nav-open');
      }));
    }

    // Active link
    const path = window.location.pathname.replace(/\/$/, '') || '/index.html';
    $$('.nav-links a, .mobile-nav a[data-nav]').forEach(a => {
      const href = a.getAttribute('href');
      if (!href) return;
      const normalized = href.replace(/\/$/, '');
      const isHome = (path === '/' || path === '/index.html') && (normalized === '/' || normalized === '/index.html' || normalized === './index.html' || normalized === 'index.html');
      const match = isHome || path.endsWith(normalized.replace('./','/')) || path === normalized;
      if (match) a.classList.add('active');
    });

    // Auth-aware nav
    renderAuthNav();
  }

  function renderAuthNav() {
    const user = getUser();
    const loginLink = $('.nav-login');
    const mobileAuth = $('#mobileAuthLink');
    if (user && loginLink) {
      loginLink.textContent = user.role === 'admin' ? 'Admin' : 'My Account';
      loginLink.href = user.role === 'admin' ? '/admin.html' : '/dashboard.html';
    }
    if (user && mobileAuth) {
      mobileAuth.textContent = user.role === 'admin' ? 'Admin Dashboard' : 'My Account';
      mobileAuth.href = user.role === 'admin' ? '/admin.html' : '/dashboard.html';
    }
  }

  /* -------------------- Footer year -------------------- */
  function initFooter() {
    const y = $('#footerYear');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* -------------------- Smooth anchor offset -------------------- */
  function initSmoothAnchors() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const offset = 90;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }
  /* -------------------- Data / Vehicles -------------------- */
  let vehiclesCache = null;

  async function getVehicles(params = {}) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k,v]) => { if (v !== undefined && v !== null && v !== '') q.set(k,v); });
    const qs = q.toString();
    const data = await api('/api/vehicles' + (qs ? '?' + qs : ''));
    return data.data || [];
  }

  async function getVehicle(id) {
    const data = await api('/api/vehicles/' + encodeURIComponent(id));
    return data.data;
  }

  function vehicleCardHTML(v) {
    const statusClass = v.status === 'available' ? 'available' : 'reserved';
    const statusLabel = v.status === 'available' ? 'Available' : 'Reserved';
    return `
    <article class="vehicle-card" data-category="${escapeHTML(v.category)}">
      <a class="vehicle-card-media" href="/vehicle.html?id=${encodeURIComponent(v.id)}" aria-label="View ${escapeHTML(v.brand)} ${escapeHTML(v.model)}">
        <img src="${escapeHTML(v.image)}" alt="${escapeHTML(v.brand + ' ' + v.model)}" loading="lazy">
        <div class="vehicle-card-badges">
          <span class="badge badge-gold">${escapeHTML(v.category)}</span>
          <span class="badge badge-status ${statusClass}">${statusLabel}</span>
        </div>
      </a>
      <div class="vehicle-card-body">
        <div class="vehicle-card-top">
          <div>
            <span class="vehicle-brand">${escapeHTML(v.brand)}</span>
            <h3 class="vehicle-name">${escapeHTML(v.model)}</h3>
          </div>
          <div class="vehicle-price">
            <span class="amount">${Number(v.price_mad).toLocaleString('en-US')}</span>
            <span class="per">MAD / day</span>
          </div>
        </div>
        <div class="vehicle-specs">
          <span>${icons.car}${escapeHTML(v.transmission)}</span>
          <span>${icons.fuel}${escapeHTML(v.fuel)}</span>
          <span>${icons.seat}${escapeHTML(String(v.seats))} Seats</span>
        </div>
        <div class="vehicle-card-actions">
          <a class="btn btn-outline btn-sm" href="/vehicle.html?id=${encodeURIComponent(v.id)}">View Details</a>
          <a class="btn btn-primary btn-sm" href="/vehicle.html?id=${encodeURIComponent(v.id)}#reserve">Reserve Now</a>
        </div>
      </div>
    </article>`;
  }

  /* -------------------- Homepage -------------------- */
  async function initHome() {
    const grid = $('#featuredVehicles');
    if (!grid) return;
    try {
      const vehicles = await getVehicles();
      const featured = vehicles.filter(v => v.featured).slice(0, 3);
      const list = featured.length ? featured : vehicles.slice(0, 3);
      grid.innerHTML = list.map(vehicleCardHTML).join('');
      // category counts
      $$('.category-card[data-category]').forEach(card => {
        const cat = card.getAttribute('data-category');
        const count = vehicles.filter(v => v.category === cat).length;
        const el = card.querySelector('[data-count]');
        if (el) el.textContent = count + (count === 1 ? ' Vehicle' : ' Vehicles');
      });
    } catch (e) {
      grid.innerHTML = '<div class="empty-state"><h3>Collection unavailable</h3><p>Please refresh the page or try again in a moment.</p></div>';
      console.error(e);
    }
  }

  /* -------------------- Booking search (home) -------------------- */
  function initBookingSearch() {
    const form = $('#bookingSearchForm');
    if (!form) return;
    const pickup = $('#searchPickup');
    const ret = $('#searchReturn');
    const t = todayStr();
    if (pickup) pickup.min = t;
    if (ret) ret.min = t;
    if (pickup && ret) {
      pickup.addEventListener('change', () => { ret.min = pickup.value || t; if (ret.value && ret.value < ret.min) ret.value = ret.min; });
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const loc = $('#searchLocation').value.trim();
      const pd = pickup.value;
      const pt = $('#searchPickupTime').value;
      const rd = ret.value;
      const rt = $('#searchReturnTime').value;
      const cat = $('#searchCategory').value;
      if (!loc || !pd || !rd) { toast('Please complete the pickup location and dates to search availability.', 'error'); return; }
      if (rd < pd) { toast('Return date must be after the pickup date.', 'error'); return; }
      const params = new URLSearchParams();
      if (cat) params.set('category', cat);
      if (loc) params.set('location', loc);
      if (pd) params.set('pickup', pd);
      if (pt) params.set('pickupTime', pt);
      if (rd) params.set('return', rd);
      if (rt) params.set('returnTime', rt);
      window.location.href = '/fleet.html' + (params.toString() ? '?' + params.toString() : '');
    });
  }

  /* -------------------- Fleet page -------------------- */
  async function initFleet() {
    const grid = $('#fleetGrid');
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category') || '';
    const qParam = params.get('q') || '';
    const locationParam = params.get('location') || '';
    const pickupParam = params.get('pickup') || '';
    const returnParam = params.get('return') || '';

    // Populate category filter
    const catWrap = $('#filterCategories');
    const categories = ['Luxury Sedans','Sports Cars','SUVs','Supercars','Electric Vehicles'];
    if (catWrap) {
      catWrap.innerHTML = categories.map(c => `
        <label class="filter-check">
          <input type="radio" name="category" value="${escapeHTML(c)}" ${c === catParam ? 'checked' : ''}>
          <span>${escapeHTML(c)}</span>
        </label>`).join('') + `
        <label class="filter-check">
          <input type="radio" name="category" value="" ${!catParam ? 'checked' : ''}>
          <span>All Categories</span>
        </label>`;
    }

    const searchInput = $('#filterSearch');
    const sortSelect = $('#fleetSort');
    const priceRange = $('#filterPrice');
    const priceValue = $('#filterPriceValue');
    const countEl = $('#fleetCount');
    const resetBtn = $('#filterReset');
    const chipsWrap = $('#fleetSearchSummary');

    if (searchInput && qParam) searchInput.value = qParam;
    if (priceRange && priceValue) {
      const updatePrice = () => { priceValue.textContent = Number(priceRange.value).toLocaleString('en-US') + ' MAD'; };
      priceRange.addEventListener('input', updatePrice); updatePrice();
    }

    // Search summary
    if (chipsWrap && (locationParam || pickupParam || returnParam)) {
      const parts = [];
      if (locationParam) parts.push(`<span>Pickup: <strong style="color:#d8d5cf">${escapeHTML(locationParam)}</strong></span>`);
      if (pickupParam) parts.push(`<span>From: <strong style="color:#d8d5cf">${escapeHTML(pickupParam)}</strong></span>`);
      if (returnParam) parts.push(`<span>To: <strong style="color:#d8d5cf">${escapeHTML(returnParam)}</strong></span>`);
      chipsWrap.innerHTML = `<div style="display:flex;gap:18px;flex-wrap:wrap;font-size:12px;color:#9f9c97;margin-bottom:20px;padding:14px 18px;border:1px solid rgba(198,161,91,0.18);background:rgba(198,161,91,0.04);">
        <span style="color:#C6A15B;letter-spacing:0.12em;text-transform:uppercase;font-size:10px;font-weight:700;">Your Search</span>${parts.join('')}</div>`;
    }

    let all = [];
    try {
      all = await getVehicles();
    } catch (e) {
      grid.innerHTML = '<div class="empty-state"><h3>Unable to load the fleet</h3><p>Please refresh the page.</p></div>';
      return;
    }

    function apply() {
      const q = (searchInput?.value || '').toLowerCase().trim();
      const cat = ($('input[name="category"]:checked', catWrap || document)?.value) || '';
      const maxPrice = priceRange ? Number(priceRange.value) : Infinity;
      const sort = sortSelect?.value || 'featured';
      let items = all.filter(v => {
        const matchQ = !q || (v.brand + ' ' + v.model + ' ' + v.category).toLowerCase().includes(q);
        const matchCat = !cat || v.category === cat;
        const matchPrice = v.price_mad <= maxPrice;
        return matchQ && matchCat && matchPrice;
      });
      if (sort === 'price-asc') items.sort((a,b)=>a.price_mad-b.price_mad);
      else if (sort === 'price-desc') items.sort((a,b)=>b.price_mad-a.price_mad);
      else if (sort === 'name') items.sort((a,b)=> (a.brand+a.model).localeCompare(b.brand+b.model));
      else items.sort((a,b)=> (b.featured===true) - (a.featured===true));

      if (countEl) countEl.innerHTML = `Showing <strong>${items.length}</strong> ${items.length === 1 ? 'vehicle' : 'vehicles'}`;
      if (!items.length) {
        grid.innerHTML = '<div class="empty-state"><h3>No vehicles match your criteria</h3><p>Try adjusting your filters or exploring another category.</p></div>';
        return;
      }
      grid.innerHTML = items.map(vehicleCardHTML).join('');
    }

    if (catWrap) catWrap.addEventListener('change', apply);
    if (searchInput) searchInput.addEventListener('input', debounce(apply, 250));
    if (sortSelect) sortSelect.addEventListener('change', apply);
    if (priceRange) priceRange.addEventListener('input', apply);
    if (resetBtn) resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (priceRange) { priceRange.value = priceRange.max; priceValue.textContent = Number(priceRange.max).toLocaleString('en-US') + ' MAD'; }
      if (sortSelect) sortSelect.value = 'featured';
      const allRadio = $('input[name="category"][value=""]', catWrap);
      if (allRadio) allRadio.checked = true;
      apply();
    });

    apply();
  }

  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
  /* -------------------- Vehicle detail -------------------- */
  async function initVehicleDetail() {
    const wrap = $('#vehicleDetail');
    if (!wrap) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) { wrap.innerHTML = detailError('No vehicle selected', 'Please return to the fleet and choose a vehicle.'); return; }

    let v;
    try { v = await getVehicle(id); }
    catch (e) { wrap.innerHTML = detailError('Vehicle not found', 'The vehicle you are looking for may have been removed.'); return; }

    document.title = `${v.brand} ${v.model} | AURA DRIVE`;
    const metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', `${v.brand} ${v.model} luxury car rental in Morocco. ${v.price_mad} MAD per day.`);

    const gallery = (v.gallery && v.gallery.length ? v.gallery : [v.image]).slice(0, 4);
    const specs = [
      ['Year', v.year], ['Engine', v.engine], ['Power', v.power],
      ['0-100 km/h', v.acceleration], ['Top Speed', v.top_speed], ['Drivetrain', v.drivetrain],
      ['Transmission', v.transmission], ['Fuel', v.fuel], ['Seats', v.seats], ['Color', v.color]
    ].filter(([,val]) => val !== undefined && val !== null && val !== '');

    wrap.innerHTML = `
      <div class="container">
        <div class="breadcrumb detail-breadcrumb" style="padding-top:120px; margin-bottom:10px;">
          <a href="/index.html">Home</a><span>/</span><a href="/fleet.html">Collection</a><span>/</span><span style="color:#d8d5cf">${escapeHTML(v.brand)} ${escapeHTML(v.model)}</span>
        </div>
        <div class="detail-layout" style="padding: 30px 0 20px;">
          <div class="detail-gallery">
            <div class="gallery-main">
              <img id="galleryMainImg" src="${escapeHTML(gallery[0])}" alt="${escapeHTML(v.brand + ' ' + v.model)}">
            </div>
            <div class="gallery-thumbs">
              ${gallery.map((img, i) => `
                <button class="gallery-thumb ${i===0?'active':''}" data-img="${escapeHTML(img)}" aria-label="View image ${i+1}">
                  <img src="${escapeHTML(img)}" alt="${escapeHTML(v.brand)} ${escapeHTML(v.model)} view ${i+1}" loading="lazy">
                </button>`).join('')}
            </div>
            <div style="margin-top:56px;">
              <p class="section-label"><span>About this vehicle</span></p>
              <h2 class="section-heading" style="font-size:clamp(1.8rem,3.5vw,2.8rem); margin-bottom:20px;">Crafted for the <em>exceptional.</em></h2>
              <p style="font-size:15px; line-height:2; color:#b9b6b0; max-width:760px;">${escapeHTML(v.description || '')}</p>
            </div>
            <div style="margin-top:48px;">
              <p class="section-label"><span>Specifications</span></p>
              <div class="specs-grid">
                ${specs.map(([k,val]) => `
                  <div class="spec-item">
                    <span class="spec-label">${escapeHTML(k)}</span>
                    <span class="spec-value">${escapeHTML(String(val))}</span>
                  </div>`).join('')}
              </div>
            </div>
            <div style="margin-top:40px; padding:28px 0; border-top:1px solid rgba(245,243,239,0.07);">
              <p class="section-label"><span>Rental conditions</span></p>
              <ul style="display:grid; grid-template-columns:1fr 1fr; gap:14px 32px; margin-top:8px;">
                ${['Minimum driver age: 25 years','Valid driving license (2+ years)','Security deposit required','Comprehensive insurance included','200 km/day included (flexible plans available)','24/7 roadside assistance','Free cancellation up to 48 hours','Delivery available across Morocco'].map(item => `
                  <li style="font-size:13px; color:#a8a5a0; display:flex; gap:12px; align-items:flex-start;">
                    <span style="width:4px;height:4px;background:#C6A15B;transform:rotate(45deg);flex-shrink:0;margin-top:8px;"></span>${item}
                  </li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="detail-sidebar" id="reserve">
            <div class="booking-card">
              <p class="detail-category">${escapeHTML(v.category)}</p>
              <h1 class="detail-title" style="font-size:32px; margin-bottom:10px;">${escapeHTML(v.brand)} ${escapeHTML(v.model)}</h1>
              <div class="detail-price" style="margin-bottom:24px; padding-bottom:20px;">
                <span class="amount">${Number(v.price_mad).toLocaleString('en-US')}</span>
                <span class="per">MAD / day</span>
              </div>
              <h3 style="font-size:18px; margin-bottom:6px;">Reserve this vehicle</h3>
              <p class="booking-card-sub">Complete your details and our team will confirm your reservation promptly.</p>

              <form id="reservationForm" novalidate>
                <input type="hidden" name="vehicle_id" value="${escapeHTML(v.id)}">
                <div class="form-group">
                  <label for="resName">Full Name *</label>
                  <input type="text" id="resName" name="name" required placeholder="Your full name">
                </div>
                <div class="form-group">
                  <label for="resEmail">Email Address *</label>
                  <input type="email" id="resEmail" name="email" required placeholder="you@example.com">
                </div>
                <div class="form-group">
                  <label for="resPhone">Phone Number</label>
                  <input type="tel" id="resPhone" name="phone" placeholder="+212 6 00 00 00 00">
                </div>
                <div class="form-group">
                  <label for="resLocation">Pickup Location *</label>
                  <select id="resLocation" name="pickup_location" required>
                    <option value="">Select a location</option>
                    <option value="Casablanca - Mohammed V Airport">Casablanca - Mohammed V Airport</option>
                    <option value="Casablanca - City Center">Casablanca - City Center</option>
                    <option value="Marrakech - Menara Airport">Marrakech - Menara Airport</option>
                    <option value="Marrakech - City Center">Marrakech - City Center</option>
                    <option value="Rabat - Salé Airport">Rabat - Salé Airport</option>
                    <option value="Tangier - Ibn Battouta Airport">Tangier - Ibn Battouta Airport</option>
                    <option value="Agadir - Al Massira Airport">Agadir - Al Massira Airport</option>
                  </select>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label for="resPickup">Pickup Date *</label>
                    <input type="date" id="resPickup" name="pickup_date" required>
                  </div>
                  <div class="form-group">
                    <label for="resPickupTime">Pickup Time</label>
                    <input type="time" id="resPickupTime" name="pickup_time" value="10:00">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label for="resReturn">Return Date *</label>
                    <input type="date" id="resReturn" name="return_date" required>
                  </div>
                  <div class="form-group">
                    <label for="resReturnTime">Return Time</label>
                    <input type="time" id="resReturnTime" name="return_time" value="10:00">
                  </div>
                </div>
                <div class="form-group">
                  <label for="resNotes">Special Requests</label>
                  <textarea id="resNotes" name="notes" placeholder="Flight number, delivery details, special requests..."></textarea>
                </div>

                <div class="booking-summary">
                  <div class="summary-row"><span>Daily rate</span><span>${fmtMAD(v.price_mad)}</span></div>
                  <div class="summary-row"><span>Duration</span><span id="summaryDays">—</span></div>
                  <div class="summary-row total"><span>Estimated total</span><span id="summaryTotal">—</span></div>
                </div>

                <button type="submit" class="btn btn-primary btn-block" id="reserveSubmit">Confirm Reservation Request</button>
                <p class="form-feedback" id="reserveFeedback" aria-live="polite"></p>
                <p class="booking-card-note">No payment is charged now. Our concierge team will confirm availability and finalize your booking.</p>
              </form>
            </div>
          </div>
        </div>
      </div>`;

    // Gallery behavior
    const mainImg = $('#galleryMainImg');
    $$('.gallery-thumb').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.gallery-thumb').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const src = btn.getAttribute('data-img');
        if (mainImg && src) { mainImg.style.opacity = '0.6'; mainImg.src = src; mainImg.onload = () => { mainImg.style.opacity = '1'; }; }
      });
    });

    // Prefill from search params
    const p = new URLSearchParams(window.location.search);
    const loc = p.get('location'); const pd = p.get('pickup'); const rd = p.get('return');
    const pt = p.get('pickupTime'); const rt = p.get('returnTime');
    if (loc) { const sel = $('#resLocation'); if (sel) sel.value = loc; }
    if (pd) $('#resPickup').value = pd;
    if (rd) $('#resReturn').value = rd;
    if (pt) $('#resPickupTime').value = pt;
    if (rt) $('#resReturnTime').value = rt;

    // Prefill user
    const user = getUser();
    if (user) {
      if ($('#resName') && !$('#resName').value) $('#resName').value = user.name || '';
      if ($('#resEmail') && !$('#resEmail').value) $('#resEmail').value = user.email || '';
      if ($('#resPhone') && !$('#resPhone').value) $('#resPhone').value = user.phone || '';
    }

    // Date mins
    const pickup = $('#resPickup');
    const ret = $('#resReturn');
    const t = todayStr();
    pickup.min = t; ret.min = t;
    const updateSummary = () => {
      const a = pickup.value ? new Date(pickup.value) : null;
      const b = ret.value ? new Date(ret.value) : null;
      const daysEl = $('#summaryDays');
      const totalEl = $('#summaryTotal');
      if (a && b && b >= a) {
        const days = Math.max(1, Math.ceil((b - a) / (1000*60*60*24)));
        daysEl.textContent = days + (days === 1 ? ' day' : ' days');
        totalEl.textContent = fmtMAD(days * v.price_mad);
      } else {
        daysEl.textContent = '—';
        totalEl.textContent = '—';
      }
    };
    pickup.addEventListener('change', () => { ret.min = pickup.value || t; if (ret.value && ret.value < ret.min) ret.value = ret.min; updateSummary(); });
    ret.addEventListener('change', updateSummary);
    updateSummary();

    // Submit reservation
    $('#reservationForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const feedback = $('#reserveFeedback');
      const btn = $('#reserveSubmit');
      const form = e.target;
      const payload = {
        vehicle_id: v.id,
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        pickup_location: form.pickup_location.value,
        pickup_date: form.pickup_date.value,
        pickup_time: form.pickup_time.value,
        return_date: form.return_date.value,
        return_time: form.return_time.value,
        notes: form.notes.value.trim(),
        user_id: getUser()?.id || null
      };
      if (!payload.name || !payload.email || !payload.pickup_location || !payload.pickup_date || !payload.return_date) {
        setFeedback(feedback, 'Please complete all required fields.', 'error'); return;
      }
      if (payload.return_date < payload.pickup_date) {
        setFeedback(feedback, 'Return date must be after the pickup date.', 'error'); return;
      }
      btn.disabled = true; btn.textContent = 'Submitting...'; setFeedback(feedback, '', '');
      try {
        const res = await api('/api/reservations', { method: 'POST', body: JSON.stringify(payload) });
        const ref = (res.data && res.data.id) ? res.data.id : '';
        form.reset();
        updateSummary();
        setFeedback(feedback, 'Your reservation request has been received. Our concierge team will contact you shortly to confirm availability.' + (ref ? ' Reference: ' + ref : ''), 'success');
        toast('Reservation request submitted successfully.', 'success');
      } catch (err) {
        setFeedback(feedback, err.message || 'Unable to submit your reservation. Please try again.', 'error');
        toast(err.message || 'Unable to submit reservation.', 'error');
      } finally {
        btn.disabled = false; btn.textContent = 'Confirm Reservation Request';
      }
    });

    // Similar vehicles
    loadSimilarVehicles(v);
  }

  function detailError(title, msg) {
    return `<div class="container" style="padding:160px 0 100px; text-align:center;">
      <p class="section-label" style="justify-content:center;"><span>Collection</span></p>
      <h1 class="section-heading" style="margin-bottom:16px;">${escapeHTML(title)}</h1>
      <p style="color:#9f9c97; margin-bottom:28px;">${escapeHTML(msg)}</p>
      <a href="/fleet.html" class="btn btn-primary">Browse the collection</a>
    </div>`;
  }

  async function loadSimilarVehicles(current) {
    const grid = $('#similarVehicles');
    if (!grid) return;
    try {
      const all = await getVehicles();
      const items = all.filter(v => v.id !== current.id && v.category === current.category).slice(0, 3);
      const fallback = items.length >= 2 ? items : all.filter(v => v.id !== current.id).slice(0, 3);
      grid.innerHTML = fallback.map(vehicleCardHTML).join('');
    } catch (e) { /* silent */ }
  }
  /* -------------------- Contact -------------------- */
  function initContact() {
    const form = $('#contactForm');
    if (!form) return;
    const feedback = $('#contactFeedback');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        subject: form.subject.value.trim(),
        message: form.message.value.trim()
      };
      if (!payload.name || !payload.email || !payload.message) {
        setFeedback(feedback, 'Please complete your name, email, and message.', 'error'); return;
      }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Sending...'; setFeedback(feedback, '', '');
      try {
        await api('/api/contact', { method: 'POST', body: JSON.stringify(payload) });
        form.reset();
        setFeedback(feedback, 'Thank you. Your message has been received — our team will respond shortly.', 'success');
        toast('Message sent successfully.', 'success');
      } catch (err) {
        setFeedback(feedback, err.message || 'Unable to send your message. Please try again.', 'error');
      } finally {
        btn.disabled = false; btn.textContent = 'Send Message';
      }
    });
  }

  /* -------------------- Newsletter -------------------- */
  function initNewsletter() {
    const form = $('#newsletterForm');
    if (!form) return;
    const feedback = $('#newsletterFeedback');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      if (!email) { setFeedback(feedback, 'Please enter your email address.', 'error'); return; }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await api('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) });
        form.reset();
        setFeedback(feedback, 'Thank you for subscribing to the AURA DRIVE private list.', 'success');
        toast('Subscription confirmed.', 'success');
      } catch (err) {
        setFeedback(feedback, err.message || 'Unable to subscribe right now.', 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* -------------------- Auth -------------------- */
  function initAuth() {
    const loginForm = $('#loginForm');
    const registerForm = $('#registerForm');

    if (loginForm) {
      // redirect if already logged in
      const existing = getUser();
      if (existing) { window.location.href = existing.role === 'admin' ? '/admin.html' : '/dashboard.html'; return; }

      const feedback = $('#loginFeedback');
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginForm.email.value.trim();
        const password = loginForm.password.value;
        if (!email || !password) { setFeedback(feedback, 'Please enter your email and password.', 'error'); return; }
        const btn = loginForm.querySelector('button[type="submit"]');
        btn.disabled = true; btn.textContent = 'Signing in...';
        try {
          const res = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
          setSession(res.data);
          toast('Welcome back to AURA DRIVE.', 'success');
          const next = new URLSearchParams(window.location.search).get('next');
          const role = res.data.user?.role;
          window.location.href = next || (role === 'admin' ? '/admin.html' : '/dashboard.html');
        } catch (err) {
          setFeedback(feedback, err.message || 'Unable to sign in.', 'error');
        } finally { btn.disabled = false; btn.textContent = 'Sign In'; }
      });
    }

    if (registerForm) {
      const existing = getUser();
      if (existing) { window.location.href = '/dashboard.html'; return; }
      const feedback = $('#registerFeedback');
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = registerForm.name.value.trim();
        const email = registerForm.email.value.trim();
        const phone = registerForm.phone.value.trim();
        const password = registerForm.password.value;
        const confirm = registerForm.confirmPassword.value;
        const terms = registerForm.terms?.checked;
        if (!name || !email || !password) { setFeedback(feedback, 'Please complete all required fields.', 'error'); return; }
        if (password.length < 6) { setFeedback(feedback, 'Password must be at least 6 characters.', 'error'); return; }
        if (password !== confirm) { setFeedback(feedback, 'Passwords do not match.', 'error'); return; }
        if (registerForm.terms && !terms) { setFeedback(feedback, 'Please accept the terms to continue.', 'error'); return; }
        const btn = registerForm.querySelector('button[type="submit"]');
        btn.disabled = true; btn.textContent = 'Creating account...';
        try {
          const res = await api('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, phone, password }) });
          setSession(res.data);
          toast('Your account has been created.', 'success');
          window.location.href = '/dashboard.html';
        } catch (err) {
          setFeedback(feedback, err.message || 'Unable to create your account.', 'error');
        } finally { btn.disabled = false; btn.textContent = 'Create Account'; }
      });
    }

    // password toggles
    $$('.password-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.getAttribute('data-target'));
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
      });
    });
  }
  /* -------------------- User Dashboard -------------------- */
  async function initDashboard() {
    const page = $('#dashboardPage');
    if (!page) return;
    const user = requireAuth('/login.html');
    if (!user) return;

    // Populate user info
    const nameEl = $('#dashUserName');
    const emailEl = $('#dashUserEmail');
    const avatarEl = $('#dashAvatar');
    const welcomeEl = $('#dashWelcomeName');
    if (nameEl) nameEl.textContent = user.name || 'Client';
    if (emailEl) emailEl.textContent = user.email || '';
    if (avatarEl) avatarEl.textContent = (user.name || 'A').trim().charAt(0).toUpperCase();
    if (welcomeEl) welcomeEl.textContent = (user.name || 'there').split(' ')[0];

    // Logout
    const logout = $('#logoutBtn');
    if (logout) logout.addEventListener('click', () => { clearSession(); window.location.href = '/index.html'; });

    // Panel switching
    const navBtns = $$('.dash-nav [data-panel]');
    const panels = $$('.dash-panel');
    function showPanel(name) {
      navBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-panel') === name));
      panels.forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));
      // refresh data when switching
      if (name === 'reservations' || name === 'overview') loadUserReservations(user);
      if (name === 'profile') loadProfile(user);
    }
    navBtns.forEach(btn => btn.addEventListener('click', () => showPanel(btn.getAttribute('data-panel'))));

    // handle hash
    const hash = window.location.hash.replace('#','');
    if (hash && $('#panel-' + hash)) showPanel(hash);
    else showPanel('overview');

    // initial load
    await loadUserReservations(user);
    loadProfile(user);
  }

  async function loadUserReservations(user) {
    const tbody = $('#reservationsTableBody');
    const empty = $('#reservationsEmpty');
    const statTotal = $('#statTotalBookings');
    const statActive = $('#statActiveBookings');
    const statLast = $('#statLastBooking');
    try {
      const res = await api('/api/reservations?email=' + encodeURIComponent(user.email));
      const items = res.data || [];
      const active = items.filter(r => ['pending','confirmed'].includes(r.status));

      if (statTotal) statTotal.textContent = items.length;
      if (statActive) statActive.textContent = active.length;
      if (statLast) statLast.textContent = items.length ? formatDate(items[0].created_at) : '—';

      if (tbody) {
        if (!items.length) {
          tbody.innerHTML = '';
          if (empty) empty.style.display = 'block';
        } else {
          if (empty) empty.style.display = 'none';
          tbody.innerHTML = items.map(r => reservationRow(r, false)).join('');
          bindReservationActions(tbody, items, false);
        }
      }
      // recent on overview
      const recentBody = $('#recentReservationsBody');
      const recentEmpty = $('#recentReservationsEmpty');
      if (recentBody) {
        const recent = items.slice(0, 4);
        if (!recent.length) { recentBody.innerHTML = ''; if (recentEmpty) recentEmpty.style.display = 'block'; }
        else {
          if (recentEmpty) recentEmpty.style.display = 'none';
          recentBody.innerHTML = recent.map(r => reservationRow(r, false)).join('');
          bindReservationActions(recentBody, items, false);
        }
      }
    } catch (e) {
      if (tbody) tbody.innerHTML = `<tr><td colspan="7" class="table-empty">Unable to load reservations.</td></tr>`;
    }
  }

  function reservationRow(r, isAdmin) {
    const v = r.vehicle || {};
    const vehicleName = v.brand ? `${escapeHTML(v.brand)} ${escapeHTML(v.model)}` : '<span style="color:#777">Vehicle</span>';
    const dates = `${formatDate(r.pickup_date)} → ${formatDate(r.return_date)}`;
    const total = r.total_mad ? fmtMAD(r.total_mad) : '—';
    const status = `<span class="status-pill ${escapeHTML(r.status||'pending')}">${escapeHTML(r.status||'pending')}</span>`;
    const actions = isAdmin
      ? `<select class="table-select" data-status-select="${escapeHTML(r.id)}">
            ${['pending','confirmed','completed','cancelled'].map(s => `<option value="${s}" ${r.status===s?'selected':''}>${s.charAt(0).toUpperCase()+s.slice(1)}</option>`).join('')}
         </select>`
      : `<button class="table-action" data-view-res="${escapeHTML(r.id)}">View</button>`;
    const customerCell = isAdmin ? `<td>${escapeHTML(r.name || '')}<br><span style="color:#7f7c77;font-size:11px;">${escapeHTML(r.email||'')}</span></td>` : '';
    return `<tr>
      <td class="cell-primary" style="font-size:12px;color:#b9b6b0;">#${escapeHTML((r.id||'').slice(-8).toUpperCase())}</td>
      ${customerCell}
      <td class="cell-primary">${vehicleName}</td>
      <td>${dates}</td>
      <td>${escapeHTML(r.pickup_location || '—')}</td>
      <td class="cell-gold">${total}</td>
      <td>${status}</td>
      <td>${actions}</td>
    </tr>`;
  }

  function bindReservationActions(container, items, isAdmin) {
    $$('[data-view-res]', container).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-view-res');
        const r = items.find(x => x.id === id);
        if (r) openReservationModal(r);
      });
    });
    $$('[data-status-select]', container).forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = sel.getAttribute('data-status-select');
        try {
          await api('/api/reservations/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify({ status: sel.value }) });
          toast('Reservation status updated.', 'success');
          // refresh admin view
          if (window.AURA_REFRESH_ADMIN) window.AURA_REFRESH_ADMIN();
        } catch (e) {
          toast(e.message || 'Unable to update status.', 'error');
        }
      });
    });
  }

  function formatDate(d) {
    if (!d) return '—';
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return d;
    return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function openReservationModal(r) {
    const modal = $('#reservationModal');
    if (!modal) return;
    const v = r.vehicle || {};
    $('#modalRef').textContent = '#' + (r.id || '').slice(-8).toUpperCase();
    $('#modalBody').innerHTML = `
      <div class="modal-field"><label>Vehicle</label><p>${escapeHTML((v.brand||'') + ' ' + (v.model||'')) || '—'}</p></div>
      <div class="modal-field"><label>Status</label><p><span class="status-pill ${escapeHTML(r.status||'pending')}">${escapeHTML(r.status||'pending')}</span></p></div>
      <div class="modal-field"><label>Client</label><p>${escapeHTML(r.name||'—')}</p></div>
      <div class="modal-field"><label>Email</label><p>${escapeHTML(r.email||'—')}</p></div>
      <div class="modal-field"><label>Phone</label><p>${escapeHTML(r.phone||'—')}</p></div>
      <div class="modal-field"><label>Pickup Location</label><p>${escapeHTML(r.pickup_location||'—')}</p></div>
      <div class="modal-divider"></div>
      <div class="modal-field"><label>Pickup</label><p>${formatDate(r.pickup_date)} ${escapeHTML(r.pickup_time||'')}</p></div>
      <div class="modal-field"><label>Return</label><p>${formatDate(r.return_date)} ${escapeHTML(r.return_time||'')}</p></div>
      <div class="modal-field"><label>Duration</label><p>${r.days ? r.days + (r.days===1?' day':' days') : '—'}</p></div>
      <div class="modal-field"><label>Estimated Total</label><p style="color:#D4B477;font-family:'Space Grotesk',sans-serif;font-size:20px;">${r.total_mad ? fmtMAD(r.total_mad) : '—'}</p></div>
      <div class="modal-field" style="grid-column:1/-1;"><label>Notes</label><p>${escapeHTML(r.notes||'No special requests.')}</p></div>
    `;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function initModal() {
    const modal = $('#reservationModal');
    if (!modal) return;
    const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
    $('.modal-close', modal)?.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  function loadProfile(user) {
    const form = $('#profileForm');
    if (!form) return;
    form.name.value = user.name || '';
    form.email.value = user.email || '';
    form.phone.value = user.phone || '';
    const feedback = $('#profileFeedback');
    form.onsubmit = (e) => {
      e.preventDefault();
      const session = getSession();
      if (!session) return;
      session.user.name = form.name.value.trim();
      session.user.phone = form.phone.value.trim();
      // email kept as-is (login identity) for demo
      setSession(session);
      setFeedback(feedback, 'Your profile details have been updated for this session.', 'success');
      toast('Profile updated.', 'success');
      // refresh displayed name
      const nameEl = $('#dashUserName');
      const avatarEl = $('#dashAvatar');
      const welcomeEl = $('#dashWelcomeName');
      if (nameEl) nameEl.textContent = session.user.name || 'Client';
      if (avatarEl) avatarEl.textContent = (session.user.name || 'A').trim().charAt(0).toUpperCase();
      if (welcomeEl) welcomeEl.textContent = (session.user.name || 'there').split(' ')[0];
      renderAuthNav();
    };
  }
  /* -------------------- Admin Dashboard -------------------- */
  async function initAdmin() {
    const page = $('#adminPage');
    if (!page) return;
    const user = requireAuth('/login.html');
    if (!user) return;
    if (user.role !== 'admin') {
      window.location.href = '/dashboard.html';
      return;
    }

    // user info
    const nameEl = $('#dashUserName');
    const emailEl = $('#dashUserEmail');
    const avatarEl = $('#dashAvatar');
    if (nameEl) nameEl.textContent = user.name || 'Admin';
    if (emailEl) emailEl.textContent = user.email || '';
    if (avatarEl) avatarEl.textContent = (user.name || 'A').trim().charAt(0).toUpperCase();

    $('#logoutBtn')?.addEventListener('click', () => { clearSession(); window.location.href = '/index.html'; });

    // panel switching
    const navBtns = $$('.dash-nav [data-panel]');
    const panels = $$('.dash-panel');
    function showPanel(name) {
      navBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-panel') === name));
      panels.forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));
      if (name === 'overview') loadAdminOverview();
      if (name === 'reservations') loadAdminReservations();
      if (name === 'vehicles') loadAdminVehicles();
      if (name === 'customers') loadAdminCustomers();
    }
    navBtns.forEach(btn => btn.addEventListener('click', () => showPanel(btn.getAttribute('data-panel'))));

    const hash = window.location.hash.replace('#','');
    showPanel(hash && $('#panel-' + hash) ? hash : 'overview');

    await loadAdminOverview();
    window.AURA_REFRESH_ADMIN = () => { loadAdminOverview(); loadAdminReservations(); };
  }

  async function loadAdminOverview() {
    try {
      const [statsRes, resRes] = await Promise.all([api('/api/stats'), api('/api/reservations')]);
      const s = statsRes.data || {};
      const reservations = resRes.data || [];
      setText('#adminStatVehicles', s.totalVehicles ?? '—');
      setText('#adminStatActive', s.activeReservations ?? '—');
      setText('#adminStatRevenue', (s.revenue != null) ? fmtMAD(s.revenue) : '—');
      setText('#adminStatCustomers', s.customers ?? '—');
      setText('#adminStatAvailable', (s.availableVehicles != null) ? s.availableVehicles + ' available now' : '');

      // recent table
      const tbody = $('#adminRecentReservations');
      const empty = $('#adminRecentEmpty');
      if (tbody) {
        const recent = reservations.slice(0, 6);
        if (!recent.length) { tbody.innerHTML = ''; if (empty) empty.style.display = 'block'; }
        else {
          if (empty) empty.style.display = 'none';
          tbody.innerHTML = recent.map(r => reservationRow(r, true)).join('');
          bindReservationActions(tbody, reservations, true);
        }
      }

      // revenue chart (simple bars)
      renderRevenueChart(reservations);
    } catch (e) { console.error(e); }
  }

  function setText(sel, val) { const el = $(sel); if (el) el.textContent = val; }

  function renderRevenueChart(reservations) {
    const wrap = $('#revenueChart');
    if (!wrap) return;
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'), label: d.toLocaleString('en-US',{month:'short'}), value: 0 });
    }
    reservations.forEach(r => {
      if (r.status === 'cancelled') return;
      const d = new Date(r.created_at || r.pickup_date);
      if (isNaN(d.getTime())) return;
      const key = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0');
      const m = months.find(x => x.key === key);
      if (m) m.value += Number(r.total_mad) || 0;
    });
    const max = Math.max(...months.map(m => m.value), 1);
    wrap.innerHTML = `
      <div style="display:flex; align-items:flex-end; gap:18px; height:220px; padding:10px 4px 0;">
        ${months.map(m => {
          const h = Math.max(6, Math.round((m.value / max) * 170));
          return `<div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:10px; min-width:0;">
            <span style="font-size:10px; color:#a8a5a0; white-space:nowrap;">${m.value ? (Math.round(m.value/1000)) + 'k' : '0'}</span>
            <div style="width:100%; max-width:46px; height:${h}px; background:linear-gradient(180deg,#D4B477,#8f7140); position:relative;">
              <div style="position:absolute; inset:0; background:linear-gradient(180deg,rgba(255,255,255,0.12),transparent);"></div>
            </div>
            <span style="font-size:10px; letter-spacing:0.08em; color:#7f7c77; text-transform:uppercase;">${m.label}</span>
          </div>`;
        }).join('')}
      </div>`;
  }

  async function loadAdminReservations() {
    const tbody = $('#adminReservationsBody');
    const empty = $('#adminReservationsEmpty');
    if (!tbody) return;
    try {
      const res = await api('/api/reservations');
      const items = res.data || [];
      if (!items.length) { tbody.innerHTML = ''; if (empty) empty.style.display = 'block'; return; }
      if (empty) empty.style.display = 'none';
      tbody.innerHTML = items.map(r => reservationRow(r, true)).join('');
      bindReservationActions(tbody, items, true);
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="8" class="table-empty">Unable to load reservations.</td></tr>`;
    }
  }

  async function loadAdminVehicles() {
    const tbody = $('#adminVehiclesBody');
    if (!tbody) return;
    try {
      const res = await api('/api/vehicles');
      const items = res.data || [];
      tbody.innerHTML = items.map(v => `
        <tr>
          <td>
            <div style="display:flex; align-items:center; gap:14px;">
              <img src="${escapeHTML(v.image)}" alt="" style="width:64px;height:44px;object-fit:cover;filter:saturate(0.3) brightness(0.85);border:1px solid rgba(245,243,239,0.08);">
              <div>
                <div class="cell-primary">${escapeHTML(v.brand)} ${escapeHTML(v.model)}</div>
                <div style="font-size:11px;color:#7f7c77;margin-top:4px;">${escapeHTML(String(v.year||''))}</div>
              </div>
            </div>
          </td>
          <td>${escapeHTML(v.category)}</td>
          <td class="cell-gold">${fmtMAD(v.price_mad)}</td>
          <td><span class="status-pill ${escapeHTML(v.status)}">${escapeHTML(v.status)}</span></td>
          <td>
            <button class="table-action" data-edit-vehicle="${escapeHTML(v.id)}">Edit</button>
            <button class="table-action" data-delete-vehicle="${escapeHTML(v.id)}" style="border-color:rgba(207,154,144,0.3);color:#cf9a90;">Delete</button>
          </td>
        </tr>`).join('') || `<tr><td colspan="5" class="table-empty">No vehicles found.</td></tr>`;

      // edit handlers
      $$('[data-edit-vehicle]', tbody).forEach(btn => {
        btn.addEventListener('click', () => {
          const v = items.find(x => x.id === btn.getAttribute('data-edit-vehicle'));
          if (v) openVehicleModal(v);
        });
      });
      $$('[data-delete-vehicle]', tbody).forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-delete-vehicle');
          const v = items.find(x => x.id === id);
          if (!confirm(`Delete ${v ? v.brand + ' ' + v.model : 'this vehicle'}? This action cannot be undone.`)) return;
          try {
            await api('/api/vehicles/' + encodeURIComponent(id), { method: 'DELETE' });
            toast('Vehicle deleted.', 'success');
            loadAdminVehicles(); loadAdminOverview();
          } catch (e) { toast(e.message || 'Unable to delete vehicle.', 'error'); }
        });
      });
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="5" class="table-empty">Unable to load vehicles.</td></tr>`;
    }
  }

  function openVehicleModal(vehicle = null) {
    const modal = $('#vehicleModal');
    if (!modal) return;
    const form = $('#vehicleForm');
    const title = $('#vehicleModalTitle');
    title.textContent = vehicle ? 'Edit Vehicle' : 'Add New Vehicle';
    form.reset();
    form.vehicle_id.value = vehicle?.id || '';
    form.brand.value = vehicle?.brand || '';
    form.model.value = vehicle?.model || '';
    form.category.value = vehicle?.category || 'Luxury Sedans';
    form.price_mad.value = vehicle?.price_mad || '';
    form.transmission.value = vehicle?.transmission || 'Automatic';
    form.fuel.value = vehicle?.fuel || 'Petrol';
    form.seats.value = vehicle?.seats || 4;
    form.year.value = vehicle?.year || new Date().getFullYear();
    form.status.value = vehicle?.status || 'available';
    form.image.value = vehicle?.image || '';
    form.description.value = vehicle?.description || '';
    form.featured.checked = !!vehicle?.featured;
    setFeedback($('#vehicleFormFeedback'), '', '');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function initVehicleModal() {
    const modal = $('#vehicleModal');
    if (!modal) return;
    const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
    $('#vehicleModalClose')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    $('#addVehicleBtn')?.addEventListener('click', () => openVehicleModal(null));

    const form = $('#vehicleForm');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const feedback = $('#vehicleFormFeedback');
      const id = form.vehicle_id.value.trim();
      const payload = {
        brand: form.brand.value.trim(),
        model: form.model.value.trim(),
        category: form.category.value,
        price_mad: Number(form.price_mad.value),
        transmission: form.transmission.value,
        fuel: form.fuel.value,
        seats: Number(form.seats.value),
        year: Number(form.year.value),
        status: form.status.value,
        image: form.image.value.trim(),
        description: form.description.value.trim(),
        featured: form.featured.checked
      };
      if (!payload.brand || !payload.model || !payload.price_mad) {
        setFeedback(feedback, 'Brand, model and daily price are required.', 'error'); return;
      }
      if (!payload.image) payload.image = 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1600&auto=format&fit=crop';
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        if (id) await api('/api/vehicles/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(payload) });
        else await api('/api/vehicles', { method: 'POST', body: JSON.stringify(payload) });
        toast(id ? 'Vehicle updated.' : 'Vehicle added.', 'success');
        close();
        loadAdminVehicles(); loadAdminOverview();
      } catch (err) {
        setFeedback(feedback, err.message || 'Unable to save vehicle.', 'error');
      } finally { btn.disabled = false; btn.textContent = 'Save Vehicle'; }
    });
  }

  async function loadAdminCustomers() {
    const tbody = $('#adminCustomersBody');
    if (!tbody) return;
    try {
      const res = await api('/api/customers');
      const items = res.data || [];
      tbody.innerHTML = items.map(u => `
        <tr>
          <td class="cell-primary">${escapeHTML(u.name || '—')}</td>
          <td>${escapeHTML(u.email || '—')}</td>
          <td>${escapeHTML(u.phone || '—')}</td>
          <td><span class="status-pill ${u.role==='admin'?'confirmed':'available'}">${escapeHTML(u.role||'customer')}</span></td>
          <td>${formatDate(u.created_at)}</td>
        </tr>`).join('') || `<tr><td colspan="5" class="table-empty">No customers found.</td></tr>`;
    } catch (e) {
      tbody.innerHTML = `<tr><td colspan="5" class="table-empty">Unable to load customers.</td></tr>`;
    }
  }
  /* -------------------- Reveal on scroll -------------------- */
  function initReveal() {
    document.documentElement.classList.add('js');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = new WeakSet();
    let obs = null;
    const markVisible = (el) => el.classList.add('is-visible');
    if (!reduce) {
      obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    const register = (el) => {
      if (!el || seen.has(el) || !el.classList || !el.classList.contains('reveal')) return;
      seen.add(el);
      if (reduce || !obs) { markVisible(el); return; }
      obs.observe(el);
    };
    const scan = () => {
      $('.vehicles-grid, .categories-grid, .services-grid, .steps-grid, .testimonials-grid, .why-grid, .values-grid, .stat-cards, .footer-grid, .specs-grid, .about-stats, .gallery-thumbs').forEach(group => {
        Array.from(group.children).forEach((child, i) => {
          if (!child.classList.contains('reveal')) {
            child.classList.add('reveal');
            child.style.setProperty('--reveal-delay', Math.min(i * 70, 420) + 'ms');
          }
        });
      });
      $('.section-header, .page-hero-content > *, .hero-content > *, .booking-panel, .trust-strip-inner > *, .gallery-main, .booking-card, .contact-form-card, .map-placeholder, .dash-sidebar, .panel-card').forEach(el => {
        if (!el.classList.contains('reveal') && !el.closest('.no-reveal')) el.classList.add('reveal');
      });
      $('.reveal').forEach(register);
    };
    scan();
    // Catch async-rendered content (fleet cards, vehicle detail, dashboards, etc.)
    const mo = new MutationObserver(() => { scan(); });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* -------------------- Page transitions -------------------- */
  function initPageTransitions() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let veil = $('.page-veil');
    if (!veil) { veil = document.createElement('div'); veil.className = 'page-veil'; veil.setAttribute('aria-hidden','true'); document.body.appendChild(veil); }
    const show = () => { document.body.classList.add('page-ready'); document.body.classList.remove('page-leaving'); veil.classList.remove('active'); };
    const leave = (href) => {
      if (reduce) { window.location.href = href; return; }
      document.body.classList.add('page-leaving');
      veil.classList.add('active');
      setTimeout(() => { window.location.href = href; }, 320);
    };
    requestAnimationFrame(show);
    const isInternal = (a) => {
      if (!a) return false;
      if (a.hasAttribute('download') || a.getAttribute('target') === '_blank') return false;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return false;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return false;
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return false;
      return true;
    };
    document.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target.closest('a[href]');
      if (!isInternal(a)) return;
      const href = a.href;
      e.preventDefault();
      leave(href);
    });
    window.addEventListener('pageshow', (e) => { show(); if (e.persisted) { veil.classList.remove('active'); } });
  }

  /* -------------------- Init -------------------- */
  function init() {
    initPageTransitions();
    initHeader();
    initFooter();
    initSmoothAnchors();
    initModal();
    initVehicleModal();

    initHome();
    initBookingSearch();
    initFleet();
    initVehicleDetail();
    initContact();
    initNewsletter();
    initAuth();
    initDashboard();
    initAdmin();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { toast, fmtMAD, getUser };
})();




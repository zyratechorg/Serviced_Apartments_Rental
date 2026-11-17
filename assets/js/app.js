/**
 * StayNest Public Pages Interactive Controller (jQuery + ES6)
 * Handles:
 * - Apartment Detail Modal + 8-step Demo Booking Flow
 * - Apartments Page Search & 7-Axis Filtering (Price, Type, Bedrooms, Capacity, Amenities, Location, Stay Duration)
 * - Home 2 Quick Apartment Search redirect
 * - Services Page Service Request Modal (saves to demo localStorage)
 * - Contact Page AJAX-style Form Validation & Submission
 * - Newsletter Subscription Demo
 * - Login & Register Demo Authentication
 */

(function (window, document, $) {
  'use strict';

  const DATA = window.StayNestData;

  function calcNights(checkIn, checkOut) {
    if (!checkIn || !checkOut) return 0;
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    if (isNaN(d1) || isNaN(d2)) return 0;
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff;
  }

  function formatMoney(n) {
    return DATA ? DATA.formatCurrency(n) : '$' + n;
  }

  // Simulated AJAX request helper (resolves demo JSON cleanly)
  function simulateAjaxDemo(payload) {
    return new Promise((resolve) => {
      window.setTimeout(() => {
        resolve({ ok: true, demo: true, timestamp: new Date().toISOString(), payload });
      }, 650);
    });
  }

  // Render Apartment Card HTML (Consistent equal-size card structure)
  function renderApartmentCardHtml(apt, options) {
    const showWeeklyMonthly = options && options.showExtended;
    const amenitiesHtml = apt.amenities
      .slice(0, 3)
      .map((a) => `<span class="sn-amenity-tag">${a}</span>`)
      .join('');

    const extendedRates = showWeeklyMonthly
      ? `<div class="small text-muted mt-1">Weekly: ${formatMoney(apt.weeklyPrice)} · Monthly: ${formatMoney(apt.monthlyPrice)} (Demo)</div>`
      : '';

    return `
      <article class="sn-card" data-aos="fade-up">
        <div class="sn-card-media">
          <img src="${apt.image}" alt="${apt.name} in ${apt.city}" loading="lazy">
        </div>
        <div class="sn-card-body">
          <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
            <span class="sn-badge sn-badge-gold">${apt.category}</span>
            <span class="small text-muted">${apt.city} · ${apt.neighborhood}</span>
          </div>
          <h3 class="sn-h3 mb-1">${apt.name}</h3>
          <div class="sn-apt-specs">
            <span><i data-lucide="bed-double" style="width:15px;height:15px;"></i> ${apt.bedroomLabel}</span>
            <span><i data-lucide="bath" style="width:15px;height:15px;"></i> ${apt.bathrooms} Bath</span>
            <span><i data-lucide="users" style="width:15px;height:15px;"></i> Up to ${apt.capacity} Guests</span>
          </div>
          <div class="sn-amenity-tags">${amenitiesHtml}</div>
          <div class="sn-card-footer-actions">
            <div>
              <span class="fw-bold fs-5">${formatMoney(apt.nightlyPrice)}</span>
              <span class="small text-muted">/ night (Demo)</span>
              ${extendedRates}
            </div>
            <div class="d-flex gap-2 flex-wrap">
              <button type="button" class="sn-btn sn-btn-outline py-2 px-3 sn-view-apt-btn" data-apt-id="${apt.id}">
                View Details
              </button>
              ${
                showWeeklyMonthly
                  ? `<button type="button" class="sn-btn sn-btn-primary py-2 px-3 sn-book-apt-btn" data-apt-id="${apt.id}">Check Availability</button>`
                  : ''
              }
            </div>
          </div>
        </div>
      </article>
    `;
  }

  // Open Apartment Detail + Booking Flow Modal
  function openApartmentModal(aptId, openBookingTab) {
    if (!DATA) return;
    const apt = DATA.APARTMENTS.find((a) => a.id === aptId) || DATA.APARTMENTS[0];
    const modalEl = document.getElementById('snApartmentModal');
    if (!modalEl || typeof window.bootstrap === 'undefined') {
      window.location.href = `apartments.html?apt=${encodeURIComponent(apt.id)}`;
      return;
    }

    document.getElementById('snAptModalTitle').textContent = apt.name;
    document.getElementById('snAptModalLoc').textContent = `${apt.city} — ${apt.neighborhood}`;
    document.getElementById('snAptModalDesc').textContent = apt.description;
    document.getElementById('snAptModalSpecs').textContent = `${apt.bedroomLabel} · ${apt.bathrooms} Bath · Up to ${apt.capacity} Guests · ${apt.areaSqm} m²`;
    document.getElementById('snAptModalFloor').textContent = apt.floorPlan;
    document.getElementById('snAptModalRules').textContent = apt.houseRules;
    document.getElementById('snAptModalCheck').textContent = apt.checkInOut;
    document.getElementById('snAptModalRates').textContent = `${formatMoney(apt.nightlyPrice)} / night · ${formatMoney(apt.weeklyPrice)} / week · ${formatMoney(apt.monthlyPrice)} / month (Illustrative Demo Pricing)`;

    const amenitiesWrap = document.getElementById('snAptModalAmenities');
    amenitiesWrap.innerHTML = apt.amenities.map((a) => `<span class="sn-badge">${a}</span>`).join('');

    const galleryWrap = document.getElementById('snAptModalGallery');
    galleryWrap.innerHTML = apt.gallery
      .map(
        (src, idx) => `
      <div class="col-6 col-md-3">
        <div class="sn-gallery-card" style="aspect-ratio:4/3;">
          <img src="${src}" alt="${apt.name} view ${idx + 1}" loading="lazy">
        </div>
      </div>`
      )
      .join('');

    // Prepare booking form inside modal
    const form = document.getElementById('snModalBookingForm');
    if (form) {
      form.dataset.aptId = apt.id;
      const guestSelect = document.getElementById('snBookGuests');
      if (guestSelect) {
        guestSelect.innerHTML = '';
        for (let g = 1; g <= apt.capacity; g++) {
          const opt = document.createElement('option');
          opt.value = g;
          opt.textContent = `${g} ${g === 1 ? 'Guest' : 'Guests'}`;
          guestSelect.appendChild(opt);
        }
      }
      const today = new Date();
      const dIn = new Date(today.getTime() + 7 * 86400000).toISOString().split('T')[0];
      const dOut = new Date(today.getTime() + 12 * 86400000).toISOString().split('T')[0];
      const inEl = document.getElementById('snBookCheckIn');
      const outEl = document.getElementById('snBookCheckOut');
      if (inEl && !inEl.value) inEl.value = dIn;
      if (outEl && !outEl.value) outEl.value = dOut;
      updateModalPricingSummary(apt);
    }

    const feedback = document.getElementById('snModalBookingFeedback');
    if (feedback) feedback.innerHTML = '';

    const bookingPane = document.getElementById('snModalBookingPane');
    const detailPane = document.getElementById('snModalDetailPane');
    if (bookingPane && detailPane) {
      if (openBookingTab) {
        bookingPane.classList.remove('d-none');
        detailPane.classList.add('d-none');
      } else {
        bookingPane.classList.add('d-none');
        detailPane.classList.remove('d-none');
      }
    }

    const bsModal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    bsModal.show();
    if (window.lucide) window.lucide.createIcons();
  }

  function updateModalPricingSummary(apt) {
    const inEl = document.getElementById('snBookCheckIn');
    const outEl = document.getElementById('snBookCheckOut');
    const summaryEl = document.getElementById('snModalPriceSummary');
    if (!inEl || !outEl || !summaryEl || !apt) return;

    const nights = calcNights(inEl.value, outEl.value);
    if (nights <= 0) {
      summaryEl.innerHTML = '<span class="text-danger small">Select a check-out date after check-in to estimate stay pricing.</span>';
      return;
    }
    const subtotal = nights * apt.nightlyPrice;
    const cleaning = 85;
    const total = subtotal + cleaning;
    summaryEl.innerHTML = `
      <div class="d-flex justify-content-between small mb-1">
        <span>${nights} Nights × ${formatMoney(apt.nightlyPrice)}</span>
        <span>${formatMoney(subtotal)}</span>
      </div>
      <div class="d-flex justify-content-between small mb-1">
        <span>Illustrative Preparation Fee</span>
        <span>${formatMoney(cleaning)}</span>
      </div>
      <div class="d-flex justify-content-between fw-bold pt-2 border-top">
        <span>Estimated Demo Total</span>
        <span>${formatMoney(total)}</span>
      </div>
      <div class="small text-muted mt-1">Illustrative request only — no real payment or live inventory lock.</div>
    `;
  }

  // Initialize Apartment Detail Modal interactions
  function initApartmentInteractions() {
    $(document).on('click', '.sn-view-apt-btn', function () {
      openApartmentModal($(this).data('apt-id'), false);
    });

    $(document).on('click', '.sn-book-apt-btn', function () {
      openApartmentModal($(this).data('apt-id'), true);
    });

    $(document).on('click', '#snSwitchToBookingBtn', function () {
      $('#snModalDetailPane').addClass('d-none');
      $('#snModalBookingPane').removeClass('d-none');
    });

    $(document).on('click', '#snBackToDetailsBtn', function () {
      $('#snModalBookingPane').addClass('d-none');
      $('#snModalDetailPane').removeClass('d-none');
    });

    $(document).on('change', '#snBookCheckIn, #snBookCheckOut', function () {
      const form = document.getElementById('snModalBookingForm');
      if (!form || !DATA) return;
      const apt = DATA.APARTMENTS.find((a) => a.id === form.dataset.aptId);
      updateModalPricingSummary(apt);
    });

    $(document).on('submit', '#snModalBookingForm', async function (e) {
      e.preventDefault();
      if (!DATA) return;
      const aptId = this.dataset.aptId;
      const apt = DATA.APARTMENTS.find((a) => a.id === aptId);
      const checkIn = $('#snBookCheckIn').val();
      const checkOut = $('#snBookCheckOut').val();
      const guests = parseInt($('#snBookGuests').val(), 10) || 1;
      const guestName = $('#snBookGuestName').val().trim();
      const guestEmail = $('#snBookGuestEmail').val().trim();
      const feedback = $('#snModalBookingFeedback');

      const nights = calcNights(checkIn, checkOut);
      if (nights <= 0) {
        feedback.html('<div class="alert alert-danger py-2 small">Check-out date must be at least 1 night after check-in.</div>');
        return;
      }
      if (!guestName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
        feedback.html('<div class="alert alert-danger py-2 small">Please enter your full name and a valid email address.</div>');
        return;
      }

      const btn = $('#snModalBookingSubmit');
      btn.prop('disabled', true).text('Submitting Demo Request...');

      const estTotal = nights * apt.nightlyPrice + 85;
      await simulateAjaxDemo({ aptId, checkIn, checkOut, guests, guestName, guestEmail });

      const ref = 'SN-DEMO-' + Math.floor(1000 + Math.random() * 9000);
      const reservations = DATA.getReservations();
      reservations.unshift({
        id: ref,
        apartmentId: apt.id,
        apartmentName: apt.name,
        location: `${apt.city} · ${apt.neighborhood}`,
        checkIn,
        checkOut,
        guests,
        amount: estTotal,
        status: 'Pending (demo)',
        notes: `Demo request by ${guestName} (${guestEmail})`
      });
      DATA.saveReservations(reservations);

      const notifs = DATA.getNotifications();
      notifs.unshift({
        id: 'NOTIF-' + Date.now(),
        category: 'Booking Updates',
        title: `Demo Booking Request Submitted (${ref})`,
        message: `${apt.name} in ${apt.city} (${checkIn} to ${checkOut}) recorded in demo portal.`,
        date: 'Just now',
        read: false
      });
      DATA.saveNotifications(notifs);

      btn.prop('disabled', false).text('Submit Demo Booking Request');
      feedback.html(`
        <div class="alert alert-success py-3 small mb-0">
          <strong>Demo Booking Reference: ${ref}</strong><br>
          Your illustrative booking request for <strong>${apt.name}</strong> (${nights} nights, ${formatMoney(estTotal)}) has been saved locally.
          No real reservation or payment was processed.
          <div class="mt-2"><a href="dashboard.html" class="fw-semibold text-decoration-underline">View in Guest Dashboard →</a></div>
        </div>
      `);
    });
  }

  // Home 1 Featured Apartments Grid
  function initHome1Featured() {
    const grid = document.getElementById('snHome1FeaturedGrid');
    if (!grid || !DATA) return;
    grid.innerHTML = DATA.APARTMENTS.map((apt) => renderApartmentCardHtml(apt, { showExtended: false })).join('');
    if (window.lucide) window.lucide.createIcons();
  }

  // Home 2 Quick Search Form Redirect
  function initHome2QuickSearch() {
    const form = document.getElementById('snHome2SearchForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      const dest = $('#h2Dest').val();
      const type = $('#h2Type').val();
      const guests = $('#h2Guests').val();
      const checkIn = $('#h2CheckIn').val();
      const checkOut = $('#h2CheckOut').val();
      if (dest) params.set('city', dest);
      if (type) params.set('type', type);
      if (guests) params.set('guests', guests);
      if (checkIn) params.set('in', checkIn);
      if (checkOut) params.set('out', checkOut);
      window.location.href = 'apartments.html?' + params.toString();
    });
  }

  // Apartments Discovery Page Filters & Search
  function initApartmentsPage() {
    const grid = document.getElementById('snApartmentsListingGrid');
    if (!grid || !DATA) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('city')) $('#filterLocation').val(params.get('city'));
    if (params.get('type')) $('#filterType').val(params.get('type'));
    if (params.get('guests')) $('#filterCapacity').val(params.get('guests'));
    if (params.get('in')) $('#searchCheckIn').val(params.get('in'));
    if (params.get('out')) $('#searchCheckOut').val(params.get('out'));

    function applyFilters() {
      const city = $('#filterLocation').val() || '';
      const type = $('#filterType').val() || '';
      const maxPrice = parseInt($('#filterMaxPrice').val(), 10) || 1000;
      const minBeds = $('#filterBedrooms').val();
      const minCap = parseInt($('#filterCapacity').val(), 10) || 1;
      const amenity = $('#filterAmenity').val() || '';
      const duration = $('#filterDuration').val() || '';
      const query = ($('#searchQuery').val() || '').trim().toLowerCase();

      $('#filterPriceValue').text(formatMoney(maxPrice) + '/night');

      const filtered = DATA.APARTMENTS.filter((apt) => {
        if (city && apt.city !== city) return false;
        if (type && apt.category !== type) return false;
        if (apt.nightlyPrice > maxPrice) return false;
        if (minBeds !== '' && apt.bedrooms < parseInt(minBeds, 10)) return false;
        if (apt.capacity < minCap) return false;
        if (amenity && !apt.amenities.includes(amenity)) return false;
        if (duration && !apt.stayDurations.includes(duration)) return false;
        if (query) {
          const hay = `${apt.name} ${apt.city} ${apt.neighborhood} ${apt.category}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      $('#snResultCount').text(`${filtered.length} ${filtered.length === 1 ? 'Residence' : 'Residences'} Shown (Demo Catalog)`);

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="col-12 text-center py-5">
            <p class="sn-lead mx-auto mb-3">No demo apartments matched your selected criteria.</p>
            <button type="button" id="snResetFiltersInline" class="sn-btn sn-btn-outline">Reset All Filters</button>
          </div>`;
        return;
      }

      grid.innerHTML = filtered.map((apt) => renderApartmentCardHtml(apt, { showExtended: true })).join('');
      if (window.lucide) window.lucide.createIcons();
    }

    // Category tabs
    $(document).on('click', '[data-apt-cat-btn]', function () {
      $('[data-apt-cat-btn]').removeClass('sn-btn-primary').addClass('sn-btn-outline');
      $(this).removeClass('sn-btn-outline').addClass('sn-btn-primary');
      $('#filterType').val($(this).data('apt-cat-btn'));
      applyFilters();
    });

    $('#filterLocation, #filterType, #filterMaxPrice, #filterBedrooms, #filterCapacity, #filterAmenity, #filterDuration').on('input change', applyFilters);
    $('#snAptSearchForm').on('submit', (e) => {
      e.preventDefault();
      applyFilters();
    });

    $(document).on('click', '#snResetFiltersBtn, #snResetFiltersInline', () => {
      $('#filterLocation, #filterType, #filterBedrooms, #filterAmenity, #filterDuration, #searchQuery').val('');
      $('#filterCapacity').val('1');
      $('#filterMaxPrice').val('700');
      $('[data-apt-cat-btn]').removeClass('sn-btn-primary').addClass('sn-btn-outline');
      $('[data-apt-cat-btn=""]').removeClass('sn-btn-outline').addClass('sn-btn-primary');
      applyFilters();
    });

    applyFilters();

    if (params.get('apt')) {
      openApartmentModal(params.get('apt'), false);
    }
  }

  // Services Page Modal Request
  function initServicesPage() {
    const grid = document.getElementById('snServicesGrid');
    if (!grid || !DATA) return;

    grid.innerHTML = DATA.SERVICES.map(
      (s) => `
      <article class="sn-card" data-aos="fade-up">
        <div class="sn-card-media">
          <img src="${s.image}" alt="${s.title}" loading="lazy">
        </div>
        <div class="sn-card-body">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="sn-badge sn-badge-gold">${s.category}</span>
            <i data-lucide="${s.icon}" style="width:18px;height:18px;color:var(--sn-gold);"></i>
          </div>
          <h3 class="sn-h3 mb-2">${s.title}</h3>
          <p class="text-secondary small mb-3">${s.description}</p>
          <p class="small text-muted mb-0"><i data-lucide="clock" style="width:14px;height:14px;" class="me-1"></i>${s.availability}</p>
          <div class="sn-card-footer-actions">
            <button type="button" class="sn-btn sn-btn-primary w-100 sn-req-service-btn" data-service="${s.title}">
              Request Service (Demo)
            </button>
          </div>
        </div>
      </article>`
    ).join('');

    if (window.lucide) window.lucide.createIcons();

    $(document).on('click', '.sn-req-service-btn', function () {
      const srv = $(this).data('service') || 'Housekeeping';
      $('#snServiceTypeSelect').val(srv);
      $('#snServiceModalFeedback').empty();
      const modalEl = document.getElementById('snServiceRequestModal');
      if (modalEl && window.bootstrap) {
        window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });

    $('#snPublicServiceForm').on('submit', async function (e) {
      e.preventDefault();
      const serviceType = $('#snServiceTypeSelect').val();
      const prefDate = $('#snServiceDate').val();
      const prefTime = $('#snServiceTime').val();
      const notes = $('#snServiceNotes').val().trim();
      const fb = $('#snServiceModalFeedback');

      if (!prefDate || !prefTime) {
        fb.html('<div class="alert alert-danger py-2 small">Please select a preferred date and time.</div>');
        return;
      }

      await simulateAjaxDemo({ serviceType, prefDate, prefTime, notes });

      const list = DATA.getServices();
      const id = 'SRV-DEMO-' + Math.floor(400 + Math.random() * 599);
      list.unshift({
        id,
        reservationId: 'SN-DEMO-8421',
        serviceType,
        preferredDate: prefDate,
        preferredTime: prefTime,
        notes: notes || 'Submitted from public Services page (demo)',
        status: 'Submitted'
      });
      DATA.saveServices(list);

      fb.html(`<div class="alert alert-success py-2 small mb-0">Demo request <strong>${id}</strong> submitted for ${serviceType}. Track status in your <a href="dashboard.html" class="fw-semibold text-decoration-underline">Guest Dashboard</a>.</div>`);
      this.reset();
    });
  }

  // Contact Page AJAX-Style Form Validation
  function initContactPage() {
    const form = $('#snContactForm');
    if (!form.length) return;

    form.on('submit', async function (e) {
      e.preventDefault();
      const name = $('#ctName').val().trim();
      const email = $('#ctEmail').val().trim();
      const phone = $('#ctPhone').val().trim();
      const checkIn = $('#ctIn').val();
      const checkOut = $('#ctOut').val();
      const message = $('#ctMessage').val().trim();
      const fb = $('#snContactFeedback');

      if (name.length < 2) {
        fb.html('<div class="alert alert-danger py-2 small">Please enter your full name.</div>');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fb.html('<div class="alert alert-danger py-2 small">Please enter a valid email address.</div>');
        return;
      }
      if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
        fb.html('<div class="alert alert-danger py-2 small">Please enter a valid phone number.</div>');
        return;
      }
      if (checkIn && checkOut && calcNights(checkIn, checkOut) <= 0) {
        fb.html('<div class="alert alert-danger py-2 small">Check-out date must be after check-in date.</div>');
        return;
      }
      if (message.length < 10) {
        fb.html('<div class="alert alert-danger py-2 small">Please provide a short enquiry message (at least 10 characters).</div>');
        return;
      }

      const btn = $('#ctSubmitBtn');
      btn.prop('disabled', true).html('Sending Demo Enquiry...');
      fb.empty();

      await simulateAjaxDemo({ name, email, phone, checkIn, checkOut, message });

      if (DATA) {
        const list = DATA.getEnquiries();
        list.unshift({ id: 'ENQ-DEMO-' + Date.now(), name, email, phone, message, date: new Date().toISOString() });
        DATA.saveEnquiries(list);
      }

      btn.prop('disabled', false).html('Send Enquiry');
      fb.html('<div class="alert alert-success py-3 small"><strong>Thank you (Demo Confirmation):</strong> Your sample enquiry has been recorded locally. A property coordinator would respond within 24 hours in production.</div>');
      this.reset();
    });
  }

  // FAQ Accordions
  function initAccordions() {
    $(document).on('click', '.sn-faq-btn', function () {
      const item = $(this).closest('.sn-faq-item');
      item.toggleClass('is-open');
    });
  }

  // Newsletter Demo Handler
  function initNewsletter() {
    $(document).on('submit', '.sn-newsletter-form', async function (e) {
      e.preventDefault();
      const input = $(this).find('input[type="email"]');
      const msg = $(this).find('.sn-newsletter-msg').length
        ? $(this).find('.sn-newsletter-msg')
        : $(this).next('.sn-newsletter-msg');
      const val = (input.val() || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg.html('<span class="text-warning small">Please enter a valid email address.</span>');
        return;
      }
      await simulateAjaxDemo({ newsletterEmail: val });
      msg.html('<span style="color:var(--sn-gold);" class="small">Subscribed in demo mode. Thank you!</span>');
      input.val('');
    });
  }

  // Demo Login & Register Pages
  function initAuthPages() {
    $(document).on('click', '[data-toggle-pw]', function () {
      const target = $($(this).data('toggle-pw'));
      if (!target.length) return;
      const isPw = target.attr('type') === 'password';
      target.attr('type', isPw ? 'text' : 'password');
      $(this).html(`<i data-lucide="${isPw ? 'eye-off' : 'eye'}" style="width:16px;height:16px;"></i>`);
      if (window.lucide) window.lucide.createIcons();
    });

    $(document).on('click', '.sn-social-btn', function (e) {
      e.preventDefault();
      const provider = $(this).find('span').text().trim() || 'Social';
      const fb = $('#snLoginFeedback, #snRegisterFeedback');
      fb.html(`<div class="alert alert-info py-2 small mb-2"><strong>${provider} Authentication (Demo):</strong> Simulated single sign-on. You may also proceed with the form fields directly or click "Fill Demo Guest".</div>`);
    });

    $('#snFillDemoCreds').on('click', () => {
      $('#loginEmail').val('guest@staynest.demo');
      $('#loginPassword').val('StayNestDemo2026!');
    });

    $('#snForgotPwLink').on('click', (e) => {
      e.preventDefault();
      $('#snLoginFeedback').html('<div class="alert alert-info py-2 small">Demo mode: Use <strong>guest@staynest.demo</strong> / <strong>StayNestDemo2026!</strong> or click "Fill Demo Guest".</div>');
    });

    $('#snLoginForm').on('submit', async function (e) {
      e.preventDefault();
      const email = $('#loginEmail').val().trim();
      const pw = $('#loginPassword').val();
      const fb = $('#snLoginFeedback');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fb.html('<div class="alert alert-danger py-2 small">Please enter a valid email address.</div>');
        return;
      }
      if (pw.length < 6) {
        fb.html('<div class="alert alert-danger py-2 small">Password must be at least 6 characters.</div>');
        return;
      }

      const btn = $('#snLoginBtn');
      btn.prop('disabled', true).text('Signing In (Demo)...');
      await simulateAjaxDemo({ email });

      if (DATA) {
        const current = DATA.getUser();
        const registered = DATA.getAccounts().find((a) => a.email.toLowerCase() === email.toLowerCase());
        DATA.saveUser({
          ...current,
          fullName: registered ? registered.fullName : current.fullName,
          email,
          phone: registered ? registered.phone : current.phone,
          country: registered ? registered.country : current.country,
          isDemoSignedIn: true
        });
      }

      fb.html('<div class="alert alert-success py-2 small">Demo sign-in successful! Redirecting to Guest Dashboard...</div>');
      window.setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 600);
    });

    $('#snRegisterForm').on('submit', async function (e) {
      e.preventDefault();
      const fullName = $('#regName').val().trim();
      const email = $('#regEmail').val().trim();
      const phone = $('#regPhone').val().trim();
      const country = $('#regCountry').val().trim();
      const pw = $('#regPassword').val();
      const cpw = $('#regConfirmPassword').val();
      const terms = $('#regTerms').is(':checked');
      const fb = $('#snRegisterFeedback');

      if (fullName.length < 2) {
        fb.html('<div class="alert alert-danger py-2 small">Full name is required.</div>');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fb.html('<div class="alert alert-danger py-2 small">Please enter a valid email address.</div>');
        return;
      }
      if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
        fb.html('<div class="alert alert-danger py-2 small">Please enter a valid phone number.</div>');
        return;
      }
      if (!country) {
        fb.html('<div class="alert alert-danger py-2 small">Please select or enter your country.</div>');
        return;
      }
      if (pw.length < 8) {
        fb.html('<div class="alert alert-danger py-2 small">Password must be at least 8 characters.</div>');
        return;
      }
      if (pw !== cpw) {
        fb.html('<div class="alert alert-danger py-2 small">Passwords do not match.</div>');
        return;
      }
      if (!terms) {
        fb.html('<div class="alert alert-danger py-2 small">Please accept the demo terms to continue.</div>');
        return;
      }

      const btn = $('#snRegisterBtn');
      btn.prop('disabled', true).text('Creating Demo Account...');
      await simulateAjaxDemo({ fullName, email, country });

      if (DATA) {
        const accs = DATA.getAccounts();
        accs.push({ fullName, email, phone, country });
        DATA.saveAccounts(accs);
        const current = DATA.getUser();
        DATA.saveUser({ ...current, fullName, email, phone, country, isDemoSignedIn: true });
      }

      btn.prop('disabled', false).text('Create Guest Account');
      fb.html('<div class="alert alert-success py-3 small"><strong>Demo Guest Account Created!</strong><br>Your illustrative profile is saved locally. <a href="dashboard.html" class="fw-semibold text-decoration-underline">Continue to Guest Dashboard →</a></div>');
      this.reset();
    });
  }

  $(function () {
    initHome1Featured();
    initHome2QuickSearch();
    initApartmentsPage();
    initServicesPage();
    initContactPage();
    initApartmentInteractions();
    initAccordions();
    initNewsletter();
    initAuthPages();
  });
})(window, document, window.jQuery);


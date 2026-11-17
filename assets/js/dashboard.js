/**
 * StayNest Guest Dashboard Controller
 * Manages all 7 Dashboard Modules in Demo Mode with localStorage persistence:
 * 1. Overview | 2. My Reservations | 3. Book a Stay | 4. Service Requests
 * 5. Payments | 6. My Profile | 7. Notifications
 */

(function (window, document, $) {
  'use strict';

  const DATA = window.StayNestData;
  if (!DATA || !document.getElementById('snDashboardApp')) return;

  function calcNights(checkIn, checkOut) {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    if (isNaN(d1) || isNaN(d2)) return 0;
    return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  }

  function statusBadgeClass(status) {
    const s = (status || '').toLowerCase();
    if (s.includes('checked in')) return 'sn-status-checkedin';
    if (s.includes('confirmed') || s.includes('completed') || s.includes('paid')) return 'sn-status-confirmed';
    if (s.includes('cancelled')) return 'sn-status-cancelled';
    return 'sn-status-pending';
  }

  const moduleTitles = {
    overview: 'Overview',
    reservations: 'My Reservations',
    book: 'Book a Stay',
    services: 'Service Requests',
    payments: 'Payments (Demo Records)',
    profile: 'My Profile',
    notifications: 'Notifications'
  };

  function switchModule(moduleName) {
    $('.sn-dash-nav-btn[data-module]').removeClass('is-active');
    $(`.sn-dash-nav-btn[data-module="${moduleName}"]`).addClass('is-active');
    $('.sn-dash-module').removeClass('is-active');
    $(`#mod-${moduleName}`).addClass('is-active');

    const title = moduleTitles[moduleName] || 'Guest Portal';
    $('#dashTopPageTitle').text(title);

    // Close mobile sidebar drawer
    $('#snDashSidebar, #snDashBackdrop').removeClass('is-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHeaderProfile() {
    const user = DATA.getUser();
    $('#dashTopUserName').text(user.fullName);
    $('#dashTopUserAvatar, #dashProfileAvatar').attr('src', user.avatar);
    const unreadCount = DATA.getNotifications().filter((n) => !n.read).length;
    $('#dashNotifBadge, #dashSidebarNotifBadge').text(unreadCount).toggle(unreadCount > 0);
  }

  function renderOverview() {
    const user = DATA.getUser();
    const reservations = DATA.getReservations();
    const services = DATA.getServices();
    const payments = DATA.getPayments();

    $('#ovWelcomeTitle').text(`Welcome back, ${user.fullName.split(' ')[0]}`);
    $('#ovGuestSummary').text(`${user.email} · ${user.country}`);

    const activeRes = reservations.filter((r) => !r.status.toLowerCase().includes('cancelled') && !r.status.toLowerCase().includes('completed'));
    const totalAmount = reservations.reduce((sum, r) => sum + (r.status.toLowerCase().includes('cancelled') ? 0 : r.amount), 0);
    const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = Math.max(0, totalAmount - paidAmount);

    $('#kpiTotalBookings').text(reservations.length);
    $('#kpiActiveStays').text(activeRes.length);
    $('#kpiPendingPayments').text(DATA.formatCurrency(pendingAmount));
    $('#kpiServiceRequests').text(services.length);

    const currentStay = reservations.find((r) => r.status.toLowerCase().includes('checked in')) || activeRes[0];
    const upcomingStay = reservations.find((r) => r.status.toLowerCase().includes('confirmed')) || reservations.find((r) => r.status.toLowerCase().includes('pending'));

    $('#ovCurrentStay').html(
      currentStay
        ? `<div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div>
              <h5 class="mb-1 fw-bold text-reset">${currentStay.apartmentName}</h5>
              <div class="small text-muted">${currentStay.location}</div>
            </div>
            <span class="sn-status ${statusBadgeClass(currentStay.status)}">${currentStay.status}</span>
          </div>
          <div class="small mb-2 text-reset">${currentStay.checkIn} → ${currentStay.checkOut} · ${currentStay.guests} Guest(s)</div>
          <div class="small text-muted">Ref: <span class="fw-semibold" style="color:var(--sn-gold);">${currentStay.id}</span> · ${DATA.formatCurrency(currentStay.amount)}</div>`
        : '<p class="text-muted small mb-0">No active demo stay currently checked in.</p>'
    );

    $('#ovUpcomingStay').html(
      upcomingStay
        ? `<div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div>
              <h5 class="mb-1 fw-bold text-reset">${upcomingStay.apartmentName}</h5>
              <div class="small text-muted">${upcomingStay.location}</div>
            </div>
            <span class="sn-status ${statusBadgeClass(upcomingStay.status)}">${upcomingStay.status}</span>
          </div>
          <div class="small mb-2 text-reset">${upcomingStay.checkIn} → ${upcomingStay.checkOut} · ${upcomingStay.guests} Guest(s)</div>
          <div class="small text-muted">Ref: <span class="fw-semibold" style="color:var(--sn-gold);">${upcomingStay.id}</span> · ${DATA.formatCurrency(upcomingStay.amount)}</div>`
        : '<p class="text-muted small mb-0">No upcoming demo reservations.</p>'
    );

    $('#ovRecentActivity').html(
      DATA.getNotifications()
        .slice(0, 3)
        .map(
          (n) => `
        <div class="d-flex justify-content-between align-items-start gap-2 py-2 border-bottom" style="border-color:var(--border-subtle)!important;">
          <div>
            <div class="fw-semibold small text-reset">${n.title}</div>
            <div class="small text-secondary">${n.message}</div>
          </div>
          <span class="small text-muted text-nowrap ms-2">${n.date}</span>
        </div>`
        )
        .join('')
    );
  }

  function renderReservations() {
    const list = DATA.getReservations();
    const tbody = $('#resTableBody');
    const cards = $('#resCardsWrap');

    tbody.html(
      list
        .map(
          (r) => `
      <tr>
        <td class="fw-semibold">${r.id}</td>
        <td>${r.apartmentName}</td>
        <td>${r.location}</td>
        <td>${r.checkIn}</td>
        <td>${r.checkOut}</td>
        <td>${r.guests}</td>
        <td>${DATA.formatCurrency(r.amount)}</td>
        <td><span class="sn-status ${statusBadgeClass(r.status)}">${r.status}</span></td>
        <td>
          <div class="sn-table-actions">
            <button class="sn-table-btn sn-res-view" data-id="${r.id}">Details</button>
            ${
              !r.status.toLowerCase().includes('cancelled') && !r.status.toLowerCase().includes('completed')
                ? `<button class="sn-table-btn btn-modify sn-res-modify" data-id="${r.id}">Modify</button>
                   <button class="sn-table-btn btn-cancel sn-res-cancel" data-id="${r.id}">Cancel</button>`
                : ''
            }
            <button class="sn-table-btn sn-res-receipt" data-id="${r.id}">Receipt</button>
          </div>
        </td>
      </tr>`
        )
        .join('')
    );

    cards.html(
      list
        .map(
          (r) => `
      <div class="sn-card p-3">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <span class="small text-muted">${r.id}</span>
            <h5 class="mb-0">${r.apartmentName}</h5>
          </div>
          <span class="sn-status ${statusBadgeClass(r.status)}">${r.status}</span>
        </div>
        <div class="small text-muted mb-2">${r.location}</div>
        <div class="small mb-3">${r.checkIn} → ${r.checkOut} · ${r.guests} Guest(s) · <strong>${DATA.formatCurrency(r.amount)}</strong></div>
        <div class="d-flex gap-2 flex-wrap mt-auto">
          <button class="btn btn-sm btn-outline-secondary sn-res-view" data-id="${r.id}">View Details</button>
          ${
            !r.status.toLowerCase().includes('cancelled') && !r.status.toLowerCase().includes('completed')
              ? `<button class="btn btn-sm btn-outline-primary sn-res-modify" data-id="${r.id}">Modify</button>
                 <button class="btn btn-sm btn-outline-danger sn-res-cancel" data-id="${r.id}">Cancel</button>`
              : ''
          }
          <button class="btn btn-sm btn-outline-dark sn-res-receipt" data-id="${r.id}">Receipt</button>
        </div>
      </div>`
        )
        .join('')
    );

    // Sync Service Request reservation selector
    const srvSelect = $('#dashSrvReservation');
    if (srvSelect.length) {
      srvSelect.html(
        list
          .filter((r) => !r.status.toLowerCase().includes('cancelled'))
          .map((r) => `<option value="${r.id}">${r.id} — ${r.apartmentName} (${r.city || r.location})</option>`)
          .join('')
      );
    }
  }

  function renderBookStayModule() {
    const destEl = $('#dashBookDest');
    const aptEl = $('#dashBookApt');
    const typeEl = $('#dashBookType');

    function populateApts() {
      const dest = destEl.val();
      const type = typeEl.val();
      const matches = DATA.APARTMENTS.filter((a) => (!dest || a.city === dest) && (!type || a.category === type));
      const pool = matches.length ? matches : DATA.APARTMENTS;
      aptEl.html(pool.map((a) => `<option value="${a.id}">${a.name} (${a.city} · ${DATA.formatCurrency(a.nightlyPrice)}/night)</option>`).join(''));
      updateBookingPreview();
    }

    function updateBookingPreview() {
      const apt = DATA.APARTMENTS.find((a) => a.id === aptEl.val()) || DATA.APARTMENTS[0];
      const checkIn = $('#dashBookIn').val();
      const checkOut = $('#dashBookOut').val();
      const guests = parseInt($('#dashBookGuests').val(), 10) || 1;
      const nights = calcNights(checkIn, checkOut);

      $('#dashBookPreviewImg').attr('src', apt.image).attr('alt', apt.name);
      $('#dashBookPreviewTitle').text(apt.name);
      $('#dashBookPreviewLoc').text(`${apt.city} · ${apt.neighborhood} · Max ${apt.capacity} Guests`);
      $('#dashBookPreviewAmenities').html(apt.amenities.map((am) => `<span class="sn-badge">${am}</span>`).join(''));
      $('#dashBookNightly').text(DATA.formatCurrency(apt.nightlyPrice));

      if (nights <= 0) {
        $('#dashBookDuration').text('Select valid dates');
        $('#dashBookTotal').text('$0');
        $('#dashBookBreakdown').html('<span class="text-danger small">Check-out must be after check-in.</span>');
      } else if (guests > apt.capacity) {
        $('#dashBookDuration').text(`${nights} Nights`);
        $('#dashBookTotal').text('Exceeds Max Guests');
        $('#dashBookBreakdown').html(`<span class="text-danger small">Selected apartment accommodates up to ${apt.capacity} guests.</span>`);
      } else {
        const sub = nights * apt.nightlyPrice;
        const prep = 85;
        const total = sub + prep;
        $('#dashBookDuration').text(`${nights} ${nights === 1 ? 'Night' : 'Nights'}`);
        $('#dashBookTotal').text(DATA.formatCurrency(total));
        $('#dashBookBreakdown').html(`
          <div class="d-flex justify-content-between small mb-1"><span>${nights} Nights × ${DATA.formatCurrency(apt.nightlyPrice)}</span><span>${DATA.formatCurrency(sub)}</span></div>
          <div class="d-flex justify-content-between small mb-1"><span>Illustrative Preparation Charge</span><span>${DATA.formatCurrency(prep)}</span></div>
          <div class="d-flex justify-content-between fw-bold border-top pt-2"><span>Estimated Demo Total</span><span>${DATA.formatCurrency(total)}</span></div>
        `);
      }
    }

    const today = new Date();
    if (!$('#dashBookIn').val()) $('#dashBookIn').val(new Date(today.getTime() + 14 * 86400000).toISOString().split('T')[0]);
    if (!$('#dashBookOut').val()) $('#dashBookOut').val(new Date(today.getTime() + 21 * 86400000).toISOString().split('T')[0]);

    destEl.on('change', populateApts);
    typeEl.on('change', populateApts);
    aptEl.add('#dashBookIn, #dashBookOut, #dashBookGuests').on('change input', updateBookingPreview);

    populateApts();

    $('#dashBookForm').on('submit', function (e) {
      e.preventDefault();
      const apt = DATA.APARTMENTS.find((a) => a.id === aptEl.val()) || DATA.APARTMENTS[0];
      const checkIn = $('#dashBookIn').val();
      const checkOut = $('#dashBookOut').val();
      const guests = parseInt($('#dashBookGuests').val(), 10) || 1;
      const notes = $('#dashBookNotes').val().trim();
      const fb = $('#dashBookFeedback');

      const nights = calcNights(checkIn, checkOut);
      if (nights <= 0) {
        fb.html('<div class="alert alert-danger py-2 small">Please select a valid check-in and check-out range.</div>');
        return;
      }
      if (guests < 1 || guests > apt.capacity) {
        fb.html(`<div class="alert alert-danger py-2 small">Guest count must be between 1 and ${apt.capacity} for ${apt.name}.</div>`);
        return;
      }

      const total = nights * apt.nightlyPrice + 85;
      const ref = 'SN-DEMO-' + Math.floor(1000 + Math.random() * 9000);
      const list = DATA.getReservations();
      list.unshift({
        id: ref,
        apartmentId: apt.id,
        apartmentName: apt.name,
        location: `${apt.city} · ${apt.neighborhood}`,
        checkIn,
        checkOut,
        guests,
        amount: total,
        status: 'Pending (demo)',
        notes: notes || 'Submitted via Guest Dashboard (demo)'
      });
      DATA.saveReservations(list);

      const notifs = DATA.getNotifications();
      notifs.unshift({
        id: 'NOTIF-' + Date.now(),
        category: 'Booking Updates',
        title: `Demo Booking Request Created (${ref})`,
        message: `${apt.name} (${checkIn} to ${checkOut}) added to My Reservations (demo).`,
        date: 'Just now',
        read: false
      });
      DATA.saveNotifications(notifs);

      renderReservations();
      renderOverview();
      renderNotifications();
      renderHeaderProfile();

      fb.html(`<div class="alert alert-success py-3 small mb-0"><strong>Demo Reference ${ref} Generated!</strong><br>Your booking request is recorded in My Reservations. No real inventory lock or payment occurred.</div>`);
      $('#dashBookNotes').val('');
    });
  }

  function renderServiceRequests() {
    const list = DATA.getServices();
    $('#srvTableBody').html(
      list
        .map(
          (s) => `
      <tr>
        <td class="fw-semibold">${s.id}</td>
        <td>${s.serviceType}</td>
        <td>${s.preferredDate} · ${s.preferredTime}</td>
        <td>${s.reservationId}</td>
        <td><span class="sn-status ${statusBadgeClass(s.status)}">${s.status}</span></td>
        <td>
          <div class="sn-table-actions">
            <button class="sn-table-btn sn-srv-view" data-id="${s.id}">View</button>
            ${
              s.status === 'Submitted' || s.status === 'In Progress'
                ? `<button class="sn-table-btn btn-cancel sn-srv-cancel" data-id="${s.id}">Cancel</button>`
                : ''
            }
          </div>
        </td>
      </tr>`
        )
        .join('')
    );
  }

  function renderPayments() {
    const reservations = DATA.getReservations();
    const payments = DATA.getPayments();
    const totalBookings = reservations.reduce((s, r) => s + (r.status.toLowerCase().includes('cancelled') ? 0 : r.amount), 0);
    const paid = payments.reduce((s, p) => s + p.amount, 0);
    const deposit = payments.reduce((s, p) => s + (p.deposit || 0), 0);
    const pending = Math.max(0, totalBookings - paid);

    $('#payTotalBooking').text(DATA.formatCurrency(totalBookings));
    $('#payAmountPaid').text(DATA.formatCurrency(paid));
    $('#payPendingAmount').text(DATA.formatCurrency(pending));
    $('#paySecurityDeposit').text(DATA.formatCurrency(deposit));

    $('#payTableBody').html(
      payments
        .map(
          (p) => `
      <tr>
        <td class="fw-semibold">${p.txId}</td>
        <td>${p.bookingId}</td>
        <td>${p.date}</td>
        <td>${p.method}</td>
        <td>${DATA.formatCurrency(p.amount)}</td>
        <td><span class="sn-status ${statusBadgeClass(p.status)}">${p.status}</span></td>
        <td>
          <div class="sn-table-actions">
            <button class="sn-table-btn sn-pay-receipt" data-tx="${p.txId}">View Receipt</button>
            <button class="sn-table-btn sn-pay-download" data-tx="${p.txId}">Sample Invoice</button>
          </div>
        </td>
      </tr>`
        )
        .join('')
    );
  }

  function downloadSampleInvoice(txId) {
    const p = DATA.getPayments().find((x) => x.txId === txId) || DATA.getPayments()[0];
    const user = DATA.getUser();
    const txt = [
      'STAYNEST SERVICED RESIDENCES — SAMPLE DEMO INVOICE',
      '====================================================',
      'NOTE: THIS IS AN ILLUSTRATIVE DEMO DOCUMENT ONLY.',
      'No real financial transaction or tax invoice is represented.',
      '',
      `Transaction ID : ${p.txId}`,
      `Booking ID     : ${p.bookingId}`,
      `Guest Name     : ${user.fullName}`,
      `Guest Email    : ${user.email}`,
      `Payment Date   : ${p.date}`,
      `Method         : ${p.method}`,
      `Amount Paid    : ${DATA.formatCurrency(p.amount)}`,
      `Security Hold  : ${DATA.formatCurrency(p.deposit || 0)} (${p.refundStatus})`,
      `Status         : ${p.status}`,
      '',
      'StayNest Demo Guest Portal · Stay Longer. Live Better.'
    ].join('\n');

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${p.txId}-sample-invoice.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderProfile() {
    const u = DATA.getUser();
    $('#profName').val(u.fullName);
    $('#profEmail').val(u.email);
    $('#profPhone').val(u.phone);
    $('#profCountry').val(u.country);
    $('#profAddress').val(u.address);
    $('#dashProfileNameDisplay').text(u.fullName);
    $('#dashProfileEmailDisplay').text(u.email);
  }

  function renderNotifications() {
    const notifs = DATA.getNotifications();
    const wrap = $('#notifListWrap');
    if (!notifs.length) {
      wrap.html('<div class="text-center py-4 text-muted small">All demo notifications cleared.</div>');
      return;
    }

    wrap.html(
      notifs
        .map(
          (n) => `
      <div class="sn-notif-item ${n.read ? 'is-read' : ''}">
        <div class="sn-notif-content">
          <div class="d-flex align-items-center gap-2 mb-1 flex-wrap">
            <span class="sn-badge ${n.read ? '' : 'sn-badge-gold'} text-nowrap">${n.category}</span>
            <span class="small text-muted text-nowrap">${n.date}</span>
            ${!n.read ? '<span class="small fw-semibold text-nowrap" style="color:var(--sn-gold);">• Unread</span>' : ''}
          </div>
          <h6 class="mb-1 fw-bold text-reset">${n.title}</h6>
          <p class="small text-secondary mb-0">${n.message}</p>
        </div>
        <div class="sn-notif-action">
          ${
            !n.read
              ? `<button type="button" class="sn-notif-btn sn-notif-read" data-id="${n.id}">Mark Read</button>`
              : '<span class="sn-notif-read-badge">Read</span>'
          }
        </div>
      </div>`
        )
        .join('')
    );
  }

  function showInfoModal(title, htmlBody) {
    $('#snDashModalTitle').text(title);
    $('#snDashModalBody').html(htmlBody);
    const el = document.getElementById('snDashInfoModal');
    if (el && window.bootstrap) {
      window.bootstrap.Modal.getOrCreateInstance(el).show();
    }
  }

  function bindEvents() {
    $(document).on('click', '.sn-dash-nav-btn[data-module], [data-go-module]', function () {
      const mod = $(this).data('module') || $(this).data('go-module');
      if (mod) switchModule(mod);
    });

    $('#snDashDrawerToggle').on('click', () => {
      $('#snDashSidebar, #snDashBackdrop').addClass('is-open');
    });

    $('#snDashDrawerClose, #snDashBackdrop').on('click', () => {
      $('#snDashSidebar, #snDashBackdrop').removeClass('is-open');
    });

    // Reservation Actions
    $(document).on('click', '.sn-res-view, .sn-res-receipt', function () {
      const r = DATA.getReservations().find((x) => x.id === $(this).data('id'));
      if (!r) return;
      showInfoModal(
        `Reservation ${r.id} (Demo)`,
        `<p class="small text-muted mb-2">Illustrative Demo Record — Not a confirmed live property contract.</p>
         <ul class="list-unstyled small mb-0 d-grid gap-2">
           <li><strong>Apartment:</strong> ${r.apartmentName}</li>
           <li><strong>Location:</strong> ${r.location}</li>
           <li><strong>Check-in:</strong> ${r.checkIn} · <strong>Check-out:</strong> ${r.checkOut}</li>
           <li><strong>Guests:</strong> ${r.guests}</li>
           <li><strong>Demo Amount:</strong> ${DATA.formatCurrency(r.amount)}</li>
           <li><strong>Status:</strong> ${r.status}</li>
           <li><strong>Notes:</strong> ${r.notes || 'None'}</li>
         </ul>`
      );
    });

    $(document).on('click', '.sn-res-modify', function () {
      const id = $(this).data('id');
      const list = DATA.getReservations();
      const idx = list.findIndex((x) => x.id === id);
      if (idx === -1) return;
      showInfoModal(
        `Modify Demo Request ${id}`,
        `<form id="snModifyResForm" data-id="${id}">
           <div class="mb-3">
             <label class="sn-label">New Check-out Date</label>
             <input type="date" class="sn-input" id="modCheckOut" value="${list[idx].checkOut}" required>
           </div>
           <div class="mb-3">
             <label class="sn-label">Updated Notes</label>
             <input type="text" class="sn-input" id="modNotes" value="${list[idx].notes || ''}">
           </div>
           <button type="submit" class="sn-btn sn-btn-primary w-100">Save Demo Modification</button>
         </form>`
      );
    });

    $(document).on('submit', '#snModifyResForm', function (e) {
      e.preventDefault();
      const id = $(this).data('id');
      const list = DATA.getReservations();
      const item = list.find((x) => x.id === id);
      if (item) {
        item.checkOut = $('#modCheckOut').val();
        item.notes = $('#modNotes').val();
        item.status = 'Pending (demo)';
        DATA.saveReservations(list);
        renderReservations();
        renderOverview();
      }
      const el = document.getElementById('snDashInfoModal');
      if (el && window.bootstrap) window.bootstrap.Modal.getInstance(el).hide();
    });

    $(document).on('click', '.sn-res-cancel', function () {
      const id = $(this).data('id');
      const list = DATA.getReservations();
      const item = list.find((x) => x.id === id);
      if (item) {
        item.status = 'Cancelled (demo)';
        DATA.saveReservations(list);
        renderReservations();
        renderOverview();
      }
    });

    // Service Request Form & Actions
    $('#dashServiceForm').on('submit', function (e) {
      e.preventDefault();
      const reservationId = $('#dashSrvReservation').val();
      const serviceType = $('#dashSrvType').val();
      const preferredDate = $('#dashSrvDate').val();
      const preferredTime = $('#dashSrvTime').val();
      const notes = $('#dashSrvNotes').val().trim();
      const fb = $('#dashSrvFeedback');

      if (!preferredDate || !preferredTime) {
        fb.html('<div class="alert alert-danger py-2 small">Please select a preferred date and time.</div>');
        return;
      }

      const id = 'SRV-DEMO-' + Math.floor(310 + Math.random() * 689);
      const list = DATA.getServices();
      list.unshift({ id, reservationId, serviceType, preferredDate, preferredTime, notes, status: 'Submitted' });
      DATA.saveServices(list);

      renderServiceRequests();
      renderOverview();
      fb.html(`<div class="alert alert-success py-2 small mb-0">Demo service request <strong>${id}</strong> submitted.</div>`);
      this.reset();
    });

    $(document).on('click', '.sn-srv-view', function () {
      const s = DATA.getServices().find((x) => x.id === $(this).data('id'));
      if (!s) return;
      showInfoModal(
        `Service Request ${s.id} (Demo)`,
        `<ul class="list-unstyled small mb-0 d-grid gap-2">
           <li><strong>Service:</strong> ${s.serviceType}</li>
           <li><strong>Reservation:</strong> ${s.reservationId}</li>
           <li><strong>Schedule:</strong> ${s.preferredDate} at ${s.preferredTime}</li>
           <li><strong>Status:</strong> ${s.status}</li>
           <li><strong>Notes:</strong> ${s.notes || 'None'}</li>
         </ul>`
      );
    });

    $(document).on('click', '.sn-srv-cancel', function () {
      const id = $(this).data('id');
      const list = DATA.getServices();
      const s = list.find((x) => x.id === id);
      if (s) {
        s.status = 'Cancelled';
        DATA.saveServices(list);
        renderServiceRequests();
        renderOverview();
      }
    });

    // Payment Receipt & Sample Invoice
    $(document).on('click', '.sn-pay-receipt', function () {
      const p = DATA.getPayments().find((x) => x.txId === $(this).data('tx'));
      if (!p) return;
      showInfoModal(
        `Demo Payment Receipt — ${p.txId}`,
        `<p class="small text-muted mb-2">Illustrative Demo Payment Record. No real card data is collected or stored.</p>
         <ul class="list-unstyled small mb-0 d-grid gap-2">
           <li><strong>Transaction ID:</strong> ${p.txId}</li>
           <li><strong>Booking ID:</strong> ${p.bookingId}</li>
           <li><strong>Date:</strong> ${p.date}</li>
           <li><strong>Method:</strong> ${p.method}</li>
           <li><strong>Amount:</strong> ${DATA.formatCurrency(p.amount)}</li>
           <li><strong>Security Deposit:</strong> ${DATA.formatCurrency(p.deposit || 0)} (${p.refundStatus})</li>
           <li><strong>Status:</strong> ${p.status}</li>
         </ul>`
      );
    });

    $(document).on('click', '.sn-pay-download', function () {
      downloadSampleInvoice($(this).data('tx'));
    });

    // Profile Editing
    $('#profEditBtn').on('click', () => {
      $('#profName, #profPhone, #profCountry, #profAddress').prop('disabled', false);
      $('#profSaveWrap').removeClass('d-none');
      $('#profEditBtn').addClass('d-none');
    });

    $('#profCancelBtn').on('click', () => {
      renderProfile();
      $('#profName, #profPhone, #profCountry, #profAddress').prop('disabled', true);
      $('#profSaveWrap').addClass('d-none');
      $('#profEditBtn').removeClass('d-none');
    });

    $('#dashProfileForm').on('submit', function (e) {
      e.preventDefault();
      const u = DATA.getUser();
      u.fullName = $('#profName').val().trim() || u.fullName;
      u.phone = $('#profPhone').val().trim() || u.phone;
      u.country = $('#profCountry').val().trim() || u.country;
      u.address = $('#profAddress').val().trim() || u.address;
      DATA.saveUser(u);

      $('#profName, #profPhone, #profCountry, #profAddress').prop('disabled', true);
      $('#profSaveWrap').addClass('d-none');
      $('#profEditBtn').removeClass('d-none');
      renderHeaderProfile();
      renderProfile();
      renderOverview();
      $('#profFeedback').html('<div class="alert alert-success py-2 small">Demo profile updated locally.</div>');
    });

    // Notifications
    $(document).on('click', '.sn-notif-read', function () {
      const id = $(this).data('id');
      const list = DATA.getNotifications();
      const item = list.find((n) => n.id === id);
      if (item) item.read = true;
      DATA.saveNotifications(list);
      renderNotifications();
      renderHeaderProfile();
      renderOverview();
    });

    $('#dashClearNotifs').on('click', () => {
      DATA.saveNotifications([]);
      renderNotifications();
      renderHeaderProfile();
      renderOverview();
    });

    // Demo Logout
    $('#dashLogoutBtn, #dashTopLogoutBtn').on('click', () => {
      const u = DATA.getUser();
      u.isDemoSignedIn = false;
      DATA.saveUser(u);
      window.location.href = 'login.html';
    });
  }

  $(function () {
    renderHeaderProfile();
    renderOverview();
    renderReservations();
    renderBookStayModule();
    renderServiceRequests();
    renderPayments();
    renderProfile();
    renderNotifications();
    bindEvents();
    if (window.lucide) window.lucide.createIcons();
  });
})(window, document, window.jQuery);


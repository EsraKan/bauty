const customersKey = 'beauty_salon_customers';
const appointmentsKey = 'beauty_salon_appointments';

const customerForm = document.getElementById('customerForm');
const customerSearch = document.getElementById('customerSearch');
const customersGrid = document.getElementById('customersGrid');
const customerMessage = document.getElementById('customerMessage');
const customerNameInput = document.getElementById('customerName');
const customerPhoneInput = document.getElementById('customerPhone');
const appointmentForm = document.getElementById('appointmentForm');
const appointmentCustomerSelect = document.getElementById('appointmentCustomerSelect');
const appointmentPrice = document.getElementById('appointmentPrice');
const appointmentDate = document.getElementById('appointmentDate');
const appointmentTime = document.getElementById('appointmentTime');
const appointmentNotes = document.getElementById('appointmentNotes');
const appointmentMessage = document.getElementById('appointmentMessage');
const customerFormSubmit = customerForm.querySelector('button[type="submit"]');
let selectedCustomerIdForEdit = null;
let currentModalYear = null;
let currentModalMonth = null;
let editingAppointmentId = null;
let editingSession = null;
const yearSelect = document.getElementById('yearSelect');
const calendarGrid = document.getElementById('calendarGrid');
const monthModal = document.getElementById('monthModal');
const monthModalClose = document.getElementById('monthModalClose');
const monthModalTitle = document.getElementById('monthModalTitle');
const monthModalSubtitle = document.getElementById('monthModalSubtitle');
const monthModalBody = document.getElementById('monthModalBody');
const tabButtons = document.querySelectorAll('.tab-button');
const tabPanels = document.querySelectorAll('.tab-panel');
const packagesContainer = document.getElementById('packagesContainer');
const packageModal = document.getElementById('packageModal');
const packageModalClose = document.getElementById('packageModalClose');
const packageModalTitle = document.getElementById('packageModalTitle');
const packageModalSubtitle = document.getElementById('packageModalSubtitle');
const packageModalBody = document.getElementById('packageModalBody');
const dashboardContainer = document.getElementById('dashboardContainer');
const apptEditModal = document.getElementById('apptEditModal');
const apptEditModalClose = document.getElementById('apptEditModalClose');
const apptEditModalTitle = document.getElementById('apptEditModalTitle');
const apptEditForm = document.getElementById('apptEditForm');
const apptEditDate = document.getElementById('apptEditDate');
const apptEditTime = document.getElementById('apptEditTime');
const apptEditNotes = document.getElementById('apptEditNotes');

const DEFAULT_SERVICES = {
    'Saç': [
        { id: 'hair-cut', label: 'Saç kesimi', price: 250 },
        { id: 'hair-color', label: 'Saç boyama', price: 450 },
        { id: 'balayage', label: 'Röfle/Balayage', price: 600 },
        { id: 'keratin', label: 'Keratin bakımı', price: 800 },
        { id: 'hair-care', label: 'Saç bakımı/maske', price: 200 },
        { id: 'blow-dry', label: 'Fön', price: 150 },
        { id: 'hair-extensions', label: 'Saç uzatma', price: 1200 }
    ],
    'El & Ayak': [
        { id: 'manicure', label: 'Manikür', price: 180 },
        { id: 'pedicure', label: 'Pedikür', price: 220 },
        { id: 'permanent-polish', label: 'Kalıcı oje', price: 280 },
        { id: 'prosthetic-nails', label: 'Protez tırnak', price: 400 },
        { id: 'nail-art', label: 'Nail art', price: 350 }
    ],
    'Kaş & Kirpik': [
        { id: 'brow-design', label: 'Kaş dizaynı', price: 100 },
        { id: 'brow-lamination', label: 'Kaş laminasyonu', price: 250 },
        { id: 'lash-lifting', label: 'Kirpik lifting', price: 300 },
        { id: 'lash-lamination', label: 'Kirpik laminasyon', price: 280 },
        { id: 'silk-lashes', label: 'İpek kirpik', price: 500 }
    ],
    'Cilt & Makyaj': [
        { id: 'skin-care', label: 'Cilt bakımı', price: 400 },
        { id: 'makeup', label: 'Makyaj', price: 350 },
        { id: 'bridal-makeup', label: 'Gelin makyajı', price: 800 },
        { id: 'permanent-makeup', label: 'Kalıcı makyaj', price: 1500 }
    ],
    'Epilasyon': [
        { id: 'waxing', label: 'Ağda (bölgesel)', price: 120 },
        { id: 'laser', label: 'Lazer epilasyon', price: 400 },
        { id: 'threading', label: 'İplik epilasyon', price: 80 }
    ]
};

function getServices() {
    const saved = localStorage.getItem('beauty_salon_services');
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_SERVICES));
}

function saveServices(services) {
    localStorage.setItem('beauty_salon_services', JSON.stringify(services));
}

let selectedServiceId = null;
let activeCategoryTab = null;

function getCustomers() {
    const saved = localStorage.getItem(customersKey);
    return saved ? JSON.parse(saved) : [];
}

function saveCustomers(customers) {
    localStorage.setItem(customersKey, JSON.stringify(customers));
}

function getAppointments() {
    const saved = localStorage.getItem(appointmentsKey);
    return saved ? JSON.parse(saved) : [];
}

function saveAppointments(appointments) {
    localStorage.setItem(appointmentsKey, JSON.stringify(appointments));
}

function getPackages() {
    const saved = localStorage.getItem('beauty_salon_packages');
    return saved ? JSON.parse(saved) : [];
}

function savePackages(packages) {
    localStorage.setItem('beauty_salon_packages', JSON.stringify(packages));
}

function formatCurrency(value) {
    return `${value.toLocaleString('tr-TR')} ₺`;
}

function getInitials(name) {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join('');
}

function renderCustomers(searchTerm = '') {
    const customers = getCustomers();
    const filtered = customers.filter(customer =>
        customer.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!filtered.length) {
        customersGrid.innerHTML = '<div class="empty-state">Henüz müşteri bulunmuyor. Yeni müşteri ekleyin.</div>';
        return;
    }

    customersGrid.innerHTML = filtered.map(customer => `
        <div class="customer-card" data-customer-id="${customer.id}">
            <div class="avatar">${getInitials(customer.fullName)}</div>
            <div class="customer-info">
                <strong>${customer.fullName}</strong>
                <span>${customer.phone || 'Telefon yok'}</span>
            </div>
            <div class="customer-actions">
                <button type="button" class="btn-edit" data-customer-id="${customer.id}">Düzenle</button>
                <button type="button" class="btn-delete" data-customer-id="${customer.id}">Sil</button>
            </div>
        </div>
    `).join('');
}

function renderCustomerOptions() {
    const customers = getCustomers();
    if (!customers.length) {
        appointmentCustomerSelect.innerHTML = '<option value="">Önce müşteri ekleyin</option>';
        return;
    }

    appointmentCustomerSelect.innerHTML = customers
        .map(customer => `<option value="${customer.id}">${customer.fullName}</option>`)
        .join('');
}

function renderServiceCategoryTabs() {
    const services = getServices();
    const categories = Object.keys(services);
    if (!activeCategoryTab || !categories.includes(activeCategoryTab)) {
        activeCategoryTab = categories[0] || null;
    }
    const container = document.getElementById('serviceCategoryTabs');
    if (!container) return;
    container.innerHTML = categories.map(cat => `
        <button type="button" class="svc-cat-tab ${cat === activeCategoryTab ? 'active' : ''}" data-category="${cat}">${cat}</button>
    `).join('');
    container.querySelectorAll('.svc-cat-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            activeCategoryTab = btn.dataset.category;
            renderServiceCategoryTabs();
            renderServiceTagsForCategory();
        });
    });
}

function renderServiceTagsForCategory() {
    const services = getServices();
    const grid = document.getElementById('serviceTagsGrid');
    if (!grid) return;
    const items = activeCategoryTab ? (services[activeCategoryTab] || []) : [];
    grid.innerHTML = items.map(svc => `
        <button type="button" class="svc-tag-btn ${selectedServiceId === svc.id ? 'selected' : ''}"
                data-service-id="${svc.id}" data-service-label="${svc.label}" data-service-price="${svc.price}">
            <span class="svc-tag-label">${svc.label}</span>
            <span class="svc-tag-price">${formatCurrency(svc.price)}</span>
        </button>
    `).join('');
    grid.querySelectorAll('.svc-tag-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedServiceId = btn.dataset.serviceId;
            appointmentPrice.value = btn.dataset.servicePrice;
            updateSelectedServiceBadge(btn.dataset.serviceLabel, Number(btn.dataset.servicePrice));
            renderServiceTagsForCategory();
        });
    });
}

function updateSelectedServiceBadge(label, price) {
    const badge = document.getElementById('selectedServiceBadge');
    if (!badge) return;
    if (!label) { badge.classList.add('hidden'); badge.innerHTML = ''; return; }
    badge.innerHTML = `✓ ${label} — ${formatCurrency(price)}`;
    badge.classList.remove('hidden');
}

function showCustomerInfo(customerId) {
    const container = document.getElementById('selectedCustomerInfo');
    if (!container) return;
    if (!customerId) { container.classList.add('hidden'); return; }
    const customer = getCustomers().find(c => c.id === customerId);
    if (!customer) { container.classList.add('hidden'); return; }
    document.getElementById('sciAvatar').textContent = getInitials(customer.fullName);
    document.getElementById('sciName').textContent = customer.fullName;
    document.getElementById('sciPhone').textContent = customer.phone || 'Telefon yok';
    container.classList.remove('hidden');
}

const CATEGORY_ICONS = {
    'Saç': '💇',
    'El & Ayak': '💅',
    'Kaş & Kirpik': '👁️',
    'Cilt & Makyaj': '✨',
    'Epilasyon': '🌟'
};

function renderServicesModal() {
    const services = getServices();
    const body = document.getElementById('servicesModalBody');
    if (!body) return;

    const totalCount = Object.values(services).reduce((s, arr) => s + arr.length, 0);

    body.innerHTML = `
        <div class="svm-summary">
            <span class="svm-summary-text">Toplam <strong>${totalCount}</strong> hizmet kaydedildi</span>
            <span class="svm-summary-hint">Fiyatı değiştirmek için üzerine tıklayın</span>
        </div>
        ${Object.entries(services).map(([category, items]) => `
            <div class="svm-category">
                <div class="svm-category-header">
                    <span class="svm-category-icon">${CATEGORY_ICONS[category] || '🔹'}</span>
                    <span class="svm-category-name">${category}</span>
                    <span class="svm-category-count">${items.length} hizmet</span>
                </div>

                <div class="svm-items">
                    ${items.length ? items.map(item => `
                        <div class="svm-item" data-id="${item.id}" data-category="${category}">
                            <span class="svm-item-dot"></span>
                            <span class="svm-item-name">${item.label}</span>
                            <div class="svm-item-price-wrap">
                                <input type="number" class="svm-price-input" value="${item.price}" min="0" step="1"
                                       data-service-id="${item.id}" data-category="${category}" />
                                <span class="svm-tl">₺</span>
                            </div>
                            <button type="button" class="svm-delete-btn" data-service-id="${item.id}" data-category="${category}" title="Hizmeti sil">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                            </button>
                        </div>
                    `).join('') : '<div class="svm-empty">Bu kategoride henüz hizmet yok.</div>'}
                </div>

                <div class="svm-add-row">
                    <div class="svm-add-fields">
                        <input type="text" class="svm-add-name" placeholder="Hizmet adı girin..." data-category="${category}" />
                        <div class="svm-add-price-wrap">
                            <input type="number" class="svm-add-price" placeholder="0" min="0" step="1" data-category="${category}" />
                            <span class="svm-tl">₺</span>
                        </div>
                    </div>
                    <button type="button" class="svm-add-btn" data-category="${category}">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                        Ekle
                    </button>
                </div>
            </div>
        `).join('')}
    `;

    body.querySelectorAll('.svm-price-input').forEach(input => {
        input.addEventListener('change', () => {
            const svcs = getServices();
            const cat = input.dataset.category;
            const id = input.dataset.serviceId;
            const idx = svcs[cat]?.findIndex(s => s.id === id);
            if (idx !== undefined && idx !== -1) {
                svcs[cat][idx].price = Number(input.value) || 0;
                saveServices(svcs);
                renderServiceTagsForCategory();
            }
        });
    });

    body.querySelectorAll('.svm-delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const itemEl = btn.closest('.svm-item');
            itemEl.style.transition = 'opacity 0.2s, transform 0.2s';
            itemEl.style.opacity = '0';
            itemEl.style.transform = 'translateX(12px)';
            setTimeout(() => {
                const svcs = getServices();
                const cat = btn.dataset.category;
                const id = btn.dataset.serviceId;
                svcs[cat] = svcs[cat].filter(s => s.id !== id);
                saveServices(svcs);
                if (selectedServiceId === id) {
                    selectedServiceId = null;
                    updateSelectedServiceBadge(null, 0);
                }
                renderServicesModal();
                renderServiceTagsForCategory();
            }, 180);
        });
    });

    body.querySelectorAll('.svm-add-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const cat = btn.dataset.category;
            const row = btn.closest('.svm-add-row');
            const nameInput = row.querySelector('.svm-add-name');
            const priceInput = row.querySelector('.svm-add-price');
            const name = nameInput.value.trim();
            if (!name) {
                nameInput.focus();
                nameInput.classList.add('svm-input-error');
                setTimeout(() => nameInput.classList.remove('svm-input-error'), 1500);
                return;
            }
            const price = Number(priceInput.value) || 0;
            const svcs = getServices();
            if (!svcs[cat]) svcs[cat] = [];
            svcs[cat].push({ id: 'custom-' + Date.now(), label: name, price });
            saveServices(svcs);
            nameInput.value = '';
            priceInput.value = '';
            renderServicesModal();
            renderServiceTagsForCategory();
            // Yeni eklenen öğeyi vurgula (CSS selector yerine DOM traversal)
            setTimeout(() => {
                const allCats = body.querySelectorAll('.svm-category');
                for (const catEl of allCats) {
                    const addBtn = catEl.querySelector('.svm-add-btn');
                    if (addBtn && addBtn.dataset.category === cat) {
                        const items = catEl.querySelectorAll('.svm-item');
                        const last = items[items.length - 1];
                        if (last) {
                            last.classList.add('svm-item-new');
                            setTimeout(() => last.classList.remove('svm-item-new'), 1500);
                        }
                        break;
                    }
                }
            }, 50);
        });
    });

    // Enter tuşu ile ekleme
    body.querySelectorAll('.svm-add-name, .svm-add-price').forEach(input => {
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                input.closest('.svm-add-row')?.querySelector('.svm-add-btn')?.click();
            }
        });
    });
}

function createLaserPackage(customerId, customerName, customerPhone, firstDate, totalPrice, scheduledTime) {
    const sessions = Array.from({ length: 8 }, (_, i) => {
        const date = new Date(firstDate + 'T00:00:00');
        date.setMonth(date.getMonth() + i);
        return {
            number: i + 1,
            scheduledDate: date.toISOString().split('T')[0],
            completedDate: null,
            status: 'pending'
        };
    });
    return {
        id: crypto.randomUUID(),
        customerId,
        customerName,
        customerPhone,
        serviceId: 'laser',
        serviceName: 'Lazer epilasyon',
        totalSessions: 8,
        totalPrice: totalPrice || 0,
        scheduledTime: scheduledTime || '',
        payments: [],
        createdAt: new Date().toISOString(),
        sessions
    };
}

function renderDashboard() {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const yr = now.getFullYear();
    const mo = now.getMonth() + 1;

    const appointments = getAppointments();
    const packages = getPackages();
    const customers = getCustomers();

    const todayAppts = appointments.filter(a => a.date === today);
    const todaySessions = packages.flatMap(p =>
        p.sessions.filter(s => s.scheduledDate === today).map(s => ({ ...s, customerName: p.customerName, serviceName: `${p.serviceName} · ${s.number}. Seans`, time: p.scheduledTime || '' }))
    );

    const monthApptRevenue = appointments
        .filter(a => { const d = new Date(a.date); return d.getFullYear() === yr && d.getMonth() + 1 === mo; })
        .reduce((s, a) => s + (a.servicePrice || 0), 0);
    const monthPkgRevenue = packages.flatMap(p => p.payments || [])
        .filter(p => { const d = new Date(p.date + 'T00:00:00'); return d.getFullYear() === yr && d.getMonth() + 1 === mo; })
        .reduce((s, p) => s + p.amount, 0);

    const upcoming = appointments.filter(a => a.date > today).length
        + packages.flatMap(p => p.sessions).filter(s => s.scheduledDate > today && s.status === 'pending').length;

    const pendingReminders = packages.filter(p => p.customerPhone)
        .flatMap(p => p.sessions.filter(s => s.status === 'pending' && s.scheduledDate >= today)).length;

    const activePkgs = packages.filter(p => p.sessions.some(s => s.status === 'pending')).length;

    const todayAll = [...todayAppts.map(a => ({ time: a.time || '', name: a.customerName, service: a.serviceName, done: false })),
                      ...todaySessions.map(s => ({ time: s.time, name: s.customerName, service: s.serviceName, done: s.status === 'completed' }))]
        .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

    dashboardContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card stat-blue">
                <div class="stat-value">${todayAppts.length + todaySessions.length}</div>
                <div class="stat-label">Bugünkü Randevular</div>
            </div>
            <div class="stat-card stat-green">
                <div class="stat-value">${formatCurrency(monthApptRevenue + monthPkgRevenue)}</div>
                <div class="stat-label">Bu Ay Gelir</div>
            </div>
            <div class="stat-card stat-purple">
                <div class="stat-value">${customers.length}</div>
                <div class="stat-label">Kayıtlı Müşteri</div>
            </div>
            <div class="stat-card stat-orange">
                <div class="stat-value">${upcoming}</div>
                <div class="stat-label">Yaklaşan Randevu</div>
            </div>
            <div class="stat-card stat-red">
                <div class="stat-value">${pendingReminders}</div>
                <div class="stat-label">Bekleyen Seans</div>
            </div>
            <div class="stat-card stat-teal">
                <div class="stat-value">${activePkgs}</div>
                <div class="stat-label">Aktif Lazer Paketi</div>
            </div>
        </div>

        <div class="dashboard-section">
            <h3 class="dashboard-section-title">Bugünkü Program${todayAll.length ? ` (${todayAll.length})` : ''}</h3>
            ${todayAll.length ? `
                <div class="today-list">
                    ${todayAll.map(item => `
                        <div class="today-item ${item.done ? 'today-done' : ''}">
                            <span class="today-time-pill">${item.time || '--:--'}</span>
                            <div class="today-info">
                                <strong>${item.name}</strong>
                                <span>${item.service}</span>
                            </div>
                            ${item.done ? '<span class="today-check">✅</span>' : ''}
                        </div>
                    `).join('')}
                </div>
            ` : '<div class="empty-state">Bugün için randevu yok.</div>'}
        </div>
    `;
}

function renderPackages() {
    const packages = getPackages();
    if (!packages.length) {
        packagesContainer.innerHTML = '<div class="empty-state">Henüz lazer epilasyon paketi bulunmuyor. Randevu sekmesinden Lazer epilasyon seçerek oluşturabilirsiniz.</div>';
        return;
    }

    const buildCard = pkg => {
        const completedCount = pkg.sessions.filter(s => s.status === 'completed').length;
        const remainingCount = pkg.totalSessions - completedCount;
        const pct = Math.round((completedCount / pkg.totalSessions) * 100);
        const paidTotal = (pkg.payments || []).reduce((s, p) => s + p.amount, 0);
        const remainingPayment = (pkg.totalPrice || 0) - paidTotal;
        return `
            <div class="package-summary-card" data-package-id="${pkg.id}">
                <div class="avatar">${getInitials(pkg.customerName)}</div>
                <div class="package-summary-info">
                    <strong>${pkg.customerName}</strong>
                    <span>${pkg.serviceName} · ${pkg.totalSessions} Seans Paket</span>
                    <div class="session-progress"><div class="session-progress-bar" style="width:${pct}%"></div></div>
                    <span class="progress-text">${completedCount} / ${pkg.totalSessions} seans tamamlandı</span>
                    ${pkg.totalPrice ? `<span class="payment-mini">${formatCurrency(paidTotal)} ödendi · Kalan: <strong>${formatCurrency(remainingPayment)}</strong></span>` : ''}
                </div>
                <span class="badge-remaining">${remainingCount > 0 ? `Kalan: ${remainingCount} seans` : '✅ Tamamlandı'}</span>
            </div>
        `;
    };

    const active = packages.filter(p => p.sessions.some(s => s.status === 'pending'));
    const completed = packages.filter(p => p.sessions.every(s => s.status === 'completed'));

    const buildSection = (label, list, sectionId, openByDefault) => `
        <div class="pkg-section">
            <button type="button" class="pkg-section-toggle" data-target="${sectionId}">
                <span>${label} (${list.length})</span>
                <span class="pkg-toggle-arrow${openByDefault ? '' : ' collapsed'}">▼</span>
            </button>
            <div class="pkg-section-body${openByDefault ? '' : ' hidden'}" id="${sectionId}">
                ${list.map(buildCard).join('')}
            </div>
        </div>
    `;

    let html = '';
    if (active.length) html += buildSection('Aktif Paketler', active, 'pkgSectionActive', true);
    if (completed.length) html += buildSection('Tamamlanan Paketler', completed, 'pkgSectionDone', false);
    packagesContainer.innerHTML = html;

    packagesContainer.querySelectorAll('.pkg-section-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const body = document.getElementById(btn.dataset.target);
            const arrow = btn.querySelector('.pkg-toggle-arrow');
            body.classList.toggle('hidden');
            arrow.classList.toggle('collapsed');
        });
    });
}

function openPackageModal(packageId) {
    const packages = getPackages();
    const pkg = packages.find(p => p.id === packageId);
    if (!pkg) return;
    const completedCount = pkg.sessions.filter(s => s.status === 'completed').length;
    const remainingCount = pkg.totalSessions - completedCount;
    packageModalTitle.textContent = pkg.customerName;
    packageModalSubtitle.textContent = `${pkg.serviceName} · ${pkg.totalSessions} Seans Paket · Kalan: ${remainingCount} seans${pkg.scheduledTime ? ` · Saat: ${pkg.scheduledTime}` : ''}`;

    const paidTotal = (pkg.payments || []).reduce((s, p) => s + p.amount, 0);
    const remainingPayment = (pkg.totalPrice || 0) - paidTotal;

    const paymentSection = pkg.totalPrice ? `
        <div class="payment-summary">
            <div class="payment-stat">
                <span>Toplam</span>
                <strong>${formatCurrency(pkg.totalPrice)}</strong>
            </div>
            <div class="payment-stat paid">
                <span>Ödenen</span>
                <strong>${formatCurrency(paidTotal)}</strong>
            </div>
            <div class="payment-stat remaining">
                <span>Kalan</span>
                <strong>${formatCurrency(remainingPayment)}</strong>
            </div>
        </div>
        <div class="add-payment-form">
            <input type="number" id="paymentAmount" placeholder="Ödeme tutarı (₺)" min="1" step="1" />
            <input type="text" id="paymentNote" placeholder="Not (opsiyonel)" />
            <button type="button" class="btn-add-payment" data-package-id="${pkg.id}">Ödeme Ekle</button>
        </div>
        ${pkg.payments && pkg.payments.length ? `
        <div class="payment-history">
            <p class="payment-history-title">Ödeme Geçmişi</p>
            ${pkg.payments.map(p => `
                <div class="payment-history-item">
                    <span>${new Date(p.date + 'T00:00:00').toLocaleDateString('tr-TR')}</span>
                    <strong>${formatCurrency(p.amount)}</strong>
                    ${p.note ? `<em>${p.note}</em>` : ''}
                </div>
            `).join('')}
        </div>` : ''}
    ` : '';

    packageModalBody.innerHTML = `
        ${paymentSection}
        <div class="session-list">
            ${pkg.sessions.map(session => `
                <div class="session-item ${session.status}">
                    <span class="session-icon">${session.status === 'completed' ? '✅' : '⏳'}</span>
                    <span class="session-label">${session.number}. Seans</span>
                    <span class="session-date">${
                        session.status === 'completed'
                            ? new Date(session.completedDate + 'T00:00:00').toLocaleDateString('tr-TR')
                            : new Date(session.scheduledDate + 'T00:00:00').toLocaleDateString('tr-TR')
                    }${pkg.scheduledTime ? ` · ${pkg.scheduledTime}` : ''}</span>
                    ${session.status === 'pending'
                        ? `<button type="button" class="btn-complete-session" data-package-id="${pkg.id}" data-session-number="${session.number}">Tamamlandı</button>`
                        : '<span class="session-done-label">Tamamlandı</span>'}
                </div>
            `).join('')}
        </div>
    `;
    packageModal.classList.remove('hidden');
    packageModal.setAttribute('aria-hidden', 'false');
}

function closePackageModal() {
    packageModal.classList.add('hidden');
    packageModal.setAttribute('aria-hidden', 'true');
}

function openApptEditModal(appointmentId) {
    const appointment = getAppointments().find(a => a.id === appointmentId);
    if (!appointment) return;
    editingAppointmentId = appointmentId;
    editingSession = null;
    apptEditModalTitle.textContent = `${appointment.customerName} — ${appointment.serviceName}`;
    apptEditDate.value = appointment.date;
    apptEditTime.value = appointment.time || '';
    apptEditNotes.value = appointment.notes || '';
    apptEditModal.classList.remove('hidden');
    apptEditModal.setAttribute('aria-hidden', 'false');
    apptEditTime.focus();
}

function closeApptEditModal() {
    apptEditModal.classList.add('hidden');
    apptEditModal.setAttribute('aria-hidden', 'true');
    editingAppointmentId = null;
    editingSession = null;
}

function openSessionEditModal(packageId, sessionNumber) {
    const packages = getPackages();
    const pkg = packages.find(p => p.id === packageId);
    if (!pkg) return;
    const session = pkg.sessions.find(s => s.number === sessionNumber);
    if (!session) return;
    editingAppointmentId = null;
    editingSession = { packageId, sessionNumber };
    apptEditModalTitle.textContent = `${pkg.customerName} — ${pkg.serviceName} · ${sessionNumber}. Seans`;
    apptEditDate.value = session.scheduledDate;
    apptEditTime.value = pkg.scheduledTime || '';
    apptEditNotes.value = '';
    apptEditModal.classList.remove('hidden');
    apptEditModal.setAttribute('aria-hidden', 'false');
    apptEditTime.focus();
}

function renderCalendar(year) {
    const appointments = getAppointments().filter(a => new Date(a.date).getFullYear() === Number(year));
    const today = new Date();
    const isCurrentYear = today.getFullYear() === Number(year);

    const sessionsByMonth = {};
    getPackages().forEach(pkg => {
        pkg.sessions.forEach(session => {
            const d = new Date(session.scheduledDate + 'T00:00:00');
            if (d.getFullYear() === Number(year)) {
                const m = d.getMonth() + 1;
                sessionsByMonth[m] = (sessionsByMonth[m] || 0) + 1;
            }
        });
    });

    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const maxCount = Math.max(...months.map(m =>
        appointments.filter(a => new Date(a.date).getMonth() + 1 === m).length + (sessionsByMonth[m] || 0)
    ), 1);

    const totalAppts = appointments.length;
    const totalSessions = Object.values(sessionsByMonth).reduce((s, c) => s + c, 0);
    const totalRevenue = appointments.reduce((s, a) => s + Number(a.servicePrice || 0), 0);

    const summaryBar = document.getElementById('calSummaryBar');
    if (summaryBar) {
        if (totalAppts + totalSessions > 0) {
            summaryBar.innerHTML = `
                <div class="cal-sum-stat"><span class="cal-sum-val">${totalAppts + totalSessions}</span><span class="cal-sum-lbl">toplam etkinlik</span></div>
                <div class="cal-sum-sep"></div>
                <div class="cal-sum-stat"><span class="cal-sum-val">${totalAppts}</span><span class="cal-sum-lbl">randevu</span></div>
                <div class="cal-sum-sep"></div>
                <div class="cal-sum-stat"><span class="cal-sum-val">${totalSessions}</span><span class="cal-sum-lbl">lazer seansı</span></div>
                ${totalRevenue > 0 ? `<div class="cal-sum-sep"></div><div class="cal-sum-stat green"><span class="cal-sum-val">${formatCurrency(totalRevenue)}</span><span class="cal-sum-lbl">yıllık gelir</span></div>` : ''}
            `;
            summaryBar.classList.add('visible');
        } else {
            summaryBar.innerHTML = '';
            summaryBar.classList.remove('visible');
        }
    }

    calendarGrid.innerHTML = months.map(month => {
        const apptCount = appointments.filter(a => new Date(a.date).getMonth() + 1 === month).length;
        const sessCount = sessionsByMonth[month] || 0;
        const count = apptCount + sessCount;
        const monthName = new Date(Number(year), month - 1, 1).toLocaleString('tr-TR', { month: 'long' });
        const isCurrentMonth = isCurrentYear && today.getMonth() + 1 === month;
        const isPastEmpty = isCurrentYear && month < today.getMonth() + 1 && count === 0;
        const barPct = count > 0 ? Math.max(12, Math.round((count / maxCount) * 100)) : 0;

        return `
            <div class="cal-mc ${count > 0 ? 'has-events' : ''} ${isCurrentMonth ? 'is-current' : ''} ${isPastEmpty ? 'is-past' : ''}" data-month="${month}">
                <div class="cal-mc-top">
                    <span class="cal-mc-num">${String(month).padStart(2, '0')}</span>
                    ${isCurrentMonth ? '<span class="cal-mc-now-pill">Şimdi</span>' : ''}
                </div>
                <div class="cal-mc-name">${monthName}</div>
                ${count > 0 ? `
                    <div class="cal-mc-badges">
                        ${apptCount > 0 ? `<span class="cal-mc-badge appt">${apptCount} randevu</span>` : ''}
                        ${sessCount > 0 ? `<span class="cal-mc-badge sess">${sessCount} seans</span>` : ''}
                    </div>
                    <div class="cal-mc-bar-track"><div class="cal-mc-bar-fill" style="width:${barPct}%"></div></div>
                ` : `<div class="cal-mc-empty">Etkinlik yok</div>`}
            </div>
        `;
    }).join('');

    calendarGrid.querySelectorAll('.cal-mc').forEach(card => {
        card.addEventListener('click', () => openMonthModal(Number(year), Number(card.dataset.month)));
    });
}

function getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
}

const WP_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>`;

function openMonthModal(year, month) {
    currentModalYear = year;
    currentModalMonth = month;

    const appointments = getAppointments().filter(a => {
        const d = new Date(a.date);
        return d.getFullYear() === year && d.getMonth() + 1 === month;
    });

    const packageSessions = [];
    getPackages().forEach(pkg => {
        pkg.sessions.forEach(session => {
            const d = new Date(session.scheduledDate + 'T00:00:00');
            if (d.getFullYear() === year && d.getMonth() + 1 === month) {
                packageSessions.push({
                    packageId: pkg.id, sessionNumber: session.number,
                    customerName: pkg.customerName, customerPhone: pkg.customerPhone,
                    serviceName: pkg.serviceName, scheduledTime: pkg.scheduledTime || '',
                    date: session.scheduledDate, day: d.getDate(),
                    status: session.status
                });
            }
        });
    });

    const monthName = new Date(year, month - 1, 1).toLocaleString('tr-TR', { month: 'long' });
    const totalCount = appointments.length + packageSessions.length;
    const totalRevenue = appointments.reduce((s, a) => s + Number(a.servicePrice || 0), 0);

    monthModalTitle.innerHTML = `${monthName} <span style="opacity:.7;font-weight:400">${year}</span>`;
    monthModalSubtitle.innerHTML = `
        <span class="cmstat">${totalCount} etkinlik</span>
        ${totalRevenue > 0 ? `<span class="cmstat-sep">·</span><span class="cmstat green">${formatCurrency(totalRevenue)} gelir</span>` : ''}
    `;

    // Day map
    const dayMap = {};
    appointments.forEach(a => { const d = new Date(a.date).getDate(); (dayMap[d] = dayMap[d] || []).push(a); });
    packageSessions.forEach(s => { (dayMap[s.day] = dayMap[s.day] || []).push(s); });

    // Mini calendar
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = getDaysInMonth(year, month);
    const todayD = new Date();
    const weekdays = ['Pz','Pt','Sa','Ça','Pe','Cu','Ct'];
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push('<div class="cal-d cal-d-empty"></div>');
    for (let d = 1; d <= daysInMonth; d++) {
        const events = dayMap[d] || [];
        const isToday = todayD.getFullYear() === year && todayD.getMonth() + 1 === month && todayD.getDate() === d;
        const cls = ['cal-d', events.length ? 'cal-d-marked' : '', isToday ? 'cal-d-today' : ''].filter(Boolean).join(' ');
        cells.push(`<div class="${cls}" title="${events.length ? events.length + ' etkinlik' : ''}">
            <span class="cal-d-num">${d}</span>
            ${events.length ? `<span class="cal-d-dot">${events.length > 1 ? events.length : ''}</span>` : ''}
        </div>`);
    }

    const miniCal = `
        <div class="cal-mini">
            <div class="cal-mini-wdays">${weekdays.map(w => `<span>${w}</span>`).join('')}</div>
            <div class="cal-mini-grid">${cells.join('')}</div>
        </div>`;

    // Appointment cards
    const apptCards = appointments
        .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
        .map(a => {
            const phone = getAppointmentPhone(a);
            const dateStr = new Date(a.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
            return `
                <div class="cal-ecard appt-clickable" data-appointment-id="${a.id}">
                    <div class="cal-ecard-time">${a.time || '--:--'}</div>
                    <div class="cal-ecard-body">
                        <div class="cal-ecard-name">${a.customerName}<span class="cal-ecard-pencil">✏️</span></div>
                        <div class="cal-ecard-row">
                            <span class="cal-ecard-service">${a.serviceName}</span>
                            <span class="cal-ecard-date">📅 ${dateStr}</span>
                        </div>
                        <div class="cal-ecard-row">
                            <span class="cal-ecard-price">${formatCurrency(a.servicePrice)}</span>
                            ${a.notes ? `<span class="cal-ecard-note">📝 ${a.notes}</span>` : ''}
                        </div>
                        <div class="cal-ecard-actions">
                            ${phone ? `<a href="${getWhatsAppReminderUrl(a)}" target="_blank" rel="noopener noreferrer" class="cal-wp-btn" onclick="event.stopPropagation()">${WP_ICON} WhatsApp</a>` : ''}
                            <button type="button" class="cal-delete-btn" data-delete-appt="${a.id}" title="Randevuyu sil">×</button>
                        </div>
                    </div>
                </div>`;
        });

    const sessCards = packageSessions
        .sort((a, b) => a.day - b.day || (a.scheduledTime || '').localeCompare(b.scheduledTime || ''))
        .map(s => {
            const phone = formatPhoneForWhatsApp(s.customerPhone || '');
            const dateStr = new Date(s.date + 'T00:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
            const timeStr = s.scheduledTime ? ` saat ${s.scheduledTime}'de` : '';
            const wpMsg = `Merhaba ${s.customerName}, ${s.serviceName} ${s.sessionNumber}. seans randevunuz ${dateStr}${timeStr} planlandı.`;
            const wpUrl = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(wpMsg)}` : '';
            return `
                <div class="cal-ecard cal-ecard-laser appt-clickable" data-package-id="${s.packageId}" data-session-number="${s.sessionNumber}">
                    <div class="cal-ecard-time laser">${s.scheduledTime || '--:--'}</div>
                    <div class="cal-ecard-body">
                        <div class="cal-ecard-name">${s.customerName}<span class="cal-ecard-pencil">✏️</span></div>
                        <div class="cal-ecard-row">
                            <span class="cal-ecard-service">${s.serviceName} · ${s.sessionNumber}. Seans</span>
                            <span class="cal-ecard-date">📅 ${dateStr}</span>
                        </div>
                        <div class="cal-ecard-row">
                            <span class="cal-ecard-status ${s.status === 'completed' ? 'done' : 'pending'}">${s.status === 'completed' ? '✅ Tamamlandı' : '⏳ Bekliyor'}</span>
                        </div>
                        <div class="cal-ecard-actions">
                            ${wpUrl ? `<a href="${wpUrl}" target="_blank" rel="noopener noreferrer" class="cal-wp-btn" onclick="event.stopPropagation()">${WP_ICON} WhatsApp</a>` : ''}
                        </div>
                    </div>
                </div>`;
        });

    const allCards = [...apptCards, ...sessCards];
    const eventsHtml = allCards.length
        ? `<div class="cal-events-section">
               <div class="cal-events-title">Etkinlikler <span class="cal-events-badge">${totalCount}</span></div>
               ${allCards.join('')}
           </div>`
        : `<div class="empty-state" style="margin-top:16px">Bu ay için henüz etkinlik yok.</div>`;

    monthModalBody.innerHTML = miniCal + eventsHtml;
    monthModal.classList.remove('hidden');
    monthModal.setAttribute('aria-hidden', 'false');
}

function closeMonthModal() {
    monthModal.classList.add('hidden');
    monthModal.setAttribute('aria-hidden', 'true');
}

function fillYearOptions() {
    const cur = new Date().getFullYear();
    const years = [cur - 1, cur, cur + 1, cur + 2];
    yearSelect.innerHTML = years.map(y => `<option value="${y}">${y}</option>`).join('');
    yearSelect.value = cur;
    const disp = document.getElementById('calYearDisplay');
    if (disp) disp.textContent = cur;
}

function switchTab(tabId) {
    tabButtons.forEach(button => {
        button.classList.toggle('active', button.dataset.tab === tabId);
    });
    tabPanels.forEach(panel => {
        const active = panel.id === tabId;
        panel.classList.toggle('active', active);
        panel.classList.toggle('hidden', !active);
    });
}

function getServiceById(id) {
    for (const items of Object.values(getServices())) {
        const match = items.find(s => s.id === id);
        if (match) return match;
    }
    return null;
}

function formatPhoneForWhatsApp(phone) {
    if (!phone) return '';
    let normalized = phone.replace(/[^0-9]/g, '');
    if (normalized.length === 10) {
        normalized = '90' + normalized;
    } else if (normalized.length === 11 && normalized.startsWith('0')) {
        normalized = '90' + normalized.slice(1);
    } else if (!normalized.startsWith('90')) {
        normalized = '90' + normalized;
    }
    return normalized;
}

function getAppointmentPhone(appointment) {
    const ownPhone = appointment.customerPhone ? appointment.customerPhone.trim() : '';
    if (ownPhone) return ownPhone;
    const customer = getCustomers().find(c => c.id === appointment.customerId);
    return customer ? (customer.phone || '').trim() : '';
}

function getWhatsAppReminderUrl(appointment) {
    const phone = formatPhoneForWhatsApp(getAppointmentPhone(appointment));
    const dateStr = new Date(appointment.date).toLocaleDateString('tr-TR');
    const timeStr = appointment.time ? ` saat ${appointment.time}'de` : '';
    const message = `Merhaba ${appointment.customerName}, ${appointment.serviceName} randevunuz ${dateStr}${timeStr} planlandı.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function clearServiceSelection() {
    selectedServiceId = null;
    updateSelectedServiceBadge(null, 0);
    renderServiceTagsForCategory();
}


function setCustomerFormForEdit(customer) {
    selectedCustomerIdForEdit = customer.id;
    customerNameInput.value = customer.fullName;
    customerPhoneInput.value = customer.phone || '';
    customerFormSubmit.textContent = 'Güncelle';
}

function clearCustomerFormEditMode() {
    selectedCustomerIdForEdit = null;
    customerFormSubmit.textContent = 'Kaydet';
    customerForm.reset();
}

function showMessage(element, message, isError = false) {
    element.textContent = message;
    element.style.color = isError ? '#b91c1c' : '#16a34a';
}

customerForm.addEventListener('submit', event => {
    event.preventDefault();
    const fullName = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();

    if (!fullName) {
        showMessage(customerMessage, 'Ad soyad girmeniz gerekiyor.', true);
        return;
    }

    const customers = getCustomers();
    const normalizedPhone = phone.replace(/\D/g, '');
    const duplicate = customers.find(c =>
        c.id !== selectedCustomerIdForEdit &&
        c.fullName.trim().toLowerCase() === fullName.trim().toLowerCase() &&
        c.phone.replace(/\D/g, '') === normalizedPhone
    );

    if (duplicate) {
        showMessage(customerMessage, 'Bu müşteri zaten kayıtlı.', true);
        return;
    }

    if (selectedCustomerIdForEdit) {
        const index = customers.findIndex(c => c.id === selectedCustomerIdForEdit);
        if (index !== -1) {
            customers[index] = { id: selectedCustomerIdForEdit, fullName, phone };
            saveCustomers(customers);
            renderCustomers(customerSearch.value);
            renderCustomerOptions();
            clearCustomerFormEditMode();
            showMessage(customerMessage, 'Müşteri güncellendi.');
            return;
        }
    }

    customers.push({ id: crypto.randomUUID(), fullName, phone });
    saveCustomers(customers);
    renderCustomers(customerSearch.value);
    renderCustomerOptions();
    customerForm.reset();
    showMessage(customerMessage, 'Müşteri kaydedildi.');
});

customerSearch.addEventListener('input', event => {
    renderCustomers(event.target.value);
});

customersGrid.addEventListener('click', event => {
    const editBtn = event.target.closest('.btn-edit');
    if (editBtn) {
        const customerId = editBtn.dataset.customerId;
        const customer = getCustomers().find(c => c.id === customerId);
        if (!customer) return;
        setCustomerFormForEdit(customer);
        customerNameInput.focus();
        return;
    }

    const deleteBtn = event.target.closest('.btn-delete');
    if (deleteBtn) {
        const customerId = deleteBtn.dataset.customerId;
        if (!confirm('Bu müşteriyi silmek istediğinize emin misiniz?')) return;
        const customers = getCustomers().filter(c => c.id !== customerId);
        saveCustomers(customers);
        if (selectedCustomerIdForEdit === customerId) {
            clearCustomerFormEditMode();
        }
        renderCustomers(customerSearch.value);
        renderCustomerOptions();
        showMessage(customerMessage, 'Müşteri silindi.');
        return;
    }
});

appointmentForm.addEventListener('submit', event => {
    event.preventDefault();
    const customerId = appointmentCustomerSelect.value;
    const date = appointmentDate.value;
    const time = appointmentTime.value;
    const notes = appointmentNotes.value.trim();

    if (!customerId) {
        showMessage(appointmentMessage, 'Lütfen müşteri seçin.', true);
        return;
    }

    if (!selectedServiceId) {
        showMessage(appointmentMessage, 'Lütfen bir hizmet seçin.', true);
        return;
    }

    if (!date) {
        showMessage(appointmentMessage, 'Lütfen tarih seçin.', true);
        return;
    }

    if (!time) {
        showMessage(appointmentMessage, 'Lütfen saat seçin.', true);
        return;
    }

    const customer = getCustomers().find(c => c.id === customerId);
    const service = getServiceById(selectedServiceId);
    const appointments = getAppointments();
    const customerNameValue = customer ? customer.fullName : '';
    const customerPhoneValue = customer ? (customer.phone || '') : '';
    const manualPrice = Number(appointmentPrice.value);
    const servicePrice = manualPrice > 0 ? manualPrice : service.price;

    if (isNaN(servicePrice) || servicePrice <= 0) {
        showMessage(appointmentMessage, 'Lütfen geçerli bir fiyat girin.', true);
        return;
    }

    if (selectedServiceId === 'laser') {
        const pkg = createLaserPackage(
            customerId,
            customerNameValue || customer.fullName,
            customerPhoneValue || customer?.phone || '',
            date,
            servicePrice,
            time
        );
        const packages = getPackages();
        packages.push(pkg);
        savePackages(packages);
        appointmentForm.reset();
        clearServiceSelection();
        showCustomerInfo(appointmentCustomerSelect.value);
        renderPackages();
        showMessage(appointmentMessage, '8 seanslık lazer epilasyon paketi oluşturuldu.');
        switchTab('packagesTab');
        return;
    }

    appointments.push({
        id: crypto.randomUUID(),
        customerId,
        customerName: customerNameValue || customer.fullName,
        customerPhone: customerPhoneValue || customer.phone,
        serviceId: service.id,
        serviceName: service.label,
        servicePrice,
        date,
        time,
        notes
    });

    saveAppointments(appointments);
    appointmentForm.reset();
    clearServiceSelection();
    showCustomerInfo(appointmentCustomerSelect.value);
    renderCalendar(yearSelect.value);
    showMessage(appointmentMessage, 'Randevu kaydedildi.');
});

packagesContainer.addEventListener('click', event => {
    const card = event.target.closest('.package-summary-card');
    if (!card) return;
    openPackageModal(card.dataset.packageId);
});

packageModalBody.addEventListener('click', event => {
    const completeBtn = event.target.closest('.btn-complete-session');
    if (completeBtn) {
        const packageId = completeBtn.dataset.packageId;
        const sessionNumber = Number(completeBtn.dataset.sessionNumber);
        const packages = getPackages();
        const pkg = packages.find(p => p.id === packageId);
        if (!pkg) return;
        const session = pkg.sessions.find(s => s.number === sessionNumber);
        if (!session || session.status === 'completed') return;
        session.status = 'completed';
        session.completedDate = new Date().toISOString().split('T')[0];
        savePackages(packages);
        renderPackages();
        openPackageModal(packageId);
        renderCalendar(yearSelect.value);
        return;
    }

    const payBtn = event.target.closest('.btn-add-payment');
    if (payBtn) {
        const packageId = payBtn.dataset.packageId;
        const amountInput = document.getElementById('paymentAmount');
        const noteInput = document.getElementById('paymentNote');
        const amount = Number(amountInput.value);
        if (!amount || amount <= 0) {
            amountInput.style.borderColor = '#ef4444';
            amountInput.focus();
            return;
        }
        const packages = getPackages();
        const pkg = packages.find(p => p.id === packageId);
        if (!pkg) return;
        if (!pkg.payments) pkg.payments = [];
        pkg.payments.push({
            id: crypto.randomUUID(),
            amount,
            date: new Date().toISOString().split('T')[0],
            note: noteInput ? noteInput.value.trim() : ''
        });
        savePackages(packages);
        renderPackages();
        openPackageModal(packageId);
        return;
    }
});

monthModalBody.addEventListener('click', event => {
    if (event.target.closest('a')) return;

    // Silme butonu
    const deleteBtn = event.target.closest('[data-delete-appt]');
    if (deleteBtn) {
        const id = deleteBtn.dataset.deleteAppt;
        const appts = getAppointments();
        const appt = appts.find(a => a.id === id);
        if (!appt) return;
        if (!confirm(`"${appt.customerName} — ${appt.serviceName}" randevusunu silmek istediğinize emin misiniz?`)) return;
        saveAppointments(appts.filter(a => a.id !== id));
        renderCalendar(yearSelect.value);
        renderDashboard();
        openMonthModal(currentModalYear, currentModalMonth);
        return;
    }

    const apptCard = event.target.closest('.appt-clickable[data-appointment-id]');
    if (apptCard) { openApptEditModal(apptCard.dataset.appointmentId); return; }
    const sessCard = event.target.closest('.appt-clickable[data-package-id]');
    if (sessCard) { openSessionEditModal(sessCard.dataset.packageId, Number(sessCard.dataset.sessionNumber)); }
});

monthModalClose.addEventListener('click', closeMonthModal);
monthModal.addEventListener('click', event => {
    if (event.target === monthModal) closeMonthModal();
});

packageModalClose.addEventListener('click', closePackageModal);
packageModal.addEventListener('click', event => {
    if (event.target === packageModal) closePackageModal();
});

apptEditModalClose.addEventListener('click', closeApptEditModal);
document.getElementById('apptEditCancel').addEventListener('click', closeApptEditModal);
apptEditModal.addEventListener('click', event => {
    if (event.target === apptEditModal) closeApptEditModal();
});

apptEditForm.addEventListener('submit', event => {
    event.preventDefault();
    if (editingAppointmentId) {
        const appointments = getAppointments();
        const idx = appointments.findIndex(a => a.id === editingAppointmentId);
        if (idx !== -1) {
            appointments[idx] = { ...appointments[idx], date: apptEditDate.value, time: apptEditTime.value, notes: apptEditNotes.value.trim() };
            saveAppointments(appointments);
        }
        renderCalendar(yearSelect.value);
        renderDashboard();
    } else if (editingSession) {
        const { packageId, sessionNumber } = editingSession;
        const packages = getPackages();
        const pkg = packages.find(p => p.id === packageId);
        if (pkg) {
            const session = pkg.sessions.find(s => s.number === sessionNumber);
            if (session) session.scheduledDate = apptEditDate.value;
            pkg.scheduledTime = apptEditTime.value;
            savePackages(packages);
        }
        renderCalendar(yearSelect.value);
        renderPackages();
        renderDashboard();
    }
    closeApptEditModal();
    openMonthModal(currentModalYear, currentModalMonth);
});

document.addEventListener('keyup', event => {
    if (event.key === 'Escape') {
        if (!apptEditModal.classList.contains('hidden')) { closeApptEditModal(); return; }
        if (!packageModal.classList.contains('hidden')) { closePackageModal(); return; }
        if (!monthModal.classList.contains('hidden')) closeMonthModal();
    }
});

appointmentCustomerSelect.addEventListener('change', () => showCustomerInfo(appointmentCustomerSelect.value));

yearSelect.addEventListener('change', () => {
    const disp = document.getElementById('calYearDisplay');
    if (disp) disp.textContent = yearSelect.value;
    renderCalendar(yearSelect.value);
});

tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        switchTab(button.dataset.tab);
        if (button.dataset.tab === 'dashboardTab') renderDashboard();
    });
});

function renderTopbarUser() {
    const raw = localStorage.getItem('beauty_salon_user');
    if (!raw) return;
    const user = JSON.parse(raw);
    const container = document.getElementById('topbarUser');
    if (!container) return;
    container.innerHTML = `
        <span class="topbar-user-name">${user.fullName}</span>
        <span class="topbar-user-badge">${user.role}</span>
        <button class="btn-logout" id="logoutBtn">Çıkış</button>
    `;
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('beauty_salon_token');
        localStorage.removeItem('beauty_salon_user');
        window.location.href = '/login.html';
    });
}

window.addEventListener('DOMContentLoaded', () => {
    renderTopbarUser();
    fillYearOptions();
    renderDashboard();
    renderCustomers();
    renderCustomerOptions();
    renderServiceCategoryTabs();
    renderServiceTagsForCategory();
    showCustomerInfo(appointmentCustomerSelect.value);
    renderCalendar(yearSelect.value);
    renderPackages();

    document.getElementById('btnManageServices')?.addEventListener('click', () => {
        renderServicesModal();
        const modal = document.getElementById('servicesModal');
        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
    });

    document.getElementById('servicesModalClose')?.addEventListener('click', () => {
        const modal = document.getElementById('servicesModal');
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
    });

    document.getElementById('servicesModal')?.addEventListener('click', e => {
        if (e.target === document.getElementById('servicesModal')) {
            e.target.classList.add('hidden');
            e.target.setAttribute('aria-hidden', 'true');
        }
    });

    document.getElementById('calPrevYear')?.addEventListener('click', () => {
        const opts = Array.from(yearSelect.options).map(o => Number(o.value));
        const idx = opts.indexOf(Number(yearSelect.value));
        if (idx > 0) { yearSelect.value = opts[idx - 1]; yearSelect.dispatchEvent(new Event('change')); }
    });

    document.getElementById('calNextYear')?.addEventListener('click', () => {
        const opts = Array.from(yearSelect.options).map(o => Number(o.value));
        const idx = opts.indexOf(Number(yearSelect.value));
        if (idx < opts.length - 1) { yearSelect.value = opts[idx + 1]; yearSelect.dispatchEvent(new Event('change')); }
    });
});

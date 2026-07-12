// =========================================================
// GharSaaf — shared behaviour across pages
// (Demo site: no backend. State passes between pages via
// URL query params only — nothing written to storage.)
// =========================================================

/* ---------- mobile nav ---------- */
function initNav(){
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if(!toggle || !links) return;
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
}

/* ---------- before / after hero slider ---------- */
function initHeroSlider(){
  const slider = document.getElementById('cleanSlider');
  const cleanLayer = document.getElementById('cleanLayer');
  const handle = document.getElementById('sliderHandle');
  if(!slider || !cleanLayer) return;
  const update = (val) => {
    cleanLayer.style.clipPath = `polygon(0 0, ${val}% 0, ${val}% 100%, 0 100%)`;
    if(handle) handle.style.left = val + '%';
  };
  update(slider.value);
  slider.addEventListener('input', (e) => update(e.target.value));
}

/* ---------- simple validators ---------- */
const Validate = {
  required(v){ return v.trim().length > 0; },
  email(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
  phone(v){ return /^[6-9]\d{9}$/.test(v.trim()); },
  minLen(v, n){ return v.trim().length >= n; }
};

function showFieldError(fieldEl, msg){
  fieldEl.classList.add('error');
  const em = fieldEl.querySelector('.error-msg');
  if(em) em.textContent = msg;
}
function clearFieldError(fieldEl){
  fieldEl.classList.remove('error');
}

/* ---------- query string helpers ---------- */
function qs(name){
  return new URLSearchParams(window.location.search).get(name);
}
function buildUrl(base, params){
  const url = new URL(base, window.location.href);
  Object.entries(params).forEach(([k,v]) => { if(v) url.searchParams.set(k, v); });
  return url.pathname + url.search;
}

/* ---------- services catalog (shared by services.html + booking.html) ---------- */
const SERVICES = [
  { id:'flat-cleaning', name:'Flat Cleaning', price:'₹1,499', time:'3–4 hrs', icon:'flat' },
  { id:'house-cleaning', name:'House Cleaning', price:'₹2,499', time:'5–6 hrs', icon:'house' },
  { id:'carpet-cleaning', name:'Carpet Cleaning', price:'₹899', time:'1–2 hrs', icon:'carpet' },
  { id:'kitchen-cleaning', name:'Kitchen Cleaning', price:'₹1,199', time:'2–3 hrs', icon:'kitchen' },
  { id:'appliances', name:'Appliances Cleaning', price:'₹699', time:'1 hr', icon:'appliance' },
  { id:'washroom', name:'Washroom Cleaning', price:'₹599', time:'45 min', icon:'washroom' },
  { id:'bathroom', name:'Bathroom Deep Clean', price:'₹799', time:'1–2 hrs', icon:'bathroom' },
  { id:'tank-cleaning', name:'Tank Cleaning', price:'₹999', time:'1 hr', icon:'tank' },
  { id:'tanki-cleaning', name:'Tanki Cleaning', price:'₹999', time:'1 hr', icon:'tanki' },
  { id:'glass-cleaning', name:'Glass Cleaning', price:'₹499', time:'45 min', icon:'glass' },
  { id:'chair-cleaning', name:'Chair Cleaning', price:'₹349', time:'30 min', icon:'chair' },
  { id:'sofa-cleaning', name:'Sofa Cleaning', price:'₹899', time:'1–2 hrs', icon:'sofa' },
  { id:'fridge-cleaning', name:'Fridge Cleaning', price:'₹599', time:'45 min', icon:'fridge' },
  { id:'chimney-cleaning', name:'Chimney Cleaning', price:'₹1,099', time:'1–2 hrs', icon:'chimney' }
];

function serviceIconSvg(kind){
  // small consistent line-icon set, one path family, currentColor
  const icons = {
    flat:'<path d="M4 21V10l8-6 8 6v11" /><path d="M9 21v-7h6v7" />',
    house:'<path d="M3 12l9-8 9 8" /><path d="M6 10v10h12V10" /><path d="M10 20v-6h4v6" />',
    carpet:'<rect x="4" y="6" width="16" height="12" rx="1.5"/><path d="M4 10h16M4 14h16"/>',
    kitchen:'<path d="M6 3v6a3 3 0 0 0 6 0V3M9 9v12"/><path d="M17 3v18M15 3v6a2 2 0 0 0 4 0V3"/>',
    appliance:'<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="14" r="4"/><path d="M8 7h.01"/>',
    washroom:'<circle cx="12" cy="6" r="2"/><path d="M12 8v6M8 20l4-6 4 6"/>',
    bathroom:'<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-3Z"/><path d="M7 12V7a2 2 0 0 1 4 0"/>',
    tank:'<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M6 10h12"/>',
    tanki:'<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M6 14h12"/>',
    glass:'<path d="M12 3v3M6 8h12l-1.2 11a2 2 0 0 1-2 1.8h-5.6a2 2 0 0 1-2-1.8L6 8Z"/>',
    chair:'<path d="M6 4h12v9H6z"/><path d="M6 13v7M18 13v7M6 20h12"/>',
    sofa:'<path d="M4 12v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M4 12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2M7 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/>',
    fridge:'<rect x="6" y="2" width="12" height="20" rx="1.5"/><path d="M6 9h12M9 4v3M9 12v4"/>',
    chimney:'<path d="M8 21V9l3-5h2l3 5v12"/><path d="M8 13h8"/>'
  };
  return icons[kind] || icons.house;
}

/* ---------- render services grid (used on services.html) ---------- */
function renderServiceGrid(targetId, limit){
  const grid = document.getElementById(targetId);
  if(!grid) return;
  const list = limit ? SERVICES.slice(0, limit) : SERVICES;
  grid.innerHTML = list.map(s => `
    <article class="svc-card" tabindex="0">
      <div class="svc-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${serviceIconSvg(s.icon)}</svg></div>
      <h3>${s.name}</h3>
      <div class="svc-meta"><span>${s.price} onwards</span><span>${s.time}</span></div>
      <a class="btn btn-ghost btn-block" href="${buildUrl('booking.html', {service:s.name})}">Select &amp; Book</a>
    </article>
  `).join('');
}

/* ---------- populate booking form service field from query param ---------- */
function prefillBookingService(){
  const input = document.getElementById('svcInput');
  const label = document.getElementById('svcLabel');
  if(!input) return;
  const chosen = qs('service') || 'Choose a service';
  input.value = chosen;
  if(label) label.textContent = chosen === 'Choose a service' ? 'No service selected yet' : chosen;
}

/* ---------- booking form submit -> confirmation.html ---------- */
function initBookingForm(){
  const form = document.getElementById('bookingForm');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const name = form.querySelector('#custName');
    const mobile = form.querySelector('#custMobile');
    const address = form.querySelector('#custAddress');
    const date = form.querySelector('#slotDate');
    const time = form.querySelector('#slotTime');

    [name, mobile, address, date, time].forEach(f => clearFieldError(f.closest('.field')));

    if(!Validate.required(name.value)){ showFieldError(name.closest('.field'), 'Please enter your name.'); valid = false; }
    if(!Validate.phone(mobile.value)){ showFieldError(mobile.closest('.field'), 'Enter a valid 10-digit mobile number.'); valid = false; }
    if(!Validate.minLen(address.value, 8)){ showFieldError(address.closest('.field'), 'Please enter your full address.'); valid = false; }
    if(!Validate.required(date.value)){ showFieldError(date.closest('.field'), 'Please pick a date.'); valid = false; }
    if(!Validate.required(time.value)){ showFieldError(time.closest('.field'), 'Please pick a time slot.'); valid = false; }

    if(!valid) return;

    const bookingId = 'GS' + Math.floor(100000 + Math.random()*899999);
    window.location.href = buildUrl('confirmation.html', {
      id: bookingId,
      service: document.getElementById('svcInput').value,
      name: name.value,
      mobile: mobile.value,
      address: address.value,
      date: date.value,
      time: time.value
    });
  });
}

/* ---------- confirmation page render ---------- */
function renderConfirmation(){
  const box = document.getElementById('confirmBox');
  if(!box) return;
  const data = {
    id: qs('id') || 'GS000000',
    service: qs('service') || '—',
    name: qs('name') || '—',
    mobile: qs('mobile') || '—',
    address: qs('address') || '—',
    date: qs('date') || '—',
    time: qs('time') || '—'
  };
  document.getElementById('bookingIdTag').textContent = data.id;
  const rows = [
    ['Service', data.service],
    ['Name', data.name],
    ['Mobile', data.mobile],
    ['Address', data.address],
    ['Date', data.date],
    ['Time slot', data.time]
  ];
  box.innerHTML = rows.map(([label, val]) => `
    <div class="confirm-row"><span>${label}</span><strong>${val}</strong></div>
  `).join('');
}

/* ---------- auth forms (demo only, no real backend) ---------- */
function initSignupForm(){
  const form = document.getElementById('signupForm');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const name = form.querySelector('#suName');
    const email = form.querySelector('#suEmail');
    const phone = form.querySelector('#suPhone');
    const pass = form.querySelector('#suPassword');
    [name, email, phone, pass].forEach(f => clearFieldError(f.closest('.field')));

    if(!Validate.required(name.value)){ showFieldError(name.closest('.field'), 'Please enter your full name.'); valid = false; }
    if(!Validate.email(email.value)){ showFieldError(email.closest('.field'), 'Enter a valid email address.'); valid = false; }
    if(!Validate.phone(phone.value)){ showFieldError(phone.closest('.field'), 'Enter a valid 10-digit number.'); valid = false; }
    if(!Validate.minLen(pass.value, 6)){ showFieldError(pass.closest('.field'), 'Password should be at least 6 characters.'); valid = false; }

    if(!valid) return;
    window.location.href = buildUrl('dashboard.html', { name: name.value });
  });
}

function initSigninForm(){
  const form = document.getElementById('signinForm');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const email = form.querySelector('#siEmail');
    const pass = form.querySelector('#siPassword');
    [email, pass].forEach(f => clearFieldError(f.closest('.field')));

    if(!Validate.email(email.value)){ showFieldError(email.closest('.field'), 'Enter a valid email address.'); valid = false; }
    if(!Validate.required(pass.value)){ showFieldError(pass.closest('.field'), 'Please enter your password.'); valid = false; }
    if(!valid) return;

    const displayName = email.value.split('@')[0];
    window.location.href = buildUrl('dashboard.html', { name: displayName });
  });
}

function renderDashboardGreeting(){
  const el = document.getElementById('dashName');
  if(!el) return;
  const name = qs('name') || 'Friend';
  el.textContent = name.charAt(0).toUpperCase() + name.slice(1);
}

/* ---------- admin panel mock data ---------- */
const MOCK_BOOKINGS = [
  { id:'GS482913', customer:'Ritika Sharma', service:'Flat Cleaning', date:'12 Jul 2026', slot:'10:00 AM', status:'Pending', team:'—' },
  { id:'GS482914', customer:'Aman Verma', service:'Sofa Cleaning', date:'12 Jul 2026', slot:'02:00 PM', status:'Assigned', team:'Team Alpha' },
  { id:'GS482915', customer:'Neha Gupta', service:'Kitchen Cleaning', date:'13 Jul 2026', slot:'09:00 AM', status:'In Progress', team:'Team Bravo' },
  { id:'GS482916', customer:'Vikram Singh', service:'Tank Cleaning', date:'13 Jul 2026', slot:'11:30 AM', status:'Completed', team:'Team Charlie' },
  { id:'GS482917', customer:'Priya Nair', service:'Bathroom Deep Clean', date:'14 Jul 2026', slot:'04:00 PM', status:'Pending', team:'—' },
  { id:'GS482918', customer:'Karan Mehta', service:'Chimney Cleaning', date:'14 Jul 2026', slot:'01:00 PM', status:'Assigned', team:'Team Alpha' },
  { id:'GS482919', customer:'Simran Kaur', service:'Carpet Cleaning', date:'15 Jul 2026', slot:'10:30 AM', status:'Completed', team:'Team Bravo' }
];
const TEAMS = ['Team Alpha', 'Team Bravo', 'Team Charlie', 'Team Delta'];

function statusBadgeClass(status){
  return { Pending:'badge-coral', Assigned:'badge-teal', 'In Progress':'badge-amber', Completed:'badge-teal' }[status] || 'badge-teal';
}

function renderAdminTable(filter = 'All'){
  const tbody = document.getElementById('adminTbody');
  if(!tbody) return;
  const rows = MOCK_BOOKINGS.filter(b => filter === 'All' || b.status === filter);
  tbody.innerHTML = rows.map((b, i) => `
    <tr>
      <td class="mono">${b.id}</td>
      <td>${b.customer}</td>
      <td>${b.service}</td>
      <td>${b.date}<br><span class="muted">${b.slot}</span></td>
      <td><span class="badge ${statusBadgeClass(b.status)}">${b.status}</span></td>
      <td>
        <select class="team-select" data-id="${b.id}" ${b.status==='Completed' ? 'disabled' : ''}>
          <option value="—" ${b.team==='—'?'selected':''}>Unassigned</option>
          ${TEAMS.map(t => `<option value="${t}" ${b.team===t?'selected':''}>${t}</option>`).join('')}
        </select>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.team-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const id = e.target.dataset.id;
      const record = MOCK_BOOKINGS.find(b => b.id === id);
      if(record){
        record.team = e.target.value;
        if(record.status === 'Pending' && record.team !== '—') record.status = 'Assigned';
        renderAdminTable(document.getElementById('statusFilter').value);
      }
    });
  });

  const countEl = document.getElementById('resultCount');
  if(countEl) countEl.textContent = `${rows.length} booking${rows.length===1?'':'s'}`;
}

function initAdminFilters(){
  const select = document.getElementById('statusFilter');
  if(!select) return;
  select.addEventListener('change', (e) => renderAdminTable(e.target.value));
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHeroSlider();
  renderServiceGrid('servicesGrid', 6);
  renderServiceGrid('servicesGridFull');
  prefillBookingService();
  initBookingForm();
  renderConfirmation();
  initSignupForm();
  initSigninForm();
  renderDashboardGreeting();
  renderAdminTable();
  initAdminFilters();
});

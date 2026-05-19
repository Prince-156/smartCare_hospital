const NAV_ITEMS = [
  { href: 'dashboard.html', icon: '⊞', label: 'Dashboard', roles: 'all' },
  { href: 'patients.html', icon: '👤', label: 'Patients', roles: 'all' },
  { href: 'doctors.html', icon: '🩺', label: 'Doctors', roles: 'admin,doctor,receptionist' },
  { href: 'departments.html', icon: '🏥', label: 'Departments', roles: 'admin,receptionist' },
  { href: 'appointments.html', icon: '📅', label: 'Appointments', roles: 'all' },
  { href: 'admissions.html', icon: '🛏', label: 'Admissions', roles: 'admin,doctor,receptionist' },
  { href: 'billing.html', icon: '🧾', label: 'Billing', roles: 'admin,accountant,receptionist' },
  { href: 'payments.html', icon: '💳', label: 'Payments', roles: 'admin,accountant' },
  { href: 'medicines.html', icon: '💊', label: 'Medicines', roles: 'admin,pharmacist' },
  { href: 'laboratory.html', icon: '🔬', label: 'Laboratory', roles: 'admin,lab_technician,doctor' },
  { href: 'reports.html', icon: '📊', label: 'Reports', roles: 'admin,accountant' },
  { href: 'users.html', icon: '👥', label: 'Users', roles: 'admin' },
];

const renderLayout = (activeHref) => {
  const user = getUser();
  const role = user.role || '';
  const currentPage = activeHref || window.location.pathname.split('/').pop();

  const sidebarItems = NAV_ITEMS.filter(item => item.roles === 'all' || item.roles.split(',').includes(role))
    .map(item => {
      const active = currentPage === item.href;
      return `<a href="${item.href}" class="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'}">
        <span class="text-base">${item.icon}</span><span>${item.label}</span>
      </a>`;
    }).join('');

  const mobileItems = NAV_ITEMS.slice(0, 5).map(item => {
    const active = currentPage === item.href;
    return `<a href="${item.href}" class="flex flex-col items-center gap-0.5 text-xs ${active ? 'text-blue-600' : 'text-gray-500'}">
      <span class="text-lg">${item.icon}</span><span>${item.label}</span>
    </a>`;
  }).join('');

  const layout = `
  <div class="flex h-screen bg-gray-50 dark:bg-slate-900 overflow-hidden">
    <!-- Sidebar -->
    <aside id="sidebar" class="w-64 bg-slate-800 dark:bg-slate-950 flex flex-col fixed inset-y-0 left-0 z-30 transform -translate-x-full lg:translate-x-0 transition-transform duration-300">
      <div class="flex items-center gap-3 px-5 py-5 border-b border-slate-700">
        <div class="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">S</div>
        <div><p class="text-white font-bold text-sm">SmartCare</p><p class="text-slate-400 text-xs">Hospital</p></div>
      </div>
      <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">${sidebarItems}</nav>
      <div class="px-4 py-4 border-t border-slate-700">
        <div class="flex items-center gap-3 mb-3">
          <div class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold" data-user-avatar></div>
          <div class="flex-1 min-w-0">
            <p class="text-white text-xs font-medium truncate" data-user-name></p>
            <p class="text-slate-400 text-xs capitalize" data-user-role></p>
          </div>
        </div>
        <div class="flex gap-2">
          <a href="profile.html" class="flex-1 text-center text-xs text-slate-300 hover:text-white py-1.5 rounded bg-slate-700 hover:bg-slate-600 transition">Profile</a>
          <button onclick="logout()" class="flex-1 text-xs text-slate-300 hover:text-white py-1.5 rounded bg-slate-700 hover:bg-red-600 transition">Logout</button>
        </div>
      </div>
    </aside>
    <!-- Overlay -->
    <div id="sidebarOverlay" class="fixed inset-0 bg-black/50 z-20 lg:hidden hidden" onclick="toggleSidebar()"></div>
    <!-- Main -->
    <div class="flex-1 flex flex-col lg:ml-64 min-h-screen">
      <!-- Topbar -->
      <header class="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div class="flex items-center gap-3">
          <button onclick="toggleSidebar()" class="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
          <h1 id="pageTitle" class="text-base font-semibold text-gray-800 dark:text-white"></h1>
        </div>
        <div class="flex items-center gap-2">
          <button id="darkToggle" class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400" title="Toggle dark mode">🌙</button>
          <a href="profile.html" class="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
            <div class="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold" data-user-avatar></div>
            <span class="text-sm text-gray-700 dark:text-gray-300 hidden sm:block" data-user-name></span>
          </a>
        </div>
      </header>
      <!-- Content -->
      <main class="flex-1 overflow-y-auto p-4 md:p-6 pb-20 lg:pb-6" id="mainContent">`;

  const layoutEnd = `</main>
    </div>
  </div>
  <!-- Mobile Bottom Nav -->
  <nav class="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 flex justify-around py-2 z-20">
    ${mobileItems}
  </nav>`;

  return { layout, layoutEnd };
};

const toggleSidebar = () => {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  sidebar.classList.toggle('-translate-x-full');
  overlay.classList.toggle('hidden');
};

const injectLayout = (title, contentHtml) => {
  const { layout, layoutEnd } = renderLayout();
  document.body.innerHTML = layout + contentHtml + layoutEnd;
  document.getElementById('pageTitle').textContent = title;
  initUserUI();
  initDarkMode();
};

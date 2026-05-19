const API = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');
const getUser = () => JSON.parse(localStorage.getItem('user') || '{}');

const authHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` });

const apiFetch = async (url, options = {}) => {
  const res = await fetch(`${API}${url}`, { headers: authHeaders(), ...options });
  if (res.status === 401) { logout(); return; }
  return res.json();
};

const logout = () => {
  localStorage.clear();
  window.location.href = 'login.html';
};

const requireAuth = () => {
  if (!getToken()) window.location.href = 'login.html';
};

const toast = (msg, type = 'success') => {
  const t = document.createElement('div');
  const colors = { success: 'bg-green-500', error: 'bg-red-500', warning: 'bg-yellow-500', info: 'bg-blue-500' };
  t.className = `fixed top-4 right-4 z-50 px-5 py-3 rounded-lg text-white text-sm font-medium shadow-lg transition-all ${colors[type] || colors.success}`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
};

const showLoading = (el) => { if (el) el.innerHTML = `<tr><td colspan="20" class="text-center py-10 text-gray-400"><div class="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div><p class="mt-2">Loading...</p></td></tr>`; };

const showEmpty = (el, msg = 'No records found.') => { if (el) el.innerHTML = `<tr><td colspan="20" class="text-center py-10 text-gray-400">${msg}</td></tr>`; };

const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-';
const formatDateTime = (d) => d ? new Date(d).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';
const formatCurrency = (n) => `$${parseFloat(n || 0).toFixed(2)}`;

const statusBadge = (status) => {
  const map = {
    Active: 'bg-green-100 text-green-700', Discharged: 'bg-gray-100 text-gray-600',
    Scheduled: 'bg-blue-100 text-blue-700', Completed: 'bg-green-100 text-green-700',
    Cancelled: 'bg-red-100 text-red-700', 'No-Show': 'bg-yellow-100 text-yellow-700',
    Paid: 'bg-green-100 text-green-700', Unpaid: 'bg-red-100 text-red-700',
    Partial: 'bg-yellow-100 text-yellow-700', Pending: 'bg-yellow-100 text-yellow-700',
  };
  return `<span class="px-2 py-1 rounded-full text-xs font-medium ${map[status] || 'bg-gray-100 text-gray-600'}">${status}</span>`;
};

const renderPagination = (container, total, page, limit, onPage) => {
  const pages = Math.ceil(total / limit);
  if (pages <= 1) { container.innerHTML = ''; return; }
  let html = `<div class="flex items-center gap-1">`;
  html += `<button onclick="(${onPage})(${page - 1})" ${page === 1 ? 'disabled' : ''} class="px-3 py-1 rounded border text-sm disabled:opacity-40 hover:bg-gray-50">Prev</button>`;
  for (let i = 1; i <= pages; i++) {
    html += `<button onclick="(${onPage})(${i})" class="px-3 py-1 rounded border text-sm ${i === page ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'}">${i}</button>`;
  }
  html += `<button onclick="(${onPage})(${page + 1})" ${page === pages ? 'disabled' : ''} class="px-3 py-1 rounded border text-sm disabled:opacity-40 hover:bg-gray-50">Next</button>`;
  html += `</div><span class="text-sm text-gray-500">Total: ${total}</span>`;
  container.innerHTML = html;
};

const initUserUI = () => {
  const user = getUser();
  document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user.full_name || 'User');
  document.querySelectorAll('[data-user-role]').forEach(el => el.textContent = user.role || '');
  document.querySelectorAll('[data-user-avatar]').forEach(el => el.textContent = (user.full_name || 'U')[0].toUpperCase());
  // Role-based nav visibility
  const role = user.role;
  document.querySelectorAll('[data-roles]').forEach(el => {
    const allowed = el.dataset.roles.split(',');
    if (!allowed.includes(role) && !allowed.includes('all')) el.style.display = 'none';
  });
};

const openModal = (id) => document.getElementById(id)?.classList.remove('hidden');
const closeModal = (id) => document.getElementById(id)?.classList.add('hidden');

// Dark mode
const initDarkMode = () => {
  const saved = localStorage.getItem('darkMode') === 'true';
  if (saved) document.documentElement.classList.add('dark');
  document.getElementById('darkToggle')?.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('darkMode', document.documentElement.classList.contains('dark'));
  });
};

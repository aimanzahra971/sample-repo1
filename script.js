(function(){
const CONTACTS_KEY = 'contacts_v1';
let contacts = [];

function loadContacts() {
  const raw = localStorage.getItem(CONTACTS_KEY);
  contacts = raw ? JSON.parse(raw) : [];
}

function saveContacts() {
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
}

function showAlert(message, type='success') {
  const placeholder = document.getElementById('alert-placeholder');
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  </div>`;
  placeholder.appendChild(wrapper);
  setTimeout(()=> {
    const alertEl = wrapper.querySelector('.alert');
    if (alertEl) {
      const alert = bootstrap.Alert.getOrCreateInstance(alertEl);
      alert.close();
    }
  }, 3000);
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m];});
}

function renderContacts() {
  const tbody = document.getElementById('contacts-body');
  tbody.innerHTML = '';
  if (contacts.length === 0) {
    document.getElementById('empty-note').style.display = 'block';
    return;
  }
  document.getElementById('empty-note').style.display = 'none';
  contacts.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(c.name)}</td>
      <td>${escapeHtml(c.email)}</td>
      <td>${escapeHtml(c.phone)}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary me-1 edit-btn" data-id="${c.id}">Edit</button>
        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${c.id}">Delete</button>
      </td>`;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteContact(btn.dataset.id));
  });
  tbody.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(btn.dataset.id));
  });
}

function addContact(e) {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  if (!name || !email || !phone) { showAlert('Please fill all fields', 'danger'); return; }
  const id = String(Date.now());
  contacts.push({id, name, email, phone});
  saveContacts();
  renderContacts();
  document.getElementById('add-contact-form').reset();
  showAlert('Contact added ✅', 'success');
}

function deleteContact(id) {
  if (!confirm('Delete this contact?')) return;
  contacts = contacts.filter(c => c.id !== id);
  saveContacts();
  renderContacts();
  showAlert('Contact deleted ⚠️', 'warning');
}

let editModal = null;
function openEditModal(id) {
  const c = contacts.find(x => x.id === id);
  if (!c) return;
  document.getElementById('edit-id').value = c.id;
  document.getElementById('edit-name').value = c.name;
  document.getElementById('edit-email').value = c.email;
  document.getElementById('edit-phone').value = c.phone;
  if (!editModal) {
    const modalEl = document.getElementById('editModal');
    editModal = new bootstrap.Modal(modalEl);
  }
  editModal.show();
}

function saveEdit(e) {
  e.preventDefault();
  const id = document.getElementById('edit-id').value;
  const name = document.getElementById('edit-name').value.trim();
  const email = document.getElementById('edit-email').value.trim();
  const phone = document.getElementById('edit-phone').value.trim();
  if (!name || !email || !phone) { showAlert('Please fill all fields', 'danger'); return; }
  const idx = contacts.findIndex(c => c.id === id);
  if (idx === -1) { showAlert('Contact not found', 'danger'); return; }
  contacts[idx] = {id, name, email, phone};
  saveContacts();
  renderContacts();
  if (editModal) editModal.hide();
  showAlert('Contact updated ✅', 'success');
}

document.addEventListener('DOMContentLoaded', () => {
  loadContacts();
  renderContacts();
  document.getElementById('add-contact-form').addEventListener('submit', addContact);
  document.getElementById('edit-contact-form').addEventListener('submit', saveEdit);
});

})();
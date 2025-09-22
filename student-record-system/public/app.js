const apiBase = '/api/students';
const tableBody = document.querySelector('#students-table tbody');
const form = document.getElementById('student-form');
const search = document.getElementById('search');
const formTitle = document.getElementById('form-title');
const cancelBtn = document.getElementById('cancel-btn');

let students = [];
let editingId = null;

async function fetchStudents() {
  const res = await fetch(apiBase);
  students = await res.json();
  renderTable(students);
}

function renderTable(data) {
  tableBody.innerHTML = '';
  data.forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${escapeHtml(s.first_name)} ${escapeHtml(s.last_name)}</td>
      <td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.department || '')}</td>
      <td>${s.gpa ?? ''}</td>
      <td class="actions-cell">
        <button class="edit" data-id="${s.id}">Edit</button>
        <button class="delete" data-id="${s.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function escapeHtml(str){
  if (!str && str !== 0) return '';
  return String(str).replace(/[&<>"']/g, function(m){
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m]);
  });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = {
    first_name: document.getElementById('first_name').value.trim(),
    last_name: document.getElementById('last_name').value.trim(),
    email: document.getElementById('email').value.trim(),
    department: document.getElementById('department').value.trim(),
    gpa: parseFloat(document.getElementById('gpa').value) || null
  };

  if (editingId) {
    const res = await fetch(`${apiBase}/${editingId}`, {
      method: 'PUT',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });
    if (res.ok) {
      resetForm();
      fetchStudents();
    } else {
      const err = await res.json();
      alert(err.error || 'Update failed');
    }
  } else {
    const res = await fetch(apiBase, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });
    if (res.ok) {
      resetForm();
      fetchStudents();
    } else {
      const err = await res.json();
      alert(err.error || 'Create failed');
    }
  }
});

cancelBtn.addEventListener('click', (e) => { resetForm(); });

function resetForm(){
  editingId = null;
  form.reset();
  formTitle.textContent = 'Add Student';
}

tableBody.addEventListener('click', async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  if (e.target.classList.contains('edit')){
    const res = await fetch(`${apiBase}/${id}`);
    if (!res.ok) return alert('Could not load student');
    const s = await res.json();
    editingId = s.id;
    document.getElementById('first_name').value = s.first_name;
    document.getElementById('last_name').value = s.last_name;
    document.getElementById('email').value = s.email;
    document.getElementById('department').value = s.department || '';
    document.getElementById('gpa').value = s.gpa ?? '';
    formTitle.textContent = 'Edit Student';
  }

  if (e.target.classList.contains('delete')){
    if (!confirm('Delete this student?')) return;
    const res = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
    if (res.ok) fetchStudents(); else alert('Delete failed');
  }
});

search.addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase();
  const filtered = students.filter(s =>
    (`${s.first_name} ${s.last_name}`.toLowerCase().includes(q)) ||
    (s.email || '').toLowerCase().includes(q)
  );
  renderTable(filtered);
});

fetchStudents();
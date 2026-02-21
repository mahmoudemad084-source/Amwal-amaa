let appData = JSON.parse(localStorage.getItem('gdopfm_db')) || [];
let appUsers = JSON.parse(localStorage.getItem('gdopfm_users')) || [{name: 'Mahmoud', pass: '191997', role: 'admin'}];
let currentUser = null;
let currentEditIndex = null;

// الدخول
function handleLogin() {
    const u = document.getElementById('user-in').value;
    const p = document.getElementById('pass-in').value;
    const found = appUsers.find(user => user.name === u && user.pass === p);

    if(found) {
        currentUser = found;
        document.getElementById('login-screen').classList.add('d-none');
        document.getElementById('main-app').classList.remove('d-none');
        document.getElementById('current-user-name').innerText = found.name;
        
        // حجب الإدارة عن غير محمود
        if(found.name !== 'Mahmoud') {
            document.getElementById('admin-link').classList.add('d-none');
        } else {
            document.getElementById('admin-link').classList.remove('d-none');
        }
        initApp();
    } else {
        document.getElementById('login-error').classList.remove('d-none');
    }
}

// التبديل بين الأقسام
function showSection(sec) {
    document.querySelectorAll('.section').forEach(s => s.classList.add('d-none'));
    document.getElementById('sec-' + sec).classList.remove('d-none');
    document.querySelectorAll('.menu-link').forEach(l => l.classList.remove('active'));
    event.currentTarget.classList.add('active');
}

// إضافة سجل
document.getElementById('record-form').onsubmit = function(e) {
    e.preventDefault();
    const entry = {
        name: document.getElementById('in-name').value,
        date: document.getElementById('in-date').value,
        id: document.getElementById('in-id').value,
        case: document.getElementById('in-case').value,
        edu: document.getElementById('in-edu').value,
        job: document.getElementById('in-job').value,
        type: document.getElementById('in-type').value,
        addr: document.getElementById('in-addr').value,
        info: document.getElementById('in-info').value
    };
    appData.push(entry);
    saveData();
    alert("تم الحفظ بنجاح");
    this.reset();
    initApp();
};

function saveData() {
    localStorage.setItem('gdopfm_db', JSON.stringify(appData));
    localStorage.setItem('gdopfm_users', JSON.stringify(appUsers));
}

function initApp() {
    // تحديث الإحصائيات
    document.getElementById('st-cyber').innerText = appData.filter(x => x.type === 'cyber').length;
    document.getElementById('st-cash').innerText = appData.filter(x => x.type === 'cash').length;
    document.getElementById('st-docs').innerText = appData.filter(x => x.type === 'docs').length;
    
    renderDB();
    renderUsers();
}

// عرض قاعدة البيانات
function renderDB() {
    const body = document.getElementById('db-table-body');
    body.innerHTML = appData.map((item, i) => `
        <tr>
            <td>${item.case}</td>
            <td>${item.name}</td>
            <td>${item.type}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="openEdit(${i})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteItem(${i})"><i class="fas fa-trash"></i></button>
                <button class="btn btn-sm btn-dark" onclick="preparePrint(${i})"><i class="fas fa-print"></i></button>
            </td>
        </tr>
    `).join('');
}

// الحذف والتعديل
function deleteItem(i) {
    if(confirm('حذف السجل نهائياً؟')) { appData.splice(i, 1); saveData(); initApp(); }
}

function openEdit(i) {
    currentEditIndex = i;
    const item = appData[i];
    document.getElementById('edit-form-container').innerHTML = `
        <div class="row g-3">
            <div class="col-6"><label>الاسم</label><input type="text" id="ed-name" class="form-control" value="${item.name}"></div>
            <div class="col-6"><label>القضية</label><input type="text" id="ed-case" class="form-control" value="${item.case}"></div>
            <div class="col-12"><label>العنوان</label><input type="text" id="ed-addr" class="form-control" value="${item.addr}"></div>
        </div>
    `;
    new bootstrap.Modal('#editModal').show();
}

function saveEdit() {
    appData[currentEditIndex].name = document.getElementById('ed-name').value;
    appData[currentEditIndex].case = document.getElementById('ed-case').value;
    appData[currentEditIndex].addr = document.getElementById('ed-addr').value;
    saveData();
    bootstrap.Modal.getInstance('#editModal').hide();
    initApp();
}

// البحث الفوري في الرئيسية
function instantSearch() {
    const term = document.getElementById('home-search').value.toLowerCase();
    const results = appData.filter(x => x.name.includes(term) || x.case.includes(term));
    const container = document.getElementById('search-results');
    
    if(term === "") { container.innerHTML = ""; return; }
    
    container.innerHTML = results.map(r => `
        <div class="p-2 border-bottom d-flex justify-content-between bg-white">
            <span>${r.name} - قضية: ${r.case}</span>
            <button class="btn btn-sm btn-link" onclick="preparePrint(${appData.indexOf(r)})">طباعة</button>
        </div>
    `).join('');
}

// الطباعة
function preparePrint(i) {
    const item = appData[i];
    const content = `
        <table class="table table-bordered w-100">
            <tr><th class="bg-light">الاسم الكامل</th><td>${item.name}</td><th class="bg-light">رقم القضية</th><td>${item.case}</td></tr>
            <tr><th class="bg-light">تاريخ الميلاد</th><td>${item.date}</td><th class="bg-light">الرقم القومي</th><td>${item.id}</td></tr>
            <tr><th class="bg-light">الوظيفة</th><td>${item.job}</td><th class="bg-light">المؤهل</th><td>${item.edu}</td></tr>
            <tr><th class="bg-light">الأسلوب الإجرامي</th><td colspan="3">${item.type}</td></tr>
            <tr><th class="bg-light">العنوان</th><td colspan="3">${item.addr}</td></tr>
            <tr><th class="bg-light">ملاحظات إضافية</th><td colspan="3" style="height:100px">${item.info}</td></tr>
        </table>
    `;
    document.getElementById('print-content').innerHTML = content;
    window.print();
}

// إدارة المستخدمين
function renderUsers() {
    const body = document.getElementById('users-table');
    body.innerHTML = appUsers.map((u, i) => `
        <tr>
            <td>${u.name}</td>
            <td>${u.role}</td>
            <td>${u.name !== 'Mahmoud' ? `<button class="btn btn-sm btn-danger" onclick="deleteUser(${i})">حذف</button>` : 'محمي'}</td>
        </tr>
    `).join('');
}

function createNewUser() {
    const n = document.getElementById('new-user-name').value;
    const p = document.getElementById('new-user-pass').value;
    if(n && p) {
        appUsers.push({name: n, pass: p, role: 'staff'});
        saveData(); renderUsers();
        alert('تمت إضافة المستخدم');
    }
}

function deleteUser(i) {
    appUsers.splice(i, 1); saveData(); renderUsers();
}

function logout() { location.reload(); }
function switchUser() { logout(); }
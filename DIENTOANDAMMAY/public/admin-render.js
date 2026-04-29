// ========== ADMIN RENDER ==========
// currentMenu được khai báo ở main.js
async function renderAdmin() {
    if (!currentMenu || currentMenu === "") {
        currentMenu = "dashboard";
    }
    if (allStudents.length === 0) await loadInitialData();
    const menuItems = [
        { id: "dashboard", icon: "fas fa-chart-pie", label: "Tổng quan" },
        { id: "students", icon: "fas fa-users", label: "Quản lý SV" },
        { id: "courses", icon: "fas fa-book", label: "Học phần" },
        { id: "regSettings", icon: "fas fa-sliders-h", label: "Cài đặt đăng ký" },
        { id: "feeSettings", icon: "fas fa-money-bill-wave", label: "Cài đặt hạn học phí" },
        { id: "notices", icon: "fas fa-bullhorn", label: "Thông báo" }
    ];

    const menuHtml = menuItems.map(m => `
        <div class="menu-item ${currentMenu === m.id ? 'active' : ''}" data-menu="${m.id}">
            <i class="${m.icon}"></i><span>${m.label}</span>
        </div>
    `).join('');

    document.getElementById('app').innerHTML = `
        <div class="app-wrapper">
            <div class="sidebar"><div class="sidebar-menu">${menuHtml}</div></div>
            <div class="main-content">
                <div class="top-bar">
                    <div class="logo-area">
                        <div class="logo-img">${getLogoHtml()}</div>
                        <div class="logo-text"><h1>ĐẠI HỌC AN GIANG</h1></div>
                    </div>
                    <div class="user-area">
                        <span>👑 Admin</span>
                        <button class="logout-btn" id="logoutBtn">Thoát</button>
                    </div>
                </div>
                <div class="dynamic-container" id="dynamicContent"></div>
            </div>
        </div>
        <div id="facultyDetailModal" class="modal" style="display:none;">
            <div class="modal-content" style="max-width:900px;">
                <div class="modal-header">
                    <h3 id="facultyModalTitle">Chi tiết khoa</h3>
                    <button class="modal-close" onclick="document.getElementById('facultyDetailModal').style.display='none'">&times;</button>
                </div>
                <div class="modal-body" id="facultyModalBody"></div>
            </div>
        </div>
    `;

    document.getElementById('logoutBtn').onclick = logout;
    document.querySelectorAll('.menu-item').forEach(el => {
        el.onclick = () => {
            currentMenu = el.dataset.menu;
            renderAdmin();
        };
    });

    const container = document.getElementById('dynamicContent');
    if (currentMenu === 'dashboard') renderDashboard(container);
    else if (currentMenu === 'students') renderStudentManagement(container);
    else if (currentMenu === 'courses') renderCourseManagement(container);
    else if (currentMenu === 'regSettings') renderRegSettings(container);
    else if (currentMenu === 'feeSettings') renderFeeSettings(container);
    else if (currentMenu === 'notices') renderNoticesAdmin(container);
}

function renderDashboard(container) {
    const total = allStudents.length;
    const paid = allStudents.filter(s => (s.paidAmount || 0) >= (s.totalFee || 0)).length;
    const revenue = allStudents.reduce((s, sv) => s + (sv.paidAmount || 0), 0);
    
    let facultyHtml = '';
    allFaculties.forEach(f => {
        const sv = allStudents.filter(s => s.facultyId === f.id);
        const paidF = sv.filter(s => (s.paidAmount || 0) >= (s.totalFee || 0)).length;
        facultyHtml += `
            <div class="faculty-btn-card" onclick="showFacultyDetailModal('${f.id}')">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h4 style="font-size:1.1rem; font-weight:600; color:#0f172a;">${f.name}</h4>
                        <p style="font-size:0.9rem; color:#64748b;">${sv.length} sinh viên</p>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:1.5rem; font-weight:700; color:#10b981;">${paidF}</div>
                        <div style="font-size:0.8rem; color:#64748b;">đã đóng</div>
                    </div>
                </div>
                <div style="margin-top:12px; display:flex; gap:8px;">
                    <span style="background:#dcfce7; color:#15803d; padding:4px 12px; border-radius:20px; font-size:0.8rem;">✅ ${paidF} đã đóng</span>
                    <span style="background:#fee2e2; color:#dc2626; padding:4px 12px; border-radius:20px; font-size:0.8rem;">⏳ ${sv.length - paidF} chưa đóng</span>
                </div>
            </div>
        `;
    });

    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card"><div><h3>Tổng SV</h3><div class="stat-value">${total}</div></div><i class="fas fa-users"></i></div>
            <div class="stat-card"><div><h3>Đã đóng</h3><div class="stat-value">${paid}</div></div><i class="fas fa-check-circle"></i></div>
            <div class="stat-card"><div><h3>Chưa đóng</h3><div class="stat-value">${total - paid}</div></div><i class="fas fa-clock"></i></div>
            <div class="stat-card"><div><h3>Doanh thu</h3><div class="stat-value">${formatTien(revenue)}</div></div><i class="fas fa-chart-line"></i></div>
        </div>
        <div class="card">
            <h3>📈 Danh sách Khoa</h3>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px,1fr)); gap:16px;">${facultyHtml}</div>
        </div>
    `;

    window.showFacultyDetailModal = function(facultyId) {
        const faculty = allFaculties.find(f => f.id === facultyId);
        if (!faculty) return;
        const svList = allStudents.filter(s => s.facultyId === facultyId);
        
        document.getElementById('facultyModalTitle').innerText = '📋 ' + faculty.name + ' - ' + svList.length + ' sinh viên';
        
        let tableHtml = '<div class="table-wrapper"><table><thead><tr><th>MSSV</th><th>Họ tên</th><th>Lớp</th><th>Ngành</th><th>Tổng HP</th><th>Đã đóng</th><th>Trạng thái</th></tr></thead><tbody>';
        svList.forEach(s => {
            const isPaid = (s.paidAmount || 0) >= (s.totalFee || 0);
            tableHtml += '<tr>' +
                '<td>' + (s.studentId || '') + '</td>' +
                '<td>' + s.fullname + '</td>' +
                '<td>' + (s.className || '') + '</td>' +
                '<td>' + (s.majorName || '') + '</td>' +
                '<td>' + formatTien(s.totalFee) + '</td>' +
                '<td>' + formatTien(s.paidAmount) + '</td>' +
                '<td><span style="color:' + (isPaid ? '#10b981' : '#dc2626') + '; font-weight:500;">' + (isPaid ? '✅ Đã đóng' : '⏳ Chưa đóng') + '</span></td>' +
                '</tr>';
        });
        tableHtml += '</tbody></table></div>';
        document.getElementById('facultyModalBody').innerHTML = tableHtml || '<p>Chưa có sinh viên</p>';
        document.getElementById('facultyDetailModal').style.display = 'flex';
    };
}

function renderStudentManagement(container) {
    let html = `
        <div style="display:flex; justify-content:space-between;">
            <h3>📋 Quản lý sinh viên</h3>
            <button id="addStudentBtn" class="btn-primary">➕ Thêm sinh viên</button>
        </div>
        <div class="filter-bar"><input type="text" id="searchStudent" placeholder="Tìm MSSV, họ tên, email"></div>
        <div class="table-wrapper">
            <table><thead><tr><th>MSSV</th><th>Họ tên</th><th>Email</th><th>Lớp</th><th>Học phí</th><th>Đã đóng</th><th>Thao tác</th></tr></thead>
            <tbody id="studentTbody"></tbody></table>
        </div>
    `;
    container.innerHTML = html;
    const tbody = document.getElementById('studentTbody');
    const search = document.getElementById('searchStudent');
    function renderTable(filter) {
        filter = filter || '';
        const kw = filter.toLowerCase();
        const filtered = allStudents.filter(s =>
            (s.studentId || '').toLowerCase().includes(kw) ||
            (s.fullname || '').toLowerCase().includes(kw) ||
            (s.email || '').toLowerCase().includes(kw)
        );
        let rows = '';
        filtered.forEach(s => {
            rows += '<tr>' +
                '<td>' + (s.studentId || '') + '</td><td>' + s.fullname + '</td><td>' + s.email + '</td><td>' + (s.className || '') + '</td>' +
                '<td>' + formatTien(s.totalFee) + '</td><td>' + formatTien(s.paidAmount) + '</td>' +
                '<td><button class="btn-outline btn-sm" onclick="editStudent(\'' + s.id + '\')">Sửa</button> ' +
                '<button class="btn-danger btn-sm" onclick="deleteStudent(\'' + s.id + '\',\'' + s.email + '\')">Xóa</button></td>' +
                '</tr>';
        });
        tbody.innerHTML = rows || '<tr><td colspan="7">Không có</td></tr>';
    }
    renderTable();
    search.oninput = function(e) { renderTable(e.target.value); };
    document.getElementById('addStudentBtn').onclick = showAddStudentModal;
    window.editStudent = function(id) {
        const st = allStudents.find(function(s) { return s.id === id; });
        if (st) showEditStudentModal(st);
    };
    window.deleteStudent = deleteStudent;
}

function renderCourseManagement(container) {
    container.innerHTML = '<div class="card"><h3>Quản lý học phần</h3><div id="coursesTable"></div></div>';
    const div = document.getElementById('coursesTable');
    let html = '<button id="addCourseBtn" class="btn-primary">➕ Thêm học phần</button><div class="table-wrapper"><table><thead><tr><th>Mã</th><th>Tên</th><th>Khoa</th><th>TC</th><th>Học phí</th><th></th></tr></thead><tbody>';
    allCourses.forEach(function(c) {
        html += '<tr><td>' + c.code + '</td><td>' + c.name + '</td><td>' + (c.facultyName || '') + '</td><td>' + c.credits + '</td><td>' + formatTien(c.totalFee) + '</td>' +
            '<td><button class="btn-outline btn-sm" onclick="editCourse(\'' + c.id + '\')">Sửa</button> ' +
            '<button class="btn-danger btn-sm" onclick="deleteCourse(\'' + c.id + '\')">Xóa</button></td></tr>';
    });
    html += '</tbody></table></div>';
    div.innerHTML = html;
    document.getElementById('addCourseBtn').onclick = function() { showCourseModal(); };
    window.editCourse = function(id) { showCourseModal(id); };
    window.deleteCourse = async function(id) {
        if (confirm('Xóa học phần?')) {
            await db.collection('courses').doc(id).delete();
            showToast('Đã xóa');
            renderCourseManagement(container);
        }
    };
}

function renderRegSettings(container) {
    container.innerHTML = `
        <div class="settings-card">
            <div class="settings-title"><i class="fas fa-toggle-on"></i> Cài đặt đăng ký</div>
            <div class="settings-row">
                <div class="settings-col"><label>Trạng thái</label><button id="toggleRegBtn" class="${registrationSettings.enabled ? 'btn-danger' : 'btn-primary'}">${registrationSettings.enabled ? '🔴 TẮT' : '🟢 BẬT'}</button></div>
                <div class="settings-col"><label>Bắt đầu</label><input type="datetime-local" id="startTime" value="${registrationSettings.startTime ? registrationSettings.startTime.slice(0, 16) : ''}"></div>
                <div class="settings-col"><label>Kết thúc</label><input type="datetime-local" id="endTime" value="${registrationSettings.endTime ? registrationSettings.endTime.slice(0, 16) : ''}"></div>
                <div class="settings-col"><button id="saveSettingsBtn" class="btn-primary">💾 Lưu</button></div>
            </div>
        </div>
    `;
    document.getElementById('toggleRegBtn').onclick = function() {
        registrationSettings.enabled = !registrationSettings.enabled;
        saveRegistrationSettings();
        renderRegSettings(container);
    };
    document.getElementById('saveSettingsBtn').onclick = function() {
        var startVal = document.getElementById('startTime').value;
        var endVal = document.getElementById('endTime').value;
        registrationSettings.startTime = startVal ? new Date(startVal).toISOString() : null;
        registrationSettings.endTime = endVal ? new Date(endVal).toISOString() : null;
        saveRegistrationSettings();
        showToast("Đã lưu");
    };
}

function renderFeeSettings(container) {
    container.innerHTML = `
        <div class="settings-card">
            <div class="settings-title"><i class="fas fa-money-bill-wave"></i> Cài đặt hạn học phí</div>
            <div class="settings-row" style="align-items:flex-end;">
                <div class="settings-col"><label>Ngày bắt đầu</label><input type="date" id="feeStartDate" value="${feeSettings.startDate || ''}"></div>
                <div class="settings-col"><label>Ngày kết thúc</label><input type="date" id="feeEndDate" value="${feeSettings.endDate || ''}"></div>
                <div class="settings-col"><label>Số ngày dự phòng</label><input type="number" id="deadlineDays" value="${feeDeadlineDays}" min="1"></div>
                <div class="settings-col" style="flex:0 0 auto; min-width:auto;">
                    <label>&nbsp;</label>
                    <button id="saveFeeDeadlineBtn" class="btn-primary">💾 Lưu</button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('saveFeeDeadlineBtn').onclick = function() {
        feeSettings.startDate = document.getElementById('feeStartDate').value;
        feeSettings.endDate = document.getElementById('feeEndDate').value;
        feeDeadlineDays = parseInt(document.getElementById('deadlineDays').value);
        saveFeeSettings();
        showToast("Đã lưu");
    };
}

// ========== QUẢN LÝ THÔNG BÁO (ADMIN) ==========
async function renderNoticesAdmin() {
    const container = document.getElementById('dynamicContent');
    container.innerHTML = '<div class="card"><h3><i class="fas fa-bullhorn"></i> Quản lý thông báo</h3><div id="noticesTableContainer">Đang tải...</div></div>';
    await loadAndDisplayNotices();
}

async function loadAndDisplayNotices() {
    const container = document.getElementById('noticesTableContainer');
    if (!container) return;
    try {
        const snap = await db.collection('public_notices').orderBy('createdAt', 'desc').get();
        const notices = snap.docs.map(function(doc) { return { id: doc.id, ...doc.data() }; });
        let html = '<div style="margin-bottom:16px;"><button id="addNoticeBtn" class="btn-primary"><i class="fas fa-plus"></i> Thêm thông báo mới</button></div>';
        html += '<div class="table-wrapper"><table><thead><tr><th>Ngày</th><th>Tiêu đề</th><th>Mô tả</th><th>Đính kèm</th><th>Thao tác</th></tr></thead><tbody>';
        notices.forEach(function(n) {
            const hasAttach = n.attachmentUrl ? '<i class="fas fa-check-circle" style="color:#10b981;"></i>' : '<i class="fas fa-times-circle" style="color:#94a3b8;"></i>';
            html += '<tr><td>' + (n.date || '') + '</td><td>' + n.title + '</td><td>' + (n.shortDesc || '') + '</td><td>' + hasAttach + '</td>' +
                '<td><button class="btn-outline btn-sm" onclick="editNotice(\'' + n.id + '\')"><i class="fas fa-edit"></i> Sửa</button> ' +
                '<button class="btn-danger btn-sm" onclick="deleteNotice(\'' + n.id + '\')"><i class="fas fa-trash"></i> Xóa</button></td></tr>';
        });
        html += '</tbody></table></div>';
        container.innerHTML = html;
        document.getElementById('addNoticeBtn').onclick = function() { showNoticeModal(); };
        window.editNotice = function(id) { showNoticeModal(id); };
        window.deleteNotice = async function(id) {
            if (confirm('Xóa thông báo này?')) {
                await db.collection('public_notices').doc(id).delete();
                showToast('Đã xóa thông báo');
                loadAndDisplayNotices();
            }
        };
    } catch (e) {
        console.error(e);
        container.innerHTML = '<p style="color:red;">Lỗi tải thông báo: ' + e.message + '</p>';
    }
}
// ========== STUDENT RENDER ==========
let studentCartCourses = [];
function renderStudent() {
    if (!currentMenu || currentMenu === "") {
        currentMenu = "dashboard";
    }
    


    const menuItems = [
    { id: "dashboard", icon: "fas fa-home", label: "Trang chủ" },
    { id: "register", icon: "fas fa-book-open", label: "Đăng ký môn học" },
    { id: "fee", icon: "fas fa-dollar-sign", label: "Xem học phí" },
    { id: "payment", icon: "fas fa-credit-card", label: "Nộp học phí" },  // ← THÊM DÒNG NÀY
    { id: "profile", icon: "fas fa-user-edit", label: "Sửa TT cá nhân" }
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
                        <button id="changePwdBtn" class="btn-outline">🔑 Đổi MK</button>
                        <span>${currentUser.fullname || currentUser.email}</span>
                        <button class="logout-btn" id="logoutBtn">Thoát</button>
                    </div>
                </div>
                <div class="dynamic-container" id="dynamicContent"></div>
            </div>
        </div>
    `;

    document.getElementById('logoutBtn').onclick = logout;
    document.getElementById('changePwdBtn').onclick = showChangePasswordModal;
    
    document.querySelectorAll('.menu-item').forEach(el => {
        el.onclick = () => {
            currentMenu = el.dataset.menu;
            renderStudent();
        };
    });

    const container = document.getElementById('dynamicContent');
    
    if (currentMenu === 'dashboard') {
        renderStudentDashboard(container);
    } else if (currentMenu === 'fee') {
        renderFeeDetailsView(container);
    } else if (currentMenu === 'register') {
        renderRegisterCourses(container);
	} else if (currentMenu === 'payment') {
        renderPaymentView(container);
    } else if (currentMenu === 'profile') {
        renderProfileEdit(container);
    }
}

// ========== TRANG CHỦ MỚI (SHORTCUT CARDS) ==========
function renderStudentDashboard(container) {
    const debt = (currentUser.totalFee || 0) - (currentUser.paidAmount || 0);
    
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card"><div><h3>Tổng học phí</h3><div class="stat-value">${formatTien(currentUser.totalFee || 0)}</div></div><i class="fas fa-wallet"></i></div>
            <div class="stat-card"><div><h3>Đã đóng</h3><div class="stat-value">${formatTien(currentUser.paidAmount || 0)}</div></div><i class="fas fa-check-circle"></i></div>
            <div class="stat-card"><div><h3>Còn nợ</h3><div class="stat-value" style="color:${debt > 0 ? '#dc2626' : '#10b981'}">${formatTien(debt)}</div></div><i class="fas fa-exclamation-triangle"></i></div>
        </div>
        
        <div class="card">
            <h3>🎓 Chào mừng, ${currentUser.fullname || 'Sinh viên'}!</h3>
            <p style="margin-bottom:20px;">MSSV: ${currentUser.studentId || 'Chưa có'} | Lớp: ${currentUser.className || 'Chưa có'}</p>
            
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px,1fr)); gap:16px;">
                <div class="shortcut-card" onclick="switchMenu('register')">
                    <i class="fas fa-book-open" style="font-size:32px; color:#2563eb;"></i>
                    <h4>Đăng ký môn học</h4>
                    <p>Đăng ký học phần cho học kỳ mới</p>
                    <span style="color:#2563eb; font-weight:500;">👉 Đăng ký tại đây</span>
                </div>
                <div class="shortcut-card" onclick="switchMenu('fee')">
                    <i class="fas fa-file-invoice-dollar" style="font-size:32px; color:#16a34a;"></i>
                    <h4>Xem học phí</h4>
                    <p>Kiểm tra công nợ và lịch sử thanh toán</p>
                    <span style="color:#16a34a; font-weight:500;">👉 Xem tại đây</span>
                </div>
                <div class="shortcut-card" onclick="switchMenu('profile')">
                    <i class="fas fa-user-cog" style="font-size:32px; color:#d97706;"></i>
                    <h4>Sửa thông tin</h4>
                    <p>Cập nhật thông tin cá nhân, đổi mật khẩu</p>
                    <span style="color:#d97706; font-weight:500;">👉 Chỉnh sửa tại đây</span>
                </div>
            </div>
            <div class="shortcut-card" onclick="switchMenu('payment')">
    <i class="fas fa-credit-card" style="font-size:32px; color:#8b5cf6;"></i>
    <h4>Nộp học phí</h4>
    <p>Thanh toán học phí trực tuyến</p>
    <span style="color:#8b5cf6; font-weight:500;">👉 Nộp tại đây</span>
</div>
            ${currentUser.paymentDeadline ? `
                <div style="margin-top:24px; padding:16px; background:#fef3c7; border-radius:16px;">
                    <i class="fas fa-calendar-alt"></i> 
                    <strong>Hạn chót thanh toán: ${new Date(currentUser.paymentDeadline).toLocaleDateString('vi-VN')}</strong>
                </div>
            ` : ''}
        </div>
    `;
}

// Hàm chuyển menu (dùng cho shortcut cards)
function switchMenu(menuId) {
    currentMenu = menuId;
    renderStudent();
}

// ========== XEM HỌC PHÍ ==========
function renderFeeDetailsView(container) {
    container.innerHTML = `<div class="card"><h3>💰 Học phí chi tiết theo năm học</h3>${renderFeeDetails()}</div>`;
}

function renderFeeDetails() {
    const registered = currentUser.registeredCourses || [];
    const enrollmentYear = currentUser.enrollmentYear || 2024;
    const currentYear = new Date().getFullYear();
    const currentStudentYear = currentYear - enrollmentYear + 1;
    
    const grouped = {};
    registered.forEach(c => {
        const y = c.yearLevel, s = c.semester;
        if (!grouped[y]) grouped[y] = {};
        if (!grouped[y][s]) grouped[y][s] = [];
        grouped[y][s].push(c);
    });
    
    const maxYear = Math.max(currentStudentYear, 4);
    let html = '<div class="table-wrapper"><table class="fee-table"><thead><tr><th>Năm học</th><th>HK</th><th>Mã môn</th><th>Tên môn</th><th>TC</th><th>Học phí</th></tr></thead><tbody>';
    let totalFeeAll = 0;
    
    for (let year = 1; year <= maxYear; year++) {
        const yearData = grouped[year] || {};
        let yearRowSpan = 0;
        for (let sem = 1; sem <= 3; sem++) if (yearData[sem]) yearRowSpan += yearData[sem].length;
        
        if (yearRowSpan === 0) {
            html += `<tr><td style="vertical-align:middle;">Năm ${year}<br>(${enrollmentYear+year-1}-${enrollmentYear+year})</td><td colspan="5" style="color:#94a3b8;">Chưa có môn học</td></tr>`;
            continue;
        }
        
        let firstYearRow = true;
        for (let sem = 1; sem <= 3; sem++) {
            const courses = yearData[sem] || [];
            if (courses.length === 0) continue;
            
            let firstSemRow = true;
            const semRowSpan = courses.length;
            
            courses.forEach(c => {
                totalFeeAll += c.totalFee || 0;
                html += '<tr>';
                if (firstYearRow) {
                    html += `<td rowspan="${yearRowSpan}" style="vertical-align:middle;">Năm ${year}<br>(${enrollmentYear+year-1}-${enrollmentYear+year})</td>`;
                    firstYearRow = false;
                }
                if (firstSemRow) {
                    html += `<td rowspan="${semRowSpan}" style="vertical-align:middle;">HK ${sem}</td>`;
                    firstSemRow = false;
                }
                html += `<td>${c.code || '---'}</td><td>${c.name}</td><td>${c.credits || 0}</td><td>${formatTien(c.totalFee)}</td></tr>`;
            });
        }
    }
    
    html += `<tr style="background:#f1f5f9; font-weight:bold;"><td colspan="5" style="text-align:right;">Tổng cộng</td><td>${formatTien(totalFeeAll)}</td></tr>`;
    html += `<tr style="background:#f1f5f9;"><td colspan="5" style="text-align:right;">Đã đóng</td><td>${formatTien(currentUser.paidAmount || 0)}</td></tr>`;
    html += `<tr style="background:#f1f5f9;"><td colspan="5" style="text-align:right;">Còn nợ</td><td style="color:${(totalFeeAll - (currentUser.paidAmount||0)) > 0 ? '#dc2626' : '#10b981'}">${formatTien(totalFeeAll - (currentUser.paidAmount||0))}</td></tr>`;
    html += '</tbody></table></div>';
    
    return html;
}

// ========== ĐĂNG KÝ MÔN HỌC  ==========
function renderRegisterCourses(container) {
    const facultyOptions = allFaculties.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
    
    container.innerHTML = `
        <div class="card">
            <h3>📖 Đăng ký môn học</h3>
            <div class="filter-bar">
                <div class="filter-group"><label>Tìm môn (mã/tên)</label><input type="text" id="searchKeyword" placeholder="Nhập từ khóa..."></div>
                <div class="filter-group"><label>Năm học</label><select id="filterYear">${[1,2,3,4].map(y => `<option value="${y}">Năm ${y}</option>`).join('')}</select></div>
                <div class="filter-group"><label>Học kỳ</label><select id="filterSemester"><option value="1">HK1</option><option value="2">HK2</option><option value="3">HK3 (Hè)</option></select></div>
                <button id="applyFilterBtn" class="btn-primary">Lọc</button>
            </div>
            <div id="courseTableArea"></div>
            <h3>🛒 Các môn đã chọn</h3>
            <div id="cartArea"></div>
        </div>
        <div class="card">
            <div class="filter-bar" style="margin-bottom:0;">
                <div class="filter-group"><label>Tìm môn các ngành khác</label><input type="text" id="otherSearch" placeholder="Tên môn, ngành..."></div>
                <div class="filter-group"><label>Khoa</label><select id="otherFaculty"><option value="">Tất cả</option>${facultyOptions}</select></div>
                <button id="searchOtherBtn" class="btn-primary">Tìm</button>
            </div>
            <div id="otherResult" style="display:none;"></div>
        </div>
    `;
    
    // Gán sự kiện và render bảng môn học 
    function renderCourseTable() {
        const year = parseInt(document.getElementById('filterYear').value);
        const semester = parseInt(document.getElementById('filterSemester').value);
        const keyword = document.getElementById('searchKeyword').value.toLowerCase();
        
        const filtered = allCourses.filter(c => 
            c.yearLevel === year && c.semester === semester &&
            (keyword === '' || c.name.toLowerCase().includes(keyword) || (c.code && c.code.toLowerCase().includes(keyword)))
        );
        
        let html = '<div class="table-wrapper"><table><thead><tr><th><input type="checkbox" id="selectAllCourses"></th><th>Mã MH</th><th>Tên môn</th><th>STC</th><th>Học phí</th><th>Giảng viên</th><th>Lịch học</th></tr></thead><tbody>';
        
        filtered.forEach(c => {
            const checked = studentCartCourses.includes(c.id);
            html += `<tr>
                <td><input type="checkbox" class="course-checkbox" data-id="${c.id}" ${checked ? 'checked' : ''}></td>
                <td>${c.code || '---'}</td><td>${c.name}</td><td>${c.credits || 0}</td><td>${formatTien(c.totalFee)}</td>
                <td>${c.lecturer || '---'}</td><td>${c.schedule || '---'}</td>
            </tr>`;
        });
        
        html += '</tbody></table></div>';
        document.getElementById('courseTableArea').innerHTML = html;
        
        // Xử lý checkbox
        document.querySelectorAll('.course-checkbox').forEach(cb => {
            cb.onclick = function() {
                const id = this.dataset.id;
                if (this.checked) {
                    if (!studentCartCourses.includes(id)) studentCartCourses.push(id);
                } else {
                    studentCartCourses = studentCartCourses.filter(cid => cid !== id);
                }
                renderCart();
            };
        });
        
        document.getElementById('selectAllCourses').onclick = function(e) {
            document.querySelectorAll('.course-checkbox').forEach(cb => cb.checked = e.target.checked);
            if (e.target.checked) {
                studentCartCourses = filtered.map(c => c.id);
            } else {
                studentCartCourses = [];
            }
            renderCart();
        };
    }
    
    function renderCart() {
        const selected = allCourses.filter(c => studentCartCourses.includes(c.id));
        let cartHtml = '';
        
        if (selected.length === 0) {
            cartHtml = '<p>Chưa chọn môn nào.</p>';
        } else {
            cartHtml = '<div class="table-wrapper"><table><thead><tr><th>STT</th><th>Mã MH</th><th>Tên môn</th><th>STC</th><th>Học phí</th><th>Thao tác</th></tr></thead><tbody>';
            selected.forEach((c, idx) => {
                cartHtml += `<tr>
                    <td>${idx+1}</td><td>${c.code || '---'}</td><td>${c.name}</td><td>${c.credits || 0}</td><td>${formatTien(c.totalFee)}</td>
                    <td><button class="btn-outline btn-sm" onclick="removeCartItem('${c.id}')">Xóa</button></td>
                </tr>`;
            });
            cartHtml += '</tbody></table></div>';
        }
        
        cartHtml += `<button id="confirmRegBtn" class="btn-primary" style="margin-top:16px" ${selected.length === 0 ? 'disabled' : ''}>✅ Xác nhận đăng ký (${selected.length} môn)</button>`;
        document.getElementById('cartArea').innerHTML = cartHtml;
        
        const confirmBtn = document.getElementById('confirmRegBtn');
        if (confirmBtn && selected.length > 0) {
            confirmBtn.onclick = () => {
                registerSelectedCourses(studentCartCourses).then(() => {
                    studentCartCourses = [];
                    renderCourseTable();
                    renderCart();
                });
            };
        }
    }
    
    window.removeCartItem = (id) => {
        studentCartCourses = studentCartCourses.filter(cid => cid !== id);
        renderCourseTable();
        renderCart();
    };
    
    document.getElementById('applyFilterBtn').onclick = () => { renderCourseTable(); renderCart(); };
    document.getElementById('searchKeyword').oninput = () => { renderCourseTable(); };
    document.getElementById('filterYear').value = currentUser.yearLevel || 1;
    document.getElementById('filterSemester').value = getCurrentSemester();
    
    renderCourseTable();
    renderCart();
    
    // Tìm môn ngành khác
    document.getElementById('searchOtherBtn').onclick = () => {
        const kw = document.getElementById('otherSearch').value.toLowerCase();
        const facId = document.getElementById('otherFaculty').value;
        
        const filtered = allCourses.filter(c => {
            if (facId && c.facultyId !== facId) return false;
            if (kw && !c.name.toLowerCase().includes(kw) && !(c.code && c.code.toLowerCase().includes(kw))) return false;
            return true;
        });
        
        let html = '<div class="table-wrapper"><table><thead><tr><th>Mã MH</th><th>Tên môn</th><th>Ngành</th><th>STC</th><th>Học phí</th></tr></thead><tbody>';
        filtered.forEach(c => {
            html += `<tr><td>${c.code || '---'}</td><td>${c.name}</td><td>${c.majorName || ''}</td><td>${c.credits || 0}</td><td>${formatTien(c.totalFee)}</td></tr>`;
        });
        html += '</tbody></table></div>';
        
        const resDiv = document.getElementById('otherResult');
        resDiv.innerHTML = filtered.length ? html : '<p>Không tìm thấy môn nào.</p>';
        resDiv.style.display = 'block';
    };
}

// ========== SỬA THÔNG TIN CÁ NHÂN ==========
function renderProfileEdit(container) {
    const classOptions = allClasses.map(cls => 
        `<option value="${cls.id}" ${cls.id === currentUser.classId ? 'selected' : ''}>${cls.name} - ${cls.majorName}</option>`
    ).join('');
    
    container.innerHTML = `
        <div class="card">
            <h3>✏️ Sửa thông tin cá nhân</h3>
            <div class="form-group"><label>Họ tên</label><input type="text" id="editFullname" value="${currentUser.fullname || ''}"></div>
            <div class="form-group"><label>Lớp</label><select id="editClassId">${classOptions}</select></div>
            <div class="form-group"><label>Mật khẩu mới (để trống nếu không đổi)</label><input type="password" id="editPassword" placeholder="Mật khẩu mới"></div>
            <div class="form-group"><label>Xác nhận mật khẩu mới</label><input type="password" id="editConfirmPassword" placeholder="Nhập lại mật khẩu mới"></div>
            <button id="saveProfileBtn" class="btn-primary">Cập nhật</button>
        </div>
    `;
    
    document.getElementById('saveProfileBtn').onclick = async () => {
        const newFullname = document.getElementById('editFullname').value.trim();
        const newClassId = document.getElementById('editClassId').value;
        const newPassword = document.getElementById('editPassword').value.trim();
        const confirmPassword = document.getElementById('editConfirmPassword').value.trim();
        
        if (!newFullname) { showToast("Họ tên không được để trống"); return; }
        if (newPassword && newPassword !== confirmPassword) { showToast("Mật khẩu xác nhận không khớp"); return; }
        if (newPassword && newPassword.length < 6) { showToast("Mật khẩu mới phải có ít nhất 6 ký tự"); return; }
        
        const cls = allClasses.find(c => c.id === newClassId);
        if (!cls) { showToast("Lớp không hợp lệ"); return; }
        
        const updateData = {
            fullname: newFullname,
            classId: cls.id, className: cls.name,
            majorId: cls.majorId, majorName: cls.majorName,
            facultyId: cls.facultyId, facultyName: cls.facultyName,
            advisor: cls.advisor
        };
        if (newPassword) updateData.password = newPassword;
        
        try {
            await db.collection('students').doc(currentUser.id).update(updateData);
            await db.collection('users').doc(currentUser.id).update(updateData);
            
            Object.assign(currentUser, updateData);
            if (newPassword) currentUser.password = newPassword;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            showToast("Cập nhật thông tin thành công!");
            renderStudent();
        } catch (e) {
            showToast("Lỗi: " + e.message);
        }
    };
}
// ========== NỘP HỌC PHÍ ==========
function renderPaymentView(container) {
    const debt = (currentUser.totalFee || 0) - (currentUser.paidAmount || 0);
    
    container.innerHTML = `
        <div class="card">
            <h3>💳 Nộp học phí</h3>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-top:16px;">
                <div>
                    <div class="form-group">
                        <label>Tổng học phí</label>
                        <input type="text" value="${formatTien(currentUser.totalFee || 0)}" readonly style="background:#f1f5f9;">
                    </div>
                    <div class="form-group">
                        <label>Đã đóng</label>
                        <input type="text" value="${formatTien(currentUser.paidAmount || 0)}" readonly style="background:#f1f5f9;">
                    </div>
                    <div class="form-group">
                        <label>Còn nợ</label>
                        <input type="text" value="${formatTien(debt)}" readonly style="background:${debt > 0 ? '#fee2e2' : '#dcfce7'}; font-weight:bold; color:${debt > 0 ? '#dc2626' : '#10b981'};">
                    </div>
                    <div class="form-group">
                        <label>Số tiền muốn nộp</label>
                        <input type="number" id="paymentAmount" value="${debt > 0 ? debt : 0}" min="1000" step="1000">
                    </div>
                    <button id="generatePaymentQR" class="btn-primary" style="width:100%; padding:12px; font-size:16px;">
                        <i class="fas fa-qrcode"></i> Tạo mã QR thanh toán
                    </button>
                </div>
                <div style="text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                    <div id="qrContainer" style="display:none;">
                        <h4 style="margin-bottom:16px;">📱 Quét mã QR để thanh toán</h4>
                        <canvas id="qrCanvas" style="border:1px solid #e2e8f0; border-radius:16px; padding:12px;"></canvas>
                        <p style="margin-top:12px; color:#64748b;">Sử dụng App Ngân hàng hoặc Momo để quét</p>
                        <button id="confirmPaymentBtn" class="btn-primary" style="margin-top:16px;">✅ Xác nhận đã thanh toán</button>
                    </div>
                    <div id="paymentSuccess" style="display:none;">
                        <i class="fas fa-check-circle" style="font-size:64px; color:#10b981;"></i>
                        <h3 style="color:#10b981; margin-top:16px;">Thanh toán thành công!</h3>
                        <p id="paymentSuccessMsg"></p>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('generatePaymentQR').onclick = function() {
        const amount = parseInt(document.getElementById('paymentAmount').value);
        if (!amount || amount <= 0) {
            showToast("Vui lòng nhập số tiền hợp lệ");
            return;
        }
        if (amount > debt) {
            showToast("Số tiền nộp không được vượt quá số nợ");
            return;
        }
        
        // Tạo QR code
        const qrData = 'AGU|' + currentUser.studentId + '|' + amount + '|' + Date.now();
        document.getElementById('qrContainer').style.display = 'block';
        
        // Dùng thư viện QRCode nếu có, không thì hiện text
        const canvas = document.getElementById('qrCanvas');
        if (typeof QRCode !== 'undefined') {
            QRCode.toCanvas(canvas, qrData, { width: 200 });
        } else {
            const ctx = canvas.getContext('2d');
            canvas.width = 200;
            canvas.height = 200;
            ctx.fillStyle = '#f1f5f9';
            ctx.fillRect(0, 0, 200, 200);
            ctx.fillStyle = '#0f172a';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('QR Code:', 100, 80);
            ctx.fillText(currentUser.studentId, 100, 110);
            ctx.fillText(formatTien(amount), 100, 140);
        }
    };

    document.getElementById('confirmPaymentBtn').onclick = async function() {
        const amount = parseInt(document.getElementById('paymentAmount').value);
        if (!amount || amount <= 0) return;
        
        try {
            const newPaidAmount = (currentUser.paidAmount || 0) + amount;
            const newStatus = newPaidAmount >= (currentUser.totalFee || 0) ? 'paid' : 'unpaid';
            
            await db.collection('students').doc(currentUser.id).update({
                paidAmount: newPaidAmount,
                status: newStatus
            });
            await db.collection('users').doc(currentUser.id).update({
                paidAmount: newPaidAmount,
                status: newStatus
            });
            
            currentUser.paidAmount = newPaidAmount;
            currentUser.status = newStatus;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            document.getElementById('qrContainer').style.display = 'none';
            document.getElementById('paymentSuccess').style.display = 'block';
            document.getElementById('paymentSuccessMsg').innerText = 
                'Bạn đã nộp ' + formatTien(amount) + ' vào lúc ' + new Date().toLocaleString('vi-VN');
            
            showToast('✅ Thanh toán thành công!');
            
            // Reset sau 3 giây
            setTimeout(function() {
                document.getElementById('paymentSuccess').style.display = 'none';
                renderPaymentView(container);
            }, 3000);
        } catch (e) {
            showToast('Lỗi: ' + e.message);
        }
    };
}
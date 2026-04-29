// ========== FIREBASE CONFIG ==========
const firebaseConfig = {
    apiKey: "AIzaSyAheGPvYGajyfQrr2hgwbo8JMRXkD7X3To",
    authDomain: "quan-li-hoc-phi-agu.firebaseapp.com",
    projectId: "quan-li-hoc-phi-agu",
    storageBucket: "quan-li-hoc-phi-agu.firebasestorage.app",
    messagingSenderId: "801103705752",
    appId: "1:801103705752:web:90a0b5260830dc53ad02ed"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
db.enablePersistence().catch((err)=>{
   console.log("Cache đã bật hoặc trình duyệt không hỗ trợ");
});

// ========== BIẾN TOÀN CỤC ==========
let currentUser = null;
let currentTab = "dashboard";
let allFaculties = [];
let allStudents = [];
// 🚀 THÊM: Biến kiểm soát cache để không load lại nhiều lần
let isFacultiesLoaded = false;
let isStudentsLoaded = false;

// ========== UTILITY ==========
function formatCurrency(amount) {
    if (amount === undefined || amount === null) return '0₫';
    return amount.toLocaleString('vi-VN') + '₫';
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function showLoading(show) {
    const loading = document.getElementById('loading-screen');
    if (loading) {
        if (show) loading.classList.remove('hide');
        else loading.classList.add('hide');
    }
}

// ========== LOAD DATA ==========
async function loadFaculties() {
    if (isFacultiesLoaded && allFaculties.length > 0) return allFaculties;

    try {
        const snapshot = await db.collection('khoa').get();
        if (!snapshot.empty) {
            allFaculties = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } else {
            // Nếu chưa có khoa, tạo mặc định
            allFaculties = [
                { id: 'cntt', name: 'Công nghệ Thông tin', code: 'CNTT', hocPhiPerCredit: 385000 },
                { id: 'luat', name: 'Luật', code: 'LUAT', hocPhiPerCredit: 305000 },
                { id: 'kt', name: 'Kế toán', code: 'KT', hocPhiPerCredit: 325000 },
                { id: 'qtkd', name: 'Quản trị KD', code: 'QTKD', hocPhiPerCredit: 315000 }
            ];
        }
        isFacultiesLoaded = true; // 🚀 Đánh dấu đã tải xong
        return allFaculties;
    } catch (error) {
        console.error('Lỗi tải khoa:', error);
        return [];
    }
}

async function loadStudents() {
    //  THÊM: Nếu đã tải rồi thì trả về luôn, không bắt DB load lại
    if (isStudentsLoaded && allStudents.length > 0) return allStudents;

    try {
        // ƯU TIÊN DÙNG DỮ LIỆU CŨ CỦA BẠN TỪ COLLECTION users
        // Vì dữ liệu sinh viên của bạn đang ở collection users
        const snapshot = await db.collection('users').get();
        
        if (!snapshot.empty) {
            // Lọc chỉ lấy sinh viên (role === 'student')
            allStudents = snapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(user => user.role === 'student');
            
            console.log(`✅ Đã tải ${allStudents.length} sinh viên từ collection users`);
        } else {
            // Fallback: thử lấy từ collection sinhVien nếu có
            const svSnapshot = await db.collection('sinhVien').get();
            allStudents = svSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            console.log(`✅ Đã tải ${allStudents.length} sinh viên từ collection sinhVien`);
        }
        
        isStudentsLoaded = true; // 🚀 Đánh dấu đã tải xong
        return allStudents;
    } catch (error) {
        console.error('Lỗi tải sinh viên:', error);
        return [];
    }
}

// ========== ĐĂNG NHẬP (DÙNG DỮ LIỆU CŨ) ==========
async function login(email, password) {
    showLoading(true);
    
    try {
        // Kiểm tra trong collection users (nơi chứa dữ liệu cũ của bạn)
        let snapshot = await db.collection('users')
            .where('email', '==', email)
            .where('password', '==', password)
            .get();
        
        let userData = null;
        
        if (!snapshot.empty) {
            userData = snapshot.docs[0].data();
            userData.id = snapshot.docs[0].id;
        } else {
            // Thử trong collection sinhVien
            snapshot = await db.collection('sinhVien')
                .where('email', '==', email)
                .where('password', '==', password)
                .get();
            if (!snapshot.empty) {
                userData = snapshot.docs[0].data();
                userData.id = snapshot.docs[0].id;
            }
        }
        
        if (!userData) {
            showToast('Email hoặc mật khẩu không đúng!', 'error');
            showLoading(false);
            return false;
        }
        
        currentUser = userData;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Xác định tên hiển thị
        const displayName = currentUser.fullName || currentUser.email;
        showToast(`Chào mừng ${displayName}!`, 'success');
        
        await renderApp();
        return true;
    } catch (error) {
        console.error('Lỗi đăng nhập:', error);
        showToast('Lỗi kết nối database!', 'error');
        return false;
    } finally {
        showLoading(false);
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    renderApp();
}

// ========== RENDER LOGIN ==========
function renderLogin() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="login-wrapper">
            <div class="login-card">
                <div class="login-icon">
                    <i class="fas fa-graduation-cap"></i>
                </div>
                <h2>ĐẠI HỌC AN GIANG</h2>
                <p style="color: #64748b; margin-bottom: 32px;">Hệ thống Quản lý Đào tạo</p>
                
                <div class="input-group">
                    <label>Email</label>
                    <input type="email" id="login-email" placeholder="example@agu.edu.vn">
                </div>
                <div class="input-group">
                    <label>Mật khẩu</label>
                    <input type="password" id="login-password" placeholder="••••••••">
                </div>
                
                <button id="login-btn" class="btn-primary" style="width: 100%; padding: 14px;">
                    <i class="fas fa-arrow-right"></i> Đăng nhập
                </button>
                
                <hr style="margin: 24px 0; border-color: #e2e8f0;">
                
                <button id="seed-btn" class="btn-outline" style="width: 100%;">
                    <i class="fas fa-database"></i> Khởi tạo dữ liệu mẫu
                </button>
                
                <p style="margin-top: 24px; font-size: 12px; color: #64748b;">
                    🔐 Admin: admin@agu.edu.vn / admin123<br>
                    🎓 Sinh viên: dùng email và mật khẩu từ dữ liệu cũ
                </p>
            </div>
        </div>
    `;
    
    document.getElementById('login-btn').onclick = () => {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        login(email, password);
    };
    
    document.getElementById('seed-btn').onclick = seedData;
}

// ========== SEED DATA (CHỈ TẠO KHI CHƯA CÓ) ==========
async function seedData() {
    showLoading(true);
    
    try {
        // Kiểm tra xem đã có dữ liệu khoa chưa
        const khoaCheck = await db.collection('khoa').get();
        
        if (!khoaCheck.empty) {
            if (!confirm('Dữ liệu khoa đã tồn tại. Bạn có muốn tạo lại không? (KHÔNG ảnh hưởng đến sinh viên)')) {
                showLoading(false);
                return;
            }
            // Xóa khoa cũ
            const batch = db.batch();
            khoaCheck.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
        }
        
        // Tạo 10 Khoa
        const faculties = [
            { id: 'cntt', name: 'Công nghệ Thông tin', code: 'CNTT', hocPhiPerCredit: 385000 },
            { id: 'kt', name: 'Kế toán - Kiểm toán', code: 'KT', hocPhiPerCredit: 325000 },
            { id: 'qtkd', name: 'Quản trị Kinh doanh', code: 'QTKD', hocPhiPerCredit: 315000 },
            { id: 'luat', name: 'Luật', code: 'LUAT', hocPhiPerCredit: 305000 },
            { id: 'nn', name: 'Ngôn ngữ Anh', code: 'NNA', hocPhiPerCredit: 310000 },
            { id: 'cntp', name: 'CN Thực phẩm', code: 'CNTP', hocPhiPerCredit: 335000 },
            { id: 'nnkh', name: 'Nông nghiệp', code: 'NN', hocPhiPerCredit: 295000 },
            { id: 'sp', name: 'Sư phạm', code: 'SP', hocPhiPerCredit: 290000 },
            { id: 'xh', name: 'Xã hội học', code: 'XH', hocPhiPerCredit: 285000 },
            { id: 'mt', name: 'Môi trường', code: 'MT', hocPhiPerCredit: 320000 }
        ];
        
        for (let f of faculties) {
            await db.collection('khoa').doc(f.id).set(f);
        }
        
        // Tạo admin nếu chưa có
        const adminCheck = await db.collection('users').where('email', '==', 'admin@agu.edu.vn').get();
        if (adminCheck.empty) {
            await db.collection('users').doc('admin').set({
                email: 'admin@agu.edu.vn',
                password: 'admin123',
                fullName: 'Quản trị viên',
                role: 'admin',
                mssv: 'ADMIN001'
            });
        }
        
        await loadFaculties();
        
        showToast('✅ Đã tạo 10 Khoa thành công!', 'success');
    } catch (error) {
        console.error('Lỗi seed:', error);
        showToast('❌ Lỗi: ' + error.message, 'error');
    }
    
    showLoading(false);
}

// ========== RENDER ADMIN DASHBOARD ==========
async function renderAdminDashboard() {
    await loadFaculties();
    await loadStudents();
    
    const totalStudents = allStudents.length;
    const paidStudents = allStudents.filter(s => s.status === 'paid' || (s.totalFee && s.totalFee <= (s.paidAmount || 0))).length;
    const unpaidStudents = allStudents.filter(s => s.status === 'unpaid').length;
    const overdueStudents = allStudents.filter(s => s.status === 'overdue').length;
    const totalRevenue = allStudents.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
    
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="container">
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Tổng sinh viên</h3>
                        <div class="stat-value">${totalStudents}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-users"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Đã đóng học phí</h3>
                        <div class="stat-value">${paidStudents}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-check-circle" style="color: #10b981;"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Chưa đóng</h3>
                        <div class="stat-value">${unpaidStudents}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-clock" style="color: #f59e0b;"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Quá hạn</h3>
                        <div class="stat-value">${overdueStudents}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-exclamation-triangle" style="color: #ef4444;"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Tổng doanh thu</h3>
                        <div class="stat-value">${formatCurrency(totalRevenue)}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
                </div>
            </div>
            
            <div class="card">
                <div class="card-title">
                    <i class="fas fa-building"></i>
                    <span>Danh sách Khoa/Viện</span>
                </div>
                <div class="faculty-grid" id="faculty-grid"></div>
            </div>
        </div>
    `;
    
    // Render các khoa
    const facultyGrid = document.getElementById('faculty-grid');
    let facultyHtml = '';
    
    for (let khoa of allFaculties) {
        const studentsInFaculty = allStudents.filter(s => s.faculty === khoa.id || s.facultyName === khoa.name);
        const total = studentsInFaculty.length;
        const paid = studentsInFaculty.filter(s => s.status === 'paid' || (s.totalFee && s.totalFee <= (s.paidAmount || 0))).length;
        const rate = total > 0 ? (paid / total) * 100 : 0;
        
        facultyHtml += `
            <div class="faculty-card" onclick="showFacultyDetail('${khoa.id}')">
                <div class="faculty-header">
                    <h3>${khoa.name}</h3>
                    <p>${khoa.code || khoa.id.toUpperCase()} • ${formatCurrency(khoa.hocPhiPerCredit)}/tín chỉ</p>
                </div>
                <div style="padding: 16px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>📚 ${total} sinh viên</span>
                        <span>✅ ${paid} đã đóng</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${rate}%"></div>
                    </div>
                    <div style="text-align: right; font-size: 13px; color: #64748b;">${Math.round(rate)}% hoàn thành</div>
                </div>
                <div class="faculty-stats">
                    <span><i class="fas fa-money-bill"></i> ${formatCurrency(khoa.hocPhiPerCredit)}</span>
                    <span><i class="fas fa-percent"></i> ${Math.round(rate)}%</span>
                </div>
            </div>
        `;
    }
    
    facultyGrid.innerHTML = facultyHtml;
}

// ========== RENDER STUDENT DASHBOARD ==========
function renderStudentDashboard() {
    const debt = (currentUser.totalFee || 0) - (currentUser.paidAmount || 0);
    const isPaid = debt <= 0;
    
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="container">
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Tổng học phí</h3>
                        <div class="stat-value">${formatCurrency(currentUser.totalFee || 0)}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-wallet"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Đã thanh toán</h3>
                        <div class="stat-value">${formatCurrency(currentUser.paidAmount || 0)}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-check-circle" style="color: #10b981;"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Còn nợ</h3>
                        <div class="stat-value" style="color: ${debt > 0 ? '#ef4444' : '#10b981'}">${formatCurrency(debt)}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-exclamation-circle" style="color: ${debt > 0 ? '#ef4444' : '#10b981'}"></i></div>
                </div>
            </div>
            
            <div class="card">
                <div class="card-title">
                    <i class="fas fa-user-graduate"></i>
                    <span>Thông tin cá nhân</span>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
                    <div><strong>MSSV:</strong><br>${currentUser.mssv || 'Chưa có'}</div>
                    <div><strong>Họ tên:</strong><br>${currentUser.fullName || currentUser.email}</div>
                    <div><strong>Khoa:</strong><br>${currentUser.facultyName || currentUser.faculty || 'Chưa có'}</div>
                    <div><strong>Email:</strong><br>${currentUser.email}</div>
                    <div><strong>Số điện thoại:</strong><br>${currentUser.phone || 'Chưa cập nhật'}</div>
                    <div><strong>Trạng thái:</strong><br>
                        <span class="status-badge ${isPaid ? 'status-paid' : (debt > 0 ? 'status-overdue' : 'status-unpaid')}">
                            ${isPaid ? '✅ Đã hoàn thành học phí' : (debt > 0 ? '⚠️ Còn nợ học phí' : '⏳ Chưa đóng')}
                        </span>
                    </div>
                </div>
                ${debt > 0 ? `
                    <div style="margin-top: 24px; padding: 16px; background: #fff3e3; border-radius: 16px; color: #b45309;">
                        <i class="fas fa-exclamation-triangle"></i> Bạn còn nợ ${formatCurrency(debt)}. Vui lòng thanh toán đúng hạn để tránh ảnh hưởng đến kết quả học tập.
                    </div>
                ` : `
                    <div style="margin-top: 24px; padding: 16px; background: #dcfce7; border-radius: 16px; color: #15803d;">
                        <i class="fas fa-check-circle"></i> Chúc mừng! Bạn đã hoàn thành nghĩa vụ học phí.
                    </div>
                `}
            </div>
        </div>
    `;
}

// ========== RENDER QUẢN LÝ SINH VIÊN ==========
async function renderStudentManagement() {
    await loadStudents();
    
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="container">
            <div class="card">
                <div class="card-title">
                    <i class="fas fa-users"></i>
                    <span>Quản lý sinh viên</span>
                </div>
                <input type="text" id="searchStudent" class="search-input" placeholder="🔍 Tìm kiếm theo MSSV, họ tên, email...">
                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>MSSV</th>
                                <th>Họ tên</th>
                                <th>Email</th>
                                <th>Khoa</th>
                                <th>Học phí</th>
                                <th>Đã đóng</th>
                                <th>Còn nợ</th>
                                <th>Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody id="student-table-body"></tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    
    renderStudentTable(allStudents);
    
    document.getElementById('searchStudent').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allStudents.filter(s => 
            (s.mssv && s.mssv.toLowerCase().includes(searchTerm)) ||
            (s.fullName && s.fullName.toLowerCase().includes(searchTerm)) ||
            (s.email && s.email.toLowerCase().includes(searchTerm))
        );
        renderStudentTable(filtered);
    });
}

function renderStudentTable(students) {
    const tbody = document.getElementById('student-table-body');
    if (!tbody) return;
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">Không có dữ liệu sinh viên</td></tr>';
        return;
    }
    
    let html = '';
    for (let sv of students) {
        const debt = (sv.totalFee || 0) - (sv.paidAmount || 0);
        const isPaid = debt <= 0;
        
        html += `
            <tr>
                <td><strong>${sv.mssv || '---'}</strong></td>
                <td>${sv.fullName || '---'}</td>
                <td>${sv.email || '---'}</td>
                <td>${sv.facultyName || sv.faculty || '---'}</td>
                <td>${formatCurrency(sv.totalFee)}</td>
                <td>${formatCurrency(sv.paidAmount || 0)}</td>
                <td style="color: ${debt > 0 ? '#ef4444' : '#10b981'}">${formatCurrency(debt)}</td>
                <td>
                    <span class="status-badge ${isPaid ? 'status-paid' : (debt > 0 ? 'status-overdue' : 'status-unpaid')}">
                        ${isPaid ? '✅ Đã đóng' : (debt > 0 ? '⚠️ Quá hạn' : '⏳ Chưa đóng')}
                    </span>
                </td>
            </tr>
        `;
    }
    tbody.innerHTML = html;
}

// ========== RENDER THỐNG KÊ DOANH THU ==========
async function renderRevenueStats() {
    await loadStudents();
    
    const totalRevenue = allStudents.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
    const totalDebt = allStudents.reduce((sum, s) => sum + ((s.totalFee || 0) - (s.paidAmount || 0)), 0);
    
    // Thống kê theo khoa
    const facultyStats = {};
    for (let sv of allStudents) {
        const faculty = sv.facultyName || sv.faculty || 'Khác';
        if (!facultyStats[faculty]) {
            facultyStats[faculty] = { total: 0, paid: 0 };
        }
        facultyStats[faculty].total += sv.totalFee || 0;
        facultyStats[faculty].paid += sv.paidAmount || 0;
    }
    
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
        <div class="container">
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Tổng doanh thu</h3>
                        <div class="stat-value">${formatCurrency(totalRevenue)}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Tổng công nợ</h3>
                        <div class="stat-value" style="color: #ef4444;">${formatCurrency(totalDebt)}</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-exclamation-triangle" style="color: #ef4444;"></i></div>
                </div>
                <div class="stat-card">
                    <div class="stat-info">
                        <h3>Tỷ lệ thu hồi</h3>
                        <div class="stat-value">${totalRevenue + totalDebt > 0 ? Math.round((totalRevenue / (totalRevenue + totalDebt)) * 100) : 0}%</div>
                    </div>
                    <div class="stat-icon"><i class="fas fa-percent"></i></div>
                </div>
            </div>
            
            <div class="card">
                <div class="card-title">
                    <i class="fas fa-chart-bar"></i>
                    <span>Doanh thu theo Khoa</span>
                </div>
                <canvas id="revenueChart" height="300"></canvas>
            </div>
        </div>
    `;
    
    // Vẽ biểu đồ
    const labels = Object.keys(facultyStats);
    const paidData = labels.map(l => facultyStats[l].paid);
    const debtData = labels.map(l => facultyStats[l].total - facultyStats[l].paid);
    
    const ctx = document.getElementById('revenueChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Đã thu',
                    data: paidData,
                    backgroundColor: '#10b981',
                    borderRadius: 8
                },
                {
                    label: 'Còn nợ',
                    data: debtData,
                    backgroundColor: '#ef4444',
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' },
                tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}` } }
            }
        }
    });
}

// ========== HIỂN THỊ CHI TIẾT KHOA ==========
window.showFacultyDetail = async (facultyId) => {
    await loadStudents();
    const khoa = allFaculties.find(f => f.id === facultyId);
    const studentsInFaculty = allStudents.filter(s => s.faculty === facultyId || s.facultyName === khoa?.name);
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    
    let studentHtml = '';
    for (let sv of studentsInFaculty) {
        const debt = (sv.totalFee || 0) - (sv.paidAmount || 0);
        studentHtml += `
            <tr>
                <td>${sv.mssv || '---'}</td>
                <td>${sv.fullName || '---'}</td>
                <td>${sv.className || '---'}</td>
                <td>${formatCurrency(sv.totalFee)}</td>
                <td>${formatCurrency(sv.paidAmount || 0)}</td>
                <td><span class="status-badge ${debt <= 0 ? 'status-paid' : 'status-unpaid'}">${debt <= 0 ? 'Đã đóng' : 'Chưa đóng'}</span></td>
            </tr>
        `;
    }
    
    modal.innerHTML = `
        <div class="modal-content">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h2><i class="fas fa-university"></i> ${khoa?.name || facultyId}</h2>
                <button onclick="this.closest('.modal-overlay').remove()" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
            </div>
            <div style="margin-bottom: 24px; display: flex; gap: 20px; flex-wrap: wrap;">
                <div class="stat-card" style="padding: 16px; min-width: 150px;">
                    <div class="stat-value" style="font-size: 24px;">${studentsInFaculty.length}</div>
                    <div>Tổng sinh viên</div>
                </div>
                <div class="stat-card" style="padding: 16px; min-width: 150px;">
                    <div class="stat-value" style="font-size: 24px;">${studentsInFaculty.filter(s => (s.totalFee || 0) <= (s.paidAmount || 0)).length}</div>
                    <div>Đã đóng HP</div>
                </div>
                <div class="stat-card" style="padding: 16px; min-width: 150px;">
                    <div class="stat-value" style="font-size: 24px;">${formatCurrency(studentsInFaculty.reduce((s, sv) => s + (sv.paidAmount || 0), 0))}</div>
                    <div>Doanh thu</div>
                </div>
            </div>
            <div class="table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>MSSV</th><th>Họ tên</th><th>Lớp</th><th>Học phí</th><th>Đã đóng</th><th>Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>${studentHtml || '<tr><td colspan="6" style="text-align: center;">Chưa có sinh viên</td></tr>'}</tbody>
                </table>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
};

// ========== RENDER APP ==========
async function renderApp() {
    const headerContainer = document.getElementById('header-container');
    const mainContent = document.getElementById('main-content');
    
    if (!currentUser) {
        headerContainer.innerHTML = '';
        renderLogin();
        return;
    }
    
    // Render Header
    const isAdmin = currentUser.role === 'admin';
    const displayName = currentUser.fullName || currentUser.email;
    const roleText = isAdmin ? 'Quản trị viên' : 'Sinh viên';
    const roleIcon = isAdmin ? '👑' : '🎓';
    const avatarChar = displayName ? displayName.charAt(0).toUpperCase() : 'U';
    
    headerContainer.innerHTML = `
        <header class="header">
            <div class="header-container">
                <div class="logo-area">
                    <div class="logo-icon"><i class="fas fa-university"></i></div>
                    <div class="logo-text">
                        <h1>ĐẠI HỌC AN GIANG</h1>
                        <p>Hệ thống Quản lý Đào tạo Thông minh</p>
                    </div>
                </div>
                <div class="user-info">
                    <div class="user-avatar">${avatarChar}</div>
                    <div class="user-details">
                        <div class="user-name">${displayName}</div>
                        <div class="user-role">${roleIcon} ${roleText}</div>
                    </div>
                    <button class="logout-btn" id="logout-btn"><i class="fas fa-sign-out-alt"></i> Thoát</button>
                </div>
            </div>
        </header>
        <nav class="nav-bar">
            <div class="nav-container">
                <div class="nav-item ${currentTab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">
                    <i class="fas fa-chart-pie"></i> Tổng quan
                </div>
                ${isAdmin ? `
                    <div class="nav-item ${currentTab === 'faculties' ? 'active' : ''}" data-tab="faculties">
                        <i class="fas fa-building"></i> Quản lý Khoa
                    </div>
                    <div class="nav-item ${currentTab === 'students' ? 'active' : ''}" data-tab="students">
                        <i class="fas fa-users"></i> Quản lý Sinh viên
                    </div>
                    <div class="nav-item ${currentTab === 'revenue' ? 'active' : ''}" data-tab="revenue">
                        <i class="fas fa-chart-line"></i> Thống kê doanh thu
                    </div>
                ` : `
                    <div class="nav-item ${currentTab === 'my-info' ? 'active' : ''}" data-tab="my-info">
                        <i class="fas fa-user"></i> Thông tin cá nhân
                    </div>
                `}
            </div>
        </nav>
    `;
    
    document.getElementById('logout-btn')?.addEventListener('click', logout);
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            currentTab = item.getAttribute('data-tab');
            renderApp();
        });
    });
    
    // Render Content
    if (isAdmin) {
        if (currentTab === 'dashboard') await renderAdminDashboard();
        else if (currentTab === 'faculties') await renderAdminDashboard();
        else if (currentTab === 'students') await renderStudentManagement();
        else if (currentTab === 'revenue') await renderRevenueStats();
        else await renderAdminDashboard();
    } else {
        renderStudentDashboard();
    }
}

// ========== KHỞI ĐỘNG ==========
window.onload = async () => {
    showLoading(true);
    await loadFaculties();
    
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        try {
            currentUser = JSON.parse(storedUser);
        } catch (e) {
            console.error('Lỗi parse user:', e);
        }
    }
    
    await renderApp();
    showLoading(false);
};
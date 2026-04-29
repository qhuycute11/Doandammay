// ========== GIAO DIỆN PUBLIC (ĐĂNG NHẬP) ==========
async function renderPublicLogin() {
    let notices = [];
    try {
        const snap = await db.collection('public_notices').orderBy('createdAt', 'desc').limit(5).get();
        notices = snap.docs.map(function(doc) { return { id: doc.id, ...doc.data() }; });
    } catch (e) {
        console.warn("Chưa có collection public_notices");
        notices = [
            { id: '1', title: 'Kế hoạch học kỳ hè 2025-2026', shortDesc: 'Xem kế hoạch tổ chức... <a href="#">tại đây</a>.', content: 'Chi tiết kế hoạch học kỳ hè 2025-2026...', date: '10/04/2026' },
            { id: '2', title: 'Lịch lấy ý kiến phản hồi HK2', shortDesc: 'Thời gian khảo sát từ 20/03/2026...', content: 'Sinh viên truy cập mục Đánh giá để tham gia khảo sát.', date: '15/03/2026' }
        ];
    }

    document.getElementById('app').innerHTML = `
        <div class="public-layout">
            <header class="public-header">
                <div class="public-logo">
                    <div class="logo-circle">${getLogoHtml()}</div>
                    <h1>ĐẠI HỌC AN GIANG</h1>
                </div>
            </header>
            <div class="public-main">
                <div class="login-grid">
                    <div class="login-card">
                        <div class="login-title">Đăng ký học phần trực tuyến</div>
                        <div class="login-sub">Hệ thống đăng ký tín chỉ · AGU</div>
                        <div class="input-group"><label><i class="fas fa-user"></i> Tên đăng nhập</label><input id="usernameInput" placeholder="MSSV / Email" value="admin@agu.edu.vn"></div>
                        <div class="input-group"><label><i class="fas fa-lock"></i> Mật khẩu</label><input type="password" id="passwordInput" placeholder="••••••••" value="admin123"></div>
                        <div class="forgot-link"><a href="#" id="forgotLink"><i class="far fa-question-circle"></i> Quên mật khẩu?</a></div>
                        <button class="login-btn" id="publicLoginBtn"><i class="fas fa-sign-in-alt"></i> Đăng nhập</button>
                        <div class="demo-hint"><i class="fas fa-info-circle"></i> <strong>Tài khoản demo:</strong><br>• Sinh viên: email SV/mật khẩu 123456(nhớ đổi sao khi đăng nhập nhé:)))</div>
                    </div>
                    <div class="notice-panel">
                        <div class="notice-header"><i class="fas fa-bullhorn"></i> THÔNG BÁO</div>
                        <div class="notice-list" id="noticeListContainer"></div>
                        <div class="old-news-link"><a href="#" id="oldNewsLink"><i class="fas fa-history"></i> Bản tin cũ</a></div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('publicLoginBtn').onclick = function() {
        const email = document.getElementById('usernameInput').value.trim();
        const pass = document.getElementById('passwordInput').value;
        login(email, pass);
    };
    document.getElementById('forgotLink').onclick = function(e) { e.preventDefault(); alert('🔐 Chức năng "Quên mật khẩu" đang được phát triển.'); };
    document.getElementById('passwordInput').addEventListener('keypress', function(e) { if(e.key==='Enter') login(document.getElementById('usernameInput').value.trim(), document.getElementById('passwordInput').value); });
    document.getElementById('oldNewsLink').onclick = function(e) { e.preventDefault(); alert('📰 Bản tin cũ sẽ được cập nhật sau.'); };

    const container = document.getElementById('noticeListContainer');
    if (notices.length === 0) {
        container.innerHTML = '<p style="padding:12px;">Chưa có thông báo nào.</p>';
    } else {
        let html = '';
        notices.forEach(function(item) {
            html += `
                <div class="notice-item" data-notice-id="${item.id}" style="cursor:pointer;">
                    <div class="date"><i class="far fa-calendar-alt"></i> ${item.date || ''}</div>
                    <div class="title">${item.title}</div>
                    <div class="desc">${item.shortDesc || ''}</div>
                </div>
            `;
        });
        container.innerHTML = html;

        // Thêm sự kiện click để xem chi tiết
        container.querySelectorAll('.notice-item').forEach(function(el) {
            el.addEventListener('click', function() {
                const id = el.getAttribute('data-notice-id');
                const notice = notices.find(function(n) { return n.id === id; });
                if (notice) showNoticeDetailModal(notice);
            });
        });
    }
}

// Hàm hiển thị modal chi tiết thông báo
function showNoticeDetailModal(notice) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    const hasAttachment = notice.attachmentUrl && notice.attachmentUrl.trim() !== '';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:600px;">
            <div class="modal-header">
                <h3><i class="fas fa-bullhorn"></i> ${notice.title}</h3>
                <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <p style="color:#64748b; margin-bottom:16px;"><i class="far fa-calendar-alt"></i> ${notice.date || ''}</p>
                <div style="line-height:1.6;">${notice.content || notice.shortDesc.replace(/<[^>]*>/g,'') || 'Không có nội dung chi tiết.'}</div>
                ${hasAttachment ? '<div style="margin-top:20px;"><a href="' + notice.attachmentUrl + '" target="_blank" class="btn-primary" style="display:inline-block; text-decoration:none;"><i class="fas fa-download"></i> ' + (notice.attachmentName || 'Tải file đính kèm') + '</a></div>' : ''}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', function(e) { if (e.target === modal) modal.remove(); });
}
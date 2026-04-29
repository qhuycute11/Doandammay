// ========== AUTH ==========
async function login(email, password) {
    try {
        // Admin cứng
        if (email === 'admin@agu.edu.vn' && password === 'admin123') {
            currentUser = {
                id: 'admin',
                email: email,
                fullname: 'Administrator',
                role: 'admin'
            };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            renderApp();
            showToast('Đăng nhập admin thành công!');
            return;
        }

        // Tìm trong collection students
        const snap = await db.collection('students')
            .where('email', '==', email)
            .where('password', '==', password)
            .limit(1)
            .get();

        if (!snap.empty) {
            const doc = snap.docs[0];
            const data = doc.data();
            currentUser = {
                id: doc.id,
                ...data,
                role: 'student'
            };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            renderApp();
            showToast(`Chào mừng ${data.fullname || email}!`);
            return;
        }

        alert('Sai email hoặc mật khẩu!');
    } catch (e) {
        console.error(e);
        alert('Lỗi kết nối!');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    renderApp();
    showToast('Đã đăng xuất');
}
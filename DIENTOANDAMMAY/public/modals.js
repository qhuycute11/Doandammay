// ========== MODAL ĐỔI MẬT KHẨU ==========
function showChangePasswordModal() {
    const modal = document.createElement('div'); modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width:400px">
            <div class="modal-header"><h3>🔐 Đổi mật khẩu</h3><button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button></div>
            <div class="modal-body">
                <div class="form-group"><label>Mật khẩu hiện tại</label><input type="password" id="oldPass"></div>
                <div class="form-group"><label>Mật khẩu mới</label><input type="password" id="newPass"></div>
                <div class="form-group"><label>Xác nhận</label><input type="password" id="confirmPass"></div>
                <button id="doChangePass" class="btn-primary">Cập nhật</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('doChangePass').onclick = async () => {
        const old = document.getElementById('oldPass').value;
        const newP = document.getElementById('newPass').value;
        const conf = document.getElementById('confirmPass').value;
        if (newP !== conf) { showToast("Xác nhận không khớp"); return; }
        if (old !== currentUser.password) { showToast("Mật khẩu hiện tại sai"); return; }
        if (newP.length < 6) { showToast("Mật khẩu mới tối thiểu 6 ký tự"); return; }
        try {
            await db.collection('students').doc(currentUser.id).update({ password: newP });
            await db.collection('users').doc(currentUser.id).update({ password: newP });
            currentUser.password = newP;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showToast("Đổi mật khẩu thành công");
            modal.remove();
        } catch(e) { showToast("Lỗi: "+e.message); }
    };
}

// ========== MODAL THÊM/SỬA SINH VIÊN ==========
function showAddStudentModal() {
    const classOptions = allClasses.map(c => `<option value="${c.id}">${c.name} - ${c.majorName}</option>`).join('');
    const modal = document.createElement('div'); modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3>➕ Thêm sinh viên</h3><button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button></div>
            <div class="form-group"><label>Họ tên</label><input id="fullname" placeholder="Nguyễn Văn A"></div>
            <div class="form-group"><label>Email</label><input id="email" placeholder="student@agu.edu.vn"></div>
            <div class="form-group"><label>Mật khẩu (mặc định 123456)</label><input id="password" value="123456"></div>
            <div class="form-group"><label>Lớp</label><select id="classId">${classOptions}</select></div>
            <button id="saveNewStudent" class="btn-primary">Lưu</button>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('saveNewStudent').onclick = async () => {
        const fullname = document.getElementById('fullname').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim() || "123456";
        const classId = document.getElementById('classId').value;
        const cls = allClasses.find(c => c.id === classId);
        if (!fullname || !email || !cls) { showToast("Vui lòng nhập đủ thông tin"); return; }
        try {
            const userCred = await auth.createUserWithEmailAndPassword(email, password);
            const uid = userCred.user.uid;
            const sameClass = allStudents.filter(s => s.classId === classId);
            const mssv = `D${cls.majorCode}${cls.yearLevel.toString().slice(-2)}${String(sameClass.length+1).padStart(3,'0')}`;
            const currentYear = new Date().getFullYear();
            const enrollmentYear = cls.yearLevel;
            const yearsStudied = currentYear - enrollmentYear;
            let registered = [], totalFee = 0, paidAmount = 0;
            if (yearsStudied > 0) {
                for (let y=1; y<=yearsStudied; y++) {
                    for (let sem of [1,2]) {
                        const courses = allCourses.filter(c => c.yearLevel === y && c.semester === sem);
                        registered.push(...courses);
                        totalFee += courses.reduce((s,c)=>s+c.totalFee,0);
                    }
                }
                paidAmount = Math.floor(totalFee * (Math.random() * 0.8 + 0.2));
            }
            const studentData = {
                uid, fullname, email, studentId: mssv, password,
                classId: cls.id, className: cls.name, majorId: cls.majorId, majorName: cls.majorName,
                facultyId: cls.facultyId, facultyName: cls.facultyName, enrollmentYear,
                totalFee, paidAmount, registeredCourses: registered, status: paidAmount>=totalFee?'paid':'unpaid',
                advisor: cls.advisor, createdAt: new Date()
            };
            await db.collection('students').doc(uid).set(studentData);
            await db.collection('users').doc(uid).set({...studentData, role:'student'});
            showToast("Thêm sinh viên thành công!");
            modal.remove();
        } catch(e) { showToast("Lỗi: "+e.message); }
    };
}

function showEditStudentModal(student) {
    const classOptions = allClasses.map(c => `<option value="${c.id}" ${c.id===student.classId?'selected':''}>${c.name} - ${c.majorName}</option>`).join('');
    const modal = document.createElement('div'); modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3>✏️ Sửa sinh viên</h3><button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button></div>
            <div class="form-group"><label>Họ tên</label><input id="fullname" value="${student.fullname}"></div>
            <div class="form-group"><label>Email (không đổi)</label><input id="email" value="${student.email}" readonly></div>
            <div class="form-group"><label>Mật khẩu mới (bỏ trống nếu không đổi)</label><input id="password" placeholder="Mật khẩu mới"></div>
            <div class="form-group"><label>Lớp</label><select id="classId">${classOptions}</select></div>
            <button id="updateStudent" class="btn-primary">Cập nhật</button>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('updateStudent').onclick = async () => {
        const fullname = document.getElementById('fullname').value.trim();
        const newPass = document.getElementById('password').value.trim();
        const classId = document.getElementById('classId').value;
        const cls = allClasses.find(c => c.id === classId);
        if (!fullname || !cls) { showToast("Họ tên không được để trống"); return; }
        const updateData = {
            fullname, classId, className: cls.name, majorId: cls.majorId, majorName: cls.majorName,
            facultyId: cls.facultyId, facultyName: cls.facultyName, advisor: cls.advisor
        };
        if (newPass) updateData.password = newPass;
        await db.collection('students').doc(student.id).update(updateData);
        await db.collection('users').doc(student.id).update(updateData);
        if (newPass) {
            try { const user = await auth.getUserByEmail(student.email); if(user) await auth.updateUser(user.uid, {password: newPass}); } catch(e) {}
        }
        showToast("Cập nhật thành công!");
        modal.remove();
    };
}

async function deleteStudent(studentId, studentEmail) {
    if (!confirm(`Xóa sinh viên ${studentEmail}?`)) return;
    try {
        await db.collection('students').doc(studentId).delete();
        await db.collection('users').doc(studentId).delete();
        const user = await auth.getUserByEmail(studentEmail).catch(()=>null);
        if(user) await auth.deleteUser(user.uid);
        showToast("Đã xóa sinh viên");
    } catch(e) { showToast("Lỗi: "+e.message); }
}
// ========== MODAL HỌC PHẦN (ADMIN) ==========
function showCourseModal(courseId = null) {
    const modal = document.createElement('div'); modal.className = 'modal';
    const facultyOptions = allFaculties.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
    const majorOptions = allMajors.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    modal.innerHTML = `
        <div class="modal-content" style="max-width:700px;">
            <div class="modal-header"><h3>${courseId ? '✏️ Sửa học phần' : '➕ Thêm học phần mới'}</h3><button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button></div>
            <div class="modal-body" style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div class="form-group"><label>Mã môn</label><input id="code"></div>
                <div class="form-group"><label>Tên môn</label><input id="name"></div>
                <div class="form-group"><label>Khoa</label><select id="facultyId">${facultyOptions}</select></div>
                <div class="form-group"><label>Ngành</label><select id="majorId">${majorOptions}</select></div>
                <div class="form-group"><label>Năm học</label><input type="number" id="yearLevel" min="1" max="6" value="1"></div>
                <div class="form-group"><label>Học kỳ</label><select id="semester"><option value="1">1</option><option value="2">2</option><option value="3">3 (Hè)</option></select></div>
                <div class="form-group"><label>Số tín chỉ</label><input type="number" id="credits" min="1" value="3"></div>
                <div class="form-group"><label>Học phí</label><input type="number" id="totalFee" value="0"></div>
                <div class="form-group" style="grid-column:span 2;"><label>Giảng viên</label><input id="lecturer"></div>
                <div class="form-group" style="grid-column:span 2;"><label>Lịch học</label><input id="schedule" placeholder="Thứ 2 (7h30) - P101"></div>
                <div style="grid-column:span 2;"><button id="saveCourseBtn" class="btn-primary">Lưu</button></div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    if (courseId) {
        db.collection('courses').doc(courseId).get().then(doc => {
            if (doc.exists) {
                const d = doc.data();
                document.getElementById('code').value = d.code || '';
                document.getElementById('name').value = d.name || '';
                document.getElementById('facultyId').value = d.facultyId || '';
                document.getElementById('majorId').value = d.majorId || '';
                document.getElementById('yearLevel').value = d.yearLevel || 1;
                document.getElementById('semester').value = d.semester || 1;
                document.getElementById('credits').value = d.credits || 3;
                document.getElementById('totalFee').value = d.totalFee || 0;
                document.getElementById('lecturer').value = d.lecturer || '';
                document.getElementById('schedule').value = d.schedule || '';
            }
        });
    }
    document.getElementById('saveCourseBtn').onclick = async () => {
        const code = document.getElementById('code').value.trim();
        const name = document.getElementById('name').value.trim();
        const facultyId = document.getElementById('facultyId').value;
        const majorId = document.getElementById('majorId').value;
        const yearLevel = parseInt(document.getElementById('yearLevel').value);
        const semester = parseInt(document.getElementById('semester').value);
        const credits = parseInt(document.getElementById('credits').value);
        const totalFee = parseInt(document.getElementById('totalFee').value) || 0;
        const lecturer = document.getElementById('lecturer').value.trim();
        const schedule = document.getElementById('schedule').value.trim();

        if (!code || !name) { showToast("Vui lòng nhập mã và tên môn"); return; }
        const faculty = allFaculties.find(f => f.id === facultyId);
        const major = allMajors.find(m => m.id === majorId);
        const data = {
            code, name, facultyId, facultyName: faculty?.name || '', majorId, majorName: major?.name || '',
            yearLevel, semester, credits, totalFee, lecturer, schedule,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (!courseId) data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        try {
            if (courseId) {
                await db.collection('courses').doc(courseId).update(data);
            } else {
                await db.collection('courses').add(data);
            }
            showToast(courseId ? 'Cập nhật thành công!' : 'Thêm học phần thành công!');
            modal.remove();
            if (currentMenu === 'courses') loadAndDisplayCourses();
        } catch (e) { showToast('Lỗi: ' + e.message); }
    };
}

// ========== MODAL THÔNG BÁO (ADMIN) ==========
function showNoticeModal(noticeId = null) {
    const modal = document.createElement('div'); modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3>${noticeId?'Sửa':'Thêm'} thông báo</h3><button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button></div>
            <div class="modal-body">
                <div class="form-group"><label>Tiêu đề</label><input id="noticeTitle"></div>
                <div class="form-group"><label>Mô tả ngắn</label><input id="noticeShortDesc"></div>
                <div class="form-group"><label>Nội dung chi tiết</label><textarea id="noticeContent" rows="4"></textarea></div>
                <div class="form-group"><label>Ngày đăng</label><input id="noticeDate" placeholder="dd/mm/yyyy"></div>
                <div class="form-group"><label>File URL</label><input id="noticeUrl"></div>
                <div class="form-group"><label>Tên file</label><input id="noticeFileName"></div>
                <button id="saveNoticeBtn" class="btn-primary">Lưu</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    if (noticeId) {
        db.collection('public_notices').doc(noticeId).get().then(doc => {
            if (doc.exists) {
                const d = doc.data();
                document.getElementById('noticeTitle').value = d.title || '';
                document.getElementById('noticeShortDesc').value = d.shortDesc || '';
                document.getElementById('noticeContent').value = d.content || '';
                document.getElementById('noticeDate').value = d.date || '';
                document.getElementById('noticeUrl').value = d.attachmentUrl || '';
                document.getElementById('noticeFileName').value = d.attachmentName || '';
            }
        });
    }
    document.getElementById('saveNoticeBtn').onclick = async () => {
        const data = {
            title: document.getElementById('noticeTitle').value.trim(),
            shortDesc: document.getElementById('noticeShortDesc').value.trim(),
            content: document.getElementById('noticeContent').value.trim(),
            date: document.getElementById('noticeDate').value.trim(),
            attachmentUrl: document.getElementById('noticeUrl').value.trim(),
            attachmentName: document.getElementById('noticeFileName').value.trim(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (!data.title) { showToast("Nhập tiêu đề"); return; }
        if (!noticeId) data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        try {
            if (noticeId) await db.collection('public_notices').doc(noticeId).update(data);
            else await db.collection('public_notices').add(data);
            showToast("Đã lưu");
            modal.remove();
            if (currentMenu === 'notices') loadAndDisplayNotices();
        } catch(e) { showToast("Lỗi: "+e.message); }
    };
}
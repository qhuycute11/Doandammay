// ========== ĐĂNG KÝ MÔN HỌC ==========
async function registerSelectedCourses(selectedIds) {
    if (!isRegistrationOpen()) { showToast("Hiện chưa mở đăng ký"); return false; }
    const newCourses = allCourses.filter(c => selectedIds.includes(c.id));
    if (newCourses.length === 0) { showToast("Chưa chọn môn nào"); return false; }
    let total = newCourses.reduce((s,c)=>s+c.totalFee,0);
    if (!confirm(`Đăng ký ${newCourses.length} môn (${formatTien(total)})?`)) return false;
    const updated = [...(currentUser.registeredCourses||[]), ...newCourses];
    const newTotal = (currentUser.totalFee||0) + total;
    
    let deadline = null;
    const today = new Date();
    if (feeSettings.endDate) {
        const endDate = new Date(feeSettings.endDate);
        endDate.setHours(23,59,59);
        if (endDate >= today) deadline = endDate.toISOString();
    }
    if (!deadline) {
        let d = new Date();
        d.setDate(d.getDate() + feeDeadlineDays);
        deadline = d.toISOString();
    }

    await db.collection('students').doc(currentUser.id).update({
        registeredCourses: updated, totalFee: newTotal, paymentDeadline: deadline
    });
    await db.collection('users').doc(currentUser.id).update({
        registeredCourses: updated, totalFee: newTotal, paymentDeadline: deadline
    });
    currentUser.registeredCourses = updated; currentUser.totalFee = newTotal; currentUser.paymentDeadline = deadline;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showToast("Đăng ký thành công!");
    return true;
}
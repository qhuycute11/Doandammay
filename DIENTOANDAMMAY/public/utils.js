// ========== UTILS ==========
function getLogoHtml() {
    return CUSTOM_LOGO ? `<img src="${CUSTOM_LOGO}" alt="Logo">` : `<i class="fas fa-university"></i>`;
}

function formatTien(t) {
    return (t || 0).toLocaleString('vi-VN') + ' ₫';
}

function showToast(msg, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.backgroundColor = isError ? '#dc2626' : '#1e293b';
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function getCurrentSemester() {
    return new Date().getMonth() + 1 >= 8 ? 1 : 2;
}
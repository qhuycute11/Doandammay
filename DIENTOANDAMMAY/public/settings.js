// ========== CÀI ĐẶT ==========
let registrationSettings = { enabled: false, startTime: null, endTime: null };
function loadRegistrationSettings() {
    const saved = localStorage.getItem('registration_settings');
    if (saved) try { registrationSettings = JSON.parse(saved); } catch(e) {}
}
function saveRegistrationSettings() { 
    localStorage.setItem('registration_settings', JSON.stringify(registrationSettings)); 
}
function isRegistrationOpen() {
    if (!registrationSettings.enabled) return false;
    const now = new Date();
    const start = registrationSettings.startTime ? new Date(registrationSettings.startTime) : null;
    const end = registrationSettings.endTime ? new Date(registrationSettings.endTime) : null;
    if (start && now < start) return false;
    if (end && now > end) return false;
    return true;
}
loadRegistrationSettings();

let feeSettings = { deadlineDays: 30, startDate: '', endDate: '' };
let feeDeadlineDays = 30;
function loadFeeSettings() {
    const saved = localStorage.getItem('fee_settings');
    if (saved) {
        try { const parsed = JSON.parse(saved); feeSettings = { ...feeSettings, ...parsed }; } catch(e) {}
    }
    feeDeadlineDays = feeSettings.deadlineDays;
}
function saveFeeSettings() { 
    feeSettings.deadlineDays = feeDeadlineDays; 
    localStorage.setItem('fee_settings', JSON.stringify(feeSettings)); 
}
loadFeeSettings();
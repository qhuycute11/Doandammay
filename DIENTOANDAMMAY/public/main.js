
let currentUser = null;
let currentMenu = "dashboard"; // Khai báo duy nhất

function renderApp() {
    if (!currentUser) {
        if (typeof renderPublicLogin === 'function') renderPublicLogin();
        else console.error("renderPublicLogin not defined");
        return;
    }
    if (currentUser.role === 'admin') {
        if (typeof renderAdmin === 'function') renderAdmin();
        else console.error("renderAdmin not defined");
    } else {
        if (typeof renderStudent === 'function') renderStudent();
        else console.error("renderStudent not defined");
    }
}

(async function init() {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
        try { currentUser = JSON.parse(saved); } catch(e) { localStorage.removeItem('currentUser'); }
    }

    if (typeof loadInitialData === 'function') {
        await loadInitialData();
    }

    renderApp();

    if (typeof listenToRealtimeUpdates === 'function') {
        listenToRealtimeUpdates();
    }
})();
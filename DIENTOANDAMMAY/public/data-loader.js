// ========== DATA LOADER ==========
let allStudents = [];
let allCourses = [];
let allFaculties = [];
let allMajors = [];
let allClasses = [];

async function loadInitialData() {
    try {
        const [facSnap, majorSnap, classSnap, courseSnap, studentSnap] = await Promise.all([
            db.collection('faculties').get(),
            db.collection('majors').get(),
            db.collection('classes').get(),
            db.collection('courses').get(),
            db.collection('students').get()
        ]);
        allFaculties = facSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        allMajors = majorSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        allClasses = classSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        allCourses = courseSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        allStudents = studentSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        console.log('✅ Dữ liệu đã tải');
    } catch (e) {
        console.error('Lỗi load dữ liệu:', e);
    }
}

function listenToRealtimeUpdates() {
    db.collection('students').onSnapshot(snap => {
        allStudents = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (currentUser && currentUser.role === 'admin') {
            if (currentMenu === 'students' || currentMenu === 'dashboard') renderAdmin();
        }
    });
    db.collection('courses').onSnapshot(snap => {
        allCourses = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (currentUser && currentUser.role === 'admin' && currentMenu === 'courses') renderAdmin();
    });
}
// script.js - Application Logic (V3)

function initializeData() {
    if (!localStorage.getItem('police_complaints')) {
        const dummyData = [
            {
                id: 'SEC-20260320-4182',
                name: 'Anjali Sharma',
                phone: '9876543210',
                category: 'Cyber Crime',
                date: '2026-03-18',
                location: 'Hitech City, Hyderabad',
                description: 'Received a fraudulent email claiming my bank account was blocked. They stole Rs. 5000 from my account.',
                status: 'Pending',
                createdAt: new Date().toISOString()
            },
            {
                id: 'SEC-20260315-9921',
                name: 'Ramesh Reddy',
                phone: '9988776655',
                category: 'Theft',
                date: '2026-03-14',
                location: 'Gachibowli Market',
                description: 'My two-wheeler hero honda splendor was stolen from the market parking lot.',
                status: 'Resolved',
                createdAt: new Date(Date.now() - 86400000).toISOString()
            },
            {
                id: 'SEC-20260322-1055',
                name: 'Kavita Menon',
                phone: '8877665544',
                category: 'Noise',
                date: '2026-03-21',
                location: 'Jubilee Hills, Road No 5',
                description: 'Loud party music playing past 2 AM consistently for the past three weeks.',
                status: 'Pending',
                createdAt: new Date().toISOString()
            },
            {
                id: 'SEC-20260324-7742',
                name: 'Vikram Singh',
                phone: '9888777666',
                category: 'Harassment',
                date: '2026-03-23',
                location: 'Banjara Hills',
                description: 'Constant harassment from unknown numbers and stalker activity near my workplace.',
                status: 'Pending',
                createdAt: new Date().toISOString()
            },
            {
                id: 'SEC-20260325-2219',
                name: 'Priya Verma',
                phone: '9777666555',
                category: 'Cyber Crime',
                date: '2026-03-24',
                location: 'Kukatpally',
                description: 'Fraudulent UPI transaction of Rs. 15,000 made without OTP confirmation.',
                status: 'Pending',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('police_complaints', JSON.stringify(dummyData));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    
    initializeData();

    // DOM Elements
    const views = {
        landing: document.getElementById('landing-view'),
        login: document.getElementById('login-view'),
        dashboard: document.getElementById('dashboard-view')
    };
    
    // --- THEME MANAGEMENT ---
    const themeToggles = [document.getElementById('landing-theme-toggle'), document.getElementById('dashboard-theme-toggle')];
    const initTheme = () => {
        const storedTheme = localStorage.getItem('secura_theme') || 'light';
        document.body.setAttribute('data-theme', storedTheme);
        updateThemeIcons(storedTheme);
    };
    
    const updateThemeIcons = (theme) => {
        themeToggles.forEach(toggle => {
            if(!toggle) return;
            const icon = toggle.querySelector('i');
            if (theme === 'dark') { icon.className = 'fa-solid fa-sun'; } 
            else { icon.className = 'fa-solid fa-moon'; }
        });
    };

    themeToggles.forEach(toggle => {
        if(!toggle) return;
        toggle.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('secura_theme', newTheme);
            updateThemeIcons(newTheme);
        });
    });
    
    initTheme();

    // --- SCROLL ANIMATIONS ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scroll-animate').forEach((el) => {
        observer.observe(el);
    });

    // --- AUTHENTICATION & ROLE MANAGEMENT ---
    let currentUser = null;

    const authCheck = () => {
        const storedUser = localStorage.getItem('secura_user');
        if (storedUser) {
            currentUser = JSON.parse(storedUser);
            applyRoleUI();
            switchView('dashboard');
        }
    };

    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const rawName = document.getElementById('fullName').value.trim();
        const rawPassword = document.getElementById('loginPassword').value.trim();
        const role = document.querySelector('input[name="userRole"]:checked').value;
        
        if (!rawName || !rawPassword) return;

        currentUser = { name: rawName, role: role };
        localStorage.setItem('secura_user', JSON.stringify(currentUser));
        
        applyRoleUI();
        switchView('dashboard');
        loginForm.reset();
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('secura_user');
        currentUser = null;
        switchView('landing');
    });

    // --- ROLE BASED UI ---
    const applyRoleUI = () => {
        if (!currentUser) return;
        
        // Update Header Profile
        document.getElementById('logged-in-user-name').innerText = currentUser.name;
        document.getElementById('logged-in-user-role').innerText = currentUser.role.toUpperCase();
        
        const avatarIcon = document.getElementById('user-avatar-icon');
        avatarIcon.className = currentUser.role === 'officer' ? 'fa-solid fa-user-shield' : 'fa-solid fa-user';
        
        // Update Welcome Msg
        document.getElementById('dashboard-welcome-msg').innerText = `Welcome back, ${currentUser.name}!`;

        // Toggle Sidebar Navs
        const navAdd = document.getElementById('nav-add-complaint');
        const navTrack = document.getElementById('nav-track-complaint');
        const navView = document.getElementById('nav-view-complaints');
        
        // Dashboard Home Shortcuts
        const shortcutContainer = document.getElementById('shortcuts-container');
        shortcutContainer.innerHTML = '';

        if (currentUser.role === 'citizen') {
            // Citizen Flow
            navAdd.classList.remove('hidden');
            navTrack.classList.remove('hidden');
            navView.classList.add('hidden');
            
            // Render specific tracking data
            renderCitizenTracking();
            
            // Build Shortcut
            shortcutContainer.innerHTML = `
                <button class="shortcut-btn" onclick="document.getElementById('nav-add-complaint').click()">
                    <i class="fa-solid fa-pen-to-square"></i> File a New Complaint
                </button>
                <button class="shortcut-btn" onclick="document.getElementById('nav-track-complaint').click()">
                    <i class="fa-solid fa-map-location-dot"></i> Track Status
                </button>
            `;

            // Auto-fill their name into the form
            document.getElementById('c-name').value = currentUser.name;

        } else if (currentUser.role === 'officer') {
            // Officer Flow
            navAdd.classList.add('hidden');
            navTrack.classList.add('hidden');
            navView.classList.remove('hidden');
            
            // Build Shortcut
            shortcutContainer.innerHTML = `
                <button class="shortcut-btn" onclick="document.getElementById('nav-view-complaints').click()">
                    <i class="fa-solid fa-list-check"></i> Review Pending Cases
                </button>
            `;
        }
        
        // Always reset active tab to dashboard on login
        document.querySelector('.nav-item[data-target="dashboard-content"]').click();
        updateDashboardStats();
    };

    // --- VIEW ROUTING ---
    const switchView = (viewName) => {
        Object.values(views).forEach(v => {
            if(v) { v.classList.add('hidden'); v.classList.remove('active'); }
        });
        views[viewName].classList.remove('hidden');
        views[viewName].classList.add('active');
        
        // trigger reflow
        void views[viewName].offsetWidth;
    };

    document.getElementById('nav-login-btn').addEventListener('click', () => switchView('login'));
    document.getElementById('hero-cta-btn').addEventListener('click', () => switchView('login'));
    document.getElementById('back-to-landing').addEventListener('click', () => switchView('landing'));

    // --- SIDEBAR NAVIGATION ---
    const navItems = document.querySelectorAll('.nav-item[data-target]');
    const contentSections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('current-page-title');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            const targetId = item.getAttribute('data-target');
            contentSections.forEach(sec => {
                sec.classList.remove('active');
                sec.classList.add('hidden');
            });
            document.getElementById(targetId).classList.remove('hidden');
            document.getElementById(targetId).classList.add('active');
            pageTitle.innerText = item.innerText.trim();
        });
    });

    // --- DATA LOGIC ---
    function getComplaints() {
        return JSON.parse(localStorage.getItem('police_complaints')) || [];
    }
    function saveComplaints(complaints) {
        localStorage.setItem('police_complaints', JSON.stringify(complaints));
        updateDashboardStats();
    }

    // Add Form Submit (Citizen Only technically)
    const addForm = document.getElementById('add-complaint-form');
    addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const dateStr = new Date().toISOString().slice(0,10).replace(/-/g, '');
        const rnd = Math.floor(Math.random() * 9000) + 1000;
        const id = `SEC-${dateStr}-${rnd}`;
        
        const complaint = {
            id,
            name: document.getElementById('c-name').value,
            phone: document.getElementById('c-phone').value,
            category: document.getElementById('c-category').value,
            date: document.getElementById('c-date').value,
            location: document.getElementById('c-location').value,
            description: document.getElementById('c-desc').value,
            status: 'Pending',
            createdAt: new Date().toISOString()
        };
        
        const complaints = getComplaints();
        complaints.unshift(complaint);
        saveComplaints(complaints);
        
        addForm.reset();
        document.getElementById('c-name').value = currentUser.name; // re-fill name
        alert(`Success! Incident filed securely. Your Reference ID is: ${id}`);
        
        renderCitizenTracking(); // Re-render tracking just in case
        document.querySelector('.nav-item[data-target="track-complaints-content"]').click();
    });

    // Render Citizen Tracking View
    function renderCitizenTracking() {
        const container = document.getElementById('citizen-tracking-container');
        if (!container || !currentUser) return;
        
        const myComplaints = getComplaints().filter(c => c.name.toLowerCase() === currentUser.name.toLowerCase());
        
        container.innerHTML = '';
        if (myComplaints.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon"><i class="fa-solid fa-folder-open"></i></div>
                    <h3>No Incidents Found</h3>
                    <p>You haven't submitted any complaints under the name "${currentUser.name}".</p>
                </div>
            `;
            return;
        }

        myComplaints.forEach(c => {
            const badgeClass = c.status === 'Resolved' ? 'badge-resolved' : 'badge-pending';
            const card = document.createElement('div');
            card.className = 'glass-card p-15 mt-40';
            card.style.borderRadius = '16px';
            card.style.marginBottom = '25px';
            card.style.background = 'var(--bg-card-solid)';
            card.style.border = '1px solid var(--border-color)';
            
            card.innerHTML = `
                <div class="d-flex-between" style="margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 15px;">
                    <div>
                        <strong style="font-size: 1.25rem; color: var(--text-heading);">${c.id}</strong>
                        <span style="display: block; margin-top: 5px; color: var(--text-muted); font-size: 0.95rem;"><i class="fa-solid fa-calendar"></i> ${c.date}</span>
                    </div>
                    <span class="badge ${badgeClass}" style="padding: 12px 20px; font-size: 1rem;">${c.status}</span>
                </div>
                <div style="margin-bottom: 15px; display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 0.95rem;">
                    <div><span class="text-muted">Category:</span> <br> <strong>${c.category}</strong></div>
                    <div><span class="text-muted">Precise Location:</span> <br> <strong>${c.location}</strong></div>
                </div>
                <div style="background: rgba(0,0,0,0.03); padding: 15px; border-radius: 10px; border-left: 4px solid var(--brand-primary);">
                    <p style="color: var(--text-main); line-height: 1.6; font-size: 1.05rem;">"${c.description}"</p>
                </div>
            `;
            container.appendChild(card);
        });
    }

    // Render Table (Officer Only technically)
    function renderComplaintsTable(searchTerm = '') {
        const tbody = document.getElementById('complaints-table-body');
        const noMsg = document.getElementById('no-complaints-msg');
        let complaints = getComplaints();
        
        if (searchTerm) {
            searchTerm = searchTerm.toLowerCase();
            complaints = complaints.filter(c => 
                c.id.toLowerCase().includes(searchTerm) || 
                c.name.toLowerCase().includes(searchTerm) ||
                c.category.toLowerCase().includes(searchTerm)
            );
        }
        
        tbody.innerHTML = '';
        
        if (complaints.length === 0) {
            noMsg.classList.remove('hidden');
            tbody.parentElement.classList.add('hidden');
        } else {
            noMsg.classList.add('hidden');
            tbody.parentElement.classList.remove('hidden');
            
            complaints.forEach(c => {
                const tr = document.createElement('tr');
                const badge = c.status === 'Resolved' 
                    ? `<span class="badge badge-resolved">Resolved</span>`
                    : `<span class="badge badge-pending">Pending</span>`;
                
                tr.innerHTML = `
                    <td><strong>${c.id}</strong></td>
                    <td>${c.date}</td>
                    <td>${c.name}</td>
                    <td>${c.category}</td>
                    <td>${c.location}</td>
                    <td>${badge}</td>
                    <td>
                        <div class="action-btns">
                            ${c.status === 'Pending' ? `<button class="btn-icon edit" title="Mark Resolved" onclick="window.updateStatus('${c.id}')"><i class="fa-solid fa-check"></i></button>` : ''}
                            <button class="btn-icon delete" title="Delete" onclick="window.deleteComplaint('${c.id}')"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    }

    // Stats Updates
    function updateDashboardStats() {
        const complaints = getComplaints();
        document.getElementById('stat-total').innerText = complaints.length;
        document.getElementById('stat-pending').innerText = complaints.filter(c => c.status === 'Pending').length;
        document.getElementById('stat-resolved').innerText = complaints.filter(c => c.status === 'Resolved').length;
        
        // Re-render table if on it
        if (!document.getElementById('view-complaints-content').classList.contains('hidden')) {
            renderComplaintsTable(document.getElementById('search-complaints').value);
        }
    }

    // Search Box Listener
    document.getElementById('search-complaints').addEventListener('input', (e) => {
        renderComplaintsTable(e.target.value);
    });

    // Global Action Handlers
    window.deleteComplaint = function(id) {
        if (confirm(`Are you sure you want to permanently delete record ${id}?`)) {
            let complaints = getComplaints();
            saveComplaints(complaints.filter(c => c.id !== id));
            renderComplaintsTable();
        }
    };
    
    window.updateStatus = function(id) {
        if (confirm(`Resolve incident ${id}?`)) {
            let complaints = getComplaints();
            const index = complaints.findIndex(c => c.id === id);
            if (index > -1) {
                complaints[index].status = 'Resolved';
                saveComplaints(complaints);
                renderComplaintsTable();
            }
        }
    };

    // Settings
    document.getElementById('reset-app-btn').addEventListener('click', () => {
        if (confirm("WARNING: This will delete all complaints and reset the database! Are you absolutely sure?")) {
            localStorage.removeItem('police_complaints');
            initializeData();
            updateDashboardStats();
            alert("Database has been reset to default state.");
        }
    });

    // Run initial auth check
    authCheck();
});

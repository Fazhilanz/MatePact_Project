
/* =====================================================
   MATEPACT - STUDENT DASHBOARD
   Collaboration & Team Management
   Storage: localStorage (Prototype)
===================================================== */



/* =====================================================
   1. USER SESSION - CONNECTED TO LOGIN
===================================================== */

// Ambil sesi dari localStorage atau sessionStorage
function getAuthSession() {
    const storages = [localStorage, sessionStorage];

    for (const storage of storages) {
        const token = storage.getItem("matepactToken");
        const savedUser = storage.getItem("matepactUser");

        if (token && savedUser) {
            try {
                const user = JSON.parse(savedUser);

                if (user && user.role) {
                    return { token, user };
                }
            } catch (error) {
                console.error("Data sesi pengguna tidak valid:", error);
            }
        }
    }

    return null;
}

const authSession = getAuthSession();
console.log("DATA USER LOGIN:", authSession?.user);

if (
    !authSession ||
    authSession.user.role.toLowerCase() !== "student"
) {
    window.location.replace("../login.html");
}

const loggedInUser = authSession?.user || {};

const CURRENT_USER = {
    id: loggedInUser.id || "",
    name: loggedInUser.fullName || "",
    email: loggedInUser.email || "",
    role: loggedInUser.role || "student",
    nim: loggedInUser.nim || "",
    studyProgram: loggedInUser.studyProgram || "",
    faculty: loggedInUser.faculty || "",
    initials: getInitials(loggedInUser.fullName || "")
};

const STORAGE_KEY = "matepact_db";
const API_BASE_URL = 'https://mate-pact-project.vercel.app/api';

let apiTeams = [];
let apiMyTeams = [];
let apiMyApplications = [];

/* =====================================================
   2. INITIAL DATABASE
===================================================== */

function createInitialDatabase() {
    return {
        teams: [
            {
                id: "team-001",
                type: "student_competition",
                title: "National UI/UX Competition",
                category: "Design",
                description: "Tim yang sedang mempersiapkan kompetisi desain UI/UX tingkat nasional. Kami mencari anggota yang memiliki kemampuan desain dan riset pengguna.",
                ownerId: "student-002",
                ownerName: "Ahmad Rizky",
                ownerInitials: "AR",
                members: [
                    {
                        userId: "student-002",
                        name: "Ahmad Rizky",
                        role: "Team Leader"
                    },
                    {
                        userId: "student-003",
                        name: "Sarah Putri",
                        role: "Member"
                    }
                ],
                maxMembers: 5,
                skills: ["Figma", "UI Design", "UX Research"],
                requirements: "Memiliki portofolio desain dan mampu bekerja dalam tim.",
                duration: "2-3 Bulan",
                status: "open",
                createdAt: new Date().toISOString()
            },
            {
                id: "team-002",
                type: "student_project",
                title: "Campus Event Management App",
                category: "Technology",
                description: "Pengembangan aplikasi untuk membantu pengelolaan kegiatan kampus, mulai dari registrasi hingga manajemen acara.",
                ownerId: "student-004",
                ownerName: "Dimas Pratama",
                ownerInitials: "DP",
                members: [
                    {
                        userId: "student-004",
                        name: "Dimas Pratama",
                        role: "Team Leader"
                    },
                    {
                        userId: "student-005",
                        name: "Nadia Putri",
                        role: "Member"
                    }
                ],
                maxMembers: 5,
                skills: ["JavaScript", "Flutter", "Firebase"],
                requirements: "Memiliki ketertarikan pada pengembangan aplikasi.",
                duration: "2 Bulan",
                status: "open",
                createdAt: new Date().toISOString()
            },
            {
                id: "team-003",
                type: "student_competition",
                title: "Business Plan Competition",
                category: "Business",
                description: "Mencari anggota untuk mengikuti kompetisi business plan dengan ide bisnis berbasis teknologi.",
                ownerId: "student-006",
                ownerName: "Alya Safitri",
                ownerInitials: "AS",
                members: [
                    {
                        userId: "student-006",
                        name: "Alya Safitri",
                        role: "Team Leader"
                    }
                ],
                maxMembers: 4,
                skills: ["Business", "Marketing", "Presentation"],
                requirements: "Mampu menyusun strategi bisnis dan melakukan presentasi.",
                duration: "3 Bulan",
                status: "open",
                createdAt: new Date().toISOString()
            }
        ],

        researchPosts: [
            {
                id: "research-001",
                type: "lecturer_research",
                title: "Smart Farming Using IoT Technology",
                category: "Technology",
                description: "Penelitian mengenai penerapan Internet of Things untuk pemantauan kondisi tanaman dan optimalisasi pertanian.",
                ownerId: "lecturer-001",
                ownerName: "Dr. Raka Pratama",
                ownerInitials: "RP",
                ownerEmail: "raka@nusantara.ac.id",
                targetPartners: ["student", "lecturer"],
                positions: 3,
                members: [],
                skills: ["IoT", "Python", "Research"],
                requirements: "Mahasiswa yang tertarik pada IoT dan penelitian teknologi.",
                duration: "4 Bulan",
                status: "open",
                createdAt: new Date().toISOString()
            },
            {
                id: "research-002",
                type: "lecturer_research",
                title: "Artificial Intelligence for Education",
                category: "Research",
                description: "Penelitian mengenai pemanfaatan kecerdasan buatan untuk meningkatkan pengalaman belajar mahasiswa.",
                ownerId: "lecturer-002",
                ownerName: "Dr. Budi Santoso",
                ownerInitials: "BS",
                ownerEmail: "budi@nusantara.ac.id",
                targetPartners: ["student"],
                positions: 2,
                members: [],
                skills: ["Python", "Machine Learning", "Data Analysis"],
                requirements: "Memahami dasar pemrograman dan memiliki minat pada AI.",
                duration: "6 Bulan",
                status: "open",
                createdAt: new Date().toISOString()
            }
        ],

        applications: [],

        activities: [
            {
                id: "activity-001",
                userId: CURRENT_USER.id,
                title: "Welcome to MatePact",
                description: "Selamat datang di platform kolaborasi akademik MatePact.",
                date: new Date().toISOString(),
                type: "system"
            }
        ],

        pacts: [
            {
                id: "pact-001",
                title: "Student Entrepreneurship Platform",
                ownerName: "Nadia Putri",
                status: "pending",
                members: ["Nadia Putri", CURRENT_USER.name],
                createdAt: new Date().toISOString()
            }
        ]
    };
}


function getDatabase() {
    let database;

    try {
        database = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
        database = null;
    }

    if (!database || typeof database !== "object") {
        database = createInitialDatabase();
        saveDatabase(database);
    }

    // Menjamin struktur database tetap tersedia.
    database.teams ??= [];
    database.researchPosts ??= [];
    database.applications ??= [];
    database.activities ??= [];
    database.pacts ??= [];

    return database;
}


function saveDatabase(database) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}


let db = getDatabase();


/* =====================================================
   3. GENERAL HELPERS
===================================================== */

function generateId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


function getInitials(name) {
    return String(name || "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();
}


function getSafeReferenceUrl(value) {
    if (!value) return "";

    try {
        const url = new URL(value);

        if (!["http:", "https:"].includes(url.protocol)) {
            return "";
        }

        return url.href;
    } catch {
        return "";
    }
}



function getTeamTypeLabel(type) {
    const labels = {
        competition: "Competition Team",
        project: "Project Team",
        research: "Lecturer Research"
    };

    return labels[type] || "Collaboration Team";
}



function getApplicationStatus(status) {
    const labels = {
        pending: "Pending",
        accepted: "Accepted",
        rejected: "Rejected"
    };

    return labels[status] || status;
}


function getStatusBadge(status) {
    const className = {
        open: "open",
        closed: "closed",
        pending: "pending",
        accepted: "accepted",
        rejected: "rejected"
    };

    return `
        <span class="collaboration-status ${className[status] || ""}">
            ${escapeHTML(status.toUpperCase())}
        </span>
    `;
}


function addActivity(title, description, type = "general") {
    db.activities.unshift({
        id: generateId("activity"),
        userId: CURRENT_USER.id,
        title,
        description,
        date: new Date().toISOString(),
        type
    });

    saveDatabase(db);
}


function showToast(message) {
    const toastElement = document.getElementById("appToast");
    const messageElement = document.getElementById("toastMessage");

    if (!toastElement || !messageElement) return;

    messageElement.textContent = message;

    bootstrap.Toast.getOrCreateInstance(toastElement, {
        delay: 3000
    }).show();
}


function getModal(id) {
    const element = document.getElementById(id);

    if (!element) return null;

    return bootstrap.Modal.getOrCreateInstance(element);
}


function getTeamById(id) {
    return db.teams.find(team => team.id === id);
}


function getResearchById(id) {
    return db.researchPosts.find(post => post.id === id);
}


function getUserApplications() {
    return db.applications.filter(application =>
        application.applicantId === CURRENT_USER.id
    );
}


/* =====================================================
   4. NAVIGATION
===================================================== */

const pageInformation = {
    dashboard: {
        title: "Dashboard",
        description: "Overview aktivitas dan kolaborasimu."
    },

    "explore-teams": {
        title: "Explore Teams",
        description: "Temukan tim lomba dan proyek mahasiswa."
    },

    "explore-research": {
        title: "Explore Research",
        description: "Temukan peluang penelitian dari dosen."
    },

    "my-teams": {
        title: "My Teams",
        description: "Kelola tim yang kamu buat dan ikuti."
    },

    applications: {
        title: "My Applications",
        description: "Pantau pengajuan kolaborasimu."
    },

    activity: {
        title: "My Activity",
        description: "Riwayat aktivitas MatePact."
    },

    pact: {
        title: "Seal the Pact",
        description: "Kelola kesepakatan kolaborasi."
    },

    profile: {
        title: "My Profile",
        description: "Informasi akun dan profil akademik."
    }
};


function showSection(sectionName) {
    if (!pageInformation[sectionName]) return;

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".sidebar-nav .nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionName
        );
    });

    const section = document.getElementById(`section-${sectionName}`);

    

    if (section) {
        section.classList.add("active");
    }

    const title = document.getElementById("pageTitle");
    const description = document.getElementById("pageDescription");

    title.textContent = pageInformation[sectionName].title;
    description.textContent = pageInformation[sectionName].description;

    history.replaceState(null, "", `#${sectionName}`);

    document.getElementById("studentSidebar")?.classList.remove("show");
    document.getElementById("sidebarOverlay")?.classList.remove("show");

    if (sectionName === "dashboard") renderDashboard();
    if (sectionName === "explore-teams") renderExploreTeams();
    if (sectionName === "explore-research") renderExploreResearch();
    if (sectionName === "my-teams") renderMyTeams();
    if (sectionName === "applications") renderApplications();
    if (sectionName === "activity") renderActivities();
    if (sectionName === "pact") renderPacts();
}


document.querySelectorAll("[data-section]").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showSection(link.dataset.section);
    });
});


document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.dataset.go);
    });
});


const mobileMenuButton = document.getElementById("mobileMenuButton");
const sidebarOverlay = document.getElementById("sidebarOverlay");

mobileMenuButton?.addEventListener("click", () => {
    document.getElementById("studentSidebar")?.classList.toggle("show");
    sidebarOverlay?.classList.toggle("show");
});

sidebarOverlay?.addEventListener("click", () => {
    document.getElementById("studentSidebar")?.classList.remove("show");
    sidebarOverlay.classList.remove("show");
});






/* =====================================================
   5. DASHBOARD
===================================================== */

async function renderDashboard() {
    try {
        const token = authSession?.token ||
            sessionStorage.getItem("matepactToken");

        if (!token) {
            showToast("Sesi login tidak ditemukan.");
            return;
        }

        // Ambil My Teams dan My Applications secara bersamaan
        const [teamsResponse, applicationsResponse] = await Promise.all([
            fetch(`${API_BASE_URL}/teams/my-teams`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }),

            fetch(`${API_BASE_URL}/teams/my-applications`, {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            })
        ]);

        const teamsResult = await teamsResponse.json();
        const applicationsResult = await applicationsResponse.json();

        if (!teamsResponse.ok || !teamsResult.success) {
            throw new Error(
                teamsResult.message || "Gagal mengambil daftar tim."
            );
        }

        if (!applicationsResponse.ok || !applicationsResult.success) {
            throw new Error(
                applicationsResult.message ||
                "Gagal mengambil daftar pengajuan."
            );
        }

        // Simpan data dari PostgreSQL
        apiMyTeams = Array.isArray(teamsResult.data)
            ? teamsResult.data
            : [];

        apiMyApplications = Array.isArray(applicationsResult.data)
            ? applicationsResult.data
            : [];

        // Hitung jumlah pengajuan berdasarkan status
        const pendingApplications = apiMyApplications.filter(app =>
            app.status === "pending"
        );

        // Hitung tim yang sudah selesai
        const completedTeams = apiMyTeams.filter(team =>
            team.status === "completed"
        );

        // Update statistik Dashboard
        document.getElementById("activeProjectCount").textContent =
            apiMyTeams.length;

        document.getElementById("pendingApplicationCount").textContent =
            pendingApplications.length;

        // Invitations masih menunggu integrasi fitur undangan
        document.getElementById("invitationCount").textContent = "0";

        document.getElementById("completedProjectCount").textContent =
            completedTeams.length;

        document.getElementById("applicationNavCount").textContent =
            pendingApplications.length;

        // Render bagian Dashboard
        renderRecommendedTeams();
        renderDashboardActivities();

    } catch (error) {
        console.error("Dashboard Error:", error);
        showToast(error.message || "Gagal memuat Dashboard.");
    }
}


function renderRecommendedTeams() {
    const container = document.getElementById("recommendedProjects");

    if (!container) return;

    const recommendations = apiTeams
        .filter(team =>
            team.status === "open" &&
            Number(team.ownerId) !== Number(CURRENT_USER.id) &&
            !(team.members || []).some(member =>
                Number(member.userId) === Number(CURRENT_USER.id)
            )
        )
        .slice(0, 3);

    if (!recommendations.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-people"></i>
                <h5>Belum ada rekomendasi</h5>
                <p>Coba cek kembali nanti.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = recommendations.map(team => {
        const ownerName =
            team.owner?.fullName ||
            team.ownerName ||
            "Pengguna MatePact";

        return `
            <div class="recommended-item">
                <div class="recommended-icon">
                    <i class="bi bi-people"></i>
                </div>

                <div class="recommended-info">
                    <strong>${escapeHTML(team.title)}</strong>
                    <small>
                        ${escapeHTML(getTeamTypeLabel(team.type))}
                        · ${escapeHTML(ownerName)}
                    </small>
                </div>

                <button class="text-button"
                    data-action="team-detail"
                    data-id="${escapeHTML(team.id)}">
                    View
                </button>
            </div>
        `;
    }).join("");
}



function renderDashboardActivities() {
    const container = document.getElementById("dashboardActivity");

    if (!container) return;

    const activities = db.activities
        .filter(activity => activity.userId === CURRENT_USER.id)
        .slice(0, 4);

    if (!activities.length) {
        container.innerHTML = `<p class="text-muted small">Belum ada aktivitas.</p>`;
        return;
    }

    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="bi bi-clock-history"></i>
            </div>

            <div>
                <strong>${escapeHTML(activity.title)}</strong>
                <p>${escapeHTML(activity.description)}</p>
                <small>${formatDate(activity.date)}</small>
            </div>
        </div>
    `).join("");
}


async function loadExploreTeams() {
    const container = document.getElementById("exploreTeamList");
    const empty = document.getElementById("exploreTeamsEmpty");

    if (!container) return;

    container.innerHTML = `
        <div class="text-center py-4">
            <div class="spinner-border text-warning"></div>
            <p class="text-muted mt-2">Memuat daftar tim...</p>
        </div>
    `;

    try {
        const response = await fetch(`${API_BASE_URL}/teams`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${authSession.token}`,
                "Content-Type": "application/json"
            }
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Gagal mengambil daftar tim."
            );
        }

        apiTeams = (result.data || []).map(team => ({
            ...team,

            ownerName: team.owner?.fullName || "Pengguna MatePact",

            ownerInitials: getInitials(
                team.owner?.fullName || ""
            ),

            members: (team.members || []).map(member => ({
                ...member,
                userId: member.userId,
                name: member.user?.fullName || "Anggota"
            }))
        }));

        renderExploreTeams();

    } catch (error) {
        console.error("Load Explore Teams Error:", error);

        apiTeams = [];

        container.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(error.message)}
                <button class="btn btn-sm btn-outline-danger ms-2"
                    onclick="loadExploreTeams()">
                    Coba Lagi
                </button>
            </div>
        `;

        empty?.classList.add("d-none");
    }
}


/* =====================================================
   6. EXPLORE TEAMS
===================================================== */


function renderExploreTeams() {
    const container = document.getElementById("exploreTeamList");
    const empty = document.getElementById("exploreTeamsEmpty");

    if (!container) return;

    const keyword = document.getElementById("teamSearch")?.value
        .toLowerCase() || "";

    const selectedType =
        document.getElementById("teamTypeFilter")?.value || "all";

    const category =
        document.getElementById("teamCategoryFilter")?.value || "all";

    const status =
        document.getElementById("teamStatusFilter")?.value || "all";

    // Menyesuaikan nilai filter lama dengan tipe backend.
    const typeMapping = {
        student_competition: "competition",
        student_project: "project"
    };

    const type = typeMapping[selectedType] || selectedType;

    const filteredTeams = apiTeams.filter(team => {
        const searchable = [
            team.title,
            team.description,
            team.ownerName,
            team.category,
            ...(team.skills || [])
        ].join(" ").toLowerCase();

        return (
            ["competition", "project", "research"].includes(team.type) &&
            (type === "all" || team.type === type) &&
            (category === "all" || team.category === category) &&
            (status === "all" || team.status === status) &&
            searchable.includes(keyword)
        );
    });

    container.innerHTML = filteredTeams
        .map(createTeamCard)
        .join("");

    empty?.classList.toggle("d-none", filteredTeams.length > 0);
}



function createTeamCard(team) {
    const memberCount = team.members?.length || 0;

    const isMember = team.members?.some(member =>
        member.userId === CURRENT_USER.id
    );

   const typeClass = team.type === "competition"
    ? ""
    : team.type === "research"
        ? "research"
        : "project";

    const availableSlots = Math.max(
        0,
        team.maxMembers - memberCount
    );

    const referenceUrl = getSafeReferenceUrl(team.referenceUrl);

    return `
        <article class="collaboration-card">

            <div class="collaboration-card-top">
                <span class="collaboration-type ${typeClass}">
                    <i class="bi bi-people"></i>
                    ${escapeHTML(getTeamTypeLabel(team.type))}
                </span>

                ${getStatusBadge(team.status)}
            </div>

            <h5>${escapeHTML(team.title)}</h5>

            ${team.opportunityName ? `
                <div class="small text-muted mb-2">
                    <i class="bi bi-trophy"></i>
                    ${escapeHTML(team.opportunityName)}
                </div>
            ` : ""}

            <p class="collaboration-description">
                ${escapeHTML(team.summary || team.description)}
            </p>

            <div class="collaboration-owner">
                <div class="avatar">
                    ${escapeHTML(team.ownerInitials || getInitials(team.ownerName))}
                </div>

                <div>
                    <strong>${escapeHTML(team.ownerName)}</strong>
                    <small>Team Leader</small>
                </div>
            </div>

            <div class="collaboration-meta">
                <span>
                    <i class="bi bi-people"></i>
                    ${memberCount}/${team.maxMembers} Members
                </span>

                <span>
                    <i class="bi bi-person-plus"></i>
                    ${availableSlots} Slots
                </span>

                <span>
                    <i class="bi bi-grid"></i>
                    ${escapeHTML(team.category)}
                </span>
            </div>

            ${team.mode ? `
                <div class="small text-muted mt-2">
                    <i class="bi bi-laptop"></i>
                    ${escapeHTML(team.mode)}
                </div>
            ` : ""}

            <div class="collaboration-skills">
                ${(team.skills || []).slice(0, 4).map(skill => `
                    <span class="skill-tag">${escapeHTML(skill)}</span>
                `).join("")}
            </div>

            <div class="collaboration-card-footer">
                <small>${escapeHTML(team.duration || "Flexible")}</small>

                <button data-action="team-detail"
                    data-id="${escapeHTML(team.id)}">
                    ${isMember ? "View Team" : "View Details"}
                </button>
            </div>

        </article>
    `;
}



["teamSearch", "teamTypeFilter", "teamCategoryFilter", "teamStatusFilter"]
    .forEach(id => {
        document.getElementById(id)?.addEventListener("input", renderExploreTeams);
        document.getElementById(id)?.addEventListener("change", renderExploreTeams);
    });


/* =====================================================
   7. CREATE TEAM
===================================================== */


function openCreateTeamModal() {
    document.getElementById("createTeamForm")?.reset();

    document.getElementById("newTeamOpenSlots").value = 4;

    getModal("createTeamModal")?.show();
}


// Tombol Create Team
document.getElementById("openCreateTeamModal")
    ?.addEventListener("click", openCreateTeamModal);

document.getElementById("openCreateTeamModalMyTeams")
    ?.addEventListener("click", openCreateTeamModal);



// Proses pembuatan tim - API PostgreSQL
document.getElementById("createTeamForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    const form = event.currentTarget;
    const submitButton = form.querySelector('[type="submit"]');

    // A. Informasi Tim
    const type = document.getElementById("newTeamType").value;

    console.log("DEBUG CREATE TEAM:", {
    type: type,
    userRole: CURRENT_USER.role
});
    const title = document.getElementById("newTeamName").value.trim();
    const category = document.getElementById("newTeamCategory").value;
    const description = document.getElementById("newTeamDescription").value.trim();

    // B. Identitas Lomba / Proyek
    const opportunityName = document.getElementById("newOpportunityName").value.trim();
    const organizer = document.getElementById("newOrganizer").value.trim();
    const referenceUrl = document.getElementById("newReferenceUrl").value.trim();
    const summary = document.getElementById("newTeamSummary").value.trim();

    // C. Peran dan Keahlian
    const roles = document.getElementById("newTeamRoles").value
        .split(",")
        .map(role => role.trim())
        .filter(Boolean);

    const skills = document.getElementById("newTeamSkills").value
        .split(",")
        .map(skill => skill.trim())
        .filter(Boolean);

    const openSlots = Number(
        document.getElementById("newTeamOpenSlots").value
    );

    const duration = document.getElementById("newTeamDuration").value.trim();
    const requirements = document.getElementById("newTeamRequirements").value.trim();
    const mode = document.getElementById("newTeamMode").value;

    // Validasi informasi wajib
    if (!type || !title || !category || !description || !mode) {
        showToast("Lengkapi seluruh informasi wajib tim.");
        return;
    }

    // Validasi jumlah slot
    if (!Number.isInteger(openSlots) || openSlots < 1 || openSlots > 29) {
        showToast("Jumlah slot kosong harus antara 1 sampai 29.");
        return;
    }

    // Validasi URL
    if (referenceUrl) {
        try {
            const parsedUrl = new URL(referenceUrl);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error("URL tidak valid");
            }
        } catch {
            showToast("Tautan referensi tidak valid.");
            return;
        }
    }

    // Kapasitas total termasuk Team Leader
    const maxMembers = openSlots + 1;

    // Data yang dikirim ke backend
    const newTeam = {
        type,
        title,
        category,
        description,
        opportunityName,
        organizer,
        referenceUrl,
        summary,
        roles,
        skills,
        requirements: requirements ? [requirements] : [],
        duration,
        maxMembers,
        mode
    };

    try {
        if (!authSession?.token) {
            throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
        }

        // Nonaktifkan tombol selama proses berlangsung
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Menyimpan...";
        }

        // Kirim data ke backend
        const response = await fetch(`${API_BASE_URL}/teams`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authSession.token}`
            },
            body: JSON.stringify(newTeam)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Gagal membuat tim."
            );
        }

        console.log("TEAM BERHASIL DISIMPAN:", result.data);

        // Tutup modal
        getModal("createTeamModal")?.hide();

        // Reset form
        form.reset();

        // Muat ulang data dari PostgreSQL
        await refreshAll();

        // Pindah ke My Teams
        showSection("my-teams");

        showToast("Tim berhasil dibuat! Kamu sekarang Team Leader.");

    } catch (error) {
        console.error("Create Team Error:", error);
        showToast(error.message || "Terjadi kesalahan saat membuat tim.");

    } finally {
        if (submitButton) {
            submitButton.disabled = false;
            submitButton.textContent = "Create Team";
        }
    }
});



/* =====================================================
   8. TEAM DETAIL
===================================================== */
async function openTeamDetail(teamId) {
    const body = document.getElementById("teamDetailBody");
    const footer = document.getElementById("teamDetailFooter");

    if (!body || !footer) return;

    body.innerHTML = `
        <div class="text-center py-4">
            <div class="spinner-border text-warning"></div>
            <p class="text-muted mt-2">Memuat detail tim...</p>
        </div>
    `;

    footer.innerHTML = `
        <button class="btn btn-light" data-bs-dismiss="modal">
            Close
        </button>
    `;

    getModal("teamDetailModal")?.show();

    try {
        const response = await fetch(
            `${API_BASE_URL}/teams/${encodeURIComponent(teamId)}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${authSession.token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
            throw new Error(
                result.message || "Gagal mengambil detail tim."
            );
        }

        const team = result.data;

        const members = (team.members || []).map(member => ({
            ...member,
            name: member.user?.fullName || "Anggota"
        }));

        const ownerName =
            team.owner?.fullName || "Pengguna MatePact";

        const isMember = members.some(member =>
    Number(member.userId) === Number(CURRENT_USER.id)
);

const isOwner =
    Number(team.ownerId) === Number(CURRENT_USER.id);

const memberCount = members.length;

        const availableSlots = Math.max(
            0,
            Number(team.openSlots ?? (team.maxMembers - memberCount))
        );

        const referenceUrl = getSafeReferenceUrl(team.referenceUrl);

        document.getElementById("teamDetailTitle").textContent =
            team.title || "Team Detail";

        body.innerHTML = `
            <div class="collaboration-card-top">
                <span class="collaboration-type">
                    ${escapeHTML(getTeamTypeLabel(team.type))}
                </span>

                ${getStatusBadge(team.status)}
            </div>

            <div class="team-detail-section">
                <h6>About This Team</h6>
                <p>${escapeHTML(team.description || "-")}</p>
            </div>

            <div class="team-detail-section">
                <h6>
                    <i class="bi bi-trophy"></i>
                    Competition / Project Information
                </h6>

                <div class="team-detail-info">
                    <div class="team-detail-info-item">
                        <span>Nama Lomba / Proyek</span>
                        <strong>${escapeHTML(team.opportunityName || "-")}</strong>
                    </div>

                    <div class="team-detail-info-item">
                        <span>Penyelenggara</span>
                        <strong>${escapeHTML(team.organizer || "-")}</strong>
                    </div>

                    <div class="team-detail-info-item">
                        <span>Category</span>
                        <strong>${escapeHTML(team.category || "-")}</strong>
                    </div>

                    <div class="team-detail-info-item">
                        <span>Reference</span>
                        ${referenceUrl
                            ? `<a href="${escapeHTML(referenceUrl)}"
                                  target="_blank"
                                  rel="noopener noreferrer">
                                  Lihat Referensi
                               </a>`
                            : "<strong>-</strong>"}
                    </div>
                </div>

                ${team.summary ? `
                    <div class="mt-3">
                        <strong class="small">Ringkasan</strong>
                        <p class="mt-1">${escapeHTML(team.summary)}</p>
                    </div>
                ` : ""}
            </div>

            <div class="team-detail-section">
                <h6>Team Information</h6>

                <div class="team-detail-info">
                    <div class="team-detail-info-item">
                        <span>Team Leader</span>
                        <strong>${escapeHTML(ownerName)}</strong>
                    </div>

                    <div class="team-detail-info-item">
                        <span>Team Members</span>
                        <strong>${memberCount}/${team.maxMembers}</strong>
                    </div>

                    <div class="team-detail-info-item">
                        <span>Available Slots</span>
                        <strong>${availableSlots} Slots</strong>
                    </div>

                    <div class="team-detail-info-item">
                        <span>Duration</span>
                        <strong>${escapeHTML(team.duration || "-")}</strong>
                    </div>

                    <div class="team-detail-info-item">
                        <span>Metode Pelaksanaan</span>
                        <strong>${escapeHTML(team.mode || "-")}</strong>
                    </div>
                </div>
            </div>

            <div class="team-detail-section">
                <h6>
                    <i class="bi bi-person-plus"></i>
                    Required Roles
                </h6>

                <div class="collaboration-skills">
                    ${(team.roles || []).map(role => `
                        <span class="skill-tag">${escapeHTML(role)}</span>
                    `).join("") || '<span class="text-muted small">Belum ditentukan.</span>'}
                </div>
            </div>

            <div class="team-detail-section">
                <h6>Required Skills</h6>

                <div class="collaboration-skills">
                    ${(team.skills || []).map(skill => `
                        <span class="skill-tag">${escapeHTML(skill)}</span>
                    `).join("") || '<span class="text-muted small">No specific skills</span>'}
                </div>
            </div>

            <div class="team-detail-section">
                <h6>Additional Requirements</h6>

                <div class="collaboration-skills">
                    ${(team.requirements || []).map(requirement => `
                        <span class="skill-tag">${escapeHTML(requirement)}</span>
                    `).join("") || '<span class="text-muted small">No additional requirements.</span>'}
                </div>
            </div>

            <div class="team-detail-section">
                <h6>Team Members</h6>

                <div class="team-member-list">
                    ${members.map(member => `
                        <div class="team-member-item">
                            <div class="member-info">
                                <div class="member-avatar">
                                    ${escapeHTML(getInitials(member.name))}
                                </div>

                                <div>
                                    <strong>${escapeHTML(member.name)}</strong>
                                    <small>${escapeHTML(member.role || "Member")}</small>
                                </div>
                            </div>

                            ${member.role === "Team Leader"
                                ? '<span class="team-leader-badge">Team Leader</span>'
                                : ""}
                        </div>
                    `).join("")}
                </div>
            </div>
        `;

        // Status pengajuan akan disambungkan ke API aplikasi.
        const hasApplied = false;

        if (isOwner) {
            footer.innerHTML = `
                <button class="btn btn-light" data-bs-dismiss="modal">
                    Close
                </button>

                <button class="btn btn-primary-custom"
                    data-action="manage-team"
                    data-id="${escapeHTML(team.id)}">
                    <i class="bi bi-gear"></i> Manage Team
                </button>
            `;
        } else if (isMember) {
            footer.innerHTML = `
                <button class="btn btn-light" data-bs-dismiss="modal">
                    Close
                </button>

                <span class="team-member-badge">
                    <i class="bi bi-check-circle"></i> Already a Member
                </span>
            `;
        } else if (hasApplied) {
            footer.innerHTML = `
                <button class="btn btn-light" data-bs-dismiss="modal">
                    Close
                </button>

                <span class="badge text-bg-warning">
                    Application Pending
                </span>
            `;
        } else if (team.status !== "open" || availableSlots <= 0) {
            footer.innerHTML = `
                <button class="btn btn-light" data-bs-dismiss="modal">
                    Close
                </button>

                <span class="badge text-bg-secondary">
                    Team Unavailable
                </span>
            `;
        } else {
            footer.innerHTML = `
                <button class="btn btn-light" data-bs-dismiss="modal">
                    Cancel
                </button>

                <button class="btn btn-primary-custom"
                    data-action="apply-team"
                    data-id="${escapeHTML(team.id)}">
                    <i class="bi bi-send"></i> Apply to Join
                </button>
            `;
        }

    } catch (error) {
        console.error("Open Team Detail Error:", error);

        body.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHTML(error.message)}
            </div>
        `;
    }
}





/* =====================================================
   9. APPLY TO STUDENT TEAM - API / POSTGRESQL
===================================================== */

async function applyToTeam(teamId) {
    try {
        // Pastikan hanya mahasiswa yang bisa mengajukan
        if (CURRENT_USER.role !== "student") {
            showToast("Hanya mahasiswa yang dapat mengajukan tim.");
            return;
        }

        // Ambil token login
        const token = authSession?.token ||
            sessionStorage.getItem("matepactToken");

        if (!token) {
            showToast("Sesi login tidak ditemukan. Silakan login kembali.");
            return;
        }

        // Minta pesan pengajuan
        const message = window.prompt(
            "Tuliskan pesan pengajuan untuk pemilik tim:"
        );

        if (message === null) {
            return;
        }

        if (!message.trim()) {
            showToast("Pesan pengajuan wajib diisi.");
            return;
        }

        // Kirim pengajuan ke backend
        const response = await fetch(
            `${API_BASE_URL}/teams/${teamId}/apply`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: message.trim()
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Gagal mengajukan permintaan bergabung."
            );
        }

        // Tutup modal detail tim
        getModal("teamDetailModal")?.hide();

        // Refresh tampilan
        refreshAll();

        showToast(
            result.message || "Permintaan bergabung berhasil dikirim."
        );

    } catch (error) {
        console.error("Apply Team Error:", error);
        showToast(
            error.message || "Terjadi kesalahan saat mengajukan tim."
        );
    }
}




let currentMyTeamFilter = "all";



/* =====================================================
   10. MY TEAMS - API / POSTGRESQL
===================================================== */

async function renderMyTeams() {
    const container = document.getElementById("myTeamList");
    const empty = document.getElementById("myTeamsEmpty");

    if (!container) return;

    try {
        const token = authSession?.token ||
            sessionStorage.getItem("matepactToken");

        if (!token) {
            showToast("Sesi login tidak ditemukan.");
            return;
        }

        // Ambil daftar tim dari PostgreSQL
        const response = await fetch(
            `${API_BASE_URL}/teams/my-teams`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Gagal mengambil daftar tim."
            );
        }

        apiMyTeams = Array.isArray(result.data)
            ? result.data
            : [];

        // Filter berdasarkan kepemilikan tim
        let teams = [...apiMyTeams];

        if (currentMyTeamFilter === "leader") {
            teams = teams.filter(team =>
                Number(team.ownerId) === Number(CURRENT_USER.id)
            );
        }

        if (currentMyTeamFilter === "member") {
            teams = teams.filter(team =>
                Number(team.ownerId) !== Number(CURRENT_USER.id) &&
                team.members.some(member =>
                    Number(member.userId) === Number(CURRENT_USER.id)
                )
            );
        }

        // Jika belum ada tim
        if (!teams.length) {
            container.innerHTML = "";
            empty?.classList.remove("d-none");
            return;
        }

        empty?.classList.add("d-none");

        // Render daftar tim
        container.innerHTML = teams.map(team => {
            const isLeader =
                Number(team.ownerId) === Number(CURRENT_USER.id);

            const ownerName =
                team.owner?.fullName || "Pengguna MatePact";

            const members = team.members || [];

            return `
                <article class="collaboration-card">

                    <div class="collaboration-card-top">
                        <span class="collaboration-type">
                            ${escapeHTML(getTeamTypeLabel(team.type))}
                        </span>

                        ${getStatusBadge(team.status)}
                    </div>

                    <h5>${escapeHTML(team.title)}</h5>

                    <p class="collaboration-description">
                        ${escapeHTML(team.description || "")}
                    </p>

                    <div class="collaboration-owner">
                        <div class="avatar">
                            ${escapeHTML(getInitials(ownerName))}
                        </div>

                        <div>
                            <strong>${escapeHTML(ownerName)}</strong>
                            <small>Team Leader</small>
                        </div>
                    </div>

                    <div class="collaboration-meta">
                        <span>
                            <i class="bi bi-people"></i>
                            ${members.length}/${team.maxMembers} Members
                        </span>
                    </div>

                    
                    <div class="collaboration-card-footer">
                        ${isLeader
                            ? '<span class="team-leader-badge">Team Leader</span>'
                            : '<span class="team-member-badge">Member</span>'}

                        <div class="d-flex gap-2">

                            <button
                                data-action="${isLeader ? "manage-team" : "team-detail"}"
                                data-id="${escapeHTML(team.id)}">
                                ${isLeader ? "Manage Team" : "View Team"}
                            </button>

                            ${isLeader && team.status !== "completed" ? `
                                <button
                                    class="btn btn-success"
                                    data-action="complete-team"
                                    data-id="${escapeHTML(team.id)}">
                                    <i class="bi bi-check-circle"></i>
                                    Complete Team
                                </button>
                            ` : ""}

                        </div>
                    </div>

                </article>
            `;
        }).join("");

    } catch (error) {
        console.error("Render My Teams Error:", error);

        container.innerHTML = "";

        empty?.classList.remove("d-none");

        showToast(
            error.message || "Gagal memuat My Teams."
        );
    }
}

//COMPLETE TEAM - API / POSTGRESQL
async function completeTeam(teamId) {
    const confirmed = confirm(
        "Apakah kamu yakin ingin menyelesaikan tim ini? Status tim akan berubah menjadi Completed."
    );

    if (!confirmed) return;

    try {
        const token = authSession?.token ||
            sessionStorage.getItem("matepactToken");

        const response = await fetch(
            `${API_BASE_URL}/teams/${teamId}/complete`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Gagal menyelesaikan tim."
            );
        }

        showToast("Tim berhasil diselesaikan!");

        // Refresh data My Teams dan Dashboard
        await refreshAll();

    } catch (error) {
        console.error("Complete Team Error:", error);

        showToast(
            error.message || "Gagal menyelesaikan tim."
        );
    }
}



/* =====================================================
   MY TEAMS FILTER
===================================================== */

document.querySelectorAll("#myTeamTabs .filter-tab").forEach(button => {
    button.addEventListener("click", () => {

        // Ubah tombol yang aktif
        document.querySelectorAll("#myTeamTabs .filter-tab")
            .forEach(tab => tab.classList.remove("active"));

        button.classList.add("active");

        // Simpan filter yang dipilih
        currentMyTeamFilter = button.dataset.filter;

        // Render ulang daftar tim
        renderMyTeams();
    });
});



/* =====================================================
   11. TEAM MANAGEMENT - API VERSION
===================================================== */

async function openTeamManagement(teamId) {
    try {
        const token = authSession.token;

        // Ambil detail tim dari backend
        const teamResponse = await fetch(
            `${API_BASE_URL}/teams/${encodeURIComponent(teamId)}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const teamResult = await teamResponse.json();

        if (!teamResponse.ok || !teamResult.success) {
            showToast(teamResult.message || "Gagal mengambil detail tim.");
            return;
        }

        const team = teamResult.data;

        // Pastikan pengguna adalah pemilik tim
        if (Number(team.ownerId) !== Number(CURRENT_USER.id)) {
            showToast("Hanya Team Leader yang dapat mengelola tim ini.");
            return;
        }

        // Ambil daftar pengajuan dari backend
        const applicationResponse = await fetch(
            `${API_BASE_URL}/teams/${encodeURIComponent(teamId)}/applications`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const applicationResult = await applicationResponse.json();

        if (!applicationResponse.ok || !applicationResult.success) {
            showToast(
                applicationResult.message ||
                "Gagal mengambil pengajuan anggota."
            );
            return;
        }

        const members = team.members || [];

        const requests = (applicationResult.data || []).filter(
            application => application.status === "pending"
        );

        document.getElementById("managementTeamTitle").textContent =
            team.title;

        document.getElementById("teamManagementBody").innerHTML = `
            <div class="team-detail-info">

                <div class="team-detail-info-item">
                    <span>Team Name</span>
                    <strong>${escapeHTML(team.title)}</strong>
                </div>

                <div class="team-detail-info-item">
                    <span>Members</span>
                    <strong>${members.length}/${team.maxMembers}</strong>
                </div>

                <div class="team-detail-info-item">
                    <span>Available Slots</span>
                    <strong>${team.openSlots}</strong>
                </div>

                <div class="team-detail-info-item">
                    <span>Status</span>
                    <strong>${escapeHTML(team.status)}</strong>
                </div>

            </div>

            <div class="team-detail-section">
                <h6>Team Members</h6>

                <div class="team-member-list">
                    ${
                        members.map(member => {
                            const memberName =
                                member.user?.fullName || "Anggota";

                            const isLeader =
                                Number(member.userId) === Number(team.ownerId);

                            return `
                                <div class="team-member-item">

                                    <div class="member-info">
                                        <div class="member-avatar">
                                            ${escapeHTML(getInitials(memberName))}
                                        </div>

                                        <div>
                                            <strong>${escapeHTML(memberName)}</strong>
                                            <small>${escapeHTML(member.role)}</small>
                                        </div>
                                    </div>

                                    ${
                                        isLeader
                                        ? '<span class="team-leader-badge">Leader</span>'
                                        : '<span class="team-member-badge">Member</span>'
                                    }

                                </div>
                            `;
                        }).join("")
                    }
                </div>
            </div>

            <div class="team-detail-section">

                <h6>
                    Join Requests
                    <span class="badge text-bg-warning">
                        ${requests.length}
                    </span>
                </h6>

                ${
                    requests.length
                    ? requests.map(application => {
                        const applicantName =
                            application.applicant?.fullName || "Mahasiswa";

                        const appliedDate = application.createdAt
                            ? new Date(application.createdAt).toLocaleDateString("id-ID")
                            : "-";

                        return `
                            <div class="join-request-item">

                                <div class="join-request-info">
                                    <strong>${escapeHTML(applicantName)}</strong>
                                    <small>Applied on ${escapeHTML(appliedDate)}</small>
                                    <small>${escapeHTML(application.message || "")}</small>
                                </div>

                                <div class="join-request-actions">

                                    <button
                                        class="accept-request"
                                        data-action="approve-team-application"
                                        data-id="${application.id}"
                                        data-team-id="${escapeHTML(team.id)}">
                                        Accept
                                    </button>

                                    <button
                                        class="reject-request"
                                        data-action="reject-team-application"
                                        data-id="${application.id}"
                                        data-team-id="${escapeHTML(team.id)}">
                                        Reject
                                    </button>

                                </div>

                            </div>
                        `;
                    }).join("")
                    : '<p class="text-muted small">Belum ada permintaan bergabung.</p>'
                }

            </div>

            <div class="team-detail-section">
                <h6>Team Information</h6>

                <p><strong>Description:</strong> ${escapeHTML(team.description || "-")}</p>
                <p><strong>Category:</strong> ${escapeHTML(team.category || "-")}</p>
                <p><strong>Duration:</strong> ${escapeHTML(team.duration || "-")}</p>
                <p><strong>Mode:</strong> ${escapeHTML(team.mode || "-")}</p>
            </div>
        `;

        getModal("teamManagementModal")?.show();

    } catch (error) {
        console.error("Open Team Management Error:", error);
        showToast("Terjadi kesalahan saat membuka pengelolaan tim.");
    }
}



async function updateTeamApplication(applicationId, decision, teamId) {
    try {
        const token = authSession.token;

        if (!teamId) {
            showToast("ID tim tidak ditemukan.");
            return;
        }

        const response = await fetch(
            `${API_BASE_URL}/teams/${encodeURIComponent(teamId)}/applications/${encodeURIComponent(applicationId)}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    status: decision
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            showToast(result.message || "Gagal memproses pengajuan.");
            return;
        }

        showToast(result.message);

        // Muat ulang data Manage Team dari backend
        await openTeamManagement(teamId);

        // Perbarui data dashboard
        refreshAll();

    } catch (error) {
        console.error("Update Team Application Error:", error);
        showToast("Terjadi kesalahan saat memproses pengajuan.");
    }
}



/* =====================================================
   12. EXPLORE RESEARCH
===================================================== */

function renderExploreResearch() {
    const container = document.getElementById("exploreResearchList");
    const empty = document.getElementById("exploreResearchEmpty");

    if (!container) return;

    const keyword = document.getElementById("researchSearch")?.value
        .toLowerCase() || "";

    const category = document.getElementById("researchCategoryFilter")?.value || "all";
    const status = document.getElementById("researchStatusFilter")?.value || "all";

    const filtered = db.researchPosts.filter(post => {
        const searchable = [
            post.title,
            post.description,
            post.ownerName,
            ...(post.skills || [])
        ].join(" ").toLowerCase();

        return (
            post.type === "lecturer_research" &&
            (post.targetPartners || []).includes("student") &&
            (category === "all" || post.category === category) &&
            (status === "all" || post.status === status) &&
            searchable.includes(keyword)
        );
    });

    container.innerHTML = filtered.map(createResearchCard).join("");

    empty?.classList.toggle("d-none", filtered.length > 0);
}


function createResearchCard(post) {
    const hasApplied = db.applications.some(application =>
        application.targetId === post.id &&
        application.targetType === "lecturer_research" &&
        application.applicantId === CURRENT_USER.id &&
        application.status === "pending"
    );

    const isMember = (post.members || []).some(member =>
        member.userId === CURRENT_USER.id
    );

    const typeClass = "research";

    return `
        <article class="collaboration-card">

            <div class="collaboration-card-top">
                <span class="collaboration-type ${typeClass}">
                    <i class="bi bi-microscope"></i>
                    Lecturer Research
                </span>

                ${getStatusBadge(post.status)}
            </div>

            <h5>${escapeHTML(post.title)}</h5>

            <p class="collaboration-description">
                ${escapeHTML(post.description)}
            </p>

            <div class="collaboration-owner">
                <div class="avatar">
                    ${escapeHTML(post.ownerInitials || getInitials(post.ownerName))}
                </div>

                <div>
                    <strong>${escapeHTML(post.ownerName)}</strong>
                    <small>Lecturer / Research Owner</small>
                </div>
            </div>

            <div class="collaboration-meta">
                <span>
                    <i class="bi bi-person-plus"></i>
                    ${post.positions ?? 0} Positions
                </span>

                <span>
                    <i class="bi bi-grid"></i>
                    ${escapeHTML(post.category)}
                </span>
            </div>

            <div class="collaboration-skills">
                ${(post.skills || []).map(skill => `
                    <span class="skill-tag">${escapeHTML(skill)}</span>
                `).join("")}
            </div>

            <div class="collaboration-card-footer">
                <small>${escapeHTML(post.duration || "Flexible")}</small>

                <button data-action="research-detail"
                    data-id="${escapeHTML(post.id)}">
                    ${isMember ? "View Research" : hasApplied ? "Pending" : "View Details"}
                </button>
            </div>

        </article>
    `;
}


["researchSearch", "researchCategoryFilter", "researchStatusFilter"]
    .forEach(id => {
        document.getElementById(id)?.addEventListener("input", renderExploreResearch);
        document.getElementById(id)?.addEventListener("change", renderExploreResearch);
    });


/* =====================================================
   13. RESEARCH DETAIL
===================================================== */

function openResearchDetail(researchId) {
    const post = getResearchById(researchId);

    if (!post) return;

    const hasApplied = db.applications.some(application =>
        application.targetId === post.id &&
        application.targetType === "lecturer_research" &&
        application.applicantId === CURRENT_USER.id &&
        application.status === "pending"
    );

    const isMember = (post.members || []).some(member =>
        member.userId === CURRENT_USER.id
    );

    document.getElementById("researchDetailTitle").textContent = post.title;

    document.getElementById("researchDetailBody").innerHTML = `
        <div class="research-owner-card">
            <div class="research-avatar">
                ${escapeHTML(post.ownerInitials || getInitials(post.ownerName))}
            </div>

            <div>
                <strong>${escapeHTML(post.ownerName)}</strong>
                <small>Research Owner / Lecturer</small>
            </div>
        </div>

        <div class="team-detail-section">
            <h6>Research Description</h6>
            <p>${escapeHTML(post.description)}</p>
        </div>

        <div class="team-detail-info">
            <div class="team-detail-info-item">
                <span>Research Category</span>
                <strong>${escapeHTML(post.category)}</strong>
            </div>

            <div class="team-detail-info-item">
                <span>Available Positions</span>
                <strong>${post.positions ?? 0}</strong>
            </div>

            <div class="team-detail-info-item">
                <span>Duration</span>
                <strong>${escapeHTML(post.duration || "-")}</strong>
            </div>

            <div class="team-detail-info-item">
                <span>Status</span>
                <strong>${escapeHTML(post.status)}</strong>
            </div>
        </div>

        <div class="team-detail-section">
            <h6>Required Skills</h6>
            <div class="collaboration-skills">
                ${(post.skills || []).map(skill => `
                    <span class="skill-tag">${escapeHTML(skill)}</span>
                `).join("")}
            </div>
        </div>

        <div class="team-detail-section">
            <h6>Requirements</h6>
            <p>${escapeHTML(post.requirements || "No additional requirements.")}</p>
        </div>
    `;

    const footer = document.getElementById("researchDetailFooter");

    if (isMember) {
        footer.innerHTML = `
            <button class="btn btn-light" data-bs-dismiss="modal">Close</button>
            <span class="team-member-badge">Already a Member</span>
        `;
    } else if (hasApplied) {
        footer.innerHTML = `
            <button class="btn btn-light" data-bs-dismiss="modal">Close</button>
            <span class="badge text-bg-warning">Application Pending</span>
        `;
    } else if (post.status !== "open" || post.positions <= 0) {
        footer.innerHTML = `
            <button class="btn btn-light" data-bs-dismiss="modal">Close</button>
            <span class="badge text-bg-secondary">Unavailable</span>
        `;
    } else {
        footer.innerHTML = `
            <button class="btn btn-light" data-bs-dismiss="modal">Cancel</button>

            <button class="btn btn-primary-custom"
                data-action="apply-research"
                data-id="${escapeHTML(post.id)}">
                <i class="bi bi-send"></i> Apply for Research
            </button>
        `;
    }

    getModal("researchDetailModal")?.show();
}


/* =====================================================
   14. APPLY TO LECTURER RESEARCH
===================================================== */

function applyToResearch(researchId) {
    const post = getResearchById(researchId);

    if (!post || post.status !== "open") {
        showToast("Peluang penelitian tidak tersedia.");
        return;
    }

    if (!(post.targetPartners || []).includes("student")) {
        showToast("Penelitian ini tidak membuka kesempatan untuk mahasiswa.");
        return;
    }

    const existing = db.applications.find(application =>
        application.targetId === post.id &&
        application.targetType === "lecturer_research" &&
        application.applicantId === CURRENT_USER.id &&
        application.status === "pending"
    );

    if (existing) {
        showToast("Kamu sudah mengajukan permintaan ke penelitian ini.");
        return;
    }

    db.applications.unshift({
        id: generateId("application"),
        targetType: "lecturer_research",
        targetId: post.id,
        targetTitle: post.title,
        ownerId: post.ownerId,
        ownerName: post.ownerName,
        applicantId: CURRENT_USER.id,
        applicantName: CURRENT_USER.name,
        applicantInitials: CURRENT_USER.initials,
        applicantRole: "student",
        status: "pending",
        date: new Date().toISOString()
    });

    addActivity(
        "Applied to lecturer research",
        `Kamu mengajukan diri pada penelitian ${post.title}.`,
        "application"
    );

    saveDatabase(db);

    getModal("researchDetailModal")?.hide();

    refreshAll();

    showToast("Pengajuan penelitian berhasil dikirim.");
}


/* =====================================================
   15. MY APPLICATIONS
===================================================== */

function renderApplications() {
    const applications = getUserApplications();

    const filter = document.getElementById("applicationFilter")?.value || "all";

    const filtered = applications.filter(application =>
        filter === "all" || application.status === filter.toLowerCase()
    );

    const pending = applications.filter(app => app.status === "pending").length;
    const accepted = applications.filter(app => app.status === "accepted").length;
    const rejected = applications.filter(app => app.status === "rejected").length;

    document.getElementById("totalApplications").textContent = applications.length;
    document.getElementById("applicationPending").textContent = pending;
    document.getElementById("applicationAccepted").textContent = accepted;
    document.getElementById("applicationRejected").textContent = rejected;

    document.getElementById("applicationNavCount").textContent = pending;

    const tbody = document.getElementById("applicationTableBody");

    if (!tbody) return;

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    Belum ada pengajuan.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(application => `
        <tr>
            <td>
                <strong>${escapeHTML(application.targetTitle)}</strong>
                <small class="d-block text-muted">
                    ${application.targetType === "student_team"
                        ? "Student Team"
                        : "Lecturer Research"}
                </small>
            </td>

            <td>${escapeHTML(application.ownerName)}</td>

            <td>${formatDate(application.date)}</td>

            <td>
                <span class="application-status ${escapeHTML(application.status)}">
                    ${escapeHTML(getApplicationStatus(application.status))}
                </span>
            </td>

            <td>
                <button class="btn btn-sm btn-light"
                    data-action="application-detail"
                    data-id="${escapeHTML(application.id)}">
                    Details
                </button>
            </td>
        </tr>
    `).join("");
}


document.getElementById("applicationFilter")
    ?.addEventListener("change", renderApplications);


function showApplicationDetail(applicationId) {
    const application = db.applications.find(item =>
        item.id === applicationId
    );

    if (!application) return;

    let target = null;

    if (application.targetType === "student_team") {
        target = getTeamById(application.targetId);
    } else {
        target = getResearchById(application.targetId);
    }

    const description = target?.description || "Informasi tidak tersedia.";

    document.getElementById("teamDetailTitle").textContent =
        application.targetTitle;

    document.getElementById("teamDetailBody").innerHTML = `
        <div class="team-detail-section">
            <h6>Application Information</h6>
            <p>${escapeHTML(description)}</p>
        </div>

        <div class="team-detail-info">
            <div class="team-detail-info-item">
                <span>Owner</span>
                <strong>${escapeHTML(application.ownerName)}</strong>
            </div>

            <div class="team-detail-info-item">
                <span>Application Type</span>
                <strong>${application.targetType === "student_team"
                    ? "Student Team"
                    : "Lecturer Research"}</strong>
            </div>

            <div class="team-detail-info-item">
                <span>Date Applied</span>
                <strong>${formatDate(application.date)}</strong>
            </div>

            <div class="team-detail-info-item">
                <span>Application Status</span>
                <strong>${escapeHTML(getApplicationStatus(application.status))}</strong>
            </div>
        </div>
    `;

    document.getElementById("teamDetailFooter").innerHTML = `
        <button class="btn btn-light" data-bs-dismiss="modal">Close</button>
    `;

    getModal("teamDetailModal")?.show();
}


/* =====================================================
   16. MY ACTIVITY
===================================================== */

function renderActivities() {
    const container = document.getElementById("fullActivityTimeline");

    if (!container) return;

    const activities = db.activities.filter(activity =>
        activity.userId === CURRENT_USER.id
    );

    if (!activities.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-clock-history"></i>
                <h5>No Activity Yet</h5>
                <p>Aktivitasmu akan ditampilkan di sini.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = activities.map(activity => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>

            <div class="timeline-content">
                <strong>${escapeHTML(activity.title)}</strong>
                <p>${escapeHTML(activity.description)}</p>
                <small>${formatDate(activity.date)}</small>
            </div>
        </div>
    `).join("");
}


/* =====================================================
   PACT API HELPER
===================================================== */

const PACT_API_URL = "https://mate-pact-project.vercel.app/api/pacts";

async function pactAPI(endpoint = "", options = {}) {
    const token = sessionStorage.getItem("matepactToken");

    if (!token) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
    }

    const response = await fetch(`${PACT_API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...(options.headers || {})
        }
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
        throw new Error(result.message || "Terjadi kesalahan saat mengakses Pact API.");
    }

    return result;
}

let myPacts = [];


/* =====================================================
   LOAD MY PACTS
===================================================== */

async function loadMyPacts() {
    try {
        const response = await pactAPI("/my-pacts");

        myPacts = response.data || [];

        renderPacts();

    } catch (error) {
        console.error("Gagal mengambil data Pact:", error);

        const container = document.getElementById("pactList");

        if (container) {
            container.innerHTML = `
                <div class="alert alert-danger">
                    ${escapeHTML(error.message)}
                </div>
            `;
        }
    }
}





/* =====================================================
   17. SEAL THE PACT
===================================================== */

function renderPacts() {
    const container = document.getElementById("pactList");

    if (!container) return;

    if (!myPacts.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-handshake"></i>
                <h5>No Agreements Yet</h5>
                <p>Kesepakatan kolaborasimu akan ditampilkan di sini.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = myPacts.map(pact => {

        const statusClass = {
            pending: "pending",
            sealed: "sealed",
            rejected: "rejected"
        }[pact.status] || "default";

        const members = pact.members || [];

        const myMembership = members.find(member =>
            Number(member.userId) === Number(CURRENT_USER.id)
        );

        const canRespond =
            pact.status === "pending" &&
            myMembership &&
            myMembership.status === "pending";

        const memberStatus = myMembership
            ? myMembership.status
            : "Tidak ditemukan";

        return `
            <div class="pact-item">

                <div class="pact-item-info">

                    <div class="pact-icon">
                        <i class="bi bi-handshake"></i>
                    </div>

                    <div class="pact-details">
                        <strong class="pact-title">
                            ${escapeHTML(pact.title)}
                        </strong>

                        <small>
                            <i class="bi bi-people"></i>
                            Team: ${escapeHTML(pact.team?.title || "-")}
                        </small>

                        <small>
                            <i class="bi bi-person"></i>
                            Creator: ${escapeHTML(pact.creator?.fullName || "-")}
                        </small>

                        <small>
                            <i class="bi bi-people-fill"></i>
                            Participants: ${members.length}
                        </small>

                        <small>
                            <i class="bi bi-check-circle"></i>
                            Your response: ${escapeHTML(memberStatus)}
                        </small>
                    </div>

                </div>

                <div class="pact-actions">

                    <span class="pact-status pact-status-${statusClass}">
                        ${escapeHTML(pact.status)}
                    </span>

                    ${canRespond ? `
    <div class="pact-action-buttons">
        <button
            type="button"
            class="btn-pact-accept"
            onclick="respondToPact(${pact.id}, 'accepted')">
            <i class="bi bi-check-lg"></i>
            Accept
        </button>

        <button
            type="button"
            class="btn-pact-reject"
            onclick="respondToPact(${pact.id}, 'rejected')">
            <i class="bi bi-x-lg"></i>
            Reject
        </button>
    </div>
` : ""}

                </div>

            </div>
        `;
    }).join("");
}


/* =====================================================
   RESPOND TO PACT
===================================================== */

async function respondToPact(pactId, status) {

    const action = status === "accepted"
        ? "menyetujui"
        : "menolak";

    const confirmed = confirm(
        `Apakah kamu yakin ingin ${action} kesepakatan ini?`
    );

    if (!confirmed) return;

    try {
        const response = await pactAPI(`/${pactId}/respond`, {
            method: "PATCH",
            body: JSON.stringify({ status })
        });

        alert(response.message);

        // Ambil ulang data Pact dari database
        await loadMyPacts();

    } catch (error) {
        console.error("Gagal merespons Pact:", error);
        alert(error.message);
    }
}



/* =====================================================
   18. PROFILE
===================================================== */


function renderStudentAcademicProfile() {
    document.getElementById("profileNim").value =
        CURRENT_USER.nim || "-";

    document.getElementById("profileStudyProgram").value =
        CURRENT_USER.studyProgram || "-";

    document.getElementById("profileFaculty").value =
        CURRENT_USER.faculty || "-";
}


document.getElementById("profileShortcut")
    ?.addEventListener("click", () => {
        showSection("profile");
    });


document.getElementById("profileForm")
    ?.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("profileName").value.trim();
        const email = document.getElementById("profileEmail").value.trim();

        if (!name || !email) {
            showToast("Nama dan email wajib diisi.");
            return;
        }

        CURRENT_USER.name = name;
        CURRENT_USER.email = email;
        CURRENT_USER.initials = getInitials(name);

        document.getElementById("topbarUserName").textContent = name;
        document.getElementById("profileDisplayName").textContent = name;
        document.getElementById("profileDisplayEmail").textContent = email;

        document.querySelectorAll(".avatar-small, .profile-avatar")
            .forEach(element => {
                element.textContent = CURRENT_USER.initials;
            });

        showToast("Profil berhasil diperbarui.");
    });


/* =====================================================
   19. NOTIFICATIONS
===================================================== */

document.getElementById("notificationButton")
    ?.addEventListener("click", () => {
        getModal("notificationModal")?.show();
    });


/* =====================================================
   20. LOGOUT
===================================================== */

document.getElementById("logoutButton")
    ?.addEventListener("click", () => {
        getModal("logoutModal")?.show();
    });


document.getElementById("confirmLogout")
    ?.addEventListener("click", () => {
        window.location.href = "../login.html";
    });


/* =====================================================
   21. GLOBAL ACTION HANDLER
===================================================== */

document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    switch (action) {
        case "team-detail":
            openTeamDetail(id);
            break;

        case "manage-team":
            getModal("teamDetailModal")?.hide();
            openTeamManagement(id);
            break;

        case "apply-team":
            applyToTeam(id);
            break;

        case "research-detail":
            openResearchDetail(id);
            break;

        case "apply-research":
            applyToResearch(id);
            break;

        case "complete-team":
        completeTeam(id);
        break;

       case "approve-team-application":
        updateTeamApplication(id, "accepted", button.dataset.teamId);
        break;

        case "reject-team-application":
        updateTeamApplication(id, "rejected", button.dataset.teamId);
        break;
        
        case "application-detail":
            showApplicationDetail(id);
            break;
    }
});




/* =====================================================
   22. REFRESH ALL DATA
===================================================== */

async function refreshAll() {
    db = getDatabase();

    await loadExploreTeams();
    await renderDashboard();

    renderExploreResearch();
    await renderMyTeams();
    renderApplications();
    renderActivities();

    // Load Pact dari backend PostgreSQL
    await loadMyPacts();
}

/* =====================================================
   CREATE PACT
===================================================== */

function openCreatePactModal() {

    const select = document.getElementById("pactTeamId");
    const form = document.getElementById("createPactForm");
    const modalElement = document.getElementById("createPactModal");

    if (!select || !form || !modalElement) {
        console.error("Elemen Create Pact Modal tidak ditemukan.");
        return;
    }

    // Reset form terlebih dahulu
    form.reset();

    // Ambil tim yang dimiliki user
    const leaderTeams = (apiMyTeams || []).filter(team =>
        Number(team.ownerId) === Number(CURRENT_USER.id) &&
        team.status !== "completed"
    );

    // Isi pilihan tim
    select.innerHTML = `
        <option value="">Choose your team</option>
        ${leaderTeams.map(team => `
            <option value="${escapeHTML(team.id)}">
                ${escapeHTML(team.title)}
                (${escapeHTML(getTeamTypeLabel(team.type))})
            </option>
        `).join("")}
    `;

    if (!leaderTeams.length) {
        showToast("Kamu belum memiliki tim yang bisa dibuatkan Pact.");
        return;
    }

    // Tampilkan modal
    bootstrap.Modal
        .getOrCreateInstance(modalElement)
        .show();
}

/* SUBMIT CREATE PACT */

document.getElementById("createPactForm")?.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const teamId = document.getElementById("pactTeamId").value;
        const title = document.getElementById("pactTitle").value.trim();
        const description = document.getElementById("pactDescription").value.trim();

        if (!teamId || !title) {
            showToast("Tim dan judul Pact wajib diisi.");
            return;
        }

        const submitButton = this.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;

        try {

            const response = await pactAPI("", {
                method: "POST",
                body: JSON.stringify({
                    teamId,
                    title,
                    description
                })
            });

            bootstrap.Modal
                .getInstance(document.getElementById("createPactModal"))
                ?.hide();

            this.reset();

            showToast(response.message || "Pact berhasil dibuat.");

            await loadMyPacts();

        } catch (error) {

            console.error("Create Pact Error:", error);

            showToast(error.message || "Gagal membuat Pact.");

        } finally {

            submitButton.disabled = false;

        }
    }
);



/* =====================================================
   23. INITIALIZATION
===================================================== */


document.addEventListener("DOMContentLoaded", () => {
    // Jangan jalankan dashboard tanpa sesi mahasiswa
    if (!authSession || !CURRENT_USER.id) {
        window.location.replace("../login.html");
        return;
    }

    db = getDatabase();

    // Identitas pengguna
    document.getElementById("topbarUserName").textContent =
        CURRENT_USER.name;

    document.getElementById("welcomeUserName").textContent =
        CURRENT_USER.name;

    document.getElementById("profileDisplayName").textContent =
        CURRENT_USER.name;

    document.getElementById("profileDisplayEmail").textContent =
        CURRENT_USER.email;

    document.getElementById("topbarUserInitials").textContent =
        CURRENT_USER.initials;

    document.getElementById("profileAvatarInitials").textContent =
        CURRENT_USER.initials;

    document.getElementById("profileName").value =
        CURRENT_USER.name;

    document.getElementById("profileEmail").value =
        CURRENT_USER.email;

    const initialSection = location.hash.replace("#", "");

    refreshAll();


    // Data akademik mahasiswa
    renderStudentAcademicProfile();

    showSection(
        pageInformation[initialSection]
            ? initialSection
            : "dashboard"
    );
});

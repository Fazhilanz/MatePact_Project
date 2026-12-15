
document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // DATA DUMMY
    // ==========================================

    const lecturer = {
        name: "Dr. Raka Pratama",
        email: "raka@nusantara.ac.id",
        identifier: "0123456789",
        study: "Teknik Informatika",
        faculty: "Fakultas Teknologi Informasi",
        university: "Universitas Nusantara",
        bio: "Dosen yang memiliki minat pada pengembangan perangkat lunak, kecerdasan buatan, dan penelitian teknologi."
    };

    let projects = [
        {
            id: 1,
            name: "Pengembangan Sistem Informasi Akademik",
            category: "Teknologi",
            description: "Pengembangan sistem informasi akademik berbasis web untuk membantu pengelolaan data mahasiswa dan kegiatan akademik.",
            skills: ["HTML", "CSS", "JavaScript", "Database"],
            slots: 4,
            deadline: "2026-12-30",
            status: "open",
            owner: true
        },
        {
            id: 2,
            name: "Penelitian Artificial Intelligence",
            category: "Penelitian",
            description: "Penelitian penerapan kecerdasan buatan untuk membantu proses analisis dan pengolahan data.",
            skills: ["Python", "Machine Learning"],
            slots: 3,
            deadline: "2026-12-25",
            status: "active",
            owner: true
        },
        {
            id: 3,
            name: "Perancangan UI/UX Aplikasi Edukasi",
            category: "Desain",
            description: "Merancang pengalaman pengguna dan antarmuka aplikasi edukasi yang mudah digunakan.",
            skills: ["Figma", "UI/UX"],
            slots: 3,
            deadline: "2026-12-20",
            status: "completed",
            owner: true
        },
        {
            id: 4,
            name: "Analisis Data Akademik",
            category: "Penelitian",
            description: "Analisis data akademik untuk memperoleh informasi dan pola perkembangan mahasiswa.",
            skills: ["SQL", "Python", "Data Analysis"],
            slots: 2,
            deadline: "2026-12-28",
            status: "open",
            owner: true
        },
        {
            id: 5,
            name: "Platform Kolaborasi Mahasiswa",
            category: "Teknologi",
            description: "Proyek pengembangan platform untuk mempertemukan mahasiswa berdasarkan kemampuan dan minat.",
            skills: ["Backend", "Frontend", "Database"],
            slots: 5,
            deadline: "2027-01-15",
            status: "open",
            owner: false
        },
        {
            id: 6,
            name: "Perencanaan Bisnis Digital",
            category: "Bisnis",
            description: "Proyek perencanaan dan analisis peluang bisnis berbasis digital.",
            skills: ["Business Plan", "Marketing"],
            slots: 3,
            deadline: "2027-01-10",
            status: "closed",
            owner: false
        }
    ];

    let applicants = [
        {
            id: 1,
            name: "Andi Saputra",
            nim: "2310511001",
            email: "andi@student.ac.id",
            study: "Teknik Informatika",
            projectId: 1,
            date: "2026-12-08",
            status: "pending",
            message: "Saya memiliki pengalaman dalam pengembangan website menggunakan HTML, CSS, dan JavaScript."
        },
        {
            id: 2,
            name: "Siti Rahma",
            nim: "2310511002",
            email: "siti@student.ac.id",
            study: "Sistem Informasi",
            projectId: 1,
            date: "2026-12-07",
            status: "pending",
            message: "Saya tertarik membantu pengembangan database dan sistem informasi."
        },
        {
            id: 3,
            name: "Budi Santoso",
            nim: "2310511003",
            email: "budi@student.ac.id",
            study: "Teknik Informatika",
            projectId: 4,
            date: "2026-12-06",
            status: "pending",
            message: "Saya memiliki kemampuan SQL dan Python untuk pengolahan data."
        },
        {
            id: 4,
            name: "Dina Putri",
            nim: "2310511004",
            email: "dina@student.ac.id",
            study: "Teknik Informatika",
            projectId: 2,
            date: "2026-12-05",
            status: "accepted",
            message: "Saya memiliki ketertarikan pada bidang artificial intelligence."
        },
        {
            id: 5,
            name: "Fajar Ramadhan",
            nim: "2310511005",
            email: "fajar@student.ac.id",
            study: "Sistem Informasi",
            projectId: 2,
            date: "2026-12-04",
            status: "accepted",
            message: "Saya memiliki dasar pemrograman Python."
        },
        {
            id: 6,
            name: "Nadia Putri",
            nim: "2310511006",
            email: "nadia@student.ac.id",
            study: "Desain Komunikasi Visual",
            projectId: 3,
            date: "2026-12-03",
            status: "accepted",
            message: "Saya memiliki pengalaman dalam desain UI/UX."
        },
        {
            id: 7,
            name: "Rizky Maulana",
            nim: "2310511007",
            email: "rizky@student.ac.id",
            study: "Teknik Informatika",
            projectId: 4,
            date: "2026-12-02",
            status: "rejected",
            message: "Saya tertarik mempelajari analisis data."
        },
        {
            id: 8,
            name: "Putri Amelia",
            nim: "2310511008",
            email: "putri@student.ac.id",
            study: "Manajemen",
            projectId: 1,
            date: "2026-12-01",
            status: "rejected",
            message: "Saya tertarik membantu pengelolaan proyek."
        }
    ];

    let activities = [
        {
            title: "Proyek baru dibuat",
            description: "Kamu membuat proyek Pengembangan Sistem Informasi Akademik.",
            date: "10 Desember 2026",
            icon: "bi-folder-plus"
        },
        {
            title: "Mahasiswa mendaftar",
            description: "Andi Saputra mendaftar ke proyek Sistem Informasi Akademik.",
            date: "8 Desember 2026",
            icon: "bi-person-plus"
        },
        {
            title: "Kolaborasi dimulai",
            description: "Proyek Penelitian Artificial Intelligence mulai berjalan.",
            date: "5 Desember 2026",
            icon: "bi-people"
        },
        {
            title: "Profil diperbarui",
            description: "Informasi profil dosen berhasil diperbarui.",
            date: "2 Desember 2026",
            icon: "bi-person-check"
        }
    ];

    let pacts = [
        {
            id: 1,
            projectId: 2,
            student: "Dina Putri",
            nim: "2310511004",
            date: "2026-12-08",
            status: "pending",
            description: "Kesepakatan kolaborasi penelitian Artificial Intelligence."
        },
        {
            id: 2,
            projectId: 2,
            student: "Fajar Ramadhan",
            nim: "2310511005",
            date: "2026-12-09",
            status: "pending",
            description: "Kesepakatan kerja sama pengembangan dan pengujian model AI."
        },
        {
            id: 3,
            projectId: 1,
            student: "Andi Saputra",
            nim: "2310511001",
            date: "2026-12-10",
            status: "approved",
            description: "Kesepakatan kolaborasi pengembangan sistem informasi."
        }
    ];

    let activeProjectFilter = "all";
    let selectedApplicantId = null;
    let selectedPactId = null;

    // ==========================================
    // HELPER
    // ==========================================

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);

    const projectModal = new bootstrap.Modal($("#projectDetailModal"));
    const createModal = new bootstrap.Modal($("#createProjectModal"));
    const applicantModal = new bootstrap.Modal($("#applicantModal"));
    const pactModal = new bootstrap.Modal($("#pactModal"));
    const notificationModal = new bootstrap.Modal($("#notificationModal"));
    const logoutModal = new bootstrap.Modal($("#logoutModal"));
    const toast = new bootstrap.Toast($("#appToast"), { delay: 2500 });

    function escapeHTML(value = "") {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function getProject(id) {
        return projects.find(project => project.id === Number(id));
    }

    function getProjectName(id) {
        return getProject(id)?.name || "Proyek tidak ditemukan";
    }

    function formatDate(date) {
        if (!date) return "-";

        return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function initials(name) {
        return name.split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word[0])
            .join("")
            .toUpperCase();
    }

    function statusLabel(status) {
        const labels = {
            open: "Pendaftaran Dibuka",
            closed: "Pendaftaran Ditutup",
            active: "Berjalan",
            completed: "Selesai",
            pending: "Menunggu Review",
            accepted: "Diterima",
            rejected: "Ditolak",
            approved: "Disetujui"
        };

        return labels[status] || status;
    }

    function statusClass(status) {
        return `status-${status}`;
    }

    function showToast(message) {
        $("#toastMessage").textContent = message;
        toast.show();
    }

    function addActivity(title, description, icon = "bi-check-circle") {
        const now = new Date();

        activities.unshift({
            title,
            description,
            date: now.toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric"
            }),
            icon
        });

        renderActivities();
        renderRecentActivities();
    }

    // ==========================================
    // NAVIGASI SIDEBAR
    // ==========================================

    const sectionInfo = {
        dashboard: ["Dashboard", "Pantau aktivitas dan kolaborasi akademikmu."],
        explore: ["Explore Projects", "Temukan proyek kolaborasi yang tersedia."],
        projects: ["My Projects", "Kelola seluruh proyek kolaborasimu."],
        applicants: ["Applicant Management", "Tinjau dan kelola pendaftar proyek."],
        activities: ["My Activities", "Lihat riwayat aktivitas akunmu."],
        pacts: ["Seal the Pact", "Kelola kesepakatan kolaborasi."],
        profile: ["My Profile", "Kelola informasi profil akademikmu."]
    };

    function showSection(section) {
        if (!sectionInfo[section]) return;

        $$(".page-section").forEach(item => item.classList.remove("active"));
        $(`#section-${section}`).classList.add("active");

        $$(".sidebar-nav .nav-link").forEach(link => {
            link.classList.toggle("active", link.dataset.section === section);
        });

        $("#pageTitle").textContent = sectionInfo[section][0];
        $("#pageDescription").textContent = sectionInfo[section][1];

        history.replaceState(null, "", `#${section}`);

        $("#sidebar").classList.remove("show");
        $("#sidebarOverlay").classList.remove("show");

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    $$(".sidebar-nav .nav-link").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            showSection(link.dataset.section);
        });
    });

    $$("[data-go-section]").forEach(button => {
        button.addEventListener("click", () => {
            showSection(button.dataset.goSection);
        });
    });

    $("#mobileMenuButton").addEventListener("click", () => {
        $("#sidebar").classList.toggle("show");
        $("#sidebarOverlay").classList.toggle("show");
    });

    $("#sidebarOverlay").addEventListener("click", () => {
        $("#sidebar").classList.remove("show");
        $("#sidebarOverlay").classList.remove("show");
    });

    const initialSection = location.hash.replace("#", "");
    showSection(sectionInfo[initialSection] ? initialSection : "dashboard");

    // ==========================================
    // RENDER STATISTIK
    // ==========================================

    function renderStats() {
        $("#statProjects").textContent = projects.filter(p => p.owner).length;
        $("#statApplicants").textContent = applicants.length;
        $("#statActive").textContent = projects.filter(p => p.owner && p.status === "active").length;
        $("#statPacts").textContent = pacts.filter(p => p.status === "pending").length;

        $("#appTotal").textContent = applicants.length;
        $("#appPending").textContent = applicants.filter(a => a.status === "pending").length;
        $("#appAccepted").textContent = applicants.filter(a => a.status === "accepted").length;
        $("#appRejected").textContent = applicants.filter(a => a.status === "rejected").length;

        $("#applicantNavCount").textContent = applicants.filter(a => a.status === "pending").length;
    }

    // ==========================================
    // RENDER PROYEK
    // ==========================================

    function projectCard(project) {
        const applicantCount = applicants.filter(a => a.projectId === project.id).length;

        return `
            <article class="project-card">
                <div class="project-card-top">
                    <span class="category-tag">${escapeHTML(project.category)}</span>
                    <span class="status-badge ${statusClass(project.status)}">
                        ${statusLabel(project.status)}
                    </span>
                </div>

                <h4>${escapeHTML(project.name)}</h4>
                <p class="project-card-description">${escapeHTML(project.description)}</p>

                <div class="project-meta">
                    <span><i class="bi bi-people"></i>${project.slots} anggota</span>
                    <span><i class="bi bi-person-check"></i>${applicantCount} pendaftar</span>
                    <span><i class="bi bi-calendar3"></i>${formatDate(project.deadline)}</span>
                </div>

                <div class="project-card-footer">
                    <small>${project.owner ? "Proyek milikmu" : "Proyek komunitas"}</small>
                    <button class="btn-outline-custom" data-project-detail="${project.id}">
                        Detail Proyek
                    </button>
                </div>
            </article>
        `;
    }

    function renderExploreProjects() {
        const keyword = $("#exploreSearch").value.toLowerCase().trim();
        const category = $("#exploreCategory").value;
        const status = $("#exploreStatus").value;

        const filtered = projects.filter(project => {
            const matchKeyword =
                project.name.toLowerCase().includes(keyword) ||
                project.description.toLowerCase().includes(keyword) ||
                project.category.toLowerCase().includes(keyword);

            const matchCategory = category === "all" || project.category === category;
            const matchStatus = status === "all" || project.status === status;

            return matchKeyword && matchCategory && matchStatus;
        });

        $("#exploreProjects").innerHTML = filtered.map(projectCard).join("");
        $("#exploreEmpty").classList.toggle("d-none", filtered.length > 0);
    }

    function renderMyProjects() {
        const mine = projects.filter(project => {
            if (!project.owner) return false;
            if (activeProjectFilter === "all") return true;
            return project.status === activeProjectFilter;
        });

        $("#myProjects").innerHTML = mine.map(projectCard).join("");
        $("#myProjectsEmpty").classList.toggle("d-none", mine.length > 0);
    }

    function renderRecentProjects() {
        const mine = projects.filter(p => p.owner).slice(0, 4);

        $("#recentProjects").innerHTML = mine.map(project => `
            <div class="project-row">
                <div class="project-symbol"><i class="bi bi-folder2-open"></i></div>
                <div class="project-row-info">
                    <strong>${escapeHTML(project.name)}</strong>
                    <small>${escapeHTML(project.category)} · ${statusLabel(project.status)}</small>
                </div>
                <button class="project-row-action" data-project-detail="${project.id}">
                    <i class="bi bi-chevron-right"></i>
                </button>
            </div>
        `).join("");
    }

    $("#exploreSearch").addEventListener("input", renderExploreProjects);
    $("#exploreCategory").addEventListener("change", renderExploreProjects);
    $("#exploreStatus").addEventListener("change", renderExploreProjects);

    $("#projectTabs").addEventListener("click", event => {
        const button = event.target.closest("[data-filter]");
        if (!button) return;

        activeProjectFilter = button.dataset.filter;

        $$("#projectTabs .tab-button").forEach(tab => tab.classList.remove("active"));
        button.classList.add("active");

        renderMyProjects();
    });

    // ==========================================
    // DETAIL PROYEK
    // ==========================================

    function openProjectDetail(id) {
        const project = getProject(id);
        if (!project) return;

        const applicantCount = applicants.filter(a => a.projectId === project.id).length;

        $("#projectDetailContent").innerHTML = `
            <div class="project-card-top">
                <span class="category-tag">${escapeHTML(project.category)}</span>
                <span class="status-badge ${statusClass(project.status)}">${statusLabel(project.status)}</span>
            </div>

            <h3 class="detail-title">${escapeHTML(project.name)}</h3>
            <p class="detail-description">${escapeHTML(project.description)}</p>

            <div class="detail-info-grid">
                <div class="detail-info-item"><small>Jumlah Anggota</small><strong>${project.slots} orang</strong></div>
                <div class="detail-info-item"><small>Total Pendaftar</small><strong>${applicantCount} mahasiswa</strong></div>
                <div class="detail-info-item"><small>Batas Pendaftaran</small><strong>${formatDate(project.deadline)}</strong></div>
                <div class="detail-info-item"><small>Status</small><strong>${statusLabel(project.status)}</strong></div>
            </div>

            <h6 class="fw-bold small mb-2">Keahlian yang Dibutuhkan</h6>
            <div class="d-flex flex-wrap gap-2">
                ${(project.skills || []).map(skill => `
                    <span class="category-tag">${escapeHTML(skill)}</span>
                `).join("")}
            </div>
        `;

        projectModal.show();
    }

    // ==========================================
    // BUAT PROYEK BARU
    // ==========================================

    $("#createProjectButton").addEventListener("click", () => {
        $("#createProjectForm").reset();
        $("#newProjectDeadline").min = new Date().toISOString().split("T")[0];
        createModal.show();
    });

    $("#createProjectForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = $("#newProjectName").value.trim();
        const category = $("#newProjectCategory").value;
        const slots = Number($("#newProjectSlots").value);
        const deadline = $("#newProjectDeadline").value;
        const description = $("#newProjectDescription").value.trim();

        if (!name || !category || !slots || !deadline || !description) {
            showToast("Lengkapi seluruh data proyek.");
            return;
        }

        if (deadline < new Date().toISOString().split("T")[0]) {
            showToast("Batas pendaftaran tidak boleh tanggal lampau.");
            return;
        }

        const skills = $("#newProjectSkills").value
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean);

        const project = {
            id: Math.max(0, ...projects.map(p => p.id)) + 1,
            name,
            category,
            description,
            skills,
            slots,
            deadline,
            status: $("#newProjectStatus").value,
            owner: true
        };

        projects.unshift(project);

        addActivity(
            "Proyek baru dibuat",
            `Kamu membuat proyek ${name}.`,
            "bi-folder-plus"
        );

        createModal.hide();
        refreshAll();
        showSection("projects");
        showToast("Proyek berhasil dibuat.");
    });

    // ==========================================
    // APPLICANT MANAGEMENT
    // ==========================================

    function renderApplicants() {
        const keyword = $("#applicantSearch").value.toLowerCase().trim();
        const status = $("#applicantFilter").value;

        const filtered = applicants.filter(applicant => {
            const projectName = getProjectName(applicant.projectId).toLowerCase();

            const matchKeyword =
                applicant.name.toLowerCase().includes(keyword) ||
                projectName.includes(keyword) ||
                applicant.nim.toLowerCase().includes(keyword);

            const matchStatus = status === "all" || applicant.status === status;

            return matchKeyword && matchStatus;
        });

        $("#applicantsTable").innerHTML = filtered.map(applicant => `
            <tr>
                <td>
                    <div class="applicant-person">
                        <div class="avatar">${initials(applicant.name)}</div>
                        <div>
                            <strong>${escapeHTML(applicant.name)}</strong>
                            <small>${escapeHTML(applicant.nim)}</small>
                        </div>
                    </div>
                </td>
                <td>${escapeHTML(getProjectName(applicant.projectId))}</td>
                <td>${formatDate(applicant.date)}</td>
                <td><span class="status-badge ${statusClass(applicant.status)}">${statusLabel(applicant.status)}</span></td>
                <td>
                    <button class="table-action" title="Lihat detail" data-applicant-detail="${applicant.id}">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            </tr>
        `).join("");

        $("#applicantsEmpty").classList.toggle("d-none", filtered.length > 0);
    }

    $("#applicantSearch").addEventListener("input", renderApplicants);
    $("#applicantFilter").addEventListener("change", renderApplicants);

    function openApplicantDetail(id) {
        const applicant = applicants.find(a => a.id === Number(id));
        if (!applicant) return;

        selectedApplicantId = applicant.id;

        $("#applicantDetailContent").innerHTML = `
            <div class="d-flex align-items-center gap-3 mb-4">
                <div class="avatar avatar-large">${initials(applicant.name)}</div>
                <div>
                    <h5 class="mb-1 fw-bold">${escapeHTML(applicant.name)}</h5>
                    <small class="text-muted">${escapeHTML(applicant.study)}</small>
                </div>
            </div>

            <div class="detail-info-grid">
                <div class="detail-info-item"><small>NIM</small><strong>${escapeHTML(applicant.nim)}</strong></div>
                <div class="detail-info-item"><small>Email</small><strong>${escapeHTML(applicant.email)}</strong></div>
                <div class="detail-info-item"><small>Proyek</small><strong>${escapeHTML(getProjectName(applicant.projectId))}</strong></div>
                <div class="detail-info-item"><small>Tanggal Daftar</small><strong>${formatDate(applicant.date)}</strong></div>
            </div>

            <h6 class="fw-bold small">Pesan Pendaftaran</h6>
            <p class="detail-description">${escapeHTML(applicant.message)}</p>

            <p class="mb-0 small">
                Status:
                <span class="status-badge ${statusClass(applicant.status)}">${statusLabel(applicant.status)}</span>
            </p>
        `;

        const actions = $("#applicantModalActions");

        if (applicant.status === "pending") {
            actions.innerHTML = `
                <button class="btn btn-light btn-sm" data-bs-dismiss="modal">Tutup</button>
                <button class="btn btn-danger btn-sm" id="rejectApplicant">Tolak</button>
                <button class="btn-primary-custom" id="acceptApplicant">Terima Pendaftar</button>
            `;

            $("#acceptApplicant").addEventListener("click", () => {
                updateApplicantStatus(applicant.id, "accepted");
            });

            $("#rejectApplicant").addEventListener("click", () => {
                updateApplicantStatus(applicant.id, "rejected");
            });
        } else {
            actions.innerHTML = `
                <button class="btn btn-light btn-sm" data-bs-dismiss="modal">Tutup</button>
            `;
        }

        applicantModal.show();
    }

    function updateApplicantStatus(id, status) {
        const applicant = applicants.find(a => a.id === id);
        if (!applicant) return;

        applicant.status = status;

        addActivity(
            status === "accepted" ? "Pendaftar diterima" : "Pendaftar ditolak",
            `${applicant.name} ${status === "accepted" ? "diterima" : "ditolak"} pada proyek ${getProjectName(applicant.projectId)}.`,
            status === "accepted" ? "bi-person-check" : "bi-person-x"
        );

        applicantModal.hide();
        refreshAll();

        showToast(
            status === "accepted"
                ? "Mahasiswa berhasil diterima."
                : "Pendaftaran mahasiswa ditolak."
        );
    }

    // ==========================================
    // ACTIVITIES
    // ==========================================

    function renderActivities() {
        $("#activityTimeline").innerHTML = activities.map(activity => `
            <div class="timeline-item">
                <div class="timeline-icon"><i class="bi ${activity.icon}"></i></div>
                <div class="timeline-content">
                    <strong>${escapeHTML(activity.title)}</strong>
                    <p>${escapeHTML(activity.description)}</p>
                    <small>${escapeHTML(activity.date)}</small>
                </div>
            </div>
        `).join("");
    }

    function renderRecentActivities() {
        $("#recentActivities").innerHTML = activities.slice(0, 4).map(activity => `
            <div class="mini-activity">
                <i class="bi ${activity.icon}"></i>
                <div>
                    <p>${escapeHTML(activity.description)}</p>
                    <small>${escapeHTML(activity.date)}</small>
                </div>
            </div>
        `).join("");
    }

    // ==========================================
    // SEAL THE PACT
    // ==========================================

    function renderPacts() {
        const container = $("#pactList");

        container.innerHTML = pacts.map(pact => `
            <article class="pact-card">
                <div class="d-flex justify-content-between align-items-center gap-2">
                    <span class="category-tag">Kolaborasi</span>
                    <span class="status-badge ${statusClass(pact.status)}">${statusLabel(pact.status)}</span>
                </div>

                <h4>${escapeHTML(getProjectName(pact.projectId))}</h4>
                <p>${escapeHTML(pact.description)}</p>

                <div class="pact-card-meta">
                    <span><i class="bi bi-person"></i>${escapeHTML(pact.student)}</span>
                    <span><i class="bi bi-card-text"></i>${escapeHTML(pact.nim)}</span>
                    <span><i class="bi bi-calendar3"></i>${formatDate(pact.date)}</span>
                </div>

                <div class="pact-card-footer">
                    <small class="text-muted">ID Pact #${pact.id}</small>
                    <button class="btn-outline-custom" data-pact-detail="${pact.id}">Lihat Detail</button>
                </div>
            </article>
        `).join("");

        $("#pactsEmpty").classList.toggle("d-none", pacts.length > 0);
    }

    function openPactDetail(id) {
        const pact = pacts.find(p => p.id === Number(id));
        if (!pact) return;

        selectedPactId = pact.id;

        $("#pactDetailContent").innerHTML = `
            <span class="status-badge ${statusClass(pact.status)}">${statusLabel(pact.status)}</span>
            <h3 class="detail-title">${escapeHTML(getProjectName(pact.projectId))}</h3>
            <p class="detail-description">${escapeHTML(pact.description)}</p>

            <div class="detail-info-grid">
                <div class="detail-info-item"><small>Mahasiswa</small><strong>${escapeHTML(pact.student)}</strong></div>
                <div class="detail-info-item"><small>NIM</small><strong>${escapeHTML(pact.nim)}</strong></div>
                <div class="detail-info-item"><small>Tanggal Kesepakatan</small><strong>${formatDate(pact.date)}</strong></div>
                <div class="detail-info-item"><small>Status</small><strong>${statusLabel(pact.status)}</strong></div>
            </div>

            <p class="detail-description">
                Dengan menyetujui kesepakatan ini, dosen dan mahasiswa menyatakan
                kesediaannya untuk menjalankan kolaborasi sesuai dengan ketentuan proyek.
            </p>
        `;

        if (pact.status === "pending") {
            $("#pactModalActions").innerHTML = `
                <button class="btn btn-light btn-sm" data-bs-dismiss="modal">Tutup</button>
                <button class="btn-primary-custom" id="approvePact">Setujui Kesepakatan</button>
            `;

            $("#approvePact").addEventListener("click", () => {
                approvePact(pact.id);
            });
        } else {
            $("#pactModalActions").innerHTML = `
                <button class="btn btn-light btn-sm" data-bs-dismiss="modal">Tutup</button>
            `;
        }

        pactModal.show();
    }

    function approvePact(id) {
        const pact = pacts.find(p => p.id === id);
        if (!pact || pact.status !== "pending") return;

        pact.status = "approved";

        addActivity(
            "Kesepakatan disetujui",
            `Kesepakatan kolaborasi dengan ${pact.student} telah disetujui.`,
            "bi-file-earmark-check"
        );

        pactModal.hide();
        refreshAll();
        showToast("Kesepakatan berhasil disetujui.");
    }

    // ==========================================
    // PROFILE
    // ==========================================

    function loadProfile() {
        $("#topbarName").textContent = lecturer.name;
        $("#welcomeName").textContent = lecturer.name.split(" ")[1] || lecturer.name;
        $("#profileDisplayName").textContent = lecturer.name;

        const avatarText = initials(lecturer.name);

        $$(".avatar").forEach(avatar => {
            avatar.textContent = avatarText;
        });

        $("#profileName").value = lecturer.name;
        $("#profileEmail").value = lecturer.email;
        $("#profileIdentifier").value = lecturer.identifier;
        $("#profileStudy").value = lecturer.study;
        $("#profileFaculty").value = lecturer.faculty;
        $("#profileUniversity").value = lecturer.university;
        $("#profileBio").value = lecturer.bio;
    }

    $("#profileForm").addEventListener("submit", event => {
        event.preventDefault();

        lecturer.name = $("#profileName").value.trim();
        lecturer.email = $("#profileEmail").value.trim();
        lecturer.identifier = $("#profileIdentifier").value.trim();
        lecturer.study = $("#profileStudy").value.trim();
        lecturer.faculty = $("#profileFaculty").value.trim();
        lecturer.university = $("#profileUniversity").value.trim();
        lecturer.bio = $("#profileBio").value.trim();

        loadProfile();

        addActivity(
            "Profil diperbarui",
            "Informasi profil akademik berhasil diperbarui.",
            "bi-person-check"
        );

        showToast("Profil berhasil diperbarui.");
    });

    // ==========================================
    // NOTIFICATION AND LOGOUT
    // ==========================================

    $("#notificationButton").addEventListener("click", () => {
        notificationModal.show();
    });

    $("#logoutButton").addEventListener("click", () => {
        logoutModal.show();
    });

    $("#confirmLogout").addEventListener("click", () => {
        window.location.href = "../login.html";
    });

    // ==========================================
    // EVENT DELEGATION
    // ==========================================

    document.addEventListener("click", event => {
        const projectButton = event.target.closest("[data-project-detail]");
        if (projectButton) {
            openProjectDetail(projectButton.dataset.projectDetail);
            return;
        }

        const applicantButton = event.target.closest("[data-applicant-detail]");
        if (applicantButton) {
            openApplicantDetail(applicantButton.dataset.applicantDetail);
            return;
        }

        const pactButton = event.target.closest("[data-pact-detail]");
        if (pactButton) {
            openPactDetail(pactButton.dataset.pactDetail);
        }
    });

    // ==========================================
    // REFRESH SELURUH TAMPILAN
    // ==========================================

    function refreshAll() {
        renderStats();
        renderRecentProjects();
        renderRecentActivities();
        renderExploreProjects();
        renderMyProjects();
        renderApplicants();
        renderActivities();
        renderPacts();
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    loadProfile();
    refreshAll();
});


const API_BASE_URL = 'https://mate-pact-project.vercel.app/api';

document.addEventListener("DOMContentLoaded", async function () {

    // ==========================================
    // DATA
    // ==========================================

    let adminUsers = [];
    let deletedUsers = [];
    let currentUserView = "all";

    const token = () => sessionStorage.getItem("matepactToken");

    const roleName = {
        student: "Mahasiswa",
        lecturer: "Dosen",
        admin: "Admin"
    };

    // Helper mengambil elemen
    const getElement = id => document.getElementById(id);

    // Helper format tanggal
    function formatDate(date) {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

  
// Helper request API
async function apiRequest(endpoint, options = {}) {
    const currentToken = token();

    if (!currentToken) {
        sessionStorage.removeItem("matepactUser");
        window.location.replace("login.html");
        throw new Error("Sesi admin berakhir. Silakan login kembali.");
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${currentToken}`
        }
    });

    if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("matepactToken");
        sessionStorage.removeItem("matepactUser");

        window.location.replace("login.html");

        throw new Error("Sesi admin berakhir atau akses ditolak.");
    }

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "Terjadi kesalahan pada server."
        );
    }

    return result;
}


    // ==========================================
    // PROTEKSI DAN PENGAMBILAN DATA DASHBOARD
    // ==========================================

    if (document.body.classList.contains("admin-dashboard-page")) {

        const savedUser = sessionStorage.getItem("matepactUser");

        if (!token() || !savedUser) {
            window.location.replace("login.html");
            return;
        }

        try {
            const user = JSON.parse(savedUser);

            if (user.role !== "admin") {
                sessionStorage.removeItem("matepactToken");
                sessionStorage.removeItem("matepactUser");

                window.location.replace("login.html");
                return;
            }

            // Ambil data pengguna aktif/nonaktif dan sampah

            // Identitas administrator
            if (getElement("adminProfileName")) {
                getElement("adminProfileName").textContent =
                    user.fullName || "Administrator";
            }

            if (getElement("topbarAdminName")) {
                getElement("topbarAdminName").textContent =
                    user.fullName || "Administrator";
            }

            if (getElement("adminProfileRole")) {
                getElement("adminProfileRole").textContent = "Super Admin";
            }

            if (getElement("topbarAdminRole")) {
                getElement("topbarAdminRole").textContent = "Admin";
            }

        } catch (error) {
            console.error("Admin Dashboard Error:", error);

            document.body.innerHTML = `
                <div class="container text-center mt-5">
                    <h4>Gagal Memuat Dashboard</h4>
                    <p>${error.message}</p>
                    <button onclick="location.reload()" class="btn btn-primary">
                        Coba Lagi
                    </button>
                </div>
            `;

            return;
        }
    }


    // ==========================================
    // LOAD DATA DARI POSTGRESQL
    // ==========================================

    async function loadAdminData() {

        const [usersResult, deletedResult] = await Promise.all([
            apiRequest("/admin/users"),
            apiRequest("/admin/deleted-users")
        ]);

        if (
            !Array.isArray(usersResult.data) ||
            !Array.isArray(deletedResult.data)
        ) {
            throw new Error("Format data pengguna dari server tidak valid.");
        }

        adminUsers = usersResult.data;
        deletedUsers = deletedResult.data;

        renderRecentRegistrations();
        renderAllUsers();
        updateDashboardStatistics();
    }


    // ==========================================
    // STATISTIK DASHBOARD
    // ==========================================

    function updateDashboardStatistics() {

        const totalStudents = adminUsers.filter(
            user => user.role === "student"
        ).length;

        const totalLecturers = adminUsers.filter(
            user => user.role === "lecturer"
        ).length;

        if (getElement("totalUsers")) {
            getElement("totalUsers").textContent = adminUsers.length;
        }

        if (getElement("totalStudents")) {
            getElement("totalStudents").textContent = totalStudents;
        }

        if (getElement("totalLecturers")) {
            getElement("totalLecturers").textContent = totalLecturers;
        }
    }


    // ==========================================
    // ADMIN LOGIN
    // ==========================================

    const togglePassword = getElement("togglePassword");
    const adminPassword = getElement("adminPassword");
    const adminLoginForm = getElement("adminLoginForm");
    const loginMessage = getElement("loginMessage");

    if (togglePassword && adminPassword) {

        togglePassword.addEventListener("click", function () {

            const isPassword = adminPassword.type === "password";

            adminPassword.type = isPassword ? "text" : "password";

            this.innerHTML = isPassword
                ? '<i class="bi bi-eye-slash"></i>'
                : '<i class="bi bi-eye"></i>';
        });
    }

    if (adminLoginForm) {

        adminLoginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const email = getElement("adminEmail").value.trim();
            const password = adminPassword.value;

            const loginButton = adminLoginForm.querySelector(
                'button[type="submit"]'
            );

            loginMessage.className = "alert d-none";
            loginMessage.textContent = "";

            loginButton.disabled = true;
            loginButton.textContent = "Memproses...";

            try {

                const response = await fetch(`${API_BASE_URL}/auth/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Login administrator gagal."
                    );
                }

                const { token: accessToken, user } = result.data || {};

                if (!accessToken || !user || !user.role) {
                    throw new Error("Respons login dari server tidak valid.");
                }

                if (user.role !== "admin") {
                    throw new Error(
                        "Akses ditolak. Halaman ini hanya untuk administrator."
                    );
                }

                sessionStorage.setItem("matepactToken", accessToken);
                sessionStorage.setItem("matepactUser", JSON.stringify(user));

                loginMessage.className = "alert alert-success";
                loginMessage.textContent = "Login berhasil! Mengalihkan...";

                window.location.href = "dashboard.html";

            } catch (error) {

                loginMessage.className = "alert alert-danger";
                loginMessage.textContent = error.message;

            } finally {

                loginButton.disabled = false;
                loginButton.innerHTML =
                    'Masuk sebagai Admin <i class="bi bi-arrow-right ms-2"></i>';
            }
        });
    }


    // ==========================================
    // NAVIGASI DASHBOARD
    // ==========================================

    const pageSections = document.querySelectorAll(".admin-page-section");
    const navigationItems = document.querySelectorAll("[data-section]");

    const pageTitle = getElement("pageTitle");
    const pageDescription = getElement("pageDescription");
    const sidebarToggle = getElement("sidebarToggle");
    const adminSidebar = getElement("adminSidebar");
    const sidebarOverlay = getElement("sidebarOverlay");

    const sectionInformation = {
        dashboard: {
            title: "Dashboard",
            description: "Ringkasan aktivitas dan informasi MatePact."
        },

        pengguna: {
            title: "Manajemen Pengguna",
            description: "Kelola seluruh pengguna yang terdaftar di MatePact."
        },

        pengaturan: {
            title: "Pengaturan",
            description: "Kelola pengaturan sistem administrator MatePact."
        }
    };

    function showSection(sectionName) {

        const targetSection = getElement("section-" + sectionName);
        const information = sectionInformation[sectionName];

        if (!targetSection || !information) return;

        pageSections.forEach(section => {
            section.classList.remove("active");
        });

        targetSection.classList.add("active");

        navigationItems.forEach(item => {
            item.classList.toggle(
                "active",
                item.dataset.section === sectionName
            );
        });

        if (pageTitle) {
            pageTitle.textContent = information.title;
        }

        if (pageDescription) {
            pageDescription.textContent = information.description;
        }

        history.replaceState(null, "", "#" + sectionName);

        if (adminSidebar && window.innerWidth <= 992) {
            adminSidebar.classList.remove("show");
            sidebarOverlay?.classList.remove("show");
        }
    }

    navigationItems.forEach(item => {

        item.addEventListener("click", function (event) {

            const sectionName = this.dataset.section;

            if (!sectionName) return;

            event.preventDefault();
            showSection(sectionName);
        });
    });

    const initialSection = window.location.hash.replace("#", "");

    if (
        initialSection &&
        getElement("section-" + initialSection)
    ) {
        showSection(initialSection);

    } else if (pageSections.length > 0) {

        showSection("dashboard");
    }


    // ==========================================
    // SIDEBAR RESPONSIVE
    // ==========================================

    if (sidebarToggle && adminSidebar) {

        sidebarToggle.addEventListener("click", function () {

            adminSidebar.classList.toggle("show");
            sidebarOverlay?.classList.toggle("show");
        });
    }

    if (sidebarOverlay && adminSidebar) {

        sidebarOverlay.addEventListener("click", function () {

            adminSidebar.classList.remove("show");
            sidebarOverlay.classList.remove("show");
        });
    }


    // ==========================================
    // TANGGAL DASHBOARD
    // ==========================================

    const currentDate = getElement("currentDate");

    if (currentDate) {

        currentDate.textContent = new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }


    // ==========================================
    // ELEMEN TABEL
    // ==========================================

    const registrationTable = getElement("registrationTable");
    const userTable = getElement("userTable");


    // ==========================================
    // PENDAFTAR TERBARU
    // ==========================================

    function renderRecentRegistrations() {

        if (!registrationTable) return;

        registrationTable.replaceChildren();

        const recentUsers = [...adminUsers]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        recentUsers.forEach(user => {

            const row = document.createElement("tr");

            // Nama dan email
            const identityCell = document.createElement("td");

            const name = document.createElement("strong");
            name.textContent = user.fullName || "-";

            const email = document.createElement("small");
            email.textContent = user.email || "-";

            identityCell.append(name, email);

            // Role
            const roleCell = document.createElement("td");
            roleCell.textContent = roleName[user.role] || user.role;

            // Tanggal
            const dateCell = document.createElement("td");
            dateCell.textContent = formatDate(user.createdAt);

            // Status akun
            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className = user.isActive === false
                ? "status-badge status-pending"
                : "status-badge status-approved";

            statusBadge.textContent = user.isActive === false
                ? "Nonaktif"
                : "Aktif";

            statusCell.appendChild(statusBadge);

            row.append(
                identityCell,
                roleCell,
                dateCell,
                statusCell
            );

            registrationTable.appendChild(row);
        });

        filterRecentRegistrations();
    }


    // ==========================================
    // PENCARIAN PENDAFTAR TERBARU
    // ==========================================

    const registrationSearch = getElement("registrationSearch");

    function filterRecentRegistrations() {

        if (!registrationTable) return;

        const keyword = registrationSearch
            ? registrationSearch.value.toLowerCase().trim()
            : "";

        registrationTable.querySelectorAll("tr").forEach(row => {

            row.style.display = row.textContent
                .toLowerCase()
                .includes(keyword) ? "" : "none";
        });
    }

    registrationSearch?.addEventListener(
        "input",
        filterRecentRegistrations
    );


    // ==========================================
    // MANAJEMEN PENGGUNA
    // ==========================================

    const userSearch = getElement("userSearch");
    const userEmpty = getElement("userEmpty");
    const managementUserCount = getElement("managementUserCount");

    const userViewButtons = document.querySelectorAll("[data-user-view]");


    // ==========================================
    // RENDER TABEL PENGGUNA
    // ==========================================

    function renderAllUsers() {

        if (!userTable) return;

        userTable.replaceChildren();

        let displayedUsers = [];

        if (currentUserView === "deleted") {

            displayedUsers = deletedUsers;

        } else if (currentUserView === "active") {

            displayedUsers = adminUsers.filter(
                user => user.isActive === true
            );

        } else if (currentUserView === "inactive") {

            displayedUsers = adminUsers.filter(
                user => user.isActive === false
            );

        } else {

            displayedUsers = adminUsers;
        }

        displayedUsers.forEach(user => {

            const row = document.createElement("tr");
            row.dataset.userId = user.id;

            // Nama
            const nameCell = document.createElement("td");
            const nameElement = document.createElement("strong");

            nameElement.textContent = user.fullName || "-";
            nameCell.appendChild(nameElement);

            // Role
            const roleCell = document.createElement("td");
            roleCell.textContent = roleName[user.role] || user.role;

            // Email
            const emailCell = document.createElement("td");
            emailCell.textContent = user.email || "-";

            // Status
            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            if (currentUserView === "deleted") {

                statusBadge.className = "status-badge status-pending";
                statusBadge.textContent = "Dihapus";

            } else if (user.isActive === false) {

                statusBadge.className = "status-badge status-pending";
                statusBadge.textContent = "Nonaktif";

            } else {

                statusBadge.className = "status-badge status-approved";
                statusBadge.textContent = "Aktif";
            }

            statusCell.appendChild(statusBadge);

            // Tombol aksi
            const actionCell = document.createElement("td");

            // Tombol detail
            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.className = "btn-user-action btn-user-view";
            viewButton.title = "Lihat detail";
            viewButton.innerHTML = '<i class="bi bi-eye"></i>';

            actionCell.appendChild(viewButton);

            if (currentUserView === "deleted") {

                // Tombol pulihkan
                const restoreButton = document.createElement("button");

                restoreButton.type = "button";
                restoreButton.className = "btn-user-action btn-user-restore";
                restoreButton.title = "Pulihkan";
                restoreButton.innerHTML = '<i class="bi bi-arrow-counterclockwise"></i>';

                actionCell.appendChild(restoreButton);

            } else if (user.role !== "admin") {

                // Tombol aktif/nonaktif
                const toggleButton = document.createElement("button");

                toggleButton.type = "button";

                toggleButton.className = user.isActive === false
                    ? "btn-user-action btn-user-activate"
                    : "btn-user-action btn-user-deactivate";

                toggleButton.title = user.isActive === false
                    ? "Aktifkan"
                    : "Nonaktifkan";

                toggleButton.innerHTML = user.isActive === false
                    ? '<i class="bi bi-play-circle"></i>'
                    : '<i class="bi bi-pause-circle"></i>';

                // Tombol hapus
                const deleteButton = document.createElement("button");

                deleteButton.type = "button";
                deleteButton.className = "btn-user-action btn-user-delete";
                deleteButton.title = "Hapus";
                deleteButton.innerHTML = '<i class="bi bi-trash"></i>';

                actionCell.append(toggleButton, deleteButton);
            }

            row.append(
                nameCell,
                roleCell,
                emailCell,
                statusCell,
                actionCell
            );

            userTable.appendChild(row);
        });

        if (managementUserCount) {
            managementUserCount.textContent = displayedUsers.length;
        }

        filterUsers();
    }


    // ==========================================
    // FILTER DAN PENCARIAN PENGGUNA
    // ==========================================

    function filterUsers() {

        if (!userTable) return;

        const keyword = userSearch
            ? userSearch.value.toLowerCase().trim()
            : "";

        let visibleCount = 0;

        userTable.querySelectorAll("tr").forEach(row => {

            const matches = row.textContent
                .toLowerCase()
                .includes(keyword);

            row.style.display = matches ? "" : "none";

            if (matches) visibleCount++;
        });

        if (userEmpty) {
            userEmpty.hidden = visibleCount !== 0;
        }
    }

    userSearch?.addEventListener("input", filterUsers);


    // ==========================================
    // TOMBOL FILTER SEMUA / AKTIF / NONAKTIF / SAMPAH
    // ==========================================

    userViewButtons.forEach(button => {

        button.addEventListener("click", function () {

            const selectedView = this.dataset.userView;

            if (
                !["all", "active", "inactive", "deleted"].includes(selectedView)
            ) {
                return;
            }

            currentUserView = selectedView;

            userViewButtons.forEach(item => {
                item.classList.toggle("active", item === this);
            });

            // Kosongkan pencarian saat berganti filter
            if (userSearch) {
                userSearch.value = "";
            }

            renderAllUsers();
        });
    });


    // ==========================================
    // MODAL DETAIL PENGGUNA
    // ==========================================

    const userDetailModalElement = getElement("userDetailModal");

    const userDetailModal = userDetailModalElement && window.bootstrap
        ? bootstrap.Modal.getOrCreateInstance(userDetailModalElement)
        : null;

    function showUserDetail(user, isDeleted = false) {

        if (!userDetailModal) return;

        if (getElement("detailUserName")) {
            getElement("detailUserName").textContent =
                user.fullName || "-";
        }

        if (getElement("detailUserRole")) {
            getElement("detailUserRole").textContent =
                roleName[user.role] || user.role;
        }

        if (getElement("detailUserEmail")) {
            getElement("detailUserEmail").textContent =
                user.email || "-";
        }

        if (getElement("detailUserStatus")) {

            getElement("detailUserStatus").textContent = isDeleted
                ? "Dihapus"
                : user.isActive === false
                    ? "Nonaktif"
                    : "Aktif";
        }

        userDetailModal.show();
    }


    // ==========================================
    // AKSI PENGGUNA: DETAIL, STATUS, HAPUS, RESTORE
    // ==========================================

    if (userTable) {

        userTable.addEventListener("click", async function (event) {

            const viewButton = event.target.closest(".btn-user-view");
            const deleteButton = event.target.closest(".btn-user-delete");
            const deactivateButton = event.target.closest(".btn-user-deactivate");
            const activateButton = event.target.closest(".btn-user-activate");
            const restoreButton = event.target.closest(".btn-user-restore");

            const row = event.target.closest("tr");

            if (!row) return;

            const userId = row.dataset.userId;

            const isDeletedView = currentUserView === "deleted";

            const sourceUsers = isDeletedView
                ? deletedUsers
                : adminUsers;

            const user = sourceUsers.find(
                item => String(item.id) === String(userId)
            );

            if (!user) {
                alert("Data pengguna tidak ditemukan.");
                return;
            }


            // DETAIL
            if (viewButton) {

                showUserDetail(user, isDeletedView);
                return;
            }


            // AKTIFKAN / NONAKTIFKAN
            if (deactivateButton || activateButton) {

                const isActivating = Boolean(activateButton);

                const endpoint = isActivating
                    ? "activate"
                    : "deactivate";

                const actionText = isActivating
                    ? "mengaktifkan"
                    : "menonaktifkan";

                const confirmation = confirm(
                    `Apakah kamu yakin ingin ${actionText} akun ${user.fullName}?`
                );

                if (!confirmation) return;

                const actionButton = isActivating
                    ? activateButton
                    : deactivateButton;

                actionButton.disabled = true;
                actionButton.textContent = "Memproses...";

                try {

                    const result = await apiRequest(
                        `/admin/${endpoint}/${userId}`,
                        {
                            method: "PATCH"
                        }
                    );

                    // Perbarui data dari respons backend
                    adminUsers = adminUsers.map(item =>
                        String(item.id) === String(userId)
                            ? { ...item, ...result.data }
                            : item
                    );

                    renderAllUsers();
                    renderRecentRegistrations();
                    updateDashboardStatistics();

                    alert(result.message);

                } catch (error) {

                    console.error("User Status Error:", error);
                    alert(error.message);

                    actionButton.disabled = false;
                    actionButton.innerHTML = isActivating
                        ? '<i class="bi bi-play-circle"></i>'
                        : '<i class="bi bi-pause-circle"></i>';
                }

                return;
            }


            // HAPUS PENGGUNA
            if (deleteButton) {

                const confirmation = confirm(
                    `Apakah kamu yakin ingin memindahkan akun ${user.fullName} ke Sampah?`
                );

                if (!confirmation) return;

                deleteButton.disabled = true;
                deleteButton.textContent = "Memproses...";

                try {

                    const result = await apiRequest(
                        `/admin/users/${userId}`,
                        {
                            method: "DELETE"
                        }
                    );

                    // Hapus dari daftar aktif/nonaktif
                    adminUsers = adminUsers.filter(
                        item => String(item.id) !== String(userId)
                    );

                    // Ambil ulang daftar sampah dari database
                    const deletedResult = await apiRequest(
                        "/admin/deleted-users"
                    );

                    deletedUsers = deletedResult.data;

                    renderAllUsers();
                    renderRecentRegistrations();
                    updateDashboardStatistics();

                    alert(
                        result.message || "Pengguna berhasil dipindahkan ke Sampah."
                    );

                } catch (error) {

                    console.error("Delete User Error:", error);
                    alert(error.message);

                    deleteButton.disabled = false;
                    deleteButton.innerHTML = '<i class="bi bi-trash"></i>';
                }

                return;
            }


            // PULIHKAN PENGGUNA
            if (restoreButton) {

                const confirmation = confirm(
                    `Apakah kamu yakin ingin memulihkan akun ${user.fullName}?`
                );

                if (!confirmation) return;

                restoreButton.disabled = true;
                restoreButton.textContent = "Memproses...";

                try {

                    const result = await apiRequest(
                        `/admin/restore/${userId}`,
                        {
                            method: "PATCH"
                        }
                    );

                    // Hapus dari daftar sampah
                    deletedUsers = deletedUsers.filter(
                        item => String(item.id) !== String(userId)
                    );

                    // Masukkan kembali ke daftar pengguna
                    adminUsers.push(result.data);

                    // Urutkan berdasarkan tanggal pendaftaran
                    adminUsers.sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                    );

                    renderAllUsers();
                    renderRecentRegistrations();
                    updateDashboardStatistics();

                    alert(
                        result.message || "Pengguna berhasil dipulihkan."
                    );

                } catch (error) {

                    console.error("Restore User Error:", error);
                    alert(error.message);

                    restoreButton.disabled = false;
                    restoreButton.innerHTML =
                        '<i class="bi bi-arrow-counterclockwise"></i>';
                }

                return;
            }

        });
    }


    // ==========================================
    // PENGATURAN PLATFORM
    // ==========================================

    const settingsForm = getElement("settingsForm");
    const settingsMessage = getElement("settingsMessage");

    if (settingsForm) {

        settingsForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const platformName = getElement("platformName").value.trim();
            const platformEmail = getElement("platformEmail").value.trim();

            if (!platformName || !platformEmail) {

                if (settingsMessage) {
                    settingsMessage.className = "alert alert-danger";
                    settingsMessage.textContent =
                        "Nama platform dan email wajib diisi.";
                }

                return;
            }

            if (settingsMessage) {
                settingsMessage.className = "alert alert-success";
                settingsMessage.textContent =
                    "Pengaturan berhasil disimpan dalam simulasi.";
            }
        });
    }


    // ==========================================
    // LOGOUT ADMIN
    // ==========================================

    const logoutButton = getElement("logoutButton");

    if (logoutButton) {

        logoutButton.addEventListener("click", function (event) {

            event.preventDefault();

            const confirmLogout = confirm(
                "Apakah Anda yakin ingin keluar dari akun administrator?"
            );

            if (!confirmLogout) return;

            sessionStorage.removeItem("matepactToken");
            sessionStorage.removeItem("matepactUser");

            window.location.replace("login.html");
        });
    }


    // ==========================================
    // INISIALISASI FILTER PENGGUNA
    // ==========================================

    const initialFilterButton = document.querySelector(
        `[data-user-view="${currentUserView}"]`
    );

    initialFilterButton?.classList.add("active");

    if (document.body.classList.contains("admin-dashboard-page")) {
    try {
        await loadAdminData();
    } catch (error) {
        console.error("Gagal memuat data dashboard:", error);
        alert(error.message || "Gagal memuat data pengguna.");
    }
}

});

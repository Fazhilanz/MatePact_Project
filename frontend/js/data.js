
console.log("MatePact berhasil dimuat!");

const API_URL = "https://mate-pact-project.vercel.app/api";

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const remember = document.getElementById("remember").checked;

        const message = document.getElementById("loginMessage");
        const loginButton = document.getElementById("loginButton");

        message.textContent = "";
        message.className = "mb-3";

        loginButton.disabled = true;
        loginButton.textContent = "Memproses...";

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Login gagal.");
            }

            const { token, user } = result.data;

            if (!token || !user || !user.role) {
                throw new Error("Respons login dari server tidak valid.");
            }

            const dashboards = {
                admin: "admin/dashboard.html",
                student: "student/dashboard.html",
                lecturer: "lecturer/dashboard.html"
            };

            const destination = dashboards[user.role];

            if (!destination) {
                throw new Error("Role akun tidak dikenali.");
            }

            // Bersihkan sesi login sebelumnya
            localStorage.removeItem("matepactToken");
            localStorage.removeItem("matepactUser");
            sessionStorage.removeItem("matepactToken");
            sessionStorage.removeItem("matepactUser");

            // Simpan sesi sesuai pilihan Ingat Saya
            const storage = remember ? localStorage : sessionStorage;

            storage.setItem("matepactToken", token);
            storage.setItem("matepactUser", JSON.stringify(user));

            message.textContent = "Login berhasil! Mengalihkan...";
            message.classList.add("text-success");

           window.location.href = destination;

        } catch (error) {
            message.textContent = error.message;
            message.classList.add("text-danger");
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Masuk";
        }
    });
}

 // REGISTER

const registerForm = document.getElementById("registerForm");
const accountType = document.getElementById("accountType");

if (registerForm && accountType) {

    const studentFields = document.getElementById("studentFields");
    const lecturerFields = document.getElementById("lecturerFields");

    const nimInput = document.getElementById("nim");
    const nidnNipInput = document.getElementById("nidnNip");

    const registerMessage = document.getElementById("registerMessage");
    const registerButton = document.getElementById("registerButton");

    // Menampilkan field berdasarkan jenis akun
    accountType.addEventListener("change", function() {

        const selectedRole = accountType.value;

        studentFields.hidden = selectedRole !== "student";
        lecturerFields.hidden = selectedRole !== "lecturer";

        nimInput.required = selectedRole === "student";
        nidnNipInput.required = selectedRole === "lecturer";

        // Bersihkan input yang tidak digunakan
        if (selectedRole !== "student") {
            nimInput.value = "";
        }

        if (selectedRole !== "lecturer") {
            nidnNipInput.value = "";
        }
    });

    // Proses registrasi
    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const role = accountType.value;

        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const studyProgram = document.getElementById("studyProgram").value.trim();
        const faculty = document.getElementById("faculty").value.trim();

        registerMessage.textContent = "";
        registerMessage.className = "mb-3";

        // Validasi password
        if (password !== confirmPassword) {
            registerMessage.textContent = "Konfirmasi password tidak sesuai!";
            registerMessage.classList.add("text-danger");
            return;
        }

        // Validasi jenis akun
        if (!["student", "lecturer"].includes(role)) {
            registerMessage.textContent = "Jenis akun tidak valid.";
            registerMessage.classList.add("text-danger");
            return;
        }

        // Data yang dikirim ke backend
        const userData = {
            fullName,
            email,
            password,
            role,
            studyProgram,
            faculty
        };

        if (role === "student") {
            userData.nim = nimInput.value.trim();
        }

        if (role === "lecturer") {
            userData.nidnNip = nidnNipInput.value.trim();
        }

        registerButton.disabled = true;
        registerButton.textContent = "Memproses...";

        try {

            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Registrasi gagal.");
            }

          registerMessage.textContent =
    "Registrasi berhasil! Mengalihkan ke halaman login...";

registerMessage.classList.add("text-success");

registerForm.reset();

studentFields.hidden = true;
lecturerFields.hidden = true;

nimInput.required = false;
nidnNipInput.required = false;

setTimeout(() => {
    window.location.href = "login.html";
}, 1200);

        } catch (error) {

            registerMessage.textContent = error.message;
            registerMessage.classList.add("text-danger");

        } finally {

            registerButton.disabled = false;
            registerButton.textContent = "Buat Akun";

        }
    });
}


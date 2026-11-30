
const API = "https://helpdesk-pro-api-uifl.onrender.com/api";
const getToken = () => localStorage.getItem("hd_token");

const getUser = () =>
    JSON.parse(localStorage.getItem("hd_user") || "null");

async function api(path, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (getToken()) {
        headers.Authorization = "Bearer " + getToken();
    }

    const response = await fetch(API + path, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({
        message: "Unexpected server response"
    }));

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

function logout() {
    localStorage.removeItem("hd_token");
    localStorage.removeItem("hd_user");
    location.href = "index.html";
}

function dashboardFor(role) {
    return role === "Admin"
        ? "admin.html"
        : role === "Technician"
        ? "technician.html"
        : "employee.html";
}

document.addEventListener("DOMContentLoaded", () => {

    // LOGIN
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const msg = document.getElementById("message");
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            try {
                const data = await api("/auth/login", {
                    method: "POST",
                    body: JSON.stringify({ email, password })
                });

                localStorage.setItem("hd_token", data.token);
                localStorage.setItem("hd_user", JSON.stringify(data.user));

                location.href = dashboardFor(data.user.role);

            } catch (err) {
                msg.textContent = err.message;
                msg.className = "message error";
            }
        });
    }

    // REGISTER
    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const msg = document.getElementById("message");

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            if (!name || !email || !password) {
                msg.textContent = "Please fill in all fields.";
                msg.className = "message error";
                return;
            }

            try {
                const data = await api("/auth/register", {
                    method: "POST",
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                });

                msg.textContent = "Account created successfully! You can now log in.";
                msg.className = "message success";

                registerForm.reset();

            } catch (err) {
                msg.textContent = err.message;
                msg.className = "message error";
            }
        });
    }
});

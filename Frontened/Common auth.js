
// ==================================================
// FINDIT - COMMON AUTHENTICATION SYSTEM
// JWT LOGIN + LOGOUT + ROLE-BASED NAVIGATION
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    const USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";
    const ADMIN_EMAIL = "admin@findit.com";

    const loginLink = document.getElementById("loginLink");
    const logoutButton = document.getElementById("logoutButton");

    // Navigation links
    const reportNavLink = document.getElementById("reportNavLink");
    const smartMatchesNavLink = document.getElementById("smartMatchesNavLink");
    const studentDashboardLink = document.getElementById("studentDashboardLink");
    const myReportsNavLink = document.getElementById("myReportsNavLink");
    const adminDashboardNavLink = document.getElementById("adminDashboardNavLink");

    // ==================================================
    // GET CURRENT USER
    // ==================================================

    function getCurrentUser() {
        try {
            const token = localStorage.getItem(TOKEN_KEY);
            const user = JSON.parse(
                localStorage.getItem(USER_KEY) || "null"
            );

            if (!token || !user || !user.email) {
                return null;
            }

            const email = String(user.email).trim().toLowerCase();
            const role = String(user.role || "").trim().toLowerCase();

            if (role === "admin" && email === ADMIN_EMAIL) {
                return { ...user, email, role: "admin" };
            }

            if (
                ["user", "student"].includes(role) &&
                email !== ADMIN_EMAIL
            ) {
                return { ...user, email, role: "user" };
            }

            return null;

        } catch (error) {
            console.error("Authentication Error:", error);
            return null;
        }
    }

    // ==================================================
    // UPDATE ROLE-BASED NAVIGATION
    // ==================================================

    function updateNavigation() {
        const currentUser = getCurrentUser();

        const isAdmin = currentUser?.role === "admin";
        const isStudent = currentUser?.role === "user";

        if (reportNavLink) {
            reportNavLink.classList.toggle("hidden", !isStudent);
        }

        if (smartMatchesNavLink) {
            smartMatchesNavLink.classList.toggle("hidden", !isAdmin);
        }

        if (studentDashboardLink) {
            studentDashboardLink.classList.toggle("hidden", !isStudent);
        }

        if (myReportsNavLink) {
            myReportsNavLink.classList.toggle("hidden", !isStudent);
        }

        if (adminDashboardNavLink) {
            adminDashboardNavLink.classList.toggle("hidden", !isAdmin);
        }
    }

    // ==================================================
    // UPDATE LOGIN / LOGOUT BUTTONS
    // ==================================================

    function updateAuthButtons() {
        const currentUser = getCurrentUser();

        if (currentUser) {
            if (loginLink) {
                loginLink.classList.add("hidden");
            }

            if (logoutButton) {
                logoutButton.classList.remove("hidden");
            }
        } else {
            if (loginLink) {
                loginLink.classList.remove("hidden");
            }

            if (logoutButton) {
                logoutButton.classList.add("hidden");
            }
        }

        updateNavigation();
    }

    // ==================================================
    // LOGOUT
    // ==================================================

    if (logoutButton) {
        logoutButton.addEventListener("click", function (event) {
            event.preventDefault();

            const confirmLogout = confirm(
                "Are you sure you want to logout?"
            );

            if (!confirmLogout) {
                return;
            }

            localStorage.removeItem(USER_KEY);
            localStorage.removeItem(TOKEN_KEY);

            window.location.href = "Login.html";
        });
    }

    // ==================================================
    // INITIAL UPDATE
    // ==================================================

    updateAuthButtons();

    // ==================================================
    // UPDATE WHEN ANOTHER TAB CHANGES LOGIN
    // ==================================================

    window.addEventListener("storage", function (event) {
        if (event.key === USER_KEY || event.key === TOKEN_KEY) {
            updateAuthButtons();
        }
    });

    // ==================================================
    // UPDATE WHEN PAGE GETS FOCUS
    // ==================================================

    window.addEventListener("focus", updateAuthButtons);

});

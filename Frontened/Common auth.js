
// ==================================================
// FINDIT - COMMON AUTHENTICATION BUTTON SYSTEM
// JWT LOGIN + LOGOUT FOR ALL PAGES
// ADMIN ONLY SMART MATCHES ACCESS
// STUDENT ONLY REPORT + MY REPORTS ACCESS
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    const USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";

    const loginLink = document.getElementById("loginLink");
    const logoutButton = document.getElementById("logoutButton");

    function getCurrentUser() {
        try {
            const token = localStorage.getItem(TOKEN_KEY);
            const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");

            if (!token || !user || !user.email || !user.role) {
                return null;
            }

            const role = String(user.role).trim().toLowerCase();

            if (role !== "user" && role !== "admin" && role !== "student") {
                return null;
            }

            return user;

        } catch (error) {
            console.error("Authentication Error:", error);
            return null;
        }
    }

    function isAdmin(user) {
        if (!user) return false;

        return (
            String(user.role).trim().toLowerCase() === "admin" ||
            String(user.email).trim().toLowerCase() === "admin@findit.com"
        );
    }

    // ==================================================
    // PAGE NAME DETECTION
    // ==================================================

    function getPageName(path) {
        try {
            return decodeURIComponent(path.split("/").pop())
                .toLowerCase()
                .replace(/[-_]/g, " ")
                .trim();
        } catch (error) {
            return "";
        }
    }

    function isStudentOnlyPage(pageName) {
        return (
            pageName === "report" ||
            pageName === "report.html" ||
            pageName === "my reports" ||
            pageName === "my reports.html"
        );
    }

    // ==================================================
    // BLOCK ADMIN NAVIGATION TO STUDENT PAGES
    // ==================================================

    function controlStudentPageAccess() {

        const currentUser = getCurrentUser();

        if (!isAdmin(currentUser)) return;

        document.querySelectorAll("a[href]").forEach(function (link) {

            try {
                const url = new URL(link.href, window.location.href);
                const pageName = getPageName(url.pathname);

                if (!isStudentOnlyPage(pageName)) return;

                if (link.dataset.studentAccessGuard === "true") return;

                link.dataset.studentAccessGuard = "true";

                link.addEventListener("click", function (event) {

                    event.preventDefault();
                    event.stopPropagation();

                    alert(
                        "Access Denied! This page is only available to Student accounts."
                    );

                });

            } catch (error) {
                console.error("Student Navigation Error:", error);
            }
        });
    }

    // ==================================================
    // SMART MATCHES - ADMIN ONLY
    // ==================================================

    function controlSmartMatchesAccess() {

        const currentUser = getCurrentUser();
        const admin = isAdmin(currentUser);

        document.querySelectorAll("a[href]").forEach(function (link) {

            try {
                const url = new URL(link.href, window.location.href);
                const pageName = getPageName(url.pathname);

                if (pageName === "smart matches.html") {

                    link.classList.toggle("hidden", !admin);

                    if (link.parentElement.tagName === "LI") {
                        link.parentElement.classList.toggle("hidden", !admin);
                    }
                }

            } catch (error) {
                console.error("Navigation Error:", error);
            }
        });

        const currentPage = getPageName(window.location.pathname);

        if (
            currentPage === "smart matches.html" &&
            !admin
        ) {
            alert(
                "Access Denied! Smart Matches is only available to Admin."
            );

            window.location.replace(
                currentUser ? "My Reports.html" : "Login.html"
            );
        }
    }

    // ==================================================
    // SHOW LOGIN / LOGOUT BUTTONS
    // ==================================================

    function updateAuthButtons() {

        const currentUser = getCurrentUser();

        if (currentUser) {

            if (loginLink) loginLink.classList.add("hidden");
            if (logoutButton) logoutButton.classList.remove("hidden");

        } else {

            if (loginLink) loginLink.classList.remove("hidden");
            if (logoutButton) logoutButton.classList.add("hidden");
        }
    }

    // ==================================================
    // LOGOUT
    // ==================================================

    if (logoutButton) {

        logoutButton.addEventListener("click", function (event) {

            event.preventDefault();

            const currentUser = getCurrentUser();

            if (
                currentUser &&
                !confirm("Are you sure you want to logout?")
            ) {
                return;
            }

            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);

            window.location.href = "Login.html";
        });
    }

    // ==================================================
    // INITIALIZE
    // ==================================================

    updateAuthButtons();
    controlSmartMatchesAccess();
    controlStudentPageAccess();

    // ==================================================
    // UPDATE ON STORAGE CHANGE
    // ==================================================

    window.addEventListener("storage", function (event) {

        if (
            event.key === USER_KEY ||
            event.key === TOKEN_KEY
        ) {
            updateAuthButtons();
            controlSmartMatchesAccess();
            controlStudentPageAccess();
        }
    });

    window.addEventListener("focus", function () {

        updateAuthButtons();
        controlSmartMatchesAccess();
        controlStudentPageAccess();

    });

});

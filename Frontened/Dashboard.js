
// ==================================================
// FINDIT - PERSONAL DASHBOARD JAVASCRIPT
// USER ROLE-BASED REPORT ACCESS
// LOCAL STORAGE INTEGRATION
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    // ================= STORAGE KEYS =================

    const STORAGE_KEY = "finditReports";
    const USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";
    const NOTIFICATION_KEY = "finditNotifications";

    const API_URL =
        "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/reports";

    let reportsCache = [];


    // ================= ELEMENTS =================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");
    const toast = document.getElementById("toast");

    const notificationCount =
        document.getElementById("dashboardNotificationCount");

    const recentReportsContainer =
        document.getElementById("recentReportsContainer");

    const emptyReports =
        document.getElementById("emptyReports");


    // ==================================================
    // GET CURRENT USER
    // ==================================================

    function getCurrentUser() {

        try {

            const user = JSON.parse(
                localStorage.getItem(USER_KEY) || "null"
            );

            if (!user || !user.email) {
                return null;
            }

            return user;

        } catch (error) {

            console.error("Unable to read current user:", error);

            return null;

        }

    }


    const currentUser = getCurrentUser();


    // ==================================================
    // LOGIN AND ROLE PROTECTION
    // ==================================================

    if (!currentUser) {

        window.location.replace("Login.html");
        return;

    }


    const currentUserEmail =
        String(currentUser.email).trim().toLowerCase();

    const currentUserRole =
        String(currentUser.role || "").trim().toLowerCase();


    // Only the verified Admin account can use Admin Dashboard.

    if (
        currentUserRole === "admin" &&
        currentUserEmail === "admin@findit.com"
    ) {

        window.location.replace("Admin-Dashboard.html");
        return;

    }


    // Invalid Admin session or any unknown role is not allowed.

    if (
        currentUserRole !== "user" ||
        currentUserEmail === "admin@findit.com"
    ) {

        localStorage.removeItem(USER_KEY);

        window.location.replace("Login.html");
        return;

    }


    // ==================================================
    // CURRENT USER IDENTIFIERS
    // ==================================================

    const currentUserId = String(
        currentUser.id ||
        currentUser.userId ||
        ""
    ).trim();


    // ==================================================
    // GET SAVED REPORTS
    // ==================================================

    function getReports() {

        return reportsCache;

    }


    // ==================================================
    // CHECK REPORT OWNERSHIP
    // ==================================================

    function isMyReport(report) {

        if (!report || typeof report !== "object") {
            return false;
        }

        const reportEmails = [
            report.userEmail,
            report.email
        ]
            .filter(Boolean)
            .map(function (email) {
                return String(email).trim().toLowerCase();
            });

        if (reportEmails.includes(currentUserEmail)) {
            return true;
        }

        if (currentUserId) {

            const reportUserId =
                report.userId && typeof report.userId === "object"
                    ? report.userId._id
                    : report.userId;

            const reportIds = [
                reportUserId,
                report.ownerId,
                report.createdById
            ]
                .filter(Boolean)
                .map(function (id) {
                    return String(id).trim();
                });

            if (reportIds.includes(currentUserId)) {
                return true;
            }

        }

        return false;

    }


    // ==================================================
    // GET ONLY CURRENT USER REPORTS
    // ==================================================

    function getMyReports() {

        return getReports().filter(isMyReport);

    }


    // ==================================================
    // NORMALIZE STATUS
    // ==================================================

    function normalizeStatus(status) {

        return String(status || "pending")
            .trim()
            .toLowerCase();

    }


    // Approved, matched, pending, rejected and recovered
    // remain separate statuses.


    // ==================================================
    // SAFE TEXT ELEMENT
    // ==================================================

    function createText(tag, className, value) {

        const element = document.createElement(tag);

        element.className = className;

        element.textContent = String(value ?? "");

        return element;

    }


    // ==================================================
    // MOBILE NAVIGATION
    // ==================================================

    function openMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.setAttribute("aria-expanded", "true");

        menuButton.setAttribute(
            "aria-label",
            "Close navigation menu"
        );

    }


    function closeMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.add("hidden");
        navigation.classList.remove("flex");

        menuButton.setAttribute("aria-expanded", "false");

        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }


    function setDesktopMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.setAttribute("aria-expanded", "true");

        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }


    if (menuButton && navigation) {

        if (window.innerWidth < 768) {

            closeMobileMenu();

        } else {

            setDesktopMenu();

        }


        menuButton.addEventListener("click", function () {

            const isOpen =
                !navigation.classList.contains("hidden");

            if (isOpen) {

                closeMobileMenu();

            } else {

                openMobileMenu();

            }

        });


        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                if (window.innerWidth < 768) {
                    closeMobileMenu();
                }

            });

        });


        document.addEventListener("click", function (event) {

            if (window.innerWidth >= 768) return;

            const clickedInsideNavigation =
                navigation.contains(event.target);

            const clickedMenuButton =
                menuButton.contains(event.target);

            if (
                !clickedInsideNavigation &&
                !clickedMenuButton &&
                !navigation.classList.contains("hidden")
            ) {

                closeMobileMenu();

            }

        });


        document.addEventListener("keydown", function (event) {

            if (
                event.key === "Escape" &&
                window.innerWidth < 768
            ) {

                closeMobileMenu();

            }

        });


        window.addEventListener("resize", function () {

            if (window.innerWidth >= 768) {

                setDesktopMenu();

            } else {

                closeMobileMenu();

            }

        });

    }


    // ==================================================
    // TOAST MESSAGE
    // ==================================================

    let toastTimer = null;

    function showToast(message) {

        if (!toast) return;

        toast.textContent = message;

        toast.classList.remove("hidden");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {

            toast.classList.add("hidden");

        }, 3000);

    }


    // ==================================================
    // DATE FUNCTIONS
    // ==================================================

    function parseDate(value) {

        if (!value) return 0;

        const dateString = String(value).trim();

        // YYYY-MM-DD

        const dateOnlyMatch = dateString.match(
            /^(\d{4})-(\d{2})-(\d{2})$/
        );

        if (dateOnlyMatch) {

            return new Date(
                Number(dateOnlyMatch[1]),
                Number(dateOnlyMatch[2]) - 1,
                Number(dateOnlyMatch[3])
            ).getTime();

        }


        // DD/MM/YYYY

        const ukMatch = dateString.match(
            /^(\d{2})\/(\d{2})\/(\d{4})$/
        );

        if (ukMatch) {

            return new Date(
                Number(ukMatch[3]),
                Number(ukMatch[2]) - 1,
                Number(ukMatch[1])
            ).getTime();

        }


        const parsed = new Date(dateString).getTime();

        return Number.isNaN(parsed) ? 0 : parsed;

    }


    function formatDate(value) {

        if (!value) {
            return "Not specified";
        }

        const timestamp = parseDate(value);

        if (!timestamp) {
            return String(value);
        }

        return new Date(timestamp).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    }


    function getReportTimestamp(report) {

        return parseDate(
            report.createdAt || report.date || ""
        );

    }


    // ==================================================
    // UPDATE DASHBOARD STATISTICS
    // ==================================================

    function updateStatistics(reports) {

        const total = reports.length;


        const lost = reports.filter(function (report) {

            return String(report.reportType || "")
                .trim()
                .toLowerCase() === "lost";

        }).length;


        const found = reports.filter(function (report) {

            return String(report.reportType || "")
                .trim()
                .toLowerCase() === "found";

        }).length;


        const recovered = reports.filter(function (report) {

            return normalizeStatus(report.status) === "recovered";

        }).length;


        const pending = reports.filter(function (report) {

            return normalizeStatus(report.status) === "pending";

        }).length;


        const matched = reports.filter(function (report) {

            return normalizeStatus(report.status) === "matched";

        }).length;


        const values = {

            totalReports: total,
            lostReports: lost,
            foundReports: found,
            recoveredItems: recovered,

            pendingReports: pending,
            matchedReports: matched,
            statusRecovered: recovered

        };


        Object.keys(values).forEach(function (id) {

            const counter = document.getElementById(id);

            if (counter) {

                counter.textContent = values[id];

            }

        });

    }


    // ==================================================
    // STATUS BADGE STYLE
    // ==================================================

    function getStatusClass(status) {

        const normalized = normalizeStatus(status);

        if (normalized === "pending") {

            return "bg-yellow-900/50 text-yellow-300 border border-yellow-500/30";

        }

        if (normalized === "matched") {

            return "bg-blue-900/50 text-blue-300 border border-blue-500/30";

        }

        if (normalized === "approved") {

            return "bg-purple-900/50 text-purple-300 border border-purple-500/30";

        }

        if (normalized === "recovered") {

            return "bg-green-900/50 text-green-300 border border-green-500/30";

        }

        if (normalized === "rejected") {

            return "bg-red-900/50 text-red-300 border border-red-500/30";

        }

        return "bg-gray-700 text-gray-200 border border-gray-600";

    }


    // ==================================================
    // CREATE RECENT REPORT CARD
    // ==================================================

    function createRecentReportCard(report) {

        const card = document.createElement("article");

        card.className =
            "report-card bg-[#111b32] border border-gray-700 rounded-xl p-5";


        // Top row

        const topRow = document.createElement("div");

        topRow.className =
            "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4";


        const title = createText(
            "h3",
            "text-lg font-bold text-white",
            report.itemName || "Unnamed Item"
        );


        const reportType = String(report.reportType || "")
            .trim()
            .toLowerCase();


        const type = createText(
            "span",
            "inline-block rounded-full px-3 py-1 text-xs font-bold " +
            (
                reportType === "lost"
                    ? "bg-red-900 text-red-200"
                    : "bg-green-900 text-green-200"
            ),
            reportType.toUpperCase() || "UNKNOWN"
        );


        topRow.append(title, type);

        card.appendChild(topRow);


        // Category

        const category = createText(
            "p",
            "text-gray-300 text-sm mb-2",
            "Category: " + (report.category || "Not specified")
        );


        // Location

        const location = createText(
            "p",
            "text-gray-300 text-sm mb-2",
            "Location: " + (report.location || "Not specified")
        );


        // Report date

        const date = createText(
            "p",
            "text-gray-400 text-sm mb-2",
            "Date: " + formatDate(report.date)
        );


        // Status row

        const statusRow = document.createElement("div");

        statusRow.className =
            "flex flex-wrap items-center justify-between gap-3 mt-4";


        const actualStatus = normalizeStatus(report.status);

        const status = createText(
            "span",
            "inline-block rounded-full px-3 py-1 text-xs font-bold " +
            getStatusClass(actualStatus),
            "Status: " + actualStatus.charAt(0).toUpperCase() +
            actualStatus.slice(1)
        );


        statusRow.appendChild(status);


        // View Details

        if (report.id) {

            const viewLink = document.createElement("a");

            viewLink.href =
                "Item Details.html?id=" +
                encodeURIComponent(String(report.id));

            viewLink.textContent = "View Details →";

            viewLink.className =
                "text-yellow-400 text-sm font-semibold hover:underline";

            statusRow.appendChild(viewLink);

        }


        card.append(
            category,
            location,
            date,
            statusRow
        );


        return card;

    }


    // ==================================================
    // DISPLAY RECENT REPORTS
    // ==================================================

    function displayRecentReports(reports) {

        if (!recentReportsContainer) return;

        recentReportsContainer.replaceChildren();


        const recentReports = [...reports]
            .sort(function (a, b) {

                return (
                    getReportTimestamp(b) -
                    getReportTimestamp(a)
                );

            })
            .slice(0, 5);


        recentReports.forEach(function (report) {

            recentReportsContainer.appendChild(
                createRecentReportCard(report)
            );

        });


        if (emptyReports) {

            emptyReports.classList.toggle(
                "hidden",
                recentReports.length > 0
            );

        }

    }


    // ==================================================
    // GET USER NOTIFICATIONS
    // ==================================================

    function getNotifications() {

        try {

            const data = JSON.parse(
                localStorage.getItem(NOTIFICATION_KEY) || "[]"
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {

            console.error("Unable to read notifications:", error);

            return [];

        }

    }


    // ==================================================
    // ROLE-AWARE NOTIFICATION COUNT
    // ==================================================

    function updateNotificationCount() {

        if (!notificationCount) return;

        const notifications = getNotifications();


        const unreadNotifications = notifications.filter(function (item) {

            if (!item || typeof item !== "object") {
                return false;
            }


            const recipientEmail = String(
                item.recipientEmail || item.email || item.userEmail || ""
            ).trim().toLowerCase();


            const recipientRole = String(
                item.recipientRole || ""
            ).trim().toLowerCase();


            // Only this logged-in user's notifications.

            if (recipientEmail !== currentUserEmail) {
                return false;
            }


            // Never count Admin notifications for a normal user.

            if (recipientRole === "admin") {
                return false;
            }


            // Support current and legacy notification formats.

            const isRead =
                item.isRead === true ||
                item.read === true;

            return !isRead;

        });


        const unreadCount = unreadNotifications.length;

        notificationCount.textContent = unreadCount;


        if (unreadCount > 0) {

            notificationCount.classList.remove("hidden");
            notificationCount.classList.add("flex");

        } else {

            notificationCount.classList.add("hidden");
            notificationCount.classList.remove("flex");

        }

    }


    // ==================================================
    // LOAD PERSONAL DASHBOARD
    // ==================================================

    async function loadDashboard() {

        try {

            const token = localStorage.getItem(TOKEN_KEY);

            if (!token) {
                window.location.replace("Login.html");
                return;
            }

            const response = await fetch(API_URL, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                }
            });

            let data = {};

            try {
                data = await response.json();
            } catch (error) {
                data = {};
            }

            if (response.status === 401) {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(USER_KEY);

                alert("Session expired. Please login again.");
                window.location.replace("Login.html");
                return;
            }

            if (!response.ok || data.success === false) {
                throw new Error(
                    data.message || "Unable to load reports."
                );
            }

            reportsCache = Array.isArray(data.reports)
                ? data.reports
                : [];

            const myReports = getMyReports();

            updateStatistics(myReports);
            displayRecentReports(myReports);
            updateNotificationCount();

            console.log(
                "Personal Dashboard loaded from Railway.",
                "Current user:",
                currentUserEmail,
                "Backend reports:",
                reportsCache.length,
                "User reports:",
                myReports.length
            );

        } catch (error) {

            console.error(
                "Dashboard Reports Loading Error:",
                error
            );

            updateNotificationCount();

            showToast(
                "Unable to load reports. Please refresh the page."
            );

        }

    }


    // ==================================================
    // LOCAL STORAGE EVENTS
    // ==================================================

    window.addEventListener("storage", function (event) {

        if (
            event.key === STORAGE_KEY ||
            event.key === USER_KEY ||
            event.key === null
        ) {

            // Recheck session before refreshing.

            const latestUser = getCurrentUser();

            if (
                !latestUser ||
                String(latestUser.email).trim().toLowerCase() !== currentUserEmail ||
                String(latestUser.role || "").trim().toLowerCase() !== "user"
            ) {

                window.location.replace("Login.html");
                return;

            }

            loadDashboard();

        }


        if (
            event.key === NOTIFICATION_KEY ||
            event.key === null
        ) {

            updateNotificationCount();

        }

    });


    // ==================================================
    // REFRESH WHEN USER RETURNS
    // ==================================================

    window.addEventListener("focus", loadDashboard);


    document.addEventListener("visibilitychange", function () {

        if (!document.hidden) {
            loadDashboard();
        }

    });


    // ==================================================
    // INITIAL LOAD
    // ==================================================

    loadDashboard();


    console.log("FindIt Personal Dashboard Loaded Successfully!");

});

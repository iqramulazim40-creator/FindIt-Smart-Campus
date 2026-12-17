
/* ==================================================
   FINDIT - MY REPORTS JAVASCRIPT
   MONGODB + API INTEGRATION
   USER ONLY - PRIVATE REPORT ACCESS
   STUDENT CAN DELETE OWN REPORTS ONLY
   ADMIN REDIRECT TO ADMIN DASHBOARD
================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ==================================================
    // 1. API AND STORAGE
    // ==================================================

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/reports";

    const TOKEN_KEY = "finditToken";
    const USER_KEY = "finditCurrentUser";

    let reportsCache = [];

    // ==================================================
    // 2. CURRENT USER AUTHENTICATION
    // ==================================================

    let currentUser = null;

    try {
        currentUser = JSON.parse(
            localStorage.getItem(USER_KEY) || "null"
        );
    } catch (error) {
        console.error("Unable to read current user:", error);
    }

    const token = localStorage.getItem(TOKEN_KEY);

    if (!currentUser || !currentUser.email || !token) {

        alert("Please login first to access My Reports.");

        window.location.replace("Login.html");

        return;
    }

    const currentEmail = String(currentUser.email)
        .trim()
        .toLowerCase();

    const userRole = String(currentUser.role || "user")
        .trim()
        .toLowerCase();

    // ==================================================
    // 3. ADMIN ACCESS DENIED ON MY REPORTS
    // ==================================================

    const isAdmin =
        userRole === "admin" ||
        currentEmail === "admin@findit.com";

    if (isAdmin) {

        alert(
            "Access Denied! This page is only available to Student accounts."
        );

        window.location.replace("Admin-Dashboard.html");

        return;
    }

    // Allow Student accounts only
    if (userRole !== "user" && userRole !== "student") {

        alert("Unauthorized access. Please login again.");

        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        window.location.replace("Login.html");

        return;
    }

    // ==================================================
    // 4. HTML ELEMENTS
    // ==================================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const reportSearch = document.getElementById("reportSearch");
    const reportType = document.getElementById("reportType");
    const reportStatus = document.getElementById("reportStatus");
    const clearFilters = document.getElementById("clearFilters");

    const reportsContainer = document.getElementById("reportsContainer");
    const emptyReports = document.getElementById("emptyReports");
    const noReportResults = document.getElementById("noReportResults");

    const reportCount = document.getElementById("reportCount");
    const toast = document.getElementById("toast");

    // ==================================================
    // 5. API REQUEST HELPER
    // ==================================================

    async function apiRequest(url, options = {}) {

        const currentToken = localStorage.getItem(TOKEN_KEY);

        const response = await fetch(url, {

            ...options,

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + currentToken,
                ...(options.headers || {})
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

            throw new Error("Session expired.");
        }

        if (!response.ok || data.success === false) {

            throw new Error(
                data.message || "Something went wrong."
            );
        }

        return data;
    }

    // ==================================================
    // 6. SAFE TEXT OUTPUT
    // ==================================================

    function safeText(value) {

        if (value === undefined || value === null) {
            return "Not provided";
        }

        const text = String(value).trim();

        return text || "Not provided";
    }

    // ==================================================
    // 7. NORMALIZE STATUS
    // ==================================================

    function normalizeStatus(status) {

        return String(status || "pending")
            .trim()
            .toLowerCase();
    }

    // ==================================================
    // 8. TOAST MESSAGE
    // ==================================================

    function showToast(message) {

        if (!toast) {
            alert(message);
            return;
        }

        toast.textContent = message;
        toast.classList.remove("hidden");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(function () {

            toast.classList.add("hidden");

        }, 3000);
    }

    // ==================================================
    // 9. MOBILE NAVIGATION
    // ==================================================

    function openMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.textContent = "☰";

        menuButton.setAttribute(
            "aria-expanded",
            "true"
        );

        menuButton.setAttribute(
            "aria-label",
            "Close navigation menu"
        );
    }

    function closeMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.add("hidden");
        navigation.classList.remove("flex");

        menuButton.textContent = "☰";

        menuButton.setAttribute(
            "aria-expanded",
            "false"
        );

        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );
    }

    function updateNavigation() {

        if (!navigation || !menuButton) return;

        if (window.innerWidth >= 768) {

            openMobileMenu();

        } else {

            closeMobileMenu();
        }
    }

    if (menuButton && navigation) {

        updateNavigation();

        menuButton.addEventListener("click", function () {

            if (window.innerWidth >= 768) return;

            if (navigation.classList.contains("hidden")) {

                openMobileMenu();

            } else {

                closeMobileMenu();
            }
        });

        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                if (window.innerWidth < 768) {
                    closeMobileMenu();
                }
            });
        });

        window.addEventListener("resize", updateNavigation);
    }

    // ==================================================
    // 10. PAGE DESCRIPTION
    // ==================================================

    const pageDescription = document.querySelector(
        "#My-Report-List p"
    );

    if (pageDescription) {

        pageDescription.textContent =
            "View and manage your own submitted reports.";
    }

    // ==================================================
    // 11. LOAD REPORTS FROM MONGODB
    // ==================================================

    async function loadReports() {

        if (!reportsContainer) return;

        reportsContainer.innerHTML = `
            <p class="text-center text-yellow-400 py-8">
                Loading your reports from MongoDB...
            </p>
        `;

        try {

            const data = await apiRequest(API_URL);

            reportsCache = Array.isArray(data.reports)
                ? data.reports
                : [];

            filterReports();
            updateStatistics();

            console.log(
                "My Reports Loaded:",
                reportsCache.length
            );

        } catch (error) {

            console.error("Reports Loading Error:", error);

            reportsContainer.innerHTML = `
                <p class="text-center text-red-400 py-8">
                    ${safeText(error.message)}
                </p>
            `;
        }
    }

    // ==================================================
    // 12. REPORT OWNERSHIP CHECK
    // ==================================================

    function isReportOwner(report) {

        if (!report || !report.userId) {
            return false;
        }

        const reportUserId =
            typeof report.userId === "object"
                ? report.userId._id
                : report.userId;

        return (
            String(reportUserId) === String(currentUser.id)
        );
    }

    // ==================================================
    // 13. GET CURRENT USER REPORTS
    // ==================================================

    function getVisibleReports() {

        return reportsCache.filter(function (report) {

            return isReportOwner(report);

        });
    }

    // ==================================================
    // 14. DELETE OWN REPORT
    // STUDENT CAN DELETE ONLY OWN REPORT
    // ==================================================

    async function deleteReport(reportId, itemName) {

        const report = reportsCache.find(function (item) {

            return String(item._id) === String(reportId);

        });

        if (!report) {

            showToast("Report not found.");

            return;
        }

        // Extra frontend ownership check
        if (!isReportOwner(report)) {

            alert("Access denied! You can only delete your own reports.");

            return;
        }

        const confirmed = confirm(

            "Are you sure you want to permanently delete '" +
            itemName +
            "'?\n\nThis action cannot be undone."

        );

        if (!confirmed) return;

        try {

            const data = await apiRequest(
                API_URL + "/" + encodeURIComponent(reportId),
                {
                    method: "DELETE"
                }
            );

            showToast(
                data.message || "Report deleted successfully!"
            );

            await loadReports();

        } catch (error) {

            console.error("Delete Report Error:", error);

            alert(error.message);
        }
    }

    // ==================================================
    // 15. CREATE REPORT CARD
    // ==================================================

    function createReportCard(report) {

        const card = document.createElement("article");

        card.className =
            "report-card bg-[#111b32] border border-gray-700 rounded-xl p-5 mb-5";

        // HEADER

        const header = document.createElement("div");

        header.className =
            "flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4";

        const title = document.createElement("h3");

        title.className = "text-xl font-bold text-white";

        title.textContent = safeText(report.itemName);

        const type = document.createElement("span");

        const typeValue = String(report.reportType || "")
            .trim()
            .toLowerCase();

        type.className =
            "rounded-full px-3 py-1 text-xs font-bold w-fit " +
            (
                typeValue === "lost"
                    ? "bg-red-900 text-red-200"
                    : typeValue === "found"
                        ? "bg-green-900 text-green-200"
                        : "bg-gray-700 text-gray-200"
            );

        type.textContent = safeText(report.reportType);

        header.append(title, type);

        card.appendChild(header);

        // IMAGE

        const imageSource = report.image || report.imageUrl || "";

        if (
            typeof imageSource === "string" &&
            (
                /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(imageSource) ||
                /^https?:\/\//i.test(imageSource) ||
                /^(?:\.\/|images\/)/i.test(imageSource)
            )
        ) {

            const image = document.createElement("img");

            image.src = imageSource;
            image.alt = safeText(report.itemName);

            image.className =
                "w-full max-h-64 object-contain rounded-lg mb-4 bg-[#090F20]";

            image.onerror = function () {

                image.remove();
            };

            card.appendChild(image);
        }

        // STATUS

        const status = normalizeStatus(report.status);

        const statusColors = {

            pending: "bg-yellow-900 text-yellow-200",
            approved: "bg-blue-900 text-blue-200",
            matched: "bg-purple-900 text-purple-200",
            rejected: "bg-red-900 text-red-200",
            recovered: "bg-green-900 text-green-200"
        };

        const statusBadge = document.createElement("span");

        statusBadge.className =
            "inline-block rounded-full px-3 py-1 text-xs font-bold mb-4 " +
            (statusColors[status] || "bg-gray-700 text-gray-200");

        statusBadge.textContent =
            status.charAt(0).toUpperCase() + status.slice(1);

        card.appendChild(statusBadge);

        // DETAILS

        const details = [

            ["Report ID", report._id],
            ["Category", report.category],
            ["Date", report.date],
            ["Location", report.location],
            ["Description", report.description],
            ["Student Name", report.studentName],
            ["Email", report.email],
            ["Phone", report.phone]

        ];

        details.forEach(function (detail) {

            const row = document.createElement("p");

            row.className = "text-gray-300 text-sm mb-2";

            const label = document.createElement("span");

            label.className =
                "text-yellow-400 font-semibold";

            label.textContent = detail[0] + ": ";

            const value = document.createElement("span");

            value.textContent = safeText(detail[1]);

            row.append(label, value);

            card.appendChild(row);
        });

        // DELETE BUTTON

        if (isReportOwner(report)) {

            const actions = document.createElement("div");

            actions.className =
                "border-t border-gray-700 mt-5 pt-4 flex flex-wrap gap-3";

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";

            deleteButton.className =
                "bg-red-700 hover:bg-red-600 text-white px-5 py-2 rounded-lg font-bold transition";

            deleteButton.textContent = "Delete Report";

            deleteButton.dataset.action = "delete";

            deleteButton.dataset.id = report._id;

            deleteButton.dataset.name = safeText(report.itemName);

            actions.appendChild(deleteButton);

            card.appendChild(actions);
        }

        return card;
    }

    // ==================================================
    // 16. FILTER REPORTS
    // ==================================================

    function filterReports() {

        if (!reportsContainer) return;

        const reports = getVisibleReports();

        const searchValue = reportSearch
            ? reportSearch.value.trim().toLowerCase()
            : "";

        const selectedType = reportType
            ? reportType.value.toLowerCase()
            : "all";

        const selectedStatus = reportStatus
            ? reportStatus.value.toLowerCase()
            : "all";

        const filteredReports = reports.filter(function (report) {

            const searchableText = [

                report.itemName,
                report.category,
                report.location,
                report.description,
                report._id,
                report.studentName

            ].map(function (value) {

                return String(value || "");

            }).join(" ").toLowerCase();

            const type = String(report.reportType || "")
                .trim()
                .toLowerCase();

            const status = normalizeStatus(report.status);

            const matchesSearch =
                searchableText.includes(searchValue);

            const matchesType =
                selectedType === "all" ||
                type === selectedType;

            const matchesStatus =
                selectedStatus === "all" ||
                status === selectedStatus;

            return (
                matchesSearch &&
                matchesType &&
                matchesStatus
            );
        });

        // RENDER REPORTS

        reportsContainer.replaceChildren();

        filteredReports.forEach(function (report) {

            reportsContainer.appendChild(
                createReportCard(report)
            );
        });

        // REPORT COUNT

        if (reportCount) {

            reportCount.textContent =
                filteredReports.length +
                (
                    filteredReports.length === 1
                        ? " Report"
                        : " Reports"
                );
        }

        // EMPTY STATE

        if (emptyReports) {

            emptyReports.classList.toggle(
                "hidden",
                reports.length > 0
            );
        }

        // NO SEARCH RESULTS

        if (noReportResults) {

            noReportResults.classList.toggle(
                "hidden",
                reports.length === 0 ||
                filteredReports.length > 0
            );
        }
    }

    // ==================================================
    // 17. REPORT DELETE BUTTON EVENTS
    // ==================================================

    if (reportsContainer) {

        reportsContainer.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        'button[data-action="delete"]'
                    );

                if (!button) return;

                const reportId = button.dataset.id;

                const itemName =
                    button.dataset.name || "this report";

                deleteReport(reportId, itemName);
            }
        );
    }

    // ==================================================
    // 18. SEARCH
    // ==================================================

    if (reportSearch) {

        reportSearch.addEventListener(
            "input",
            filterReports
        );
    }

    // ==================================================
    // 19. TYPE FILTER
    // ==================================================

    if (reportType) {

        reportType.addEventListener(
            "change",
            filterReports
        );
    }

    // ==================================================
    // 20. STATUS FILTER
    // ==================================================

    if (reportStatus) {

        reportStatus.addEventListener(
            "change",
            filterReports
        );
    }

    // ==================================================
    // 21. CLEAR FILTERS
    // ==================================================

    if (clearFilters) {

        clearFilters.addEventListener(
            "click",
            function () {

                if (reportSearch) {
                    reportSearch.value = "";
                }

                if (reportType) {
                    reportType.value = "all";
                }

                if (reportStatus) {
                    reportStatus.value = "all";
                }

                filterReports();
            }
        );
    }

    // ==================================================
    // 22. UPDATE STATISTICS
    // ==================================================

    function updateStatistics() {

        const reports = getVisibleReports();

        const values = {

            totalReports: reports.length,

            lostReports: reports.filter(function (report) {

                return String(report.reportType || "")
                    .trim().toLowerCase() === "lost";

            }).length,

            foundReports: reports.filter(function (report) {

                return String(report.reportType || "")
                    .trim().toLowerCase() === "found";

            }).length,

            recoveredReports: reports.filter(function (report) {

                return normalizeStatus(report.status) === "recovered";

            }).length
        };

        Object.keys(values).forEach(function (id) {

            const element = document.getElementById(id);

            if (element) {

                element.textContent = values[id];
            }
        });
    }

    // ==================================================
    // 23. INITIAL LOAD
    // ==================================================

    loadReports();

    console.log("FindIt My Reports Connected to MongoDB.");
    console.log("Current User:", currentUser.email);
    console.log("Current Role:", userRole);

});

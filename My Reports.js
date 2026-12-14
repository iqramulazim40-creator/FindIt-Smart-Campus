
 // ==================================================
 // FINDIT - MY REPORTS JAVASCRIPT
 // USER ONLY - PRIVATE REPORT ACCESS
 // ADMIN REDIRECT TO ADMIN DASHBOARD
 // LOCAL STORAGE DEMO
 // ==================================================

document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "finditReports";
    const USER_KEY = "finditCurrentUser";
    const ADMIN_EMAIL = "admin@findit.com";

    // ==================================================
    // CURRENT USER AUTHENTICATION
    // ==================================================

    let currentUser = null;

    try {
        currentUser = JSON.parse(
            localStorage.getItem(USER_KEY) || "null"
        );
    } catch (error) {
        console.error("Unable to read current user:", error);
    }

    // Login required
    if (!currentUser || !currentUser.email) {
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
    // ADMIN ACCESS DENIED ON MY REPORTS
    // ==================================================

    if (
        userRole === "admin" ||
        currentEmail === ADMIN_EMAIL
    ) {
        alert("Admin cannot access My Reports. Please use Admin Dashboard.");
        window.location.replace("Admin-Dashboard.html");
        return;
    }

    // Only normal users can continue
    if (userRole !== "user") {
        alert("Unauthorized access. Please login again.");
        localStorage.removeItem(USER_KEY);
        window.location.replace("Login.html");
        return;
    }

    const currentUserId = currentUser.id
        ? String(currentUser.id).trim()
        : "";

    // ==================================================
    // ELEMENTS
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
    // PAGE DESCRIPTION
    // ==================================================

    const pageDescription = document.querySelector(
        "#My-Report-List p"
    );

    if (pageDescription) {
        pageDescription.textContent =
            "View and manage your own submitted reports.";
    }

    // ==================================================
    // GET ALL REPORTS
    // ==================================================

    function getReports() {

        try {
            const data = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Unable to read reports:", error);
            return [];
        }
    }

    // ==================================================
    // REPORT OWNERSHIP CHECK
    // ==================================================

    function isReportOwner(report) {

        if (!report || typeof report !== "object") {
            return false;
        }

        const reportUserId =
            report.userId ||
            report.ownerId ||
            report.createdById ||
            "";

        // If both IDs exist, they must match
        if (currentUserId && reportUserId) {

            return (
                String(reportUserId).trim() === currentUserId
            );
        }

        // Email-based ownership for older reports
        const possibleEmails = [
            report.email,
            report.userEmail,
            report.ownerEmail,
            report.studentEmail,
            report.reporterEmail,

            report.createdBy &&
            typeof report.createdBy === "object"
                ? report.createdBy.email
                : "",

            report.user &&
            typeof report.user === "object"
                ? report.user.email
                : ""
        ];

        return possibleEmails.some(function (email) {

            return (
                email &&
                String(email).trim().toLowerCase() === currentEmail
            );

        });
    }

    // ==================================================
    // GET ONLY CURRENT USER REPORTS
    // ==================================================

    function getVisibleReports() {

        return getReports().filter(function (report) {
            return isReportOwner(report);
        });
    }

    // ==================================================
    // NORMALIZE STATUS
    // ==================================================

    function normalizeStatus(status) {

        return String(status || "pending")
            .trim()
            .toLowerCase();
    }

    // ==================================================
    // SAFE TEXT OUTPUT
    // ==================================================

    function safeText(value) {

        if (value === undefined || value === null) {
            return "Not provided";
        }

        const text = String(value).trim();

        return text || "Not provided";
    }

    // ==================================================
    // TOAST MESSAGE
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
    // MOBILE NAVIGATION
    // ==================================================

    function openMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.textContent = "☰";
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

        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-expanded", "false");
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
    // CREATE REPORT CARD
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
            ["Report ID", report.id],
            ["Category", report.category],
            ["Date", report.date],
            ["Location", report.location],
            ["Description", report.description],
            ["Student Name", report.studentName || report.name],
            ["Email", report.email || report.userEmail],
            ["Phone", report.phone]
        ];

        details.forEach(function (detail) {

            const row = document.createElement("p");

            row.className = "text-gray-300 text-sm mb-2";

            const label = document.createElement("span");

            label.className = "text-yellow-400 font-semibold";
            label.textContent = detail[0] + ": ";

            const value = document.createElement("span");

            value.textContent = safeText(detail[1]);

            row.append(label, value);
            card.appendChild(row);
        });

        // NO DELETE / APPROVE / REJECT BUTTON
        // Admin manages reports from Admin-Dashboard.html

        const info = document.createElement("p");

        info.className =
            "border-t border-gray-700 mt-5 pt-4 text-sm text-gray-400";

        info.textContent =
            "Report management and status updates are controlled by the Admin.";

        card.appendChild(info);

        return card;
    }

    // ==================================================
    // FILTER REPORTS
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
                report.id,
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
                (filteredReports.length === 1
                    ? " Report"
                    : " Reports");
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
    // SEARCH
    // ==================================================

    if (reportSearch) {
        reportSearch.addEventListener("input", filterReports);
    }

    // ==================================================
    // TYPE FILTER
    // ==================================================

    if (reportType) {
        reportType.addEventListener("change", filterReports);
    }

    // ==================================================
    // STATUS FILTER
    // ==================================================

    if (reportStatus) {
        reportStatus.addEventListener("change", filterReports);
    }

    // ==================================================
    // CLEAR FILTERS
    // ==================================================

    if (clearFilters) {

        clearFilters.addEventListener("click", function () {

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
        });
    }

    // ==================================================
    // UPDATE STATISTICS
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
    // REFRESH WHEN REPORTS CHANGE IN ANOTHER TAB
    // ==================================================

    window.addEventListener("storage", function (event) {

        if (event.key === STORAGE_KEY) {
            filterReports();
            updateStatistics();
        }

        if (event.key === USER_KEY) {

            let updatedUser = null;

            try {
                updatedUser = JSON.parse(event.newValue || "null");
            } catch (error) {
                updatedUser = null;
            }

            if (
                !updatedUser ||
                !updatedUser.email ||
                String(updatedUser.email).trim().toLowerCase() !== currentEmail ||
                String(updatedUser.role || "user").toLowerCase() !== "user"
            ) {
                window.location.replace("Login.html");
            }
        }
    });

    // ==================================================
    // INITIAL LOAD
    // ==================================================

    filterReports();
    updateStatistics();

    console.log("FindIt My Reports Loaded Successfully!");
    console.log("Current User:", currentUser.email);
    console.log("Current Role:", userRole);
    console.log("Visible Reports:", getVisibleReports().length);

});

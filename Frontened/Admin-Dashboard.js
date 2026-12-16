
/* ==================================================
   FINDIT - ADMIN DASHBOARD
   MONGODB + API INTEGRATION
   ADMIN ONLY ACCESS
   REPORT MANAGEMENT + MATCHING + HANDOVER + DELETE
================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ==================================================
    // 1. API AND STORAGE
    // ==================================================

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/reports";
    const TOKEN_KEY = "finditToken";
    const CURRENT_USER_KEY = "finditCurrentUser";

    let reportsCache = [];

    // ==================================================
    // 2. HTML ELEMENTS
    // ==================================================

    const reportsContainer = document.getElementById("reportsContainer");
    const emptyMessage = document.getElementById("emptyMessage");
    const totalReports = document.getElementById("totalReports");
    const pendingReports = document.getElementById("pendingReports");
    const approvedReports = document.getElementById("approvedReports");
    const rejectedReports = document.getElementById("rejectedReports");
    const searchReports = document.getElementById("searchReports");
    const statusFilter = document.getElementById("statusFilter");
    const refreshButton = document.getElementById("refreshButton");
    const logoutButton = document.getElementById("logoutButton");
    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");
    const adminName = document.getElementById("adminName");

    if (!reportsContainer) {
        console.error("Admin Dashboard: reportsContainer element not found.");
        return;
    }

    // ==================================================
    // 3. CURRENT USER AND TOKEN
    // ==================================================

    function getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
        } catch (error) {
            return null;
        }
    }

    function getToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

    function checkAdminAccess() {
        const user = getCurrentUser();
        const token = getToken();

        if (!user || user.role !== "admin" || !token) {
            alert("Access Denied! Admin login required.");
            window.location.replace("Login.html");
            return false;
        }

        return true;
    }

    if (!checkAdminAccess()) {
        return;
    }

    const currentAdmin = getCurrentUser();

    if (adminName) {
        adminName.textContent = currentAdmin.name || "Administrator";
    }

    // ==================================================
    // 4. API REQUEST HELPER
    // ==================================================

    async function apiRequest(url, options = {}) {

        const token = getToken();

        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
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
            localStorage.removeItem(CURRENT_USER_KEY);

            alert("Session expired. Please login again.");
            window.location.replace("Login.html");

            throw new Error("Session expired.");
        }

        if (response.status === 403) {
            throw new Error(
                data.message || "Admin access required."
            );
        }

        if (!response.ok || data.success === false) {
            throw new Error(
                data.message || "Something went wrong."
            );
        }

        return data;
    }

    // ==================================================
    // 5. ESCAPE HTML
    // ==================================================

    function escapeHTML(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            function (character) {
                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                }[character];
            }
        );
    }

    // ==================================================
    // 6. NORMALIZE STATUS AND REPORT TYPE
    // ==================================================

    function normalizeStatus(status) {
        return String(status || "pending")
            .trim()
            .toLowerCase();
    }

    function normalizeReportType(type) {
        return String(type || "")
            .trim()
            .toLowerCase();
    }

    // ==================================================
    // 7. STATUS COLORS
    // ==================================================

    function getStatusStyle(status) {

        const styles = {
            pending: "bg-yellow-400/10 text-yellow-400",
            approved: "bg-green-400/10 text-green-400",
            rejected: "bg-red-400/10 text-red-400",
            recovered: "bg-blue-400/10 text-blue-400",
            matched: "bg-purple-400/10 text-purple-400"
        };

        return styles[status] ||
            "bg-gray-400/10 text-gray-400";
    }

    // ==================================================
    // 8. UPDATE STATISTICS
    // ==================================================

    function updateStatistics() {

        if (totalReports) {
            totalReports.textContent = reportsCache.length;
        }

        if (pendingReports) {
            pendingReports.textContent =
                reportsCache.filter(report =>
                    normalizeStatus(report.status) === "pending"
                ).length;
        }

        if (approvedReports) {
            approvedReports.textContent =
                reportsCache.filter(report =>
                    normalizeStatus(report.status) === "approved"
                ).length;
        }

        if (rejectedReports) {
            rejectedReports.textContent =
                reportsCache.filter(report =>
                    normalizeStatus(report.status) === "rejected"
                ).length;
        }
    }

    // ==================================================
    // 9. LOAD REPORTS FROM MONGODB
    // ==================================================

    async function loadReports() {

        if (!checkAdminAccess()) return;

        reportsContainer.innerHTML = `
            <p class="text-center text-yellow-400 py-8">
                Loading reports from MongoDB...
            </p>
        `;

        try {

            const data = await apiRequest(API_URL);

            reportsCache = Array.isArray(data.reports)
                ? data.reports
                : [];

            renderReports();

        } catch (error) {

            console.error("Reports Loading Error:", error);

            reportsContainer.innerHTML = `
                <p class="text-center text-red-400 py-8">
                    ${escapeHTML(error.message)}
                </p>
            `;

            updateStatistics();
        }
    }

    // ==================================================
    // 10. MATCHING REPORT OPTIONS
    // ==================================================

    function getMatchingReports(report) {

        const reportType = normalizeReportType(report.reportType);

        return reportsCache.filter(function (otherReport) {

            const otherType = normalizeReportType(otherReport.reportType);

            return (
                String(otherReport._id) !== String(report._id) &&
                otherType !== reportType &&
                ["lost", "found"].includes(otherType) &&
                normalizeStatus(otherReport.status) === "approved" &&
                !otherReport.matchedReportId &&
                !report.matchedReportId
            );
        });
    }

    // ==================================================
    // 11. RENDER REPORTS
    // ==================================================

    function renderReports() {

        if (!reportsContainer) return;

        const searchText = searchReports
            ? searchReports.value.trim().toLowerCase()
            : "";

        const selectedStatus = statusFilter
            ? statusFilter.value
            : "all";

        const filteredReports = reportsCache.filter(
            function (report) {

                const status = normalizeStatus(report.status);

                const searchableText = [
                    report._id,
                    report.itemName,
                    report.category,
                    report.location,
                    report.studentName,
                    report.email,
                    report.phone,
                    report.reportType
                ].join(" ").toLowerCase();

                const matchesSearch =
                    searchableText.includes(searchText);

                const matchesStatus =
                    selectedStatus === "all" ||
                    status === selectedStatus;

                return matchesSearch && matchesStatus;
            }
        );

        reportsContainer.innerHTML = "";

        updateStatistics();

        if (filteredReports.length === 0) {

            if (emptyMessage) {
                emptyMessage.classList.remove("hidden");
            } else {
                reportsContainer.innerHTML = `
                    <p class="text-center text-gray-400 py-8">
                        No reports found.
                    </p>
                `;
            }

            return;
        }

        if (emptyMessage) {
            emptyMessage.classList.add("hidden");
        }

        filteredReports.forEach(function (report) {

            const status = normalizeStatus(report.status);

            const reportId = escapeHTML(report._id);

            const itemName =
                escapeHTML(report.itemName || "Unnamed Item");

            const reporter =
                escapeHTML(report.studentName || "Not Provided");

            const email =
                escapeHTML(report.email || "Not Provided");

            const phone =
                escapeHTML(report.phone || "Not Provided");

            const category =
                escapeHTML(report.category || "Other");

            const location =
                escapeHTML(report.location || "Not Provided");

            const description =
                escapeHTML(
                    report.description || "No description provided."
                );

            const reportType =
                escapeHTML(report.reportType || "Not specified");

            const reportDate =
                escapeHTML(
                    report.date
                        ? new Date(report.date).toLocaleDateString()
                        : "Not provided"
                );

            const reportTypeValue =
                normalizeReportType(report.reportType);

            // ==================================================
            // IMAGE
            // ==================================================

            const validImage =
                typeof report.image === "string" &&
                /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(
                    report.image
                );

            const imageHTML = validImage
                ? `
                    <img
                        src="${escapeHTML(report.image)}"
                        alt="Reported Item"
                        class="w-full h-48 object-cover rounded-xl mb-4">
                `
                : "";

            // ==================================================
            // ACTION BUTTONS
            // ==================================================

            let actionButtons = "";

            // PENDING REPORT
            if (status === "pending") {

                actionButtons = `
                    <button
                        type="button"
                        data-action="approved"
                        data-id="${reportId}"
                        class="bg-green-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-green-400">
                        Approve
                    </button>

                    <button
                        type="button"
                        data-action="rejected"
                        data-id="${reportId}"
                        class="bg-red-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-400">
                        Reject
                    </button>
                `;
            }

            // APPROVED REPORT
            else if (status === "approved") {

                const possibleMatches =
                    getMatchingReports(report);

                const matchOptions = possibleMatches.map(
                    function (other) {

                        return `
                            <option value="${escapeHTML(other._id)}">
                                ${escapeHTML(other.reportType)} -
                                ${escapeHTML(other.itemName)} -
                                ${escapeHTML(other.studentName || "Unknown Student")}
                            </option>
                        `;
                    }
                ).join("");

                actionButtons = `
                    ${
                        possibleMatches.length > 0
                        ? `
                            <div class="w-full mt-3 border-t border-gray-700 pt-4">

                                <p class="text-yellow-400 font-bold mb-2">
                                    Match with another report
                                </p>

                                <select
                                    data-match-select="${reportId}"
                                    class="w-full bg-[#131a35] border border-gray-600 rounded-lg p-3 text-white mb-3">

                                    <option value="">
                                        Select Lost / Found report
                                    </option>

                                    ${matchOptions}

                                </select>

                                <button
                                    type="button"
                                    data-action="match"
                                    data-id="${reportId}"
                                    class="bg-purple-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-purple-400">
                                    Match Reports
                                </button>

                            </div>
                        `
                        : `
                            <p class="w-full text-gray-500 text-sm mt-2">
                                No other approved Lost / Found report available for matching.
                            </p>
                        `
                    }
                `;
            }

            // MATCHED REPORT
            else if (status === "matched") {

                if (reportTypeValue === "found") {

                    const handoverReceived =
                        report.handoverStatus === "received";

                    if (!handoverReceived) {

                        actionButtons = `
                            <span class="text-purple-400 text-sm font-semibold">
                                Match Verified
                            </span>

                            <p class="w-full text-yellow-400 text-sm mt-2">
                                Waiting for the Found item to be handed over to Admin.
                            </p>

                            <button
                                type="button"
                                data-action="handover"
                                data-id="${reportId}"
                                class="bg-yellow-400 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-300">
                                Mark Item Received
                            </button>
                        `;

                    } else {

                        actionButtons = `
                            <span class="text-green-400 text-sm font-semibold">
                                Item Received by Admin
                            </span>

                            <p class="w-full text-gray-300 text-sm mt-2">
                                The item has been received. It can now be handed over to the Lost item owner.
                            </p>

                            <button
                                type="button"
                                data-action="recovered"
                                data-id="${reportId}"
                                class="bg-blue-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-400">
                                Mark Recovered
                            </button>
                        `;
                    }

                } else {

                    actionButtons = `
                        <span class="text-purple-400 text-sm font-semibold">
                            Match Verified
                        </span>

                        <p class="w-full text-yellow-400 text-sm mt-2">
                            Waiting for Admin to receive and verify the Found item.
                        </p>

                        <p class="w-full text-gray-400 text-sm">
                            The Lost item owner should collect the item from Admin only after confirmation.
                        </p>
                    `;
                }
            }

            // REJECTED REPORT
            else if (status === "rejected") {

                actionButtons = `
                    <span class="text-red-400 text-sm font-semibold">
                        Report Rejected
                    </span>
                `;
            }

            // RECOVERED REPORT
            else if (status === "recovered") {

                actionButtons = `
                    <span class="text-blue-400 text-sm font-semibold">
                        Item Recovered Successfully
                    </span>
                `;
            }

            // ==================================================
            // REPORT CARD
            // ==================================================

            const card = document.createElement("div");

            card.className =
                "bg-[#090d1d] border border-gray-700 rounded-xl p-5";

            card.innerHTML = `
                <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">

                    <div>

                        <span class="text-xs text-gray-500">
                            Report ID: ${reportId}
                        </span>

                        <h3 class="text-xl font-bold mt-2">
                            ${itemName}
                        </h3>

                        <p class="text-gray-400 text-sm mt-1">
                            ${reportType} Item
                        </p>

                    </div>

                    <span class="px-4 py-2 rounded-lg text-xs font-bold uppercase ${getStatusStyle(status)}">
                        ${escapeHTML(status)}
                    </span>

                </div>

                ${imageHTML}

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">

                    <div>
                        <p class="text-gray-500">Category</p>
                        <p class="mt-1">${category}</p>
                    </div>

                    <div>
                        <p class="text-gray-500">Location</p>
                        <p class="mt-1">${location}</p>
                    </div>

                    <div>
                        <p class="text-gray-500">Report Date</p>
                        <p class="mt-1">${reportDate}</p>
                    </div>

                    <div>
                        <p class="text-gray-500">Reporter Name</p>
                        <p class="mt-1">${reporter}</p>
                    </div>

                    <div>
                        <p class="text-gray-500">Reporter Email</p>
                        <p class="mt-1 break-all">${email}</p>
                    </div>

                    <div>
                        <p class="text-gray-500">Reporter Phone</p>
                        <p class="mt-1">${phone}</p>
                    </div>

                </div>

                <div class="mt-5 border-t border-gray-700 pt-4">

                    <p class="text-gray-500 text-sm mb-2">
                        Description
                    </p>

                    <p class="text-gray-300 text-sm leading-6">
                        ${description}
                    </p>

                </div>

                <div class="flex flex-wrap gap-3 mt-5">

                    ${actionButtons}

                    <button
                        type="button"
                        data-action="delete"
                        data-id="${reportId}"
                        data-name="${escapeHTML(report.itemName || "this report")}"
                        class="bg-red-700 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-600">
                        Delete Report
                    </button>

                </div>
            `;

            reportsContainer.appendChild(card);
        });
    }

    // ==================================================
    // 12. UPDATE REPORT STATUS IN MONGODB
    // ==================================================

    async function updateReportStatus(reportId, newStatus) {

        if (!checkAdminAccess()) return;

        const allowedStatuses = [
            "pending",
            "approved",
            "rejected",
            "recovered"
        ];

        if (!allowedStatuses.includes(newStatus)) return;

        let confirmationMessage =
            "Are you sure you want to change report status to " +
            newStatus + "?";

        if (newStatus === "recovered") {
            confirmationMessage =
                "Has the item been handed over to its owner?\n\n" +
                "Only confirm after the complete handover.";
        }

        const confirmed = confirm(confirmationMessage);

        if (!confirmed) return;

        try {

            const data = await apiRequest(
                API_URL + "/" + reportId + "/status",
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            alert(data.message || "Report status updated successfully.");

            await loadReports();

        } catch (error) {

            console.error("Status Update Error:", error);
            alert(error.message);
        }
    }

    // ==================================================
    // 13. MATCH LOST AND FOUND REPORTS
    // ==================================================

    async function matchReports(reportId) {

        if (!checkAdminAccess()) return;

        const select = document.querySelector(
            `[data-match-select="${reportId}"]`
        );

        if (!select || !select.value) {
            alert("Please select another report first.");
            return;
        }

        const matchedReportId = select.value;

        const confirmed = confirm(
            "Are you sure you want to match these Lost and Found reports?"
        );

        if (!confirmed) return;

        try {

            const data = await apiRequest(
                API_URL + "/" + reportId + "/match",
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        matchedReportId: matchedReportId
                    })
                }
            );

            alert(
                (data.message || "Reports matched successfully.") +
                "\nNotifications sent to both report submitters."
            );

            await loadReports();

        } catch (error) {

            console.error("Matching Error:", error);
            alert(error.message);
        }
    }

    // ==================================================
    // 14. MARK FOUND ITEM AS RECEIVED BY ADMIN
    // ==================================================

    async function markItemReceived(reportId) {

        if (!checkAdminAccess()) return;

        const confirmed = confirm(
            "Have you physically received and verified this Found item?\n\n" +
            "Only click OK after the reporter has handed the item to Admin."
        );

        if (!confirmed) return;

        try {

            const data = await apiRequest(
                API_URL + "/" + reportId + "/handover",
                {
                    method: "PATCH",
                    body: JSON.stringify({})
                }
            );

            alert(
                data.message ||
                "Item received successfully. The Lost item owner can now be notified."
            );

            await loadReports();

        } catch (error) {

            console.error("Handover Error:", error);
            alert(error.message);
        }
    }

    // ==================================================
    // 15. DELETE REPORT FROM MONGODB
    // ADMIN CAN DELETE ANY REPORT
    // ==================================================

    async function deleteReport(reportId, itemName) {

        if (!checkAdminAccess()) return;

        const confirmed = confirm(
            "Are you sure you want to permanently delete '" +
            itemName +
            "'?\n\nThis action cannot be undone."
        );

        if (!confirmed) return;

        try {

            const data = await apiRequest(
                API_URL + "/" + reportId,
                {
                    method: "DELETE"
                }
            );

            alert(data.message || "Report deleted successfully.");

            await loadReports();

        } catch (error) {

            console.error("Delete Report Error:", error);
            alert(error.message);
        }
    }

    // ==================================================
    // 16. REPORT BUTTON EVENTS
    // ==================================================

    reportsContainer.addEventListener(
        "click",
        function (event) {

            const button =
                event.target.closest("button[data-action]");

            if (!button) return;

            const reportId = button.dataset.id;
            const action = button.dataset.action;

            if (action === "match") {

                matchReports(reportId);

            } else if (action === "handover") {

                markItemReceived(reportId);

            } else if (action === "delete") {

                deleteReport(
                    reportId,
                    button.dataset.name
                );

            } else {

                updateReportStatus(reportId, action);
            }
        }
    );

    // ==================================================
    // 17. SEARCH
    // ==================================================

    if (searchReports) {
        searchReports.addEventListener(
            "input",
            renderReports
        );
    }

    // ==================================================
    // 18. FILTER
    // ==================================================

    if (statusFilter) {

        if (!statusFilter.querySelector('option[value="matched"]')) {

            const matchedOption = document.createElement("option");

            matchedOption.value = "matched";
            matchedOption.textContent = "Matched";

            statusFilter.appendChild(matchedOption);
        }

        statusFilter.addEventListener(
            "change",
            renderReports
        );
    }

    // ==================================================
    // 19. REFRESH
    // ==================================================

    if (refreshButton) {
        refreshButton.addEventListener(
            "click",
            loadReports
        );
    }

    // ==================================================
    // 20. MOBILE MENU
    // ==================================================

    if (menuButton && navigation) {

        function updateMenu() {

            if (window.innerWidth >= 768) {

                navigation.classList.remove("hidden");

                menuButton.setAttribute(
                    "aria-expanded",
                    "true"
                );

            } else {

                navigation.classList.add("hidden");

                menuButton.setAttribute(
                    "aria-expanded",
                    "false"
                );
            }
        }

        updateMenu();

        menuButton.addEventListener(
            "click",
            function () {

                navigation.classList.toggle("hidden");

                const isOpen =
                    !navigation.classList.contains("hidden");

                menuButton.setAttribute(
                    "aria-expanded",
                    String(isOpen)
                );
            }
        );

        window.addEventListener("resize", updateMenu);
    }

    // ==================================================
    // 21. ADMIN LOGOUT
    // ==================================================

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            function () {

                if (!checkAdminAccess()) return;

                const confirmed = confirm(
                    "Are you sure you want to logout?"
                );

                if (!confirmed) return;

                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(CURRENT_USER_KEY);

                window.location.replace("Login.html");
            }
        );
    }

    // ==================================================
    // 22. INITIAL DASHBOARD LOAD
    // ==================================================

    loadReports();

    console.log(
        "FindIt Admin Dashboard Connected to MongoDB Successfully."
    );

    console.log(
        "Admin Matching and Item Handover Workflow Ready."
    );

});


/* ==================================================
   FINDIT - SMART MATCHES
   MONGODB API INTEGRATION
   ADMIN-ONLY ACCESS
   APPROVED REPORTS ONLY
   REPORTER PRIVACY PROTECTION
   ADMIN CONFIRM MATCH
================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ==================================================
    // 1. ELEMENTS
    // ==================================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const matchesContainer = document.getElementById("matchesContainer");
    const emptyMatches = document.getElementById("emptyMatches");
    const noMatchResults = document.getElementById("noMatchResults");
    const matchCount = document.getElementById("matchCount");

    const matchCategory = document.getElementById("matchCategory");
    const matchLocation = document.getElementById("matchLocation");
    const matchSearch = document.getElementById("matchSearch");

    const searchMatches = document.getElementById("searchMatches");
    const clearMatchFilters = document.getElementById("clearMatchFilters");

    // ==================================================
    // 2. API AND STORAGE
    // ==================================================

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api";
    const TOKEN_KEY = "finditToken";
    const USER_KEY = "finditCurrentUser";
    const ADMIN_EMAIL = "admin@findit.com";

    let allMatches = [];
    let currentUser = null;
    let currentRole = "guest";

    let isRefreshing = false;

    const confirmingMatches = new Set();

    // ==================================================
    // 3. CURRENT USER
    // ==================================================

    function getCurrentUser() {

        try {

            const savedUser = localStorage.getItem(USER_KEY);

            return savedUser ? JSON.parse(savedUser) : null;

        } catch (error) {

            console.error("Unable to read current user:", error);

            return null;
        }
    }

    function getToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

    // ==================================================
    // 4. ADMIN-ONLY ACCESS CONTROL
    // ==================================================

    function checkUserAccess() {

        currentUser = getCurrentUser();

        const token = getToken();

        const email = String(currentUser?.email || "")
            .trim()
            .toLowerCase();

        const role = String(currentUser?.role || "")
            .trim()
            .toLowerCase();

        const smartMatchesLink =
            document.getElementById("smartMatchesNavLink");

        if (
            token &&
            currentUser &&
            role === "admin" &&
            email === ADMIN_EMAIL
        ) {

            currentRole = "admin";

            if (smartMatchesLink) {
                smartMatchesLink.classList.remove("hidden");
            }

            document.querySelectorAll(".admin-only-content")
                .forEach(function (section) {
                    section.classList.remove("hidden");
                });

            return true;
        }

        currentRole =
            token && currentUser &&
            (role === "user" || role === "student")
                ? "user"
                : "guest";

        if (smartMatchesLink) {
            smartMatchesLink.classList.add("hidden");
        }

        document.querySelectorAll(".admin-only-content")
            .forEach(function (section) {
                section.classList.add("hidden");
            });

        return false;
    }

    // ==================================================
    // 5. API RESPONSE HELPERS
    // ==================================================

    function extractReports(data) {

        if (Array.isArray(data)) {
            return data;
        }

        if (data && Array.isArray(data.reports)) {
            return data.reports;
        }

        if (data && Array.isArray(data.data)) {
            return data.data;
        }

        return [];
    }

    function getReportId(report) {

        return String(
            report?._id ||
            report?.id ||
            ""
        );
    }

    // ==================================================
    // 6. FETCH REPORTS FROM MONGODB
    // ==================================================

    async function fetchReports(endpoint) {

        const token = getToken();

        if (!token) {
            throw new Error(
                "Login session expired. Please login again."
            );
        }

        const response = await fetch(
            `${API_URL}${endpoint}`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        let data = {};

        try {
            data = await response.json();
        } catch (error) {
            data = {};
        }

        if (!response.ok) {

            throw new Error(
                data.message ||
                data.error ||
                `Request failed (${response.status})`
            );
        }

        return extractReports(data);
    }

    // ==================================================
    // 7. HTML SECURITY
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
                    "'": "&#039;"
                }[character];

            }
        );
    }

    // ==================================================
    // 8. TEXT NORMALIZATION
    // ==================================================

    function normalize(value) {

        return String(value || "")
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function normalizeStatus(status) {

        return String(status || "")
            .trim()
            .toLowerCase();
    }

    function isApprovedReport(report) {

        return normalizeStatus(report.status) === "approved";
    }

    // ==================================================
    // 9. MATCH ACCESS
    // ==================================================

    function canViewMatch() {

        return currentRole === "admin";
    }

    // ==================================================
    // 10. ACCESS MESSAGE
    // ==================================================

    function showMessage(
        title,
        message,
        linkText = "Login to Find Matches"
    ) {

        if (!emptyMatches) return;

        const heading = emptyMatches.querySelector("h3");
        const description = emptyMatches.querySelector("p");
        const link = emptyMatches.querySelector("a");

        if (heading) {
            heading.textContent = title;
        }

        if (description) {
            description.textContent = message;
        }

        if (link) {
            link.href = "Login.html";
            link.textContent = linkText;
        }

        emptyMatches.classList.remove("hidden");

        if (matchesContainer) {
            matchesContainer.replaceChildren();
        }

        if (matchCount) {
            matchCount.textContent = "0 Matches";
        }

        if (noMatchResults) {
            noMatchResults.classList.add("hidden");
        }
    }

    // ==================================================
    // 11. MOBILE NAVIGATION
    // ==================================================

    function openMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.textContent = "✕";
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

    function setDesktopMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );
    }

    if (menuButton && navigation) {

        if (window.innerWidth >= 768) {
            setDesktopMenu();
        } else {
            closeMobileMenu();
        }

        menuButton.addEventListener("click", function () {

            const isOpen =
                menuButton.getAttribute("aria-expanded") === "true";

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

            const clickedInsideMenu =
                navigation.contains(event.target);

            const clickedButton =
                menuButton.contains(event.target);

            if (!clickedInsideMenu && !clickedButton) {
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
    // 12. TEXT SIMILARITY
    // ==================================================

    function calculateTextSimilarity(
        firstValue,
        secondValue
    ) {

        const first = normalize(firstValue);
        const second = normalize(secondValue);

        if (!first || !second) return 0;

        if (first === second) return 1;

        const firstWords = [...new Set(first.split(" "))];
        const secondWords = [...new Set(second.split(" "))];

        const commonWords = firstWords.filter(function (word) {

            return secondWords.includes(word);
        });

        const totalWords = new Set([
            ...firstWords,
            ...secondWords
        ]).size;

        return totalWords > 0
            ? commonWords.length / totalWords
            : 0;
    }

    // ==================================================
    // 13. DATE PARSER
    // ==================================================

    function parseReportDate(value) {

        if (!value) return null;

        const dateText = String(value).trim();

        const dateOnlyMatch = dateText.match(
            /^(\d{4})-(\d{2})-(\d{2})$/
        );

        if (dateOnlyMatch) {

            const year = Number(dateOnlyMatch[1]);
            const month = Number(dateOnlyMatch[2]) - 1;
            const day = Number(dateOnlyMatch[3]);

            const date = new Date(year, month, day);

            if (
                date.getFullYear() !== year ||
                date.getMonth() !== month ||
                date.getDate() !== day
            ) {
                return null;
            }

            return date;
        }

        const parsedDate = new Date(dateText);

        if (Number.isNaN(parsedDate.getTime())) {
            return null;
        }

        return parsedDate;
    }

    // ==================================================
    // 14. MATCH SCORE
    // ==================================================

    function calculateMatch(lostReport, foundReport) {

        let score = 0;

        const reasons = [];

        // ITEM NAME - 40 POINTS

        const nameSimilarity = calculateTextSimilarity(
            lostReport.itemName,
            foundReport.itemName
        );

        score += nameSimilarity * 40;

        if (nameSimilarity === 1) {

            reasons.push("Same item name");

        } else if (nameSimilarity >= 0.5) {

            reasons.push("Similar item name");
        }

        // CATEGORY - 20 POINTS

        const lostCategory = normalize(lostReport.category);
        const foundCategory = normalize(foundReport.category);

        if (
            lostCategory &&
            foundCategory &&
            lostCategory === foundCategory
        ) {

            score += 20;
            reasons.push("Same category");
        }

        // LOCATION - 20 POINTS

        const locationSimilarity = calculateTextSimilarity(
            lostReport.location,
            foundReport.location
        );

        score += locationSimilarity * 20;

        if (locationSimilarity === 1) {

            reasons.push("Same location");

        } else if (locationSimilarity >= 0.5) {

            reasons.push("Similar location");
        }

        // DESCRIPTION - 15 POINTS

        const descriptionSimilarity = calculateTextSimilarity(
            lostReport.description,
            foundReport.description
        );

        score += descriptionSimilarity * 15;

        if (descriptionSimilarity >= 0.3) {
            reasons.push("Similar description");
        }

        // DATE - 5 POINTS

        const lostDate = parseReportDate(lostReport.date);
        const foundDate = parseReportDate(foundReport.date);

        if (lostDate && foundDate) {

            const difference = Math.abs(
                lostDate.getTime() - foundDate.getTime()
            );

            const daysDifference =
                difference / (1000 * 60 * 60 * 24);

            if (daysDifference <= 1) {

                score += 5;
                reasons.push("Similar report date");

            } else if (daysDifference <= 7) {

                score += 2;
            }
        }

        return {
            score: Math.round(score),
            reasons: reasons,
            nameSimilarity: nameSimilarity
        };
    }

    // ==================================================
    // 15. GENERATE MATCHES
    // ==================================================

    function generateMatches(reports) {

        const approvedReports = reports.filter(function (report) {

            return (
                report &&
                typeof report === "object" &&
                isApprovedReport(report) &&
                !report.matchedReportId
            );
        });

        const lostReports = approvedReports.filter(function (report) {

            return normalize(report.reportType) === "lost";
        });

        const foundReports = approvedReports.filter(function (report) {

            return normalize(report.reportType) === "found";
        });

        const matches = [];

        lostReports.forEach(function (lostReport) {

            foundReports.forEach(function (foundReport) {

                const lostId = getReportId(lostReport);
                const foundId = getReportId(foundReport);

                if (!lostId || !foundId || lostId === foundId) {
                    return;
                }

                if (
                    normalizeStatus(lostReport.status) !== "approved" ||
                    normalizeStatus(foundReport.status) !== "approved"
                ) {
                    return;
                }

                const result = calculateMatch(
                    lostReport,
                    foundReport
                );

                if (
                    result.score >= 35 &&
                    result.nameSimilarity >= 0.25
                ) {

                    const match = {
                        lost: lostReport,
                        found: foundReport,
                        score: result.score,
                        reasons: result.reasons
                    };

                    if (canViewMatch()) {
                        matches.push(match);
                    }
                }
            });
        });

        matches.sort(function (first, second) {
            return second.score - first.score;
        });

        return matches;
    }

    // ==================================================
    // 16. FORMAT DATE
    // ==================================================

    function formatDate(value) {

        const date = parseReportDate(value);

        if (!date) {
            return "Not specified";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // ==================================================
    // 17. IMAGE VALIDATION
    // ==================================================

    function isSafeImageSource(image) {

        if (typeof image !== "string" || !image.trim()) {
            return false;
        }

        const value = image.trim();

        return (
            /^data:image\/[a-zA-Z0-9.+-]+;/i.test(value) ||
            /^https?:\/\//i.test(value) ||
            /^\.\//.test(value) ||
            /^\.\.\//.test(value) ||
            /^\/[^/]/.test(value) ||
            /^images\//i.test(value)
        );
    }

    function createImageHTML(report) {

        const image = report.image || "";

        const itemName = escapeHTML(
            report.itemName || "Item"
        );

        if (isSafeImageSource(image)) {

            return `
                <img
                    src="${escapeHTML(image)}"
                    alt="${itemName}"
                    loading="lazy"
                    class="w-full h-36 object-cover rounded-xl"
                >
            `;
        }

        return `
            <div class="h-36 rounded-xl bg-gray-800
                flex items-center justify-center text-gray-400">
                No Image
            </div>
        `;
    }

    // ==================================================
    // 18. MATCH CARD
    // ==================================================

    function createMatchCard(match) {

        const lost = match.lost;
        const found = match.found;

        const lostName = escapeHTML(
            lost.itemName || "Unknown Item"
        );

        const foundName = escapeHTML(
            found.itemName || "Unknown Item"
        );

        const reasonsHTML = match.reasons.length > 0

            ? match.reasons.map(function (reason) {

                return `
                    <span class="inline-block bg-yellow-400/10
                        text-yellow-400 text-xs px-3 py-1
                        rounded-full mr-1 mb-2">
                        ${escapeHTML(reason)}
                    </span>
                `;

            }).join("")

            : `
                <span class="text-gray-400 text-sm">
                    Similar item details
                </span>
            `;

        const card = document.createElement("article");

        card.className =
            "match-card bg-[#111a31] border border-gray-700 rounded-2xl p-5 shadow-lg";

        card.innerHTML = `

            <div class="flex items-center justify-between gap-3 mb-5">

                <h3 class="text-lg font-bold text-white">
                    Possible Match
                </h3>

                <span class="bg-green-500/20 text-green-400
                    px-3 py-1 rounded-full text-sm font-bold">
                    ${match.score}% Match
                </span>

            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div class="bg-gray-900/60 rounded-xl p-4">

                    <span class="text-red-400 text-xs font-bold">
                        LOST ITEM
                    </span>

                    <div class="mt-3">
                        ${createImageHTML(lost)}
                    </div>

                    <h4 class="text-white font-bold text-lg mt-3">
                        ${lostName}
                    </h4>

                    <p class="text-gray-400 text-sm mt-2">
                        Category:
                        ${escapeHTML(lost.category || "Other")}
                    </p>

                    <p class="text-gray-400 text-sm mt-1">
                        Location:
                        ${escapeHTML(lost.location || "Not specified")}
                    </p>

                    <p class="text-gray-400 text-sm mt-1">
                        Date:
                        ${formatDate(lost.date)}
                    </p>

                    <p class="text-gray-400 text-sm mt-1">
                        Reporter: Hidden for privacy
                    </p>

                </div>

                <div class="bg-gray-900/60 rounded-xl p-4">

                    <span class="text-green-400 text-xs font-bold">
                        FOUND ITEM
                    </span>

                    <div class="mt-3">
                        ${createImageHTML(found)}
                    </div>

                    <h4 class="text-white font-bold text-lg mt-3">
                        ${foundName}
                    </h4>

                    <p class="text-gray-400 text-sm mt-2">
                        Category:
                        ${escapeHTML(found.category || "Other")}
                    </p>

                    <p class="text-gray-400 text-sm mt-1">
                        Location:
                        ${escapeHTML(found.location || "Not specified")}
                    </p>

                    <p class="text-gray-400 text-sm mt-1">
                        Date:
                        ${formatDate(found.date)}
                    </p>

                    <p class="text-gray-400 text-sm mt-1">
                        Reporter: Hidden for privacy
                    </p>

                </div>

            </div>

            <div class="border-t border-gray-700 mt-5 pt-4">

                <h4 class="text-white font-semibold mb-3">
                    Matching Reasons
                </h4>

                <div>
                    ${reasonsHTML}
                </div>

                <p class="text-gray-400 text-xs mt-3">
                    This is an automatically suggested possible match,
                    not a confirmed match. Admin verification is required.
                </p>

                <div class="mt-5 flex justify-end">

                    <button
                        type="button"
                        class="confirm-match-btn bg-yellow-400 hover:bg-yellow-500
                        text-black font-bold px-5 py-3 rounded-lg
                        transition duration-200"
                        data-lost-id="${escapeHTML(getReportId(lost))}"
                        data-found-id="${escapeHTML(getReportId(found))}"
                    >
                        Confirm Match
                    </button>

                </div>

            </div>
        `;

        return card;
    }

    // ==================================================
    // 19. CONFIRM MATCH API
    // ==================================================

    async function confirmMatch(lostReportId, foundReportId, button) {

        if (!checkUserAccess()) {
            alert("Only the Administrator can confirm matches.");
            return;
        }

        if (!lostReportId || !foundReportId) {
            alert("Report IDs are missing. Please refresh the page.");
            return;
        }

        const matchKey = `${lostReportId}-${foundReportId}`;

        if (confirmingMatches.has(matchKey)) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to confirm this match?\n\n" +
            "Both reports will be marked as Matched and both students will be notified."
        );

        if (!confirmed) {
            return;
        }

        confirmingMatches.add(matchKey);

        const originalText = button.textContent;

        button.disabled = true;
        button.textContent = "Confirming...";
        button.classList.add("opacity-60", "cursor-not-allowed");

        try {

            const response = await fetch(
                `${API_URL}/reports/${encodeURIComponent(lostReportId)}/match`,
                {
                    method: "PATCH",

                    headers: {
                        "Authorization": `Bearer ${getToken()}`,
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        foundReportId: foundReportId
                    })
                }
            );

            let data = {};

            try {
                data = await response.json();
            } catch (error) {
                data = {};
            }

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    `Unable to confirm match (${response.status}).`
                );
            }

            alert(
                data.message ||
                "Match confirmed successfully. Both students will be notified."
            );

            await refreshMatches();

        } catch (error) {

            console.error("Confirm Match API Error:", error);

            alert(
                error.message ||
                "Something went wrong while confirming the match."
            );

            button.disabled = false;
            button.textContent = originalText;

            button.classList.remove(
                "opacity-60",
                "cursor-not-allowed"
            );

        } finally {

            confirmingMatches.delete(matchKey);
        }
    }

    // ==================================================
    // 20. CONFIRM MATCH BUTTON EVENT
    // ==================================================

    if (matchesContainer) {

        matchesContainer.addEventListener("click", function (event) {

            const button = event.target.closest(".confirm-match-btn");

            if (!button) return;

            const lostReportId = button.dataset.lostId;
            const foundReportId = button.dataset.foundId;

            confirmMatch(
                lostReportId,
                foundReportId,
                button
            );
        });
    }

    // ==================================================
    // 21. FILTER AND DISPLAY MATCHES
    // ==================================================

    function renderMatches() {

        if (!matchesContainer) return;

        const selectedCategory = normalize(
            matchCategory ? matchCategory.value : ""
        );

        const selectedLocation = normalize(
            matchLocation ? matchLocation.value : ""
        );

        const searchValue = normalize(
            matchSearch ? matchSearch.value : ""
        );

        const filteredMatches = allMatches.filter(function (match) {

            const lost = match.lost;
            const found = match.found;

            const categoryMatch =
                !selectedCategory ||
                normalize(lost.category) === selectedCategory ||
                normalize(found.category) === selectedCategory;

            const combinedLocation = normalize(
                (lost.location || "") + " " + (found.location || "")
            );

            const locationMatch =
                !selectedLocation ||
                combinedLocation.includes(selectedLocation);

            const searchableText = normalize([

                lost.itemName,
                found.itemName,
                lost.category,
                found.category,
                lost.location,
                found.location,
                lost.description,
                found.description

            ].join(" "));

            const searchMatch =
                !searchValue ||
                searchableText.includes(searchValue);

            return (
                categoryMatch &&
                locationMatch &&
                searchMatch
            );
        });

        matchesContainer.replaceChildren();

        filteredMatches.forEach(function (match) {

            matchesContainer.appendChild(
                createMatchCard(match)
            );
        });

        if (matchCount) {

            matchCount.textContent =
                filteredMatches.length +
                (filteredMatches.length === 1
                    ? " Match"
                    : " Matches");
        }

        if (emptyMatches) {

            emptyMatches.classList.toggle(
                "hidden",
                allMatches.length > 0
            );
        }

        if (noMatchResults) {

            noMatchResults.classList.toggle(
                "hidden",
                !(
                    allMatches.length > 0 &&
                    filteredMatches.length === 0
                )
            );
        }
    }

    // ==================================================
    // 22. REFRESH MATCHES FROM MONGODB
    // ==================================================

    async function refreshMatches() {

        if (isRefreshing) return;

        if (!checkUserAccess()) {

            allMatches = [];

            const isStudent = currentRole === "user";

            showMessage(
                isStudent
                    ? "Access Denied!"
                    : "Admin Login Required",

                isStudent
                    ? "Smart Matches is available only to the Administrator. Please contact the administration."
                    : "Please login with the Administrator account to access Smart Matches.",

                isStudent
                    ? "Back to Home"
                    : "Login as Admin"
            );

            const accessLink = emptyMatches
                ? emptyMatches.querySelector("a")
                : null;

            if (accessLink && isStudent) {
                accessLink.href = "index.html";
            }

            return;
        }

        isRefreshing = true;

        try {

            if (matchCount) {
                matchCount.textContent = "Loading Matches...";
            }

            // Admin receives approved unmatched reports.
            const approvedReports =
                await fetchReports("/reports/matches");

            allMatches = generateMatches(approvedReports);

            renderMatches();

            console.log("Current role:", currentRole);

            console.log(
                "Approved reports received:",
                approvedReports.length
            );

            console.log(
                "Accessible possible matches:",
                allMatches.length
            );

        } catch (error) {

            console.error("Smart Matches API Error:", error);

            allMatches = [];

            showMessage(
                "Unable to Load Matches",
                error.message ||
                "Please check your login and backend connection.",
                "Back to Login"
            );

        } finally {

            isRefreshing = false;
        }
    }

    // ==================================================
    // 23. SEARCH BUTTON
    // ==================================================

    if (searchMatches) {

        searchMatches.addEventListener("click", function () {
            renderMatches();
        });
    }

    // ==================================================
    // 24. FILTER EVENTS
    // ==================================================

    if (matchCategory) {
        matchCategory.addEventListener("change", renderMatches);
    }

    if (matchLocation) {
        matchLocation.addEventListener("input", renderMatches);
    }

    if (matchSearch) {
        matchSearch.addEventListener("input", renderMatches);
    }

    // ==================================================
    // 25. CLEAR FILTERS
    // ==================================================

    if (clearMatchFilters) {

        clearMatchFilters.addEventListener("click", function () {

            if (matchCategory) {
                matchCategory.value = "";
            }

            if (matchLocation) {
                matchLocation.value = "";
            }

            if (matchSearch) {
                matchSearch.value = "";
            }

            renderMatches();
        });
    }

    // ==================================================
    // 26. REFRESH AFTER SESSION CHANGES
    // ==================================================

    window.addEventListener("storage", function (event) {

        if (
            event.key === TOKEN_KEY ||
            event.key === USER_KEY ||
            event.key === null
        ) {
            refreshMatches();
        }
    });

    // ==================================================
    // 27. REFRESH WHEN RETURNING TO PAGE
    // ==================================================

    document.addEventListener(
        "visibilitychange",
        function () {

            if (!document.hidden) {
                refreshMatches();
            }
        }
    );

    // ==================================================
    // 28. INITIAL LOAD
    // ==================================================

    refreshMatches();

    console.log("FindIt Smart Matches Page Loaded!");
    console.log("MongoDB API Integration Ready!");
    console.log("Admin-Only Access Ready!");
    console.log("Reporter Privacy Protection Ready!");
    console.log("Admin Confirm Match Feature Ready!");

});

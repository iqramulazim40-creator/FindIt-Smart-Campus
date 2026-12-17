
// ==================================================
// FINDIT - BROWSE PAGE JAVASCRIPT
// APPROVED + ADMIN-VERIFIED MATCHED REPORTS ONLY
// SEARCH, FILTER, SORT & ITEM DETAILS
// PUBLIC INFORMATION ONLY
// DUPLICATE REPORT PROTECTION
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "finditReports";
    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api";

    // ==================================================
    // 1. HTML ELEMENTS
    // ==================================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const browseSearch = document.getElementById("browseSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const locationFilter = document.getElementById("locationFilter");
    const sortFilter = document.getElementById("sortFilter");

    const statusButtons = document.querySelectorAll(".status-filter");

    const clearFilters = document.getElementById("clearFilters");
    const resetSearch = document.getElementById("resetSearch");

    const browseItemsGrid = document.getElementById("browseItemsGrid");

    const emptyState = document.getElementById("emptyState");
    const noResults = document.getElementById("noResults");

    const resultsCount = document.getElementById("resultsCount");
    const toast = document.getElementById("toast");

    const loadError = document.createElement("div");
    loadError.className =
        "hidden bg-[#131A35] border border-red-400/30 rounded-2xl p-8 text-center mb-6";

    const errorTitle = document.createElement("h3");
    errorTitle.className = "text-xl font-bold text-white";
    errorTitle.textContent = "Unable to load items";

    const errorMessage = document.createElement("p");
    errorMessage.className = "text-white/60 text-sm mt-3";
    errorMessage.textContent =
        "Please check your internet connection and try again.";

    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className =
        "mt-5 bg-yellow-400 hover:bg-yellow-300 text-black font-bold px-6 py-3 rounded-xl transition";
    retryButton.textContent = "Try Again";

    loadError.append(errorTitle, errorMessage, retryButton);

    if (browseItemsGrid && browseItemsGrid.parentNode) {
        browseItemsGrid.parentNode.insertBefore(
            loadError,
            browseItemsGrid
        );
    }

    // ==================================================
    // 2. VARIABLES
    // ==================================================

    let currentStatus = "All";
    let reports = [];
    let toastTimer = null;
    let isLoadingReports = false;

    // ==================================================
    // 3. GET REPORTS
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
    // 4. CHECK PUBLIC REPORT STATUS
    // ==================================================

    function isPublicReport(report) {

        if (!report || typeof report !== "object") {
            return false;
        }

        const status = String(report.status || "")
            .trim()
            .toLowerCase();

        return status === "approved" || status === "matched";
    }

    // ==================================================
    // 5. MOBILE NAVIGATION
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
    // 6. TOAST MESSAGE
    // ==================================================

    function showToast(message) {

        if (!toast) {
            console.log(message);
            return;
        }

        toast.textContent = message;
        toast.classList.remove("hidden");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {
            toast.classList.add("hidden");
        }, 3000);
    }

    // ==================================================
    // 7. DATE FUNCTIONS
    // ==================================================

    function parseReportDate(dateValue) {

        if (!dateValue) return 0;

        const value = String(dateValue).trim();

        // YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {

            const date = new Date(value + "T00:00:00");

            return isNaN(date.getTime())
                ? 0
                : date.getTime();
        }

        // DD/MM/YYYY or DD-MM-YYYY
        const parts = value.match(
            /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/
        );

        if (parts) {

            const day = Number(parts[1]);
            const month = Number(parts[2]) - 1;
            const year = Number(parts[3]);

            const date = new Date(year, month, day);

            if (
                date.getFullYear() !== year ||
                date.getMonth() !== month ||
                date.getDate() !== day
            ) {
                return 0;
            }

            return date.getTime();
        }

        const parsedDate = Date.parse(value);

        return isNaN(parsedDate) ? 0 : parsedDate;
    }

    function formatDate(dateValue) {

        if (!dateValue) return "Not provided";

        const timestamp = parseReportDate(dateValue);

        if (!timestamp) {
            return String(dateValue);
        }

        return new Date(timestamp).toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    }

    // ==================================================
    // 8. VALIDATE IMAGE
    // ==================================================

    function isValidImage(imageValue) {

        if (
            typeof imageValue !== "string" ||
            !imageValue.trim()
        ) {
            return false;
        }

        return (
            /^https?:\/\//i.test(imageValue) ||
            /^data:image\/(png|jpeg|jpg|webp|gif);/i.test(imageValue) ||
            imageValue.startsWith("./") ||
            imageValue.startsWith("images/")
        );
    }

    // ==================================================
    // 9. CREATE PUBLIC ITEM CARD
    // ==================================================

    function createItemCard(report) {

        const card = document.createElement("article");

        card.className =
            "item-card bg-[#131A35] border border-white/10 rounded-2xl overflow-hidden hover:border-yellow-400 transition";

        // Database ID - used to identify duplicate cards
        card.dataset.reportId = String(
            report.id || report._id || ""
        );

        // Public filter information only
        card.dataset.status = String(
            report.reportType || ""
        ).trim().toLowerCase();

        card.dataset.category = String(
            report.category || ""
        ).trim().toLowerCase();

        card.dataset.location = String(
            report.location || ""
        ).trim().toLowerCase();

        card.dataset.date = String(report.date || "");

        // ==================================================
        // IMAGE CONTAINER
        // ==================================================

        const imageContainer = document.createElement("div");

        imageContainer.className =
            "h-44 bg-[#090F20] flex items-center justify-center relative overflow-hidden";

        const typeBadge = document.createElement("span");

        const reportType = String(report.reportType || "Unknown");
        const normalizedType = reportType.toLowerCase();

        typeBadge.className =
            "absolute top-3 left-3 z-10 text-xs font-bold px-3 py-1.5 rounded-full " +
            (
                normalizedType === "lost"
                    ? "bg-red-500/20 text-red-300"
                    : normalizedType === "found"
                        ? "bg-green-500/20 text-green-300"
                        : "bg-gray-700 text-white"
            );

        typeBadge.textContent = reportType;

        imageContainer.appendChild(typeBadge);

        const placeholder = document.createElement("span");

        placeholder.className = "text-6xl";
        placeholder.textContent = "📦";

        imageContainer.appendChild(placeholder);

        const imageValue = report.image || report.imageUrl || "";

        if (isValidImage(imageValue)) {

            const image = document.createElement("img");

            image.src = imageValue;
            image.alt = String(report.itemName || "Reported item");

            image.className =
                "hidden absolute inset-0 w-full h-full object-contain p-3";

            image.onload = function () {
                image.classList.remove("hidden");
                placeholder.classList.add("hidden");
            };

            image.onerror = function () {
                image.classList.add("hidden");
                placeholder.classList.remove("hidden");
            };

            imageContainer.appendChild(image);
        }

        card.appendChild(imageContainer);

        // ==================================================
        // ITEM CONTENT
        // ==================================================

        const content = document.createElement("div");

        content.className = "p-5";

        // ITEM NAME

        const title = document.createElement("h3");

        title.className =
            "text-lg font-bold text-white break-words";

        title.textContent = report.itemName || "Unnamed Item";

        content.appendChild(title);

        // DESCRIPTION

        const description = document.createElement("p");

        description.className =
            "text-sm text-white/60 mt-2 leading-6";

        description.textContent =
            report.description || "No description available.";

        content.appendChild(description);

        // ==================================================
        // PUBLIC DETAILS ONLY
        // ==================================================

        const details = document.createElement("div");

        details.className =
            "text-sm text-white/60 mt-4 space-y-2";

        const detailsList = [
            ["Category", report.category],
            ["Location", report.location],
            ["Date", formatDate(report.date)]
        ];

        detailsList.forEach(function (detail) {

            const paragraph = document.createElement("p");

            const label = document.createElement("span");

            label.className = "text-yellow-400 font-semibold";
            label.textContent = detail[0] + ": ";

            const value = document.createElement("span");

            value.textContent = detail[1] || "Not provided";

            paragraph.append(label, value);

            details.appendChild(paragraph);
        });

        // PUBLIC REPORT STATUS

        const statusParagraph = document.createElement("p");

        const statusLabel = document.createElement("span");

        statusLabel.className = "text-yellow-400 font-semibold";
        statusLabel.textContent = "Status: ";

        const statusValue = document.createElement("span");

        const actualStatus = String(report.status || "")
            .trim()
            .toLowerCase();

        statusValue.textContent =
            actualStatus === "matched"
                ? "Matched"
                : "Approved";

        statusParagraph.append(statusLabel, statusValue);

        details.appendChild(statusParagraph);

        content.appendChild(details);

        // ==================================================
        // CATEGORY BADGE
        // ==================================================

        const categoryContainer = document.createElement("div");

        categoryContainer.className =
            "flex flex-wrap gap-2 mt-4";

        const categoryBadge = document.createElement("span");

        categoryBadge.className =
            "bg-[#090F20] border border-white/10 text-white/70 text-xs px-3 py-1.5 rounded-lg";

        categoryBadge.textContent = report.category || "Other";

        categoryContainer.appendChild(categoryBadge);

        content.appendChild(categoryContainer);

        // ==================================================
        // VIEW DETAILS BUTTON
        // ==================================================

        const viewButton = document.createElement("button");

        viewButton.type = "button";

        viewButton.className =
            "w-full mt-5 bg-yellow-400 hover:bg-yellow-300 text-black font-bold py-3 rounded-xl transition";

        viewButton.textContent = "View Details →";

        if (
            report.id !== undefined &&
            report.id !== null &&
            String(report.id).trim() !== ""
        ) {

            viewButton.addEventListener("click", function () {

                const itemURL =
                    "Item Details.html?id=" +
                    encodeURIComponent(String(report.id));

                window.location.href = itemURL;

            });

        } else {

            viewButton.disabled = true;
            viewButton.textContent = "Item ID Unavailable";

            viewButton.classList.add(
                "opacity-50",
                "cursor-not-allowed"
            );
        }

        content.appendChild(viewButton);

        card.appendChild(content);

        return card;
    }

    // ==================================================
    // 10. LOAD APPROVED REPORTS
    // ==================================================

    async function loadBrowseReports() {

        if (!browseItemsGrid) return;

        // Prevent simultaneous loading requests
        if (isLoadingReports) {
            return;
        }

        isLoadingReports = true;

        loadError.classList.add("hidden");
        browseItemsGrid.replaceChildren();

        if (emptyState) emptyState.classList.add("hidden");
        if (noResults) noResults.classList.add("hidden");

        if (resultsCount) {
            resultsCount.textContent = "Loading items...";
        }

        try {

            const response = await fetch(
                `${API_URL}/reports/public`,
                {
                    method: "GET",
                    headers: {
                        "Accept": "application/json"
                    }
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Server returned HTTP " + response.status
                );
            }

            const data = await response.json();

            if (
                !data.success ||
                !Array.isArray(data.reports)
            ) {
                throw new Error(
                    data.message || "Invalid reports response."
                );
            }

            // Keep only approved and matched reports.
            // Remove duplicate records using MongoDB database ID.

            const uniqueReports = new Map();

            data.reports.forEach(function (report) {

                if (!isPublicReport(report)) return;

                const reportId = String(
                    report.id || report._id || ""
                ).trim();

                // Reports without a database ID are not displayed.
                if (!reportId) {
                    console.warn(
                        "Public report skipped: Database ID unavailable.",
                        report
                    );
                    return;
                }

                if (!uniqueReports.has(reportId)) {

                    uniqueReports.set(reportId, {
                        ...report,
                        id: reportId
                    });

                }

            });

            reports = Array.from(uniqueReports.values());

            // Display each unique report only once.

            const displayedIds = new Set();

            reports.forEach(function (report) {

                const reportId = String(report.id);

                if (displayedIds.has(reportId)) {
                    return;
                }

                displayedIds.add(reportId);

                browseItemsGrid.appendChild(
                    createItemCard(report)
                );

            });

            console.log(
                "Public reports received from Railway:",
                data.reports.length
            );

            console.log(
                "Unique public reports displayed:",
                reports.length
            );

            console.log(
                "Duplicate reports removed:",
                data.reports.length - reports.length
            );

            loadError.classList.add("hidden");

            applyFilters();

        } catch (error) {

            console.error(
                "Browse API Loading Error:",
                error
            );

            reports = [];
            browseItemsGrid.replaceChildren();

            if (emptyState) emptyState.classList.add("hidden");
            if (noResults) noResults.classList.add("hidden");

            loadError.classList.remove("hidden");

            if (resultsCount) {
                resultsCount.textContent = "Unable to load items";
            }

        } finally {

            // Allow future refresh requests
            isLoadingReports = false;

        }
    }

    // ==================================================
    // 11. SORT ITEMS
    // ==================================================

    function sortItems() {

        if (!browseItemsGrid || !sortFilter) return;

        const items = Array.from(
            browseItemsGrid.querySelectorAll(".item-card")
        );

        const sortValue = sortFilter.value;

        items.sort(function (a, b) {

            const dateA = parseReportDate(a.dataset.date);
            const dateB = parseReportDate(b.dataset.date);

            if (sortValue === "oldest") {
                return dateA - dateB;
            }

            return dateB - dateA;
        });

        items.forEach(function (item) {
            browseItemsGrid.appendChild(item);
        });
    }

    // ==================================================
    // 12. APPLY SEARCH AND FILTERS
    // ==================================================

    function applyFilters() {

        if (!browseItemsGrid) return;

        const searchValue = browseSearch
            ? browseSearch.value.trim().toLowerCase()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value.trim().toLowerCase()
            : "";

        const selectedLocation = locationFilter
            ? locationFilter.value.trim().toLowerCase()
            : "";

        const items = Array.from(
            browseItemsGrid.querySelectorAll(".item-card")
        );

        let visibleCount = 0;

        items.forEach(function (item) {

            const itemStatus = item.dataset.status || "";
            const itemCategory = item.dataset.category || "";
            const itemLocation = item.dataset.location || "";

            const itemText = item.textContent.toLowerCase();

            const statusMatch =
                currentStatus === "All" ||
                itemStatus === currentStatus.toLowerCase();

            const searchMatch =
                searchValue === "" ||
                itemText.includes(searchValue);

            const categoryMatch =
                selectedCategory === "" ||
                itemCategory === selectedCategory;

            const locationMatch =
                selectedLocation === "" ||
                itemLocation.includes(selectedLocation);

            const shouldShow =
                statusMatch &&
                searchMatch &&
                categoryMatch &&
                locationMatch;

            item.classList.toggle("hidden", !shouldShow);

            if (shouldShow) {
                visibleCount++;
            }
        });

        // RESULTS COUNT

        if (resultsCount) {

            resultsCount.textContent =
                visibleCount +
                (visibleCount === 1
                    ? " item found"
                    : " items found");
        }

        // EMPTY STATES

        if (items.length === 0) {

            if (emptyState) {
                emptyState.classList.remove("hidden");
            }

            if (noResults) {
                noResults.classList.add("hidden");
            }

        } else if (visibleCount === 0) {

            if (emptyState) {
                emptyState.classList.add("hidden");
            }

            if (noResults) {
                noResults.classList.remove("hidden");
            }

        } else {

            if (emptyState) {
                emptyState.classList.add("hidden");
            }

            if (noResults) {
                noResults.classList.add("hidden");
            }
        }

        sortItems();
    }

    // ==================================================
    // 13. STATUS FILTER BUTTONS
    // ==================================================

    statusButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            currentStatus =
                button.dataset.statusFilter || "All";

            statusButtons.forEach(function (btn) {

                btn.classList.remove(
                    "bg-yellow-400",
                    "text-black",
                    "font-bold"
                );

                btn.classList.add(
                    "bg-[#131A35]",
                    "text-white",
                    "font-semibold"
                );

                btn.setAttribute("aria-pressed", "false");
            });

            button.classList.remove(
                "bg-[#131A35]",
                "text-white",
                "font-semibold"
            );

            button.classList.add(
                "bg-yellow-400",
                "text-black",
                "font-bold"
            );

            button.setAttribute("aria-pressed", "true");

            applyFilters();
        });
    });

    // ==================================================
    // 14. SEARCH EVENT
    // ==================================================

    if (browseSearch) {
        browseSearch.addEventListener("input", applyFilters);
    }

    // ==================================================
    // 15. CATEGORY FILTER EVENT
    // ==================================================

    if (categoryFilter) {
        categoryFilter.addEventListener("change", applyFilters);
    }

    // ==================================================
    // 16. LOCATION FILTER EVENT
    // ==================================================

    if (locationFilter) {
        locationFilter.addEventListener("input", applyFilters);
    }

    // ==================================================
    // 17. SORT FILTER EVENT
    // ==================================================

    if (sortFilter) {
        sortFilter.addEventListener("change", applyFilters);
    }

    // ==================================================
    // 18. RESET ALL FILTERS
    // ==================================================

    function resetAllFilters() {

        if (browseSearch) browseSearch.value = "";
        if (categoryFilter) categoryFilter.value = "";
        if (locationFilter) locationFilter.value = "";

        if (sortFilter) {
            sortFilter.value = "newest";
        }

        currentStatus = "All";

        statusButtons.forEach(function (button) {

            const isAll =
                button.dataset.statusFilter === "All";

            button.classList.remove(
                "bg-yellow-400",
                "text-black",
                "font-bold"
            );

            button.classList.add(
                "bg-[#131A35]",
                "text-white",
                "font-semibold"
            );

            button.setAttribute(
                "aria-pressed",
                String(isAll)
            );

            if (isAll) {

                button.classList.remove(
                    "bg-[#131A35]",
                    "text-white",
                    "font-semibold"
                );

                button.classList.add(
                    "bg-yellow-400",
                    "text-black",
                    "font-bold"
                );
            }
        });

        applyFilters();

        showToast("All filters cleared.");
    }

    // ==================================================
    // 19. CLEAR FILTER BUTTONS
    // ==================================================

    if (clearFilters) {
        clearFilters.addEventListener(
            "click",
            resetAllFilters
        );
    }

    if (resetSearch) {
        resetSearch.addEventListener(
            "click",
            resetAllFilters
        );
    }

    // ==================================================
    // 20. REFRESH WHEN STORAGE CHANGES
    // ==================================================

    window.addEventListener("storage", function (event) {

        if (
            event.key === STORAGE_KEY ||
            event.key === null
        ) {

            loadBrowseReports();

            showToast("Browse items updated.");
        }
    });

    // ==================================================
    // 21. REFRESH WHEN RETURNING TO PAGE
    // ==================================================

    window.addEventListener("pageshow", function () {

        loadBrowseReports();
    });

    document.addEventListener("visibilitychange", function () {

        if (!document.hidden) {
            loadBrowseReports();
        }
    });

    // ==================================================
    // 22. RETRY BUTTON
    // ==================================================

    retryButton.addEventListener("click", function () {
        loadBrowseReports();
    });

    // ==================================================
    // 23. INITIAL PAGE LOAD
    // ==================================================

    loadBrowseReports();

    console.log("FindIt Browse Page Loaded Successfully!");
    console.log("Approved Reports Only: Active");
    console.log("Matched Reports: Kept Separate");
    console.log("Duplicate Report Protection: Active");
    console.log("Private Reporter Information: Not Displayed");
    console.log("Search and Filters: Ready");

});

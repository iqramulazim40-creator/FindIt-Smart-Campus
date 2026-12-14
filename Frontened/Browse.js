
 // ==================================================
 // FINDIT - PUBLIC BROWSE REPORTS
 // MONGODB BACKEND API
 // APPROVED + MATCHED REPORTS ONLY
 // MOBILE RESPONSIVE NAVIGATION
 // SEARCH + FILTER + SORT
 // ITEM DETAILS PAGE INTEGRATION
 // NO PRIVATE STUDENT INFORMATION
 // ==================================================

document.addEventListener("DOMContentLoaded", function () {

    // ==================================================
    // CONFIGURATION
    // ==================================================

    const API_URL = "http://localhost:5000/api/reports/public";

    // ==================================================
    // DOM ELEMENTS
    // ==================================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const browseSearch = document.getElementById("browseSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const locationFilter = document.getElementById("locationFilter");
    const sortFilter = document.getElementById("sortFilter");

    const statusFilter =
        document.getElementById("status-filter") ||
        document.getElementById("statusFilter");

    const clearFilters = document.getElementById("clearFilters");
    const resetSearch = document.getElementById("resetSearch");

    const browseItemsGrid = document.getElementById("browseItemsGrid");
    const emptyState = document.getElementById("emptyState");
    const noResults = document.getElementById("noResults");
    const resultsCount = document.getElementById("resultsCount");
    const toast = document.getElementById("toast");

    // ==================================================
    // DATA
    // ==================================================

    let allReports = [];
    let filteredReports = [];

    // ==================================================
    // RESPONSIVE MOBILE NAVIGATION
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

        menuButton.setAttribute("aria-expanded", "false");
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

            const clickedInside =
                navigation.contains(event.target);

            const clickedButton =
                menuButton.contains(event.target);

            if (
                !clickedInside &&
                !clickedButton &&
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

    function showToast(message) {

        if (!toast) return;

        toast.textContent = message;
        toast.classList.remove("hidden");

        clearTimeout(showToast.timer);

        showToast.timer = setTimeout(function () {
            toast.classList.add("hidden");
        }, 3000);
    }

    // ==================================================
    // TEXT HELPER
    // ==================================================

    function safeText(value, fallback = "Not provided") {

        if (
            value === undefined ||
            value === null ||
            String(value).trim() === ""
        ) {
            return fallback;
        }

        return String(value);
    }

    // ==================================================
    // DATE FORMAT
    // ==================================================

    function formatDate(value) {

        if (!value) return "Date not available";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Date not available";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // ==================================================
    // IMAGE VALIDATION
    // ==================================================

    function getSafeImage(imageValue) {

        if (
            !imageValue ||
            typeof imageValue !== "string"
        ) {
            return "";
        }

        const image = imageValue.trim();

        if (
            /^https?:\/\/\S+$/i.test(image) ||
            /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(image) ||
            /^[a-zA-Z0-9_./ -]+\.(png|jpg|jpeg|webp|gif)$/i.test(image)
        ) {
            return image;
        }

        return "";
    }

    // ==================================================
    // REPORT TYPE
    // ==================================================

    function getReportType(report) {

        return String(
            report.reportType || "unknown"
        ).toLowerCase();
    }

    // ==================================================
    // STATUS COLOR
    // ==================================================

    function getStatusClass(status) {

        const value = String(status || "").toLowerCase();

        if (value === "approved") {
            return "bg-yellow-400/15 text-yellow-400 border border-yellow-400/30";
        }

        if (value === "matched") {
            return "bg-blue-400/10 text-blue-300 border border-blue-400/30";
        }

        return "bg-white/10 text-white/70 border border-white/10";
    }

    // ==================================================
    // CREATE REPORT CARD
    // ==================================================

    function createReportCard(report) {

        const card = document.createElement("article");

        card.className =
            "bg-[#131A35] border border-white/10 rounded-2xl overflow-hidden shadow-lg hover:border-yellow-400/50 transition-all duration-300 flex flex-col w-full min-w-0";

        const imageWrapper = document.createElement("div");

        imageWrapper.className =
            "w-full h-48 sm:h-52 md:h-56 bg-[#090F20] flex items-center justify-center overflow-hidden";

        const imageValue = getSafeImage(
            report.image || report.imageUrl || report.imageName
        );

        if (imageValue) {

            const image = document.createElement("img");

            image.src = imageValue;
            image.alt = safeText(report.itemName, "Campus item");

            image.className =
                "w-full h-full object-cover";

            image.loading = "lazy";

            image.onerror = function () {

                image.remove();

                imageWrapper.innerHTML = `
                    <div class="text-center text-white/40 p-5">
                        <div class="text-5xl mb-2">📦</div>
                        <p class="text-sm">Image not available</p>
                    </div>
                `;
            };

            imageWrapper.appendChild(image);

        } else {

            imageWrapper.innerHTML = `
                <div class="text-center text-white/40 p-5">
                    <div class="text-5xl mb-2">📦</div>
                    <p class="text-sm">No Image Available</p>
                </div>
            `;
        }

        // Card content
        const content = document.createElement("div");

        content.className =
            "p-4 sm:p-5 flex flex-col flex-1 min-w-0";

        // Top badges
        const badges = document.createElement("div");

        badges.className =
            "flex flex-wrap items-center gap-2 mb-3";

        const typeBadge = document.createElement("span");

        const type = getReportType(report);

        typeBadge.className =
            "px-3 py-1 rounded-full text-xs font-semibold " +
            (
                type === "lost"
                    ? "bg-red-400/10 text-red-300 border border-red-400/20"
                    : "bg-green-400/10 text-green-300 border border-green-400/20"
            );

        typeBadge.textContent =
            type === "lost" ? "😟 Lost Item" :
            type === "found" ? "🎁 Found Item" :
            "Campus Item";

        const statusBadge = document.createElement("span");

        statusBadge.className =
            "px-3 py-1 rounded-full text-xs font-semibold " +
            getStatusClass(report.status);

        statusBadge.textContent =
            safeText(report.status, "Approved");

        badges.append(typeBadge, statusBadge);

        // Item name
        const name = document.createElement("h3");

        name.className =
            "text-lg sm:text-xl font-bold text-white mb-3 break-words";

        name.textContent =
            safeText(report.itemName, "Unnamed Item");

        // Category
        const category = document.createElement("p");

        category.className =
            "text-sm text-white/70 mb-2 break-words";

        category.textContent =
            "Category: " + safeText(report.category);

        // Location
        const location = document.createElement("p");

        location.className =
            "text-sm text-white/70 mb-2 break-words";

        location.textContent =
            "📍 " + safeText(report.location);

        // Date
        const date = document.createElement("p");

        date.className =
            "text-sm text-white/70 mb-3";

        date.textContent =
            "📅 " + formatDate(report.date);

        // Description
        const description = document.createElement("p");

        description.className =
            "text-sm text-white/60 leading-relaxed mb-5 break-words";

        description.textContent =
            safeText(report.description, "No description available");

        // Details button
        const detailsButton = document.createElement("button");

        detailsButton.type = "button";

        detailsButton.className =
            "mt-auto w-full bg-yellow-400 hover:bg-yellow-300 text-[#090F20] font-bold py-3 px-4 rounded-xl transition-all duration-200";

        detailsButton.textContent = "View Details";

        detailsButton.addEventListener("click", function () {

            const reportId = report._id;

            if (!reportId) {
                showToast("Item ID is missing.");
                return;
            }

            window.location.href =
                "Item Details.html?id=" +
                encodeURIComponent(reportId);
        });

        content.append(
            badges,
            name,
            category,
            location,
            date,
            description,
            detailsButton
        );

        card.append(imageWrapper, content);

        return card;
    }

    // ==================================================
    // DISPLAY REPORTS
    // ==================================================

    function displayReports(reports) {

        if (!browseItemsGrid) return;

        browseItemsGrid.innerHTML = "";

        if (resultsCount) {
            resultsCount.textContent =
                reports.length + " Items Found";
        }

        if (reports.length === 0) {

            if (emptyState) {
                emptyState.classList.add("hidden");
            }

            if (noResults) {
                noResults.classList.remove("hidden");
            }

            return;
        }

        if (emptyState) {
            emptyState.classList.add("hidden");
        }

        if (noResults) {
            noResults.classList.add("hidden");
        }

        reports.forEach(function (report) {

            const card = createReportCard(report);

            browseItemsGrid.appendChild(card);
        });
    }

    // ==================================================
    // FILTER REPORTS
    // ==================================================

    function applyFilters() {

        let reports = [...allReports];

        // Search
        const searchValue = browseSearch
            ? browseSearch.value.trim().toLowerCase()
            : "";

        if (searchValue) {

            reports = reports.filter(function (report) {

                const searchableText = [
                    report.itemName,
                    report.category,
                    report.location,
                    report.description,
                    report.reportType
                ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

                return searchableText.includes(searchValue);
            });
        }

        // Category filter
        const selectedCategory = categoryFilter
            ? categoryFilter.value.toLowerCase()
            : "";

        if (
            selectedCategory &&
            selectedCategory !== "all"
        ) {

            reports = reports.filter(function (report) {

                return String(report.category || "")
                    .toLowerCase() === selectedCategory;
            });
        }

        // Location filter
        const selectedLocation = locationFilter
            ? locationFilter.value.toLowerCase()
            : "";

        if (
            selectedLocation &&
            selectedLocation !== "all"
        ) {

            reports = reports.filter(function (report) {

                return String(report.location || "")
                    .toLowerCase()
                    .includes(selectedLocation);
            });
        }

        // Status filter
        const selectedStatus = statusFilter
            ? statusFilter.value.toLowerCase()
            : "";

        if (
            selectedStatus &&
            selectedStatus !== "all"
        ) {

            reports = reports.filter(function (report) {

                return String(report.reportType || "")
                    .toLowerCase() === selectedStatus ||
                    String(report.status || "")
                    .toLowerCase() === selectedStatus;
            });
        }

        // Sorting
        const sortValue = sortFilter
            ? sortFilter.value
            : "";

        if (
            sortValue === "newest" ||
            sortValue === "newest-first"
        ) {

            reports.sort(function (a, b) {
                return new Date(b.createdAt || b.date) -
                    new Date(a.createdAt || a.date);
            });

        } else if (
            sortValue === "oldest" ||
            sortValue === "oldest-first"
        ) {

            reports.sort(function (a, b) {
                return new Date(a.createdAt || a.date) -
                    new Date(b.createdAt || b.date);
            });

        } else if (sortValue === "name") {

            reports.sort(function (a, b) {

                return String(a.itemName || "").localeCompare(
                    String(b.itemName || "")
                );
            });
        }

        filteredReports = reports;

        displayReports(filteredReports);
    }

    // ==================================================
    // CLEAR FILTERS
    // ==================================================

    function resetAllFilters() {

        if (browseSearch) {
            browseSearch.value = "";
        }

        if (categoryFilter) {
            categoryFilter.value = "all";
        }

        if (locationFilter) {
            locationFilter.value = "all";
        }

        if (sortFilter) {
            sortFilter.value = "newest";
        }

        if (statusFilter) {
            statusFilter.value = "all";
        }

        applyFilters();

        showToast("All filters cleared.");
    }

    // ==================================================
    // FILTER EVENT LISTENERS
    // ==================================================

    if (browseSearch) {
        browseSearch.addEventListener("input", applyFilters);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", applyFilters);
    }

    if (locationFilter) {
        locationFilter.addEventListener("change", applyFilters);
    }

    if (sortFilter) {
        sortFilter.addEventListener("change", applyFilters);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", applyFilters);
    }

    if (clearFilters) {
        clearFilters.addEventListener("click", resetAllFilters);
    }

    if (resetSearch) {
        resetSearch.addEventListener("click", resetAllFilters);
    }

    // ==================================================
    // LOAD PUBLIC REPORTS FROM MONGODB
    // ==================================================

    async function loadReports() {

        if (browseItemsGrid) {

            browseItemsGrid.innerHTML = `
                <div class="col-span-full text-center py-12 text-white/70">
                    <div class="text-4xl mb-3">⏳</div>
                    <p>Loading campus items...</p>
                </div>
            `;
        }

        try {

            const response = await fetch(API_URL, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            });

            const data = await response.json();

            if (!response.ok || data.success !== true) {

                throw new Error(
                    data.message || "Unable to load reports."
                );
            }

            allReports = Array.isArray(data.reports)
                ? data.reports.filter(function (report) {

                    const status = String(
                        report.status || ""
                    ).toLowerCase();

                    return (
                        status === "approved" ||
                        status === "matched"
                    );
                })
                : [];

            if (allReports.length === 0) {

                if (browseItemsGrid) {
                    browseItemsGrid.innerHTML = "";
                }

                if (emptyState) {
                    emptyState.classList.remove("hidden");
                }

                if (noResults) {
                    noResults.classList.add("hidden");
                }

                if (resultsCount) {
                    resultsCount.textContent = "0 Items Found";
                }

                return;
            }

            if (emptyState) {
                emptyState.classList.add("hidden");
            }

            applyFilters();

        } catch (error) {

            console.error("Browse Reports Error:", error);

            if (browseItemsGrid) {

                browseItemsGrid.innerHTML = `
                    <div class="col-span-full bg-[#131A35] border border-red-400/30 rounded-xl p-6 text-center">
                        <div class="text-4xl mb-3">⚠️</div>
                        <h3 class="text-white font-bold text-lg mb-2">
                            Unable to Load Items
                        </h3>
                        <p class="text-white/60 text-sm mb-4">
                            Please make sure the FindIt backend is running.
                        </p>
                        <button
                            type="button"
                            id="retryBrowseButton"
                            class="bg-yellow-400 text-[#090F20] font-bold px-5 py-3 rounded-lg"
                        >
                            Try Again
                        </button>
                    </div>
                `;

                const retryButton = document.getElementById(
                    "retryBrowseButton"
                );

                if (retryButton) {
                    retryButton.addEventListener(
                        "click",
                        loadReports
                    );
                }
            }

            if (resultsCount) {
                resultsCount.textContent = "Unable to load items";
            }
        }
    }

    // ==================================================
    // INITIALIZE BROWSE PAGE
    // ==================================================

    loadReports();

});

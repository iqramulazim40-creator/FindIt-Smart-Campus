
// ==================================================
// FINDIT - HOME PAGE JAVASCRIPT
// MOBILE RESPONSIVE NAVIGATION
// PUBLIC REPORTS + STATISTICS
// LATEST FOUND ITEMS
// SEARCH + LOST / FOUND BUTTONS
// NAVY + YELLOW THEME
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    // ==================================================
    // CONFIGURATION
    // ==================================================

    const API_URL = "http://localhost:5000/api/reports/public";

    const USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";
    const ADMIN_EMAIL = "admin@findit.com";

    // ==================================================
    // HTML ELEMENTS
    // ==================================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    const lostButton = document.getElementById("lostButton");
    const foundButton = document.getElementById("foundButton");

    const latestItemsGrid = document.getElementById("latestItemsGrid");
    const emptyItems = document.getElementById("emptyItems");

    // ==================================================
    // 1. MOBILE RESPONSIVE NAVIGATION
    // ==================================================

    function openMobileMenu() {

        if (!menuButton || !navigation) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.textContent = "✕";

        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Close navigation menu");
    }

    function closeMobileMenu() {

        if (!menuButton || !navigation) return;

        navigation.classList.add("hidden");
        navigation.classList.remove("flex");

        menuButton.textContent = "☰";

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
    }

    function setDesktopMenu() {

        if (!menuButton || !navigation) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.textContent = "☰";

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");
    }

    if (menuButton && navigation) {

        if (window.innerWidth < 768) {
            closeMobileMenu();
        } else {
            setDesktopMenu();
        }

        // MENU BUTTON CLICK

        menuButton.addEventListener("click", function () {

            const isClosed =
                navigation.classList.contains("hidden");

            if (isClosed) {
                openMobileMenu();
            } else {
                closeMobileMenu();
            }
        });

        // CLOSE MENU AFTER CLICKING NAVIGATION LINK

        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                if (window.innerWidth < 768) {
                    closeMobileMenu();
                }
            });
        });

        // CLOSE MENU WHEN CLICKING OUTSIDE

        document.addEventListener("click", function (event) {

            if (window.innerWidth >= 768) return;

            const clickedNavigation =
                navigation.contains(event.target);

            const clickedButton =
                menuButton.contains(event.target);

            if (
                !clickedNavigation &&
                !clickedButton &&
                !navigation.classList.contains("hidden")
            ) {
                closeMobileMenu();
            }
        });

        // ESCAPE KEY

        document.addEventListener("keydown", function (event) {

            if (
                event.key === "Escape" &&
                window.innerWidth < 768
            ) {
                closeMobileMenu();
            }
        });

        // RESPONSIVE WINDOW RESIZE

        window.addEventListener("resize", function () {

            if (window.innerWidth >= 768) {
                setDesktopMenu();
            } else {
                closeMobileMenu();
            }
        });
    }

    // ==================================================
    // 2. GET CURRENT USER
    // ==================================================

    function getCurrentUser() {

        try {

            const user = JSON.parse(
                localStorage.getItem(USER_KEY) || "null"
            );

            const token = localStorage.getItem(TOKEN_KEY);

            if (!user || !user.email || !token) {
                return null;
            }

            const email = String(user.email)
                .trim()
                .toLowerCase();

            const role = String(user.role || "")
                .trim()
                .toLowerCase();

            if (
                role === "admin" &&
                email === ADMIN_EMAIL
            ) {
                return {
                    ...user,
                    role: "admin"
                };
            }

            if (
                ["user", "student"].includes(role) &&
                email !== ADMIN_EMAIL
            ) {
                return {
                    ...user,
                    role: "user"
                };
            }

            return null;

        } catch (error) {

            console.error("User Error:", error);

            return null;
        }
    }

    // ==================================================
    // 3. FORMAT DATE
    // ==================================================

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Date not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date not available";
        }

        return date.toLocaleDateString();
    }

    // ==================================================
    // 4. UPDATE HOME STATISTICS
    // PUBLIC APPROVED + MATCHED REPORTS
    // ==================================================

    function updateStatistics(reports) {

        const lostCount = reports.filter(report => {

            return String(report.reportType || "")
                .toLowerCase() === "lost";

        }).length;

        const foundCount = reports.filter(report => {

            return String(report.reportType || "")
                .toLowerCase() === "found";

        }).length;

        const recoveredCount = reports.filter(report => {

            return String(report.status || "")
                .toLowerCase() === "recovered";

        }).length;

        const totalReports = reports.length;

        const recoveryRate = totalReports > 0
            ? Math.round(
                (recoveredCount / totalReports) * 100
            )
            : 0;

        const statistics = {
            lost: lostCount,
            found: foundCount,
            recovered: recoveredCount,
            rate: recoveryRate
        };

        Object.entries(statistics).forEach(([key, value]) => {

            const element = document.querySelector(
                `[data-stat="${key}"]`
            );

            if (element) {
                element.textContent = value;
            }
        });
    }

    // ==================================================
    // 5. EMPTY STATE
    // ==================================================

    function showEmptyMessage(message) {

        if (latestItemsGrid) {
            latestItemsGrid.innerHTML = "";
        }

        if (emptyItems) {

            emptyItems.classList.remove("hidden");

            emptyItems.innerHTML = "";

            const icon = document.createElement("div");

            icon.className = "text-5xl mb-4";
            icon.textContent = "📦";

            const heading = document.createElement("h3");

            heading.className =
                "text-xl font-bold text-white";

            heading.textContent = "No found items yet";

            const description = document.createElement("p");

            description.className =
                "text-white/60 text-sm mt-2";

            description.textContent = message;

            emptyItems.append(
                icon,
                heading,
                description
            );
        }
    }

    // ==================================================
    // 6. DISPLAY IMAGE
    // ==================================================

    function displayItemImage(report, imageContainer) {

        const imageValue =
            report.image ||
            report.imageUrl ||
            report.imageName;

        if (
            typeof imageValue === "string" &&
            (
                imageValue.startsWith("data:image/") ||
                imageValue.startsWith("https://") ||
                imageValue.startsWith("http://")
            )
        ) {

            const image = document.createElement("img");

            image.src = imageValue;

            image.alt =
                report.itemName || "Found item";

            image.className =
                "w-full h-full object-cover";

            image.loading = "lazy";

            image.onerror = function () {

                image.remove();

                imageContainer.innerHTML =
                    '<span class="text-white/50 text-sm">📦 No Image Available</span>';
            };

            imageContainer.appendChild(image);

        } else {

            imageContainer.innerHTML =
                '<span class="text-white/50 text-sm">📦 No Image Available</span>';
        }
    }

    // ==================================================
    // 7. CREATE LATEST FOUND ITEM CARD
    // RESPONSIVE NAVY + YELLOW THEME
    // ==================================================

    function createItemCard(report) {

        const card = document.createElement("div");

        card.className =
            "bg-[#131A35] rounded-2xl shadow-lg overflow-hidden border border-white/10 hover:border-yellow-400/50 transition-all flex flex-col min-w-0";

        // IMAGE

        const imageContainer = document.createElement("div");

        imageContainer.className =
            "w-full aspect-[4/3] sm:aspect-[5/4] bg-[#090F20] flex items-center justify-center overflow-hidden";

        displayItemImage(report, imageContainer);

        // CONTENT

        const content = document.createElement("div");

        content.className =
            "p-4 sm:p-5 flex flex-col flex-1 min-w-0";

        // ITEM NAME

        const itemName = document.createElement("h3");

        itemName.className =
            "text-lg font-bold text-white break-words";

        itemName.textContent =
            report.itemName || "Unnamed Item";

        // CATEGORY

        const category = document.createElement("p");

        category.className =
            "text-sm text-white/70 mt-2 break-words";

        category.textContent =
            "Category: " + (report.category || "Other");

        // LOCATION

        const location = document.createElement("p");

        location.className =
            "text-sm text-white/70 mt-2 break-words";

        location.textContent =
            "📍 Location: " +
            (report.location || "Not specified");

        // DATE

        const date = document.createElement("p");

        date.className =
            "text-sm text-white/70 mt-2";

        date.textContent =
            "📅 Date: " + formatDate(report.date);

        // STATUS

        const status = document.createElement("span");

        status.className =
            "inline-block mt-4 self-start px-3 py-1 rounded-full text-xs font-semibold bg-yellow-400/15 text-yellow-400 border border-yellow-400/30";

        status.textContent = "Found Item";

        // VIEW DETAILS BUTTON

        const detailsButton = document.createElement("a");

        detailsButton.href =
            "Item Details.html?id=" +
            encodeURIComponent(report._id || "");

        detailsButton.className =
            "inline-block mt-4 text-center bg-yellow-400 hover:bg-yellow-300 text-black font-bold px-4 py-2 rounded-xl transition";

        detailsButton.textContent = "View Details";

        // APPEND CONTENT

        content.append(
            itemName,
            category,
            location,
            date,
            status,
            detailsButton
        );

        card.append(
            imageContainer,
            content
        );

        return card;
    }

    // ==================================================
    // 8. LOAD LATEST FOUND ITEMS
    // ==================================================

    function displayLatestItems(reports) {

        if (!latestItemsGrid) return;

        const latestFoundItems = reports
            .filter(report => {

                const type = String(
                    report.reportType || ""
                ).toLowerCase();

                const status = String(
                    report.status || ""
                ).toLowerCase();

                return (
                    type === "found" &&
                    ["approved", "matched"].includes(status)
                );
            })
            .sort((a, b) => {

                return new Date(
                    b.createdAt || b.date || 0
                ) - new Date(
                    a.createdAt || a.date || 0
                );
            })
            .slice(0, 6);

        latestItemsGrid.innerHTML = "";

        if (latestFoundItems.length === 0) {

            showEmptyMessage(
                "Approved found items reported by users will appear here."
            );

            return;
        }

        if (emptyItems) {
            emptyItems.classList.add("hidden");
        }

        latestFoundItems.forEach(report => {

            latestItemsGrid.appendChild(
                createItemCard(report)
            );
        });
    }

    // ==================================================
    // 9. LOAD PUBLIC REPORTS FROM BACKEND
    // NO LOGIN REQUIRED
    // ==================================================

    async function loadHomeData() {

        try {

            const response = await fetch(API_URL, {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {

                throw new Error(
                    "Unable to load public reports. Status: " +
                    response.status
                );
            }

            const result = await response.json();

            const reports = Array.isArray(result)
                ? result
                : Array.isArray(result.reports)
                    ? result.reports
                    : [];

            updateStatistics(reports);

            displayLatestItems(reports);

        } catch (error) {

            console.error("Home Page Error:", error);

            updateStatistics([]);

            showEmptyMessage(
                "Unable to load items. Please make sure the FindIt server is running."
            );
        }
    }

    // ==================================================
    // 10. SEARCH ITEMS
    // ==================================================

    if (searchForm) {

        searchForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const searchValue = searchInput
                ? searchInput.value.trim()
                : "";

            if (!searchValue) {

                window.location.href = "Browse.html";

                return;
            }

            window.location.href =
                "Browse.html?search=" +
                encodeURIComponent(searchValue);
        });
    }

    // ==================================================
    // 11. LOST ITEM BUTTON
    // ==================================================

    if (lostButton) {

        lostButton.addEventListener("click", function () {

            const currentUser = getCurrentUser();

            if (!currentUser) {

                alert(
                    "Please login first to report a lost item."
                );

                window.location.href = "Login.html";

                return;
            }

            if (currentUser.role !== "user") {

                alert(
                    "Only students can submit Lost or Found reports."
                );

                return;
            }

            window.location.href =
                "Report.html?type=Lost";
        });
    }

    // ==================================================
    // 12. FOUND ITEM BUTTON
    // ==================================================

    if (foundButton) {

        foundButton.addEventListener("click", function () {

            const currentUser = getCurrentUser();

            if (!currentUser) {

                alert(
                    "Please login first to report a found item."
                );

                window.location.href = "Login.html";

                return;
            }

            if (currentUser.role !== "user") {

                alert(
                    "Only students can submit Lost or Found reports."
                );

                return;
            }

            window.location.href =
                "Report.html?type=Found";
        });
    }

    // ==================================================
    // 13. INITIAL LOAD
    // ==================================================

    loadHomeData();

});

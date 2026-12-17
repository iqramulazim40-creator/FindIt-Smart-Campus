
 // ==================================================
 // FINDIT - ITEM DETAILS
 // SECURE LOGIN REQUIRED VERSION
 // RESPONSIVE MOBILE NAVIGATION
 // ORIGINAL FUNCTIONALITY PRESERVED
 // ==================================================

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/reports";

    const USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";
    const ADMIN_EMAIL = "admin@findit.com";

    // ==================================================
    // DOM ELEMENTS
    // ==================================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const loadingMessage = document.getElementById("loadingMessage");
    const errorMessage = document.getElementById("errorMessage");
    const errorText = document.getElementById("errorText");
    const itemDetails = document.getElementById("itemDetails");

    const itemImage = document.getElementById("itemImage");
    const imagePlaceholder = document.getElementById("imagePlaceholder");

    const itemType = document.getElementById("itemType");
    const itemStatus = document.getElementById("itemStatus");
    const itemName = document.getElementById("itemName");
    const itemCategory = document.getElementById("itemCategory");
    const itemDate = document.getElementById("itemDate");
    const itemLocation = document.getElementById("itemLocation");
    const itemReportStatus = document.getElementById("itemReportStatus");
    const itemReporter = document.getElementById("itemReporter");
    const itemDescription = document.getElementById("itemDescription");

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

        // Menu button click
        menuButton.addEventListener("click", function () {

            const isOpen =
                !navigation.classList.contains("hidden");

            if (isOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });

        // Close after navigation link click
        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                if (window.innerWidth < 768) {
                    closeMobileMenu();
                }
            });
        });

        // Close when clicking outside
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

        // Close with Escape
        document.addEventListener("keydown", function (event) {

            if (
                event.key === "Escape" &&
                window.innerWidth < 768
            ) {
                closeMobileMenu();
            }
        });

        // Responsive resize
        window.addEventListener("resize", function () {

            if (window.innerWidth >= 768) {
                setDesktopMenu();
            } else {
                closeMobileMenu();
            }
        });
    }

    // ==================================================
    // AUTHENTICATION HELPERS
    // ==================================================

    function getCurrentUser() {

        try {

            return JSON.parse(
                localStorage.getItem(USER_KEY) || "null"
            );

        } catch (error) {

            console.error("Unable to read current user:", error);
            return null;
        }
    }

    function getToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

    function isAdmin(user) {

        return Boolean(
            user &&
            String(user.role || "").trim().toLowerCase() === "admin" &&
            String(user.email || "").trim().toLowerCase() === ADMIN_EMAIL
        );
    }

    // ==================================================
    // ERROR MESSAGE
    // ==================================================

    function showError(message) {

        if (loadingMessage) {
            loadingMessage.classList.add("hidden");
        }

        if (itemDetails) {
            itemDetails.classList.add("hidden");
        }

        if (errorMessage) {
            errorMessage.classList.remove("hidden");
        }

        if (errorText) {
            errorText.textContent = message;
        }
    }

    // ==================================================
    // TEXT HELPER
    // ==================================================

    function setText(element, value, fallback = "Not provided") {

        if (!element) return;

        element.textContent =
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
                ? String(value)
                : fallback;
    }

    // ==================================================
    // DATE FORMAT
    // ==================================================

    function formatDate(dateValue) {

        if (!dateValue) return "Not provided";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not provided";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    }

    // ==================================================
    // STATUS FORMAT
    // ==================================================

    function normalizeStatus(status) {

        return String(status || "pending")
            .toLowerCase()
            .replace(/_/g, " ")
            .trim();
    }

    function capitalize(value) {

        const text = String(value || "");

        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    // ==================================================
    // MONGODB OBJECT ID VALIDATION
    // ==================================================

    function isValidObjectId(id) {

        return /^[a-fA-F0-9]{24}$/.test(String(id || ""));
    }

    // ==================================================
    // SMART MATCHES - ADMIN ONLY
    // ==================================================

    function setupAdminLinks(admin) {

        const links = [
            document.getElementById("smartMatchesNavLink"),
            document.getElementById("smartMatchesActionLink")
        ];

        links.forEach(function (link) {

            if (!link) return;

            link.classList.toggle("hidden", !admin);
        });
    }

    // ==================================================
    // DISPLAY ITEM IMAGE
    // ==================================================

    function displayImage(imageValue) {

        if (!itemImage || !imagePlaceholder) return;

        itemImage.classList.add("hidden");
        imagePlaceholder.classList.remove("hidden");

        itemImage.removeAttribute("src");

        if (!imageValue || typeof imageValue !== "string") {
            return;
        }

        const image = imageValue.trim();

        const allowedImage =
            /^https?:\/\/\S+$/i.test(image) ||
            /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(image) ||
            /^[a-zA-Z0-9_./ -]+\.(png|jpg|jpeg|webp|gif)$/i.test(image);

        if (!allowedImage) return;

        itemImage.onload = function () {

            itemImage.classList.remove("hidden");
            imagePlaceholder.classList.add("hidden");
        };

        itemImage.onerror = function () {

            itemImage.classList.add("hidden");
            imagePlaceholder.classList.remove("hidden");
        };

        itemImage.src = image;
    }

    // ==================================================
    // DISPLAY ITEM DETAILS
    // ==================================================

    function displayReport(report) {

        if (!report) {
            showError("Item details could not be found.");
            return;
        }

        if (loadingMessage) {
            loadingMessage.classList.add("hidden");
        }

        if (errorMessage) {
            errorMessage.classList.add("hidden");
        }

        if (itemDetails) {
            itemDetails.classList.remove("hidden");
        }

        setText(itemName, report.itemName);
        setText(itemCategory, report.category);
        setText(itemLocation, report.location);
        setText(itemDescription, report.description);
        setText(itemDate, formatDate(report.date));

        // Reporter information stays private.
        setText(itemReporter, "Private for safety");

        // Item type
        const type = capitalize(
            String(report.reportType || "Unknown").toLowerCase()
        );

        setText(itemType, type);

        // Report status
        const status = normalizeStatus(report.status);

        setText(itemReportStatus, capitalize(status));
        setText(itemStatus, capitalize(status));

        // Status badge colors - FindIt navy/yellow theme
        if (itemStatus) {

            itemStatus.className =
                "inline-block px-4 py-2 rounded-full text-sm font-semibold border";

            if (status === "approved") {

                itemStatus.classList.add(
                    "bg-yellow-400/15",
                    "text-yellow-400",
                    "border-yellow-400/30"
                );

            } else if (status === "matched") {

                itemStatus.classList.add(
                    "bg-yellow-400/15",
                    "text-yellow-300",
                    "border-yellow-400/30"
                );

            } else if (status === "recovered") {

                itemStatus.classList.add(
                    "bg-[#090F20]",
                    "text-yellow-400",
                    "border-yellow-400/30"
                );

            } else if (status === "pending") {

                itemStatus.classList.add(
                    "bg-yellow-400/10",
                    "text-yellow-300",
                    "border-yellow-400/30"
                );

            } else {

                itemStatus.classList.add(
                    "bg-[#090F20]",
                    "text-white/70",
                    "border-white/10"
                );
            }
        }

        // Item image
        displayImage(
            report.image ||
            report.imageUrl ||
            report.imageName
        );
    }

    // ==================================================
    // ADMIN RELATED REPORTS
    // ==================================================

    function displayRelatedReports(reports) {

        if (!Array.isArray(reports) || reports.length === 0) {
            return;
        }

        const oldSection = document.getElementById(
            "relatedReportsSection"
        );

        if (oldSection) {
            oldSection.remove();
        }

        const section = document.createElement("section");

        section.id = "relatedReportsSection";

        section.className =
            "mt-10 bg-[#131A35] text-white border border-white/10 rounded-2xl p-5 md:p-6";

        const heading = document.createElement("h2");

        heading.className =
            "text-2xl font-bold text-yellow-400 mb-5";

        heading.textContent = "Related Matched Reports";

        section.appendChild(heading);

        reports.forEach(function (report) {

            if (!report || !report._id) return;

            const card = document.createElement("div");

            card.className =
                "bg-[#090F20] border border-white/10 rounded-xl p-5 mb-4";

            const name = document.createElement("h3");
            name.className = "text-lg font-bold text-white mb-2";
            name.textContent = report.itemName || "Unknown Item";

            const category = document.createElement("p");
            category.className = "text-white/70 text-sm mb-2";
            category.textContent =
                "Category: " + (report.category || "Not provided");

            const location = document.createElement("p");
            location.className = "text-white/70 text-sm mb-2";
            location.textContent =
                "Location: " + (report.location || "Not provided");

            const date = document.createElement("p");
            date.className = "text-white/70 text-sm mb-2";
            date.textContent =
                "Date: " + formatDate(report.date);

            const status = document.createElement("p");
            status.className = "text-yellow-400 text-sm font-semibold";
            status.textContent =
                "Status: " + normalizeStatus(report.status);

            const description = document.createElement("p");
            description.className = "mt-3 text-white/60 text-sm";
            description.textContent =
                report.description || "No description available";

            const reporter = document.createElement("p");
            reporter.className = "mt-3 text-sm text-white/40";
            reporter.textContent = "Reporter: Private for safety";

            card.append(
                name,
                category,
                location,
                date,
                status,
                description,
                reporter
            );

            section.appendChild(card);
        });

        if (section.children.length > 1 && itemDetails) {
            itemDetails.insertAdjacentElement("afterend", section);
        }
    }

    // ==================================================
    // ADMIN MATCH PERCENTAGE
    // ==================================================

    function displayMatchPercentage(value, admin) {

        if (!admin || value === null || value === "") {
            return;
        }

        const percentage = Number(value);

        if (
            !Number.isFinite(percentage) ||
            percentage < 0 ||
            percentage > 100
        ) {
            return;
        }

        const oldBox = document.getElementById(
            "matchPercentageBox"
        );

        if (oldBox) {
            oldBox.remove();
        }

        const box = document.createElement("div");

        box.id = "matchPercentageBox";

        box.className =
            "mt-6 p-5 rounded-xl bg-[#131A35] text-white border border-yellow-400/30";

        const heading = document.createElement("h3");

        heading.className =
            "font-bold text-lg text-yellow-400";

        heading.textContent = "Possible Item Match";

        const valueText = document.createElement("p");

        valueText.className =
            "text-2xl font-bold mt-2 text-white";

        valueText.textContent = percentage + "% Match";

        box.append(heading, valueText);

        if (itemDetails) {
            itemDetails.insertAdjacentElement("afterend", box);
        }
    }

    // ==================================================
    // LOAD ITEM DETAILS
    // LOGIN REQUIRED
    // ==================================================

    async function loadReportDetails() {

        const currentUser = getCurrentUser();
        const token = getToken();

        const admin = isAdmin(currentUser);

        setupAdminLinks(admin);

        // Login required
        if (!currentUser || !token) {

            showError(
                "Please login first to view item details."
            );

            return;
        }

        // Validate account role
        const role = String(currentUser.role || "")
            .trim()
            .toLowerCase();

        if (!["admin", "user", "student"].includes(role)) {

            showError(
                "Your account does not have permission to view item details."
            );

            return;
        }

        // Read item ID from URL
        const params = new URLSearchParams(
            window.location.search
        );

        const reportId =
            params.get("id") ||
            params.get("itemId");

        const relatedIdsParam = params.get("relatedIds");
        const matchPercentage = params.get("matchPercentage");

        if (!reportId || !isValidObjectId(reportId)) {

            showError(
                "Invalid item ID. Please open a valid item."
            );

            return;
        }

        // Protected API endpoint
        let url =
            API_URL + "/" + encodeURIComponent(reportId);

        // Related reports are Admin-only
        if (admin && relatedIdsParam) {

            const relatedIds = relatedIdsParam
                .split(",")
                .map(id => id.trim())
                .filter(isValidObjectId);

            if (relatedIds.length > 0) {

                url += "?relatedIds=" + encodeURIComponent(
                    relatedIds.join(",")
                );
            }
        }

        try {

            const response = await fetch(url, {

                method: "GET",

                headers: {
                    "Authorization": "Bearer " + token,
                    "Content-Type": "application/json"
                }
            });

            const data = await response.json().catch(() => ({}));

            // Unauthorized
            if (response.status === 401) {

                showError(
                    "Your session has expired. Please login again."
                );

                return;
            }

            // Forbidden
            if (response.status === 403) {

                showError(
                    "Access denied. You are not allowed to view this report."
                );

                return;
            }

            // Not found
            if (response.status === 404) {

                showError(
                    "Item not found or it is not available."
                );

                return;
            }

            if (!response.ok || data.success === false) {

                showError(
                    data.message || "Unable to load item details."
                );

                return;
            }

            // Extract report from API response
            const report =
                data.report ||
                data.data?.report ||
                data.data ||
                data;

            if (!report || !report._id) {

                showError(
                    "Invalid report data received from server."
                );

                return;
            }

            // Display main report
            displayReport(report);

            // Admin-only information
            if (admin) {

                const relatedReports =
                    data.relatedReports ||
                    data.data?.relatedReports ||
                    [];

                displayRelatedReports(relatedReports);

                displayMatchPercentage(
                    matchPercentage,
                    admin
                );
            }

        } catch (error) {

            console.error(
                "Item Details Error:",
                error
            );

            showError(
                "Unable to connect to the server. Please make sure the backend is running."
            );
        }
    }

    // ==================================================
    // START
    // ==================================================

    loadReportDetails();

});

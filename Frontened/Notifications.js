
/* ==================================================
   FINDIT - NOTIFICATIONS JAVASCRIPT
   MONGODB + ADMIN + USER ROLE-BASED NOTIFICATIONS
   ITEM DETAILS INTEGRATION
================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // API & STORAGE SETTINGS
    // ==========================================

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/notifications";
    const USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";
    const ADMIN_EMAIL = "admin@findit.com";

    let currentFilter = "all";
    let allNotifications = [];


    // ==========================================
    // HTML ELEMENTS
    // ==========================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const totalNotifications =
        document.getElementById("totalNotifications");

    const unreadNotifications =
        document.getElementById("unreadNotifications");

    const readNotifications =
        document.getElementById("readNotifications");

    const notificationsContainer =
        document.getElementById("notificationsContainer");

    const emptyNotifications =
        document.getElementById("emptyNotifications");

    const noNotificationResults =
        document.getElementById("noNotificationResults");

    const markAllReadButton =
        document.getElementById("markAllRead");

    const clearAllButton =
        document.getElementById("clearAllNotifications");

    const showAllButton =
        document.getElementById("showAll");

    const showUnreadButton =
        document.getElementById("showUnread");

    const showReadButton =
        document.getElementById("showRead");


    // ==========================================
    // GET CURRENT USER
    // ==========================================

    function getCurrentUser() {

        try {
            return JSON.parse(
                localStorage.getItem(USER_KEY) || "null"
            );
        } catch (error) {
            console.error("User storage error:", error);
            return null;
        }
    }

    const currentUser = getCurrentUser();
    const token = localStorage.getItem(TOKEN_KEY);

    if (
        !currentUser ||
        !currentUser.email ||
        !currentUser.role ||
        !token
    ) {
        window.location.replace("Login.html");
        return;
    }

    const currentUserEmail =
        String(currentUser.email).trim().toLowerCase();

    const currentUserRole =
        String(currentUser.role).trim().toLowerCase();

    if (
        currentUserRole !== "admin" &&
        currentUserRole !== "user"
    ) {
        alert("Invalid account role.");
        window.location.replace("Login.html");
        return;
    }

    if (
        currentUserRole === "admin" &&
        currentUserEmail !== ADMIN_EMAIL
    ) {
        alert("Unauthorized admin account.");
        window.location.replace("Login.html");
        return;
    }


    // ==========================================
    // API REQUEST HELPER
    // ==========================================

    async function apiRequest(url, options = {}) {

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
            console.error("Invalid API response:", error);
        }

        if (!response.ok) {

            if (response.status === 401) {

                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(USER_KEY);

                alert(
                    "Your login session has expired. Please login again."
                );

                window.location.replace("Login.html");
            }

            throw new Error(
                data.message || "Something went wrong."
            );
        }

        return data;
    }


    // ==========================================
    // LOAD NOTIFICATIONS FROM MONGODB
    // ==========================================

    async function loadNotifications() {

        if (!notificationsContainer) return;

        notificationsContainer.innerHTML =
            '<p class="text-gray-400 text-center py-8">Loading notifications...</p>';

        try {

            const data = await apiRequest(API_URL);

            allNotifications = Array.isArray(data.notifications)
                ? data.notifications
                : [];

            renderNotifications();

        } catch (error) {

            console.error("Notification loading error:", error);

            notificationsContainer.innerHTML = "";

            const errorMessage = document.createElement("p");

            errorMessage.className =
                "text-red-400 text-center py-8";

            errorMessage.textContent =
                "Unable to load notifications: " + error.message;

            notificationsContainer.appendChild(errorMessage);
        }
    }


    // ==========================================
    // NOTIFICATION HELPERS
    // ==========================================

    function isNotificationRead(notification) {
        return notification.isRead === true;
    }


    function getNotificationDate(notification) {
        return notification.createdAt || "";
    }


    function getNotificationId(notification) {
        return notification._id;
    }


    // ==========================================
    // CREATE ITEM DETAILS LINK
    // SEND REPORT ID + RELATED REPORT IDS
    // + MATCH PERCENTAGE + NOTIFICATION TYPE
    // ==========================================

    function getNotificationLink(notification) {

        if (!notification.reportId) {
            return "";
        }

        const params = new URLSearchParams();

        params.set("id", String(notification.reportId));

        params.set(
            "type",
            notification.type || "general"
        );

        if (
            Array.isArray(notification.relatedReportIds) &&
            notification.relatedReportIds.length > 0
        ) {

            const relatedIds = notification.relatedReportIds
                .filter(Boolean)
                .map(id => String(id));

            if (relatedIds.length > 0) {
                params.set("relatedIds", relatedIds.join(","));
            }
        }

        if (
            notification.matchPercentage !== undefined &&
            notification.matchPercentage !== null
        ) {
            params.set(
                "matchPercentage",
                String(notification.matchPercentage)
            );
        }

        return "Item Details.html?" + params.toString();
    }


    // ==========================================
    // UPDATE STATISTICS
    // ==========================================

    function updateStatistics(notifications) {

        const total = notifications.length;

        const unread = notifications.filter(
            notification => !isNotificationRead(notification)
        ).length;

        const read = total - unread;

        if (totalNotifications) {
            totalNotifications.textContent = total;
        }

        if (unreadNotifications) {
            unreadNotifications.textContent = unread;
        }

        if (readNotifications) {
            readNotifications.textContent = read;
        }
    }


    // ==========================================
    // DATE FORMAT
    // ==========================================

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Date unavailable";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }


    // ==========================================
    // NOTIFICATION ICON
    // ==========================================

    function getNotificationIcon(type) {

        const icons = {
            match: "🎯",
            match_suggestion: "🎯",
            match_confirmed: "✅",
            handover: "📦",
            recovered: "🎉",
            status_update: "📋",
            new_report: "📩",
            general: "🔔"
        };

        return icons[type] || "🔔";
    }


    // ==========================================
    // NOTIFICATION BORDER COLOR
    // ==========================================

    function getNotificationColor(type) {

        const colors = {
            match: "border-yellow-400",
            match_suggestion: "border-yellow-400",
            match_confirmed: "border-green-400",
            handover: "border-blue-400",
            recovered: "border-green-400",
            status_update: "border-blue-400",
            new_report: "border-purple-400",
            general: "border-gray-500"
        };

        return colors[type] || "border-gray-500";
    }


    // ==========================================
    // RENDER NOTIFICATIONS
    // ==========================================

    function renderNotifications() {

        if (!notificationsContainer) return;

        updateStatistics(allNotifications);

        notificationsContainer.replaceChildren();

        if (emptyNotifications) {
            emptyNotifications.classList.add("hidden");
        }

        if (noNotificationResults) {
            noNotificationResults.classList.add("hidden");
        }


        // No notifications.
        if (allNotifications.length === 0) {

            if (emptyNotifications) {
                emptyNotifications.classList.remove("hidden");
            }

            return;
        }


        // Apply filters.
        let filteredNotifications = allNotifications;

        if (currentFilter === "unread") {

            filteredNotifications = allNotifications.filter(
                notification => !isNotificationRead(notification)
            );
        }

        if (currentFilter === "read") {

            filteredNotifications = allNotifications.filter(
                notification => isNotificationRead(notification)
            );
        }


        // No filter results.
        if (filteredNotifications.length === 0) {

            if (noNotificationResults) {
                noNotificationResults.classList.remove("hidden");
            }

            return;
        }


        // Create notification cards.
        filteredNotifications.forEach(function (notification) {

            const isRead = isNotificationRead(notification);

            const card = document.createElement("article");

            card.className =
                "bg-[#151c32] border border-gray-800 border-l-4 " +
                getNotificationColor(notification.type) +
                " rounded-2xl p-5 shadow-lg";


            const topRow = document.createElement("div");

            topRow.className =
                "flex flex-col sm:flex-row sm:items-start " +
                "sm:justify-between gap-4";


            // Left side.
            const leftSide = document.createElement("div");

            leftSide.className =
                "flex gap-4 flex-1 min-w-0";


            const icon = document.createElement("div");

            icon.className =
                "w-12 h-12 shrink-0 rounded-xl bg-gray-800 " +
                "flex items-center justify-center text-2xl";

            icon.textContent =
                getNotificationIcon(notification.type);


            const content = document.createElement("div");

            content.className = "flex-1 min-w-0";


            const title = document.createElement("h3");

            title.className = "font-bold text-lg text-white";

            title.textContent =
                notification.title || "Notification";


            const message = document.createElement("p");

            message.className =
                "text-gray-400 text-sm mt-2";

            message.textContent =
                notification.message || "";


            const date = document.createElement("p");

            date.className =
                "text-gray-500 text-xs mt-3";

            date.textContent =
                formatDate(getNotificationDate(notification));


            content.append(title, message, date);

            leftSide.append(icon, content);


            // Right side.
            const rightSide = document.createElement("div");

            rightSide.className =
                "flex flex-wrap items-center gap-3 sm:justify-end";


            // Read / Unread badge.
            const statusBadge = document.createElement("span");

            statusBadge.className = isRead

                ? "bg-gray-700 text-gray-300 text-xs font-bold px-3 py-1 rounded-full"

                : "bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full";

            statusBadge.textContent =
                isRead ? "Read" : "Unread";

            rightSide.appendChild(statusBadge);


            // Match percentage badge.
            if (
                notification.matchPercentage !== undefined &&
                notification.matchPercentage !== null
            ) {

                const matchBadge = document.createElement("span");

                matchBadge.className =
                    "bg-yellow-400/10 text-yellow-400 " +
                    "text-xs font-bold px-3 py-1 rounded-full";

                matchBadge.textContent =
                    notification.matchPercentage + "% Match";

                rightSide.appendChild(matchBadge);
            }


            // Mark as Read.
            if (!isRead) {

                const readButton = document.createElement("button");

                readButton.type = "button";

                readButton.className =
                    "text-yellow-400 hover:text-yellow-300 " +
                    "text-sm font-semibold";

                readButton.textContent = "Mark as Read";

                readButton.addEventListener("click", async function () {

                    await updateNotification(
                        getNotificationId(notification)
                    );
                });

                rightSide.appendChild(readButton);
            }


            // View Details.
            const link = getNotificationLink(notification);

            if (link) {

                const viewLink = document.createElement("a");

                viewLink.href = link;

                viewLink.className =
                    "text-blue-400 hover:text-blue-300 " +
                    "text-sm font-semibold";

                viewLink.textContent = "View Details";

                rightSide.appendChild(viewLink);
            }


            topRow.append(leftSide, rightSide);

            card.appendChild(topRow);

            notificationsContainer.appendChild(card);
        });
    }


    // ==========================================
    // MARK ONE NOTIFICATION AS READ
    // ==========================================

    async function updateNotification(notificationId) {

        if (!notificationId) return;

        try {

            await apiRequest(
                API_URL + "/" + notificationId + "/read",
                {
                    method: "PATCH"
                }
            );

            await loadNotifications();

        } catch (error) {

            console.error("Mark as read error:", error);

            alert(error.message);
        }
    }


    // ==========================================
    // MARK ALL AS READ
    // ==========================================

    if (markAllReadButton) {

        markAllReadButton.addEventListener("click", async function () {

            try {

                await apiRequest(
                    API_URL + "/read-all",
                    {
                        method: "PATCH"
                    }
                );

                await loadNotifications();

            } catch (error) {

                console.error("Mark all as read error:", error);

                alert(error.message);
            }
        });
    }


    // ==========================================
    // CLEAR ALL NOTIFICATIONS
    // ==========================================

    if (clearAllButton) {

        clearAllButton.addEventListener("click", async function () {

            if (allNotifications.length === 0) {
                return;
            }

            const confirmClear = confirm(
                "Are you sure you want to clear all your notifications?"
            );

            if (!confirmClear) return;

            try {

                await apiRequest(
                    API_URL,
                    {
                        method: "DELETE"
                    }
                );

                await loadNotifications();

            } catch (error) {

                console.error("Clear notifications error:", error);

                alert(error.message);
            }
        });
    }


    // ==========================================
    // FILTER BUTTONS
    // ==========================================

    function setActiveFilter(filter) {

        currentFilter = filter;

        const filterButtons = [
            showAllButton,
            showUnreadButton,
            showReadButton
        ];

        filterButtons.forEach(function (button) {

            if (!button) return;

            button.classList.remove(
                "bg-yellow-400",
                "text-black"
            );

            button.classList.add(
                "bg-gray-800",
                "text-white"
            );

            button.setAttribute("aria-pressed", "false");
        });


        let activeButton = showAllButton;

        if (filter === "unread") {
            activeButton = showUnreadButton;
        }

        if (filter === "read") {
            activeButton = showReadButton;
        }


        if (activeButton) {

            activeButton.classList.remove(
                "bg-gray-800",
                "text-white"
            );

            activeButton.classList.add(
                "bg-yellow-400",
                "text-black"
            );

            activeButton.setAttribute("aria-pressed", "true");
        }

        renderNotifications();
    }


    if (showAllButton) {

        showAllButton.addEventListener("click", function () {
            setActiveFilter("all");
        });
    }

    if (showUnreadButton) {

        showUnreadButton.addEventListener("click", function () {
            setActiveFilter("unread");
        });
    }

    if (showReadButton) {

        showReadButton.addEventListener("click", function () {
            setActiveFilter("read");
        });
    }


    // ==========================================
    // MOBILE NAVIGATION
    // ==========================================

    function openMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.setAttribute("aria-expanded", "true");
    }


    function closeMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.add("hidden");
        navigation.classList.remove("flex");

        menuButton.setAttribute("aria-expanded", "false");
    }


    function setDesktopMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");
        navigation.classList.add("flex");

        menuButton.setAttribute("aria-expanded", "true");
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


        window.addEventListener("resize", function () {

            if (window.innerWidth >= 768) {
                setDesktopMenu();
            } else {
                closeMobileMenu();
            }
        });
    }


    // ==========================================
    // REFRESH WHEN TAB BECOMES ACTIVE
    // ==========================================

    window.addEventListener("focus", function () {
        loadNotifications();
    });


    document.addEventListener("visibilitychange", function () {

        if (!document.hidden) {
            loadNotifications();
        }
    });


    // ==========================================
    // INITIALIZE
    // ==========================================

    loadNotifications();

    console.log("FindIt Notifications Loaded Successfully!");
    console.log("Current Role:", currentUserRole);
    console.log("MongoDB Notification API Connected!");
    console.log("Item Details Link Integration Ready!");

});

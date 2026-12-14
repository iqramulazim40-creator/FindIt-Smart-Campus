
// ==================================================
// FINDIT - REPORT PAGE JAVASCRIPT
// USER OWNERSHIP + ADMIN NOTIFICATIONS
// LOCAL STORAGE + IMAGE VALIDATION
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    // ================= ELEMENTS =================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    const reportForm = document.getElementById("reportForm");
    const formMessage = document.getElementById("formMessage");

    const itemImage = document.getElementById("itemImage");
    const imageName = document.getElementById("imageName");

    const studentName = document.getElementById("studentName");
    const studentEmail = document.getElementById("studentEmail");
    const studentPhone = document.getElementById("studentPhone");

    const loginNotice = document.getElementById("loginNotice");
    const submitButton = document.getElementById("submitReportButton");

    // ================= STORAGE KEYS =================

    const STORAGE_KEY = "finditReports";
    const USER_KEY = "finditCurrentUser";
    const NOTIFICATION_KEY = "finditNotifications";

    const ADMIN_EMAIL = "admin@findit.com";

    let currentUser = null;
    let isSubmitting = false;


    // ==================================================
    // GET CURRENT USER
    // ==================================================

    function getCurrentUser() {

        try {

            const savedUser = JSON.parse(
                localStorage.getItem(USER_KEY) || "null"
            );

            if (
                !savedUser ||
                !savedUser.email ||
                !savedUser.role
            ) {
                return null;
            }

            return savedUser;

        } catch (error) {

            console.error("Unable to read current user:", error);

            return null;

        }

    }


    currentUser = getCurrentUser();


    // ==================================================
    // PRE-FILL USER INFORMATION
    // ==================================================

    function fillUserInformation() {

        currentUser = getCurrentUser();

        if (currentUser) {

            if (studentName) {
                studentName.value = currentUser.name || "";
            }

            if (studentEmail) {
                studentEmail.value = currentUser.email || "";
                studentEmail.readOnly = true;
            }

            if (loginNotice) {
                loginNotice.classList.add("hidden");
            }

        } else {

            if (loginNotice) {
                loginNotice.classList.remove("hidden");
            }

        }

    }


    fillUserInformation();


    // ==================================================
    // MOBILE NAVIGATION
    // ==================================================

    function openMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.remove("hidden");

        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Close navigation menu");

    }


    function closeMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.add("hidden");

        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");

    }


    if (menuButton && navigation) {

        openMobileMenu();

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

                navigation.classList.remove("hidden");

                menuButton.setAttribute("aria-expanded", "true");
                menuButton.setAttribute("aria-label", "Close navigation menu");

            } else {

                closeMobileMenu();

            }

        });

    }


    // ==================================================
    // SHOW MESSAGE
    // ==================================================

    function showMessage(message, success) {

        if (!formMessage) return;

        formMessage.textContent = message;

        formMessage.classList.remove(
            "hidden",
            "bg-green-900",
            "text-green-200",
            "bg-red-900",
            "text-red-200"
        );

        if (success) {

            formMessage.classList.add(
                "bg-green-900",
                "text-green-200"
            );

        } else {

            formMessage.classList.add(
                "bg-red-900",
                "text-red-200"
            );

        }

    }


    // ==================================================
    // HIDE MESSAGE
    // ==================================================

    function hideMessage() {

        if (!formMessage) return;

        formMessage.classList.add("hidden");
        formMessage.textContent = "";

    }


    // ==================================================
    // REPORT TYPE FROM URL
    // ==================================================

    const urlParams = new URLSearchParams(window.location.search);
    const requestedType = urlParams.get("type");

    if (
        requestedType === "Lost" ||
        requestedType === "Found"
    ) {

        const selectedRadio = document.querySelector(
            'input[name="reportType"][value="' + requestedType + '"]'
        );

        if (selectedRadio) {
            selectedRadio.checked = true;
        }

    }


    // ==================================================
    // GET SAVED REPORTS
    // ==================================================

    function getReports() {

        try {

            const savedReports = localStorage.getItem(STORAGE_KEY);

            if (!savedReports) {
                return [];
            }

            const reports = JSON.parse(savedReports);

            if (!Array.isArray(reports)) {
                throw new Error("Invalid reports data.");
            }

            return reports;

        } catch (error) {

            console.error("Could not read saved reports:", error);

            throw new Error(
                "Saved reports could not be read. Please check browser storage."
            );

        }

    }


    // ==================================================
    // GET SAVED NOTIFICATIONS
    // ==================================================

    function getNotifications() {

        try {

            const savedNotifications =
                localStorage.getItem(NOTIFICATION_KEY);

            if (!savedNotifications) {
                return [];
            }

            const notifications = JSON.parse(savedNotifications);

            if (!Array.isArray(notifications)) {
                throw new Error("Invalid notifications data.");
            }

            return notifications;

        } catch (error) {

            console.error("Could not read notifications:", error);

            throw new Error(
                "Notification storage could not be read."
            );

        }

    }


    // ==================================================
    // CREATE ADMIN NOTIFICATION
    // ==================================================

    function createAdminNotification(report) {

        const notifications = getNotifications();

        const notification = {

            id: "NOTIF-" +
                Date.now() +
                "-" +
                Math.random().toString(36).slice(2, 7).toUpperCase(),

            recipientEmail: ADMIN_EMAIL,
            recipientRole: "admin",

            type: "new_report",

            title: "New Item Report Submitted",

            message:
                report.studentName +
                " submitted a new " +
                report.reportType.toLowerCase() +
                " item report: " +
                report.itemName,

            reportId: report.id,

            isRead: false,

            createdAt: new Date().toISOString()

        };


        notifications.unshift(notification);

        localStorage.setItem(
            NOTIFICATION_KEY,
            JSON.stringify(notifications)
        );


        return notification;

    }


    // ==================================================
    // IMAGE VALIDATION
    // ==================================================

    if (itemImage) {

        itemImage.addEventListener("change", function () {

            const file = itemImage.files[0];

            if (imageName) {
                imageName.textContent = "";
            }

            hideMessage();

            if (!file) return;

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp",
                "image/gif"
            ];

            if (!allowedTypes.includes(file.type)) {

                showMessage(
                    "Please select a JPG, PNG, WEBP, or GIF image.",
                    false
                );

                itemImage.value = "";

                return;

            }


            if (file.size > 5 * 1024 * 1024) {

                showMessage(
                    "Image size must be less than 5 MB.",
                    false
                );

                itemImage.value = "";

                return;

            }


            if (imageName) {

                imageName.textContent =
                    "Selected image: " + file.name;

            }

        });

    }


    // ==================================================
    // COMPRESS IMAGE
    // ==================================================

    function compressImage(file) {

        return new Promise(function (resolve, reject) {

            const reader = new FileReader();

            reader.onload = function () {

                const image = new Image();

                image.onload = function () {

                    const maxWidth = 900;
                    const maxHeight = 900;

                    let width = image.width;
                    let height = image.height;


                    if (!width || !height) {

                        reject(
                            new Error("Invalid image dimensions.")
                        );

                        return;

                    }


                    if (width > maxWidth || height > maxHeight) {

                        const ratio = Math.min(
                            maxWidth / width,
                            maxHeight / height
                        );

                        width = Math.round(width * ratio);
                        height = Math.round(height * ratio);

                    }


                    const canvas = document.createElement("canvas");

                    canvas.width = width;
                    canvas.height = height;

                    const context = canvas.getContext("2d");

                    if (!context) {

                        reject(
                            new Error("Image processing is unavailable.")
                        );

                        return;

                    }


                    context.drawImage(
                        image,
                        0,
                        0,
                        width,
                        height
                    );


                    try {

                        const compressedImage =
                            canvas.toDataURL("image/jpeg", 0.60);

                        resolve(compressedImage);

                    } catch (error) {

                        reject(error);

                    }

                };


                image.onerror = function () {

                    reject(
                        new Error("Image could not be processed.")
                    );

                };

                image.src = reader.result;

            };


            reader.onerror = function () {

                reject(
                    new Error("Image could not be read.")
                );

            };

            reader.readAsDataURL(file);

        });

    }


    // ==================================================
    // GENERATE REPORT ID
    // ==================================================

    function generateReportId() {

        return "FI-" +
            Date.now() +
            "-" +
            Math.random().toString(36).slice(2, 7).toUpperCase();

    }


    // ==================================================
    // FORM SUBMISSION
    // ==================================================

    if (reportForm) {

        reportForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            if (isSubmitting) return;

            hideMessage();


            // Refresh login session.
            currentUser = getCurrentUser();


            // Login is required.
            if (!currentUser) {

                showMessage(
                    "Please log in before submitting your report.",
                    false
                );

                if (loginNotice) {
                    loginNotice.classList.remove("hidden");
                }

                return;

            }


            // Validate selected report type.
            const selectedType = document.querySelector(
                'input[name="reportType"]:checked'
            );

            if (!selectedType) {

                showMessage(
                    "Please select Lost Item or Found Item.",
                    false
                );

                return;

            }


            // Validate contact information.
            const nameValue = studentName.value.trim();

            const emailValue =
                studentEmail.value.trim().toLowerCase();

            const phoneValue = studentPhone.value.trim();


            if (!nameValue || !emailValue || !phoneValue) {

                showMessage(
                    "Please complete all contact information fields.",
                    false
                );

                return;

            }


            if (
                emailValue !==
                currentUser.email.trim().toLowerCase()
            ) {

                showMessage(
                    "Your contact email must match your logged-in account.",
                    false
                );

                return;

            }


            const selectedImage = itemImage
                ? itemImage.files[0]
                : null;


            isSubmitting = true;

            if (submitButton) {

                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";

                submitButton.classList.add(
                    "opacity-60",
                    "cursor-not-allowed"
                );

            }


            try {

                let imageData = "";


                // Validate and compress selected image.
                if (selectedImage) {

                    const allowedTypes = [
                        "image/jpeg",
                        "image/png",
                        "image/webp",
                        "image/gif"
                    ];

                    if (!allowedTypes.includes(selectedImage.type)) {

                        throw new Error(
                            "Please select a valid JPG, PNG, WEBP, or GIF image."
                        );

                    }


                    if (selectedImage.size > 5 * 1024 * 1024) {

                        throw new Error(
                            "Image size must be less than 5 MB."
                        );

                    }


                    imageData = await compressImage(selectedImage);

                }


                // Check session again.
                currentUser = getCurrentUser();

                if (!currentUser) {

                    throw new Error(
                        "Your login session has expired. Please log in again."
                    );

                }


                // Read existing reports.
                const reports = getReports();


                // Identify report owner.
                const ownerId =
                    currentUser.id ||
                    currentUser.email.toLowerCase();


                // Create report.
                const report = {

                    id: generateReportId(),

                    reportType: selectedType.value,

                    itemName: document
                        .getElementById("itemName")
                        .value.trim(),

                    category: document
                        .getElementById("itemCategory")
                        .value,

                    date: document
                        .getElementById("itemDate")
                        .value,

                    location: document
                        .getElementById("itemLocation")
                        .value.trim(),

                    description: document
                        .getElementById("itemDescription")
                        .value.trim(),

                    studentName: nameValue,

                    email: currentUser.email.toLowerCase(),

                    userEmail: currentUser.email.toLowerCase(),

                    phone: phoneValue,

                    // Report ownership fields.
                    userId: ownerId,
                    ownerId: ownerId,
                    createdById: ownerId,
                    createdBy: currentUser.email.toLowerCase(),

                    imageName: selectedImage
                        ? selectedImage.name
                        : "",

                    image: imageData,

                    // Admin review is required.
                    status: "pending",

                    createdAt: new Date().toISOString(),

                    updatedAt: null

                };


                // Save report.
                reports.unshift(report);

                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(reports)
                );


                // Verify report was saved.
                const savedReports = getReports();

                const reportSaved = savedReports.some(
                    function (savedReport) {

                        return (
                            savedReport &&
                            savedReport.id === report.id
                        );

                    }
                );


                if (!reportSaved) {

                    throw new Error(
                        "Report could not be verified in browser storage."
                    );

                }


                // Create notification for Admin.
                let adminNotificationCreated = false;

                try {

                    createAdminNotification(report);

                    adminNotificationCreated = true;

                } catch (notificationError) {

                    console.error(
                        "Admin notification could not be created:",
                        notificationError
                    );

                }


                // Show success message.
                let successMessage =
                    "Your report has been submitted successfully! " +
                    "Your Report ID is " + report.id +
                    ". Your report is now pending admin approval.";

                if (!adminNotificationCreated) {

                    successMessage +=
                        " However, the admin notification could not be saved.";

                }


                showMessage(successMessage, true);


                // Reset form.
                reportForm.reset();

                fillUserInformation();


                if (imageName) {
                    imageName.textContent = "";
                }


                console.log("FindIt Report Saved:", report);

                console.log(
                    "Total Saved Reports:",
                    savedReports.length
                );

                console.log(
                    "Admin Notification Created:",
                    adminNotificationCreated
                );

            } catch (error) {

                console.error("Report submission error:", error);


                if (
                    error.name === "QuotaExceededError" ||
                    error.name === "NS_ERROR_DOM_QUOTA_REACHED"
                ) {

                    showMessage(
                        "Browser storage is full. Try submitting without an image or use a smaller image.",
                        false
                    );

                } else {

                    showMessage(
                        error.message ||
                        "Report could not be saved. Please try again.",
                        false
                    );

                }

            } finally {

                isSubmitting = false;

                if (submitButton) {

                    submitButton.disabled = false;

                    submitButton.textContent = "Submit Report";

                    submitButton.classList.remove(
                        "opacity-60",
                        "cursor-not-allowed"
                    );

                }

            }

        });


        // ==================================================
        // RESET FORM
        // ==================================================

        reportForm.addEventListener("reset", function () {

            setTimeout(function () {

                hideMessage();

                if (imageName) {
                    imageName.textContent = "";
                }

                fillUserInformation();

            }, 0);

        });

    }


    // ==================================================
    // PAGE LOADED
    // ==================================================

    console.log("FindIt Report Page Loaded Successfully!");
    console.log("User Authentication Connected!");
    console.log("Report Ownership Connected!");
    console.log("Admin Notification System Connected!");
    console.log("Image Validation Ready!");
    console.log("Local Storage Reports Connected!");

});

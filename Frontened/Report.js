
 // ==================================================
 // FINDIT - REPORT PAGE JAVASCRIPT
 // MONGODB BACKEND + USER OWNERSHIP
 // IMAGE VALIDATION + MOBILE NAVIGATION
 // STUDENT ONLY REPORT ACCESS
 // ADMIN ACCESS DENIED + REDIRECT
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
    const adminReportNotice = document.getElementById("adminReportNotice");

    const submitButton = document.getElementById("submitReportButton");

    const smartMatchesNavLink =
        document.getElementById("smartMatchesNavLink");

    // ================= CONFIGURATION =================

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/reports";

    const USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";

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

    // ==================================================
    // GET LOGIN TOKEN
    // ==================================================

    function getToken() {

        return localStorage.getItem(TOKEN_KEY);

    }

    // ==================================================
    // ROLE CHECKING
    // ==================================================

    function isAdmin(user) {

        if (!user) return false;

        const role = String(user.role || "")
            .trim()
            .toLowerCase();

        const email = String(user.email || "")
            .trim()
            .toLowerCase();

        return (
            role === "admin" ||
            email === "admin@findit.com"
        );
    }

    function isStudent(user) {

        if (!user || isAdmin(user)) {
            return false;
        }

        const role = String(user.role || "")
            .trim()
            .toLowerCase();

        return (
            role === "user" ||
            role === "student"
        );
    }

    // ==================================================
    // ADMIN ACCESS DENIED - STUDENT ONLY PAGE
    // ==================================================

    currentUser = getCurrentUser();

    if (isAdmin(currentUser)) {

        alert(
            "Access Denied! This page is only available to Student accounts."
        );

        window.location.replace("Admin-Dashboard.html");

        return;
    }

    // ==================================================
    // ROLE-BASED PAGE ACCESS
    // ==================================================

    function applyRoleBasedAccess() {

        currentUser = getCurrentUser();

        const admin = isAdmin(currentUser);

        // Smart Matches visible only to Admin.
        if (smartMatchesNavLink) {

            smartMatchesNavLink.classList.toggle(
                "hidden",
                !admin
            );

        }

        // Hide report form for Admin.
        if (reportForm) {

            reportForm.classList.toggle(
                "hidden",
                admin
            );

        }

        // Show Admin notice.
        if (adminReportNotice) {

            adminReportNotice.classList.toggle(
                "hidden",
                !admin
            );

        }

        // Show login notice for guests.
        if (loginNotice) {

            loginNotice.classList.toggle(
                "hidden",
                Boolean(currentUser)
            );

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

        applyRoleBasedAccess();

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

        menuButton.setAttribute(
            "aria-label",
            "Close navigation menu"
        );

    }

    function closeMobileMenu() {

        if (!navigation || !menuButton) return;

        navigation.classList.add("hidden");

        menuButton.textContent = "☰";
        menuButton.setAttribute("aria-expanded", "false");

        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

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

                menuButton.setAttribute(
                    "aria-label",
                    "Close navigation menu"
                );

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

    const urlParams = new URLSearchParams(
        window.location.search
    );

    const requestedType = urlParams.get("type");

    if (
        requestedType === "Lost" ||
        requestedType === "Found"
    ) {

        const selectedRadio = document.querySelector(
            'input[name="reportType"][value="' +
            requestedType +
            '"]'
        );

        if (selectedRadio) {

            selectedRadio.checked = true;

        }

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

                    if (
                        width > maxWidth ||
                        height > maxHeight
                    ) {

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
                            new Error(
                                "Image processing is unavailable."
                            )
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
    // FORM SUBMISSION - MONGODB BACKEND
    // STUDENT ACCOUNTS ONLY
    // ==================================================

    if (reportForm) {

        reportForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();

                if (isSubmitting) return;

                hideMessage();

                // Refresh login session and role.
                currentUser = getCurrentUser();

                applyRoleBasedAccess();

                const token = getToken();

                // Check login.
                if (!currentUser || !token) {

                    showMessage(
                        "Please log in before submitting your report.",
                        false
                    );

                    if (loginNotice) {

                        loginNotice.classList.remove("hidden");

                    }

                    return;

                }

                // Admin cannot submit student reports.
                if (isAdmin(currentUser)) {

                    alert(
                        "Access Denied! This page is only available to Student accounts."
                    );

                    window.location.replace("Admin-Dashboard.html");

                    return;

                }

                // Only Student accounts can submit reports.
                if (!isStudent(currentUser)) {

                    showMessage(
                        "Only logged-in student accounts can submit reports.",
                        false
                    );

                    return;

                }

                // Validate report type.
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

                // Get form values.
                const itemName =
                    document.getElementById("itemName");

                const itemCategory =
                    document.getElementById("itemCategory");

                const itemDate =
                    document.getElementById("itemDate");

                const itemLocation =
                    document.getElementById("itemLocation");

                const itemDescription =
                    document.getElementById("itemDescription");

                if (
                    !itemName ||
                    !itemCategory ||
                    !itemDate ||
                    !itemLocation ||
                    !itemDescription ||
                    !studentName ||
                    !studentEmail ||
                    !studentPhone
                ) {

                    showMessage(
                        "Some required form fields are missing. Please check Report.html.",
                        false
                    );

                    return;

                }

                const nameValue = studentName.value.trim();

                const emailValue =
                    studentEmail.value.trim().toLowerCase();

                const phoneValue = studentPhone.value.trim();

                const itemNameValue =
                    itemName.value.trim();

                const categoryValue =
                    itemCategory.value;

                const dateValue =
                    itemDate.value;

                const locationValue =
                    itemLocation.value.trim();

                const descriptionValue =
                    itemDescription.value.trim();

                // Validate contact information.
                if (
                    !nameValue ||
                    !emailValue ||
                    !phoneValue
                ) {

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

                // Validate report fields.
                if (
                    !itemNameValue ||
                    !categoryValue ||
                    !dateValue ||
                    !locationValue ||
                    !descriptionValue
                ) {

                    showMessage(
                        "Please complete all required report fields.",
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

                    // Validate and compress image.
                    if (selectedImage) {

                        const allowedTypes = [
                            "image/jpeg",
                            "image/png",
                            "image/webp",
                            "image/gif"
                        ];

                        if (
                            !allowedTypes.includes(
                                selectedImage.type
                            )
                        ) {

                            throw new Error(
                                "Please select a valid JPG, PNG, WEBP, or GIF image."
                            );

                        }

                        if (
                            selectedImage.size >
                            5 * 1024 * 1024
                        ) {

                            throw new Error(
                                "Image size must be less than 5 MB."
                            );

                        }

                        imageData =
                            await compressImage(selectedImage);

                    }

                    // Check session again before API request.
                    currentUser = getCurrentUser();

                    const currentToken = getToken();

                    if (!currentUser || !currentToken) {

                        throw new Error(
                            "Your login session has expired. Please log in again."
                        );

                    }

                    // Recheck role before sending data.
                    if (isAdmin(currentUser)) {

                        throw new Error(
                            "Admin accounts cannot submit student reports."
                        );

                    }

                    if (!isStudent(currentUser)) {

                        throw new Error(
                            "Only student accounts can submit reports."
                        );

                    }

                    // Prepare report data for backend.
                    const reportData = {

                        reportType: selectedType.value,

                        itemName: itemNameValue,

                        category: categoryValue,

                        date: dateValue,

                        location: locationValue,

                        description: descriptionValue,

                        phone: phoneValue,

                        imageName: selectedImage
                            ? selectedImage.name
                            : "",

                        image: imageData

                    };

                    // Send report to MongoDB backend.
                    const response = await fetch(API_URL, {

                        method: "POST",

                        headers: {

                            "Content-Type": "application/json",

                            "Authorization":
                                "Bearer " + currentToken

                        },

                        body: JSON.stringify(reportData)

                    });

                    // Read backend response.
                    let result;

                    try {

                        result = await response.json();

                    } catch (error) {

                        throw new Error(
                            "Invalid response received from server."
                        );

                    }

                    if (!response.ok) {

                        if (response.status === 401) {

                            throw new Error(
                                "Your login session is invalid or expired. Please log in again."
                            );

                        }

                        if (response.status === 403) {

                            throw new Error(
                                "You are not authorized to submit reports."
                            );

                        }

                        throw new Error(
                            result.message ||
                            "Report submission failed."
                        );

                    }

                    if (!result.success) {

                        throw new Error(
                            result.message ||
                            "Report could not be submitted."
                        );

                    }

                    // Get MongoDB report ID.
                    const savedReport = result.report || {};

                    const reportId =
                        savedReport._id ||
                        savedReport.id ||
                        "Submitted";

                    // Show success message.
                    showMessage(
                        "Your report has been submitted successfully! " +
                        "Your Report ID is " + reportId +
                        ". Your report is now pending admin approval.",
                        true
                    );

                    // Reset form.
                    reportForm.reset();

                    fillUserInformation();

                    if (imageName) {

                        imageName.textContent = "";

                    }

                    console.log(
                        "FindIt Report Submitted:",
                        savedReport
                    );

                    console.log(
                        "MongoDB Report ID:",
                        reportId
                    );

                    console.log(
                        "Report Submission Successful!"
                    );

                } catch (error) {

                    console.error(
                        "Report submission error:",
                        error
                    );

                    showMessage(
                        error.message ||
                        "Report could not be submitted. Please try again.",
                        false
                    );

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

            }
        );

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

    applyRoleBasedAccess();

    console.log("FindIt Report Page Loaded Successfully!");
    console.log("User Authentication Connected!");
    console.log("MongoDB Backend API Connected!");
    console.log("Report Ownership Handled By Backend!");
    console.log("Image Validation Ready!");
    console.log("Student-Only Report Access Ready!");

});

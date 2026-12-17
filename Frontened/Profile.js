
// ==================================================
// FINDIT - PROFILE JAVASCRIPT
// MONGODB PROFILE STORAGE
// ADMIN + STUDENT ROLE VALIDATION
// PROFILE IMAGE STORAGE
// REMOVE PROFILE PICTURE
// MOBILE RESPONSIVE NAVIGATION
// DELETE ACCOUNT WITH PASSWORD VERIFICATION
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    // ==================================================
    // 1. ELEMENTS
    // ==================================================

    const profileForm = document.getElementById("profileForm");

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profilePhone = document.getElementById("profilePhone");
    const studentId = document.getElementById("studentId");
    const profileAbout = document.getElementById("profileAbout");

    const profileImage = document.getElementById("profileImage");
    const profilePreview = document.getElementById("profilePreview");
    const profilePlaceholder = document.getElementById("profilePlaceholder");

    // REMOVE PROFILE PICTURE BUTTON
    const removeProfileImage = document.getElementById("removeProfileImage");

    const profileHeading = document.getElementById("profileHeading");
    const profileMessage = document.getElementById("profileMessage");

    const resetProfile = document.getElementById("resetProfile");

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    // DELETE ACCOUNT ELEMENTS
    const deleteAccountSection = document.getElementById("deleteAccountSection");
    const openDeleteAccount = document.getElementById("openDeleteAccount");
    const deleteAccountModal = document.getElementById("deleteAccountModal");
    const deleteAccountPassword = document.getElementById("deleteAccountPassword");
    const deleteAccountMessage = document.getElementById("deleteAccountMessage");
    const confirmDeleteAccount = document.getElementById("confirmDeleteAccount");
    const cancelDeleteAccount = document.getElementById("cancelDeleteAccount");

    // ==================================================
    // 2. API AND STORAGE
    // ==================================================

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/profile";
    const DELETE_ACCOUNT_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/auth/delete-account";

    const TOKEN_KEY = "finditToken";
    const CURRENT_USER_KEY = "finditCurrentUser";

    const ADMIN_EMAIL = "admin@findit.com";

    let currentUser = null;
    let savedProfile = null;
    let selectedImageData = null;

    // ==================================================
    // 3. GET LOGIN INFORMATION
    // ==================================================

    function getCurrentUser() {

        try {
            return JSON.parse(
                localStorage.getItem(CURRENT_USER_KEY) || "null"
            );
        } catch (error) {
            console.error("Current user error:", error);
            return null;
        }
    }

    function getToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

    currentUser = getCurrentUser();

    const token = getToken();

    if (!currentUser || !currentUser.email || !token) {

        alert("Please login first to access your profile.");

        window.location.href = "Login.html";
        return;
    }

    const userEmail = String(currentUser.email)
        .trim()
        .toLowerCase();

    const userRole = String(currentUser.role || "")
        .trim()
        .toLowerCase();

    const isAdmin =
        userRole === "admin" &&
        userEmail === ADMIN_EMAIL;

    const isNormalUser =
        ["user", "student"].includes(userRole) &&
        userEmail !== ADMIN_EMAIL;

    if (!isAdmin && !isNormalUser) {

        alert("Your account does not have permission to access this profile.");

        window.location.href = "Login.html";
        return;
    }

    // STUDENTS CAN DELETE THEIR OWN ACCOUNTS.
    // ADMIN ACCOUNT IS PROTECTED.

    if (deleteAccountSection) {
        if (isAdmin) {
            deleteAccountSection.classList.add("hidden");
        } else {
            deleteAccountSection.classList.remove("hidden");
        }
    }

    // ==================================================
    // 4. API REQUEST HELPER
    // ==================================================

    async function apiRequest(method, body = null) {

        const options = {
            method: method,
            headers: {
                "Authorization": "Bearer " + getToken()
            }
        };

        if (body !== null) {

            options.headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(body);
        }

        const response = await fetch(API_URL, options);

        let result;

        try {
            result = await response.json();
        } catch (error) {
            throw new Error("Server returned an invalid response.");
        }

        if (!response.ok || result.success === false) {

            throw new Error(
                result.message || "Profile request failed."
            );
        }

        return result;
    }

    // ==================================================
    // 5. SHOW PROFILE IMAGE
    // ==================================================

    function showProfileImage(image) {

        if (
            !image ||
            typeof image !== "string" ||
            !image.startsWith("data:image/")
        ) {

            profilePreview.removeAttribute("src");
            profilePreview.classList.add("hidden");
            profilePlaceholder.classList.remove("hidden");

            return;
        }

        profilePreview.src = image;
        profilePreview.classList.remove("hidden");
        profilePlaceholder.classList.add("hidden");
    }

    // ==================================================
    // 6. UPDATE PROFILE HEADING
    // ==================================================

    function updateHeading() {

        if (profileHeading) {

            profileHeading.textContent =
                profileName.value.trim() || "My Account";
        }
    }

    // ==================================================
    // 7. SHOW PROFILE MESSAGE
    // ==================================================

    function showMessage(message, success) {

        if (!profileMessage) return;

        profileMessage.textContent = message;

        profileMessage.classList.remove(
            "hidden",
            "text-green-400",
            "text-red-400"
        );

        profileMessage.classList.add(
            success ? "text-green-400" : "text-red-400"
        );
    }

    // ==================================================
    // 8. DISPLAY PROFILE DATA
    // ==================================================

    function displayProfile(profile) {

        savedProfile = {

            name: profile.name || "",
            email: profile.email || userEmail,
            phone: profile.phone || "",
            studentId: profile.studentId || "",
            about: profile.about || "",
            profileImage: profile.profileImage || ""
        };

        profileName.value = savedProfile.name;

        profileEmail.value = savedProfile.email;
        profileEmail.readOnly = true;

        profilePhone.value = savedProfile.phone;
        studentId.value = savedProfile.studentId;
        profileAbout.value = savedProfile.about;

        selectedImageData = savedProfile.profileImage;

        showProfileImage(savedProfile.profileImage);

        updateHeading();
    }

    // ==================================================
    // 9. LOAD PROFILE FROM MONGODB
    // ==================================================

    async function loadProfile() {

        try {

            showMessage("Loading profile from MongoDB...", true);

            const result = await apiRequest("GET");

            const profile = result.profile || result.user;

            if (!profile) {

                throw new Error(
                    "Profile data was not found in server response."
                );
            }

            displayProfile(profile);

            profileImage.value = "";

            showMessage(
                "Profile loaded successfully from MongoDB!",
                true
            );

        } catch (error) {

            console.error("Profile loading error:", error);

            showMessage(error.message, false);
        }
    }

    // ==================================================
    // 10. CONVERT IMAGE TO BASE64
    // ==================================================

    function readImageAsBase64(file) {

        return new Promise(function (resolve, reject) {

            const reader = new FileReader();

            reader.onload = function () {
                resolve(reader.result);
            };

            reader.onerror = function () {
                reject(new Error("Unable to read selected image."));
            };

            reader.readAsDataURL(file);
        });
    }

    // ==================================================
    // 11. SELECT PROFILE IMAGE
    // ==================================================

    if (profileImage) {

        profileImage.addEventListener("change", async function () {

            const file = this.files[0];

            if (!file) return;

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp",
                "image/gif"
            ];

            if (!allowedTypes.includes(file.type)) {

                showMessage(
                    "Please select JPG, PNG, WEBP or GIF image.",
                    false
                );

                this.value = "";
                return;
            }

            if (file.size > 1024 * 1024) {

                showMessage(
                    "Image size must be less than 1 MB.",
                    false
                );

                this.value = "";
                return;
            }

            try {

                selectedImageData = await readImageAsBase64(file);

                showProfileImage(selectedImageData);

                showMessage(
                    "Picture selected. Click Save Profile to upload it to MongoDB.",
                    true
                );

            } catch (error) {

                showMessage(error.message, false);
            }
        });
    }

    // ==================================================
    // 12. REMOVE PROFILE PICTURE
    // ==================================================

    if (removeProfileImage) {

        removeProfileImage.addEventListener("click", function () {

            if (!selectedImageData) {

                showMessage(
                    "No profile picture to remove.",
                    false
                );

                return;
            }

            const confirmed = confirm(
                "Are you sure you want to remove your profile picture?"
            );

            if (!confirmed) return;

            // Clear selected image
            selectedImageData = "";

            // Clear file input
            if (profileImage) {
                profileImage.value = "";
            }

            // Show default profile icon
            showProfileImage("");

            showMessage(
                "Picture removed from preview. Click Save Profile to permanently remove it.",
                true
            );
        });
    }

    // ==================================================
    // 13. UPDATE LOGIN USER NAME
    // ==================================================

    function updateLoginAccountName(newName) {

        currentUser.name = newName;

        localStorage.setItem(
            CURRENT_USER_KEY,
            JSON.stringify(currentUser)
        );
    }

    // ==================================================
    // 14. SAVE PROFILE TO MONGODB
    // ==================================================

    if (profileForm) {

        profileForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name = profileName.value.trim();

            if (name.length < 2) {

                showMessage(
                    "Name must contain at least 2 characters.",
                    false
                );

                return;
            }

            const profileData = {

                name: name,
                phone: profilePhone.value.trim(),
                studentId: studentId.value.trim(),
                about: profileAbout.value.trim(),
                profileImage: selectedImageData || ""
            };

            const saveButton = profileForm.querySelector(
                'button[type="submit"]'
            );

            if (saveButton) {

                saveButton.disabled = true;
                saveButton.textContent = "Saving...";
            }

            try {

                const result = await apiRequest(
                    "PUT",
                    profileData
                );

                const updatedProfile =
                    result.profile || result.user;

                if (updatedProfile) {

                    displayProfile(updatedProfile);

                } else {

                    savedProfile = {
                        ...profileData,
                        email: userEmail
                    };

                    selectedImageData = profileData.profileImage;

                    showProfileImage(profileData.profileImage);
                }

                updateLoginAccountName(name);

                updateHeading();

                profileImage.value = "";

                showMessage(
                    result.message ||
                    "Profile and picture saved successfully in MongoDB!",
                    true
                );

            } catch (error) {

                console.error("MongoDB profile save error:", error);

                showMessage(
                    error.message || "Unable to save profile.",
                    false
                );

            } finally {

                if (saveButton) {

                    saveButton.disabled = false;
                    saveButton.textContent = "Save Profile";
                }
            }
        });
    }

    // ==================================================
    // 15. RESET UNSAVED CHANGES
    // ==================================================

    if (resetProfile) {

        resetProfile.addEventListener("click", function (event) {

            event.preventDefault();

            if (savedProfile) {
                displayProfile(savedProfile);
            }

            selectedImageData =
                savedProfile ? savedProfile.profileImage : "";

            if (profileImage) {
                profileImage.value = "";
            }

            showMessage(
                "Saved profile information restored.",
                true
            );
        });
    }

    // ==================================================
    // 16. DELETE ACCOUNT - SHOW MESSAGE
    // ==================================================

    function showDeleteMessage(message, success) {

        if (!deleteAccountMessage) return;

        deleteAccountMessage.textContent = message;

        deleteAccountMessage.classList.remove(
            "hidden",
            "text-green-400",
            "text-red-400"
        );

        deleteAccountMessage.classList.add(
            success ? "text-green-400" : "text-red-400"
        );
    }

    // ==================================================
    // 17. OPEN DELETE ACCOUNT MODAL
    // ==================================================

    function openDeleteModal() {

        if (!deleteAccountModal || isAdmin) return;

        deleteAccountPassword.value = "";

        deleteAccountMessage.textContent = "";
        deleteAccountMessage.classList.add("hidden");

        deleteAccountModal.classList.remove("hidden");
        deleteAccountModal.classList.add("flex");

        deleteAccountPassword.focus();
    }

    // ==================================================
    // 18. CLOSE DELETE ACCOUNT MODAL
    // ==================================================

    function closeDeleteModal() {

        if (!deleteAccountModal) return;

        deleteAccountModal.classList.add("hidden");
        deleteAccountModal.classList.remove("flex");

        deleteAccountPassword.value = "";

        deleteAccountMessage.textContent = "";
        deleteAccountMessage.classList.add("hidden");
    }

    if (openDeleteAccount && !isAdmin) {

        openDeleteAccount.addEventListener(
            "click",
            openDeleteModal
        );
    }

    if (cancelDeleteAccount) {

        cancelDeleteAccount.addEventListener(
            "click",
            closeDeleteModal
        );
    }

    if (deleteAccountModal) {

        deleteAccountModal.addEventListener("click", function (event) {

            if (event.target === deleteAccountModal) {
                closeDeleteModal();
            }
        });
    }

    document.addEventListener("keydown", function (event) {

        if (
            event.key === "Escape" &&
            deleteAccountModal &&
            !deleteAccountModal.classList.contains("hidden")
        ) {
            closeDeleteModal();
        }
    });

    // ==================================================
    // 19. CONFIRM DELETE ACCOUNT
    // ==================================================

    if (confirmDeleteAccount) {

        confirmDeleteAccount.addEventListener(
            "click",
            async function () {

                // Extra frontend protection
                if (isAdmin) {

                    showDeleteMessage(
                        "Admin account cannot be deleted using this option.",
                        false
                    );

                    return;
                }

                const password = deleteAccountPassword.value;

                if (!password.trim()) {

                    showDeleteMessage(
                        "Please enter your current password.",
                        false
                    );

                    deleteAccountPassword.focus();

                    return;
                }

                const confirmation = confirm(
                    "Are you absolutely sure? Your account, your reports and related notifications will be permanently deleted."
                );

                if (!confirmation) return;

                confirmDeleteAccount.disabled = true;

                confirmDeleteAccount.textContent = "Deleting...";

                try {

                    const response = await fetch(
                        DELETE_ACCOUNT_URL,
                        {
                            method: "DELETE",

                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": "Bearer " + getToken()
                            },

                            body: JSON.stringify({
                                password: password
                            })
                        }
                    );

                    let result;

                    try {

                        result = await response.json();

                    } catch (error) {

                        throw new Error(
                            "Server returned an invalid response."
                        );
                    }

                    if (!response.ok || result.success !== true) {

                        throw new Error(
                            result.message ||
                            "Unable to delete your account."
                        );
                    }

                    showDeleteMessage(
                        result.message ||
                        "Your account has been deleted successfully.",
                        true
                    );

                    // CLEAR LOGIN SESSION
                    localStorage.removeItem(TOKEN_KEY);
                    localStorage.removeItem(CURRENT_USER_KEY);

                    // Redirect after successful deletion
                    alert(
                        "Your account and related data have been deleted successfully. You will now be redirected to Login."
                    );

                    window.location.replace("Login.html");

                } catch (error) {

                    console.error(
                        "Delete account error:",
                        error
                    );

                    showDeleteMessage(
                        error.message || "Account deletion failed.",
                        false
                    );

                    confirmDeleteAccount.disabled = false;

                    confirmDeleteAccount.textContent =
                        "Permanently Delete";
                }
            }
        );
    }

    // ==================================================
    // 20. MOBILE NAVIGATION
    // ==================================================

    function openMobileMenu() {

        if (!menuButton || !navigation) return;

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

        if (!menuButton || !navigation) return;

        navigation.classList.add("hidden");
        navigation.classList.remove("flex");

        menuButton.textContent = "☰";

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

            navigation.classList.remove("hidden");
            navigation.classList.add("flex");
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

            if (
                !navigation.contains(event.target) &&
                !menuButton.contains(event.target)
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

                navigation.classList.remove("hidden");
                navigation.classList.add("flex");

            } else {

                closeMobileMenu();
            }
        });
    }

    // ==================================================
    // 21. INITIAL LOAD
    // ==================================================

    if (
        !profileForm ||
        !profileName ||
        !profileEmail ||
        !profilePhone ||
        !studentId ||
        !profileAbout ||
        !profileImage ||
        !profilePreview ||
        !profilePlaceholder
    ) {

        console.error(
            "Profile HTML elements missing. Check element IDs."
        );

        return;
    }

    loadProfile();

    console.log("FindIt Profile Page Loaded!");

    console.log(
        "Current Account Role:",
        isAdmin ? "Admin" : "Student"
    );

    console.log("Profile storage: MongoDB API");

});

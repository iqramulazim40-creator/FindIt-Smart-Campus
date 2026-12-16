
// ==================================================
// FINDIT - LOGIN & SIGNUP JAVASCRIPT
// BACKEND API + JWT AUTHENTICATION
// ADMIN + USER ROLE SYSTEM
// ==================================================

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "https://findit-smart-campus-production-8e2cb518.up.railway.app/api/auth";

    const CURRENT_USER_KEY = "finditCurrentUser";
    const TOKEN_KEY = "finditToken";

    // ==================================================
    // 1. HTML ELEMENTS
    // ==================================================

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    const loginTab = document.getElementById("loginTab");
    const signupTab = document.getElementById("signupTab");

    const openSignup = document.getElementById("openSignup");
    const openLogin = document.getElementById("openLogin");

    const authMessage = document.getElementById("authMessage");

    // ==================================================
    // 2. SHOW MESSAGE
    // ==================================================

    function showMessage(message, type = "error") {

        if (!authMessage) return;

        authMessage.textContent = message;

        authMessage.className =
            "mt-5 text-sm text-center rounded-xl px-4 py-3 " +
            (type === "success"
                ? "bg-green-500/20 text-green-300 border border-green-500/30"
                : "bg-red-500/20 text-red-300 border border-red-500/30");
    }

    function hideMessage() {

        if (!authMessage) return;

        authMessage.textContent = "";
        authMessage.classList.add("hidden");
    }

    // ==================================================
    // 3. LOGIN FORM DISPLAY
    // ==================================================

    function showLogin() {

        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");

        loginTab.className =
            "bg-yellow-400 text-black font-bold py-3 rounded-lg transition";

        signupTab.className =
            "text-white font-bold py-3 rounded-lg hover:bg-gray-800 transition";

        hideMessage();
    }

    // ==================================================
    // 4. SIGNUP FORM DISPLAY
    // ==================================================

    function showSignup() {

        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");

        signupTab.className =
            "bg-yellow-400 text-black font-bold py-3 rounded-lg transition";

        loginTab.className =
            "text-white font-bold py-3 rounded-lg hover:bg-gray-800 transition";

        hideMessage();
    }

    loginTab.addEventListener("click", showLogin);
    signupTab.addEventListener("click", showSignup);

    openSignup.addEventListener("click", showSignup);
    openLogin.addEventListener("click", showLogin);

    // ==================================================
    // 5. PASSWORD SHOW / HIDE
    // ==================================================

    document.querySelectorAll(".togglePassword").forEach(button => {

        button.addEventListener("click", function () {

            const target = document.getElementById(
                button.dataset.target
            );

            if (!target) return;

            if (target.type === "password") {
                target.type = "text";
                button.textContent = "Hide";
            } else {
                target.type = "password";
                button.textContent = "Show";
            }
        });
    });

    // ==================================================
    // 6. SIGNUP - BACKEND API
    // ==================================================

    signupForm.addEventListener("submit", async function (event) {

        event.preventDefault();
        hideMessage();

        const name = document.getElementById("signupName").value.trim();

        const email = document.getElementById("signupEmail").value
            .trim().toLowerCase();

        const password = document.getElementById("signupPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const terms = document.getElementById("terms").checked;

        if (!name || !email || !password || !confirmPassword) {
            showMessage("Please fill in all fields.");
            return;
        }

        if (email === "admin@findit.com") {
            showMessage("This email is reserved for Admin.");
            return;
        }

        if (password.length < 8) {
            showMessage("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Passwords do not match.");
            return;
        }

        if (!terms) {
            showMessage("Please accept the Terms and Conditions.");
            return;
        }

        const submitButton =
            signupForm.querySelector('button[type="submit"]');

        submitButton.disabled = true;
        submitButton.textContent = "Creating Account...";

        try {

            const response = await fetch(`${API_URL}/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Signup failed.");
            }

            signupForm.reset();

            showLogin();

            document.getElementById("loginEmail").value = email;

            showMessage(
                "Account Created Successfully! Please Login.",
                "success"
            );

        } catch (error) {

            console.error("Signup Error:", error);

            showMessage(
                error.message || "Unable to connect to backend server."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Create Account";
        }
    });

    // ==================================================
    // 7. LOGIN - BACKEND API
    // ==================================================

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();
        hideMessage();

        const email = document.getElementById("loginEmail").value
            .trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            showMessage("Please enter email and password.");
            return;
        }

        const submitButton =
            loginForm.querySelector('button[type="submit"]');

        submitButton.disabled = true;
        submitButton.textContent = "Logging in...";

        try {

            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            // Save JWT token and user information

            localStorage.setItem(TOKEN_KEY, data.token);

            localStorage.setItem(
                CURRENT_USER_KEY,
                JSON.stringify(data.user)
            );

            showMessage(
                "Login successful! Redirecting...",
                "success"
            );

            setTimeout(function () {

                if (data.user.role === "admin") {
                    window.location.href = "Admin-Dashboard.html";
                } else {
                    window.location.href = "My Reports.html";
                }

            }, 1000);

        } catch (error) {

            console.error("Login Error:", error);

            showMessage(
                error.message || "Unable to connect to backend server."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Login to Account";
        }
    });

    // ==================================================
    // 8. FORGOT PASSWORD
    // ==================================================

    const forgotPassword = document.getElementById("forgotPassword");

    if (forgotPassword) {

        forgotPassword.addEventListener("click", function () {

            showMessage(
                "Password recovery is not available yet. Please contact the administrator."
            );
        });
    }

    // ==================================================
    // 9. MOBILE NAVIGATION
    // ==================================================

    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");

    if (menuButton && navigation) {

        if (window.innerWidth < 768) {
            navigation.classList.add("hidden");
            menuButton.setAttribute("aria-expanded", "false");
        }

        menuButton.addEventListener("click", function () {

            navigation.classList.toggle("hidden");

            const isOpen = !navigation.classList.contains("hidden");

            menuButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });
    }

    // ==================================================
    // 10. INITIAL FORM
    // ==================================================

    showLogin();

    console.log("FindIt Backend Authentication Loaded Successfully.");

});

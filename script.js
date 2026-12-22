
// GOOGLE APPS SCRIPT WEB APP URL
const API_URL = "https://script.google.com/macros/s/AKfycbzIZbVNfA9cz9qNjTEp7yKkqkCFzJ3DdNwa0NRkqvH3KxESABR4gUcC-zfNmP_cqmgAUw/exec";


// ==========================================
// ROLE SELECTION
// ==========================================

const roleButtons = document.querySelectorAll(".role-btn");

let selectedRole = "student";

roleButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        roleButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedRole = button.dataset.role.toLowerCase();

        updateAdminCodeVisibility();
        message.textContent = "";
    });
});


// ==========================================
// ELEMENTS
// ==========================================

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const message = document.getElementById("message");

const switchMode = document.getElementById("switchMode");
const switchText = document.getElementById("switchText");

const pageDescription = document.getElementById("pageDescription");

const adminCodeGroup = document.getElementById("adminCodeGroup");

let currentMode = "login";


// ==========================================
// SHOW / HIDE ADMIN REGISTRATION CODE
// ==========================================

function updateAdminCodeVisibility() {

    if (
        currentMode === "register" &&
        selectedRole === "admin"
    ) {
        adminCodeGroup.style.display = "block";
    } else {
        adminCodeGroup.style.display = "none";
    }
}


// ==========================================
// SWITCH LOGIN / REGISTER
// ==========================================

switchMode.addEventListener("click", function(event) {

    event.preventDefault();

    message.textContent = "";

    if (currentMode === "login") {

        currentMode = "register";

        loginForm.style.display = "none";
        registerForm.style.display = "block";

        pageDescription.textContent =
            "Create your Campus Care account.";

        switchText.textContent =
            "Already have an account?";

        switchMode.textContent = "Login";

        document.getElementById("forgotPassword").style.display =
            "none";

    } else {

        currentMode = "login";

        loginForm.style.display = "block";
        registerForm.style.display = "none";

        pageDescription.textContent =
            "Sign in to access campus support and track campus issues.";

        switchText.textContent =
            "Don't have an account?";

        switchMode.textContent = "Register";

        document.getElementById("forgotPassword").style.display =
            "block";
    }

    updateAdminCodeVisibility();
});


// ==========================================
// SHOW / HIDE LOGIN PASSWORD
// ==========================================

const passwordInput = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", function() {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        togglePassword.textContent = "Hide";

    } else {

        passwordInput.type = "password";
        togglePassword.textContent = "Show";
    }
});


// ==========================================
// SHOW / HIDE REGISTRATION PASSWORD
// ==========================================

const registerPassword =
    document.getElementById("registerPassword");

const toggleRegisterPassword =
    document.getElementById("toggleRegisterPassword");

toggleRegisterPassword.addEventListener("click", function() {

    if (registerPassword.type === "password") {

        registerPassword.type = "text";
        toggleRegisterPassword.textContent = "Hide";

    } else {

        registerPassword.type = "password";
        toggleRegisterPassword.textContent = "Show";
    }
});


// ==========================================
// LOGIN FORM
// ==========================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    const passcode = passwordInput.value.trim();

    if (!email || !passcode) {

        message.style.color = "#b42318";
        message.textContent =
            "Please enter email and password.";

        return;
    }

    message.style.color = "#08776b";
    message.textContent = "Checking login details...";

    const submitButton =
        loginForm.querySelector('[type="submit"]');

    submitButton.disabled = true;

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },

            body: JSON.stringify({

                action: "login",
                email: email,
                passcode: passcode

            })
        });

        const result = await response.json();

        if (result.success === true) {

            const userRole =
                String(result.role || "").toLowerCase();

            if (userRole !== selectedRole) {

                message.style.color = "#b42318";

                message.textContent =
                    "Selected role does not match your account.";

                return;
            }

            // SAVE LOGIN DETAILS

            sessionStorage.setItem(
                "userEmail",
                result.email
            );

            sessionStorage.setItem(
                "userPasscode",
                passcode
            );

            sessionStorage.setItem(
                "userRole",
                userRole
            );

            message.style.color = "#08776b";
            message.textContent = "Login successful!";

            // DASHBOARD REDIRECTION

            if (userRole === "student") {

                window.location.href =
                    "frontend/student/student.html";

            } else if (userRole === "faculty") {

                window.location.href =
                    "frontend/faculty/faculty.html";

            } else if (userRole === "admin") {

                window.location.href =
                    "frontend/admin/admin.html";

            } else {

                message.style.color = "#b42318";
                message.textContent = "Invalid user role.";
            }

        } else {

            message.style.color = "#b42318";

            message.textContent =
                result.message || "Invalid email or password.";
        }

    } catch (error) {

        console.error("Login error:", error);

        message.style.color = "#b42318";

        message.textContent =
            "Unable to connect. Please try again.";

    } finally {

        submitButton.disabled = false;
    }
});


// ==========================================
// REGISTRATION FORM
// ==========================================

registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email =
        document.getElementById("registerEmail").value.trim();

    const passcode =
        document.getElementById("registerPassword").value.trim();

    const confirmPassword =
        document.getElementById("confirmPassword").value.trim();

    const adminCode =
        document.getElementById("adminCode").value.trim();

    if (!email || !passcode || !confirmPassword) {

        message.style.color = "#b42318";
        message.textContent = "Please fill all required fields.";

        return;
    }

    if (passcode.length < 6) {

        message.style.color = "#b42318";
        message.textContent =
            "Password must contain at least 6 characters.";

        return;
    }

    if (passcode !== confirmPassword) {

        message.style.color = "#b42318";
        message.textContent = "Passwords do not match.";

        return;
    }

    if (selectedRole === "admin" && !adminCode) {

        message.style.color = "#b42318";
        message.textContent =
            "Please enter the admin registration code.";

        return;
    }

    message.style.color = "#08776b";
    message.textContent = "Creating your account...";

    const submitButton =
        registerForm.querySelector('[type="submit"]');

    submitButton.disabled = true;

    try {

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },

            body: JSON.stringify({

                action: "register",

                email: email,

                passcode: passcode,

                role: selectedRole,

                adminCode: adminCode

            })
        });

        const result = await response.json();

        if (result.success === true) {

            message.style.color = "#08776b";

            message.textContent =
                "Registration successful! Please login.";

            // CLEAR REGISTRATION FORM

            registerForm.reset();

            // SWITCH TO LOGIN

            currentMode = "login";

            registerForm.style.display = "none";
            loginForm.style.display = "block";

            pageDescription.textContent =
                "Sign in to access campus support and track campus issues.";

            switchText.textContent =
                "Don't have an account?";

            switchMode.textContent = "Register";

            document.getElementById("forgotPassword").style.display =
                "block";

            // Fill registered email in login form

            document.getElementById("email").value = email;

            updateAdminCodeVisibility();

        } else {

            message.style.color = "#b42318";

            message.textContent =
                result.message || "Registration failed.";
        }

    } catch (error) {

        console.error("Registration error:", error);

        message.style.color = "#b42318";

        message.textContent =
            "Unable to register. Please try again.";

    } finally {

        submitButton.disabled = false;
    }
});


// ==========================================
// FORGOT PASSWORD
// ==========================================

const forgotPassword =
    document.getElementById("forgotPassword");

forgotPassword.addEventListener("click", function(event) {

    event.preventDefault();

    message.style.color = "#b42318";

    message.textContent =
        "Password reset feature will be added later.";
});

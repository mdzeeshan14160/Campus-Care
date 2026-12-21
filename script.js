
// GOOGLE APPS SCRIPT WEB APP URL
const API_URL = "https://script.google.com/macros/s/AKfycbzIZbVNfA9cz9qNjTEp7yKkqkCFzJ3DdNwa0NRkqvH3KxESABR4gUcC-zfNmP_cqmgAUw/exec";

// ROLE SELECTION
const roleButtons = document.querySelectorAll(".role-btn");
let selectedRole = "student";

roleButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        roleButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });
        button.classList.add("active");
        selectedRole = button.dataset.role.toLowerCase();
    });
});

// SHOW / HIDE PASSWORD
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

// LOGIN FORM
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const passcode = passwordInput.value.trim();

    if (!email || !passcode) {
        message.textContent = "Please enter email and password.";
        message.style.color = "#b42318";
        return;
    }

    message.style.color = "#08776b";
    message.textContent = "Checking login details...";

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

        // Check login response
        if (result.success === true) {
            const userRole = String(result.role || "").toLowerCase();

            // CHECK SELECTED ROLE
            if (userRole !== selectedRole) {
                message.style.color = "#b42318";
                message.textContent = "Selected role does not match your account.";
                return;
            }

            // SAVE LOGIN DETAILS
            sessionStorage.setItem("userEmail", result.email);
            sessionStorage.setItem("userPasscode", passcode);
            sessionStorage.setItem("userRole", userRole);

            message.style.color = "#08776b";
            message.textContent = "Login successful!";

            // DASHBOARD REDIRECTION
            if (userRole === "student") {
                window.location.href = "frontend/student/student.html";
            } else if (userRole === "faculty") {
                window.location.href = "frontend/faculty/faculty.html";
            } else if (userRole === "admin") {
                window.location.href = "frontend/admin/admin.html";
            } else {
                message.style.color = "#b42318";
                message.textContent = "Invalid user role.";
            }
        } else {
            message.style.color = "#b42318";
            message.textContent = result.message || "Invalid email or password.";
        }
    } catch (error) {
        message.style.color = "#b42318";
        message.textContent = "Unable to connect. Please try again.";
        console.error("Login error:", error);
    }
});

// FORGOT PASSWORD
const forgotPassword = document.getElementById("forgotPassword");

forgotPassword.addEventListener("click", function(event) {
    event.preventDefault();

    message.style.color = "#b42318";
    message.textContent = "Password reset feature will be added later.";
});

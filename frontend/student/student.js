// Google Apps Script URL
const API_URL = "https://script.google.com/macros/s/AKfycbxuq9hwwRKJxmXjq-Bcex9PfhX_6cqg4BI2vP0WOTpSo9UQpvBEOwu5VWmqbT7e8PdV4A/exec";

// User details
const userEmail = sessionStorage.getItem("userEmail");
const userPasscode = sessionStorage.getItem("userPasscode");
const userRole = sessionStorage.getItem("userRole");

// Form elements
const complaintForm = document.getElementById("complaintForm");
const complaintTable = document.getElementById("complaintTable");
const formMessage = document.getElementById("formMessage");

// Store complaints
let complaints = [];

// Check login
if (!userEmail || !userPasscode || userRole !== "student") {
    window.location.href = "../../index.html";
}

// API request
async function apiRequest(data) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
            ...data,
            email: userEmail,
            passcode: userPasscode
        })
    });

    return await response.json();
}

// Load complaints
async function loadComplaints() {
    try {
        formMessage.textContent = "Loading complaints...";

        const url = API_URL +
            "?action=getComplaints" +
            "&email=" + encodeURIComponent(userEmail) +
            "&passcode=" + encodeURIComponent(userPasscode);

        const response = await fetch(url);
        const result = await response.json();

        if (result.status === "success") {
            complaints = result.complaints || [];

            displayComplaints();
            updateStatistics();

            formMessage.textContent = "";
        } else {
            formMessage.style.color = "#b42318";
            formMessage.textContent = result.message || "Unable to load complaints.";
        }
    } catch (error) {
        console.error("Loading error:", error);
        formMessage.style.color = "#b42318";
        formMessage.textContent = "Unable to load complaints.";
    }
}

// Convert photo to Base64
function convertPhotoToBase64(file) {
    return new Promise(function(resolve, reject) {
        const reader = new FileReader();

        reader.onload = function() {
            resolve(reader.result);
        };

        reader.onerror = function() {
            reject(new Error("Photo could not be read."));
        };

        reader.readAsDataURL(file);
    });
}

// Submit complaint
complaintForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const category = document.getElementById("category").value;
    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();
    const anonymous = document.getElementById("anonymous").checked;
    const photo = document.getElementById("photo").files[0];

    if (!title || !category || !location || !description) {
        formMessage.style.color = "#b42318";
        formMessage.textContent = "Please fill all required fields.";
        return;
    }

    const submitButton = complaintForm.querySelector('[type="submit"]');

    if (submitButton) {
        submitButton.disabled = true;
    }

    formMessage.style.color = "#08776b";
    formMessage.textContent = "Submitting complaint...";

    try {
        let photoBase64 = "";

        if (photo) {
            photoBase64 = await convertPhotoToBase64(photo);
        }

        const result = await apiRequest({
            action: "submitComplaint",
            title: title,
            category: category,
            location: location,
            description: description,
            isAnonymous: anonymous,
            photoBase64: photoBase64,
            photoName: photo ? photo.name : "",
            photoType: photo ? photo.type : ""
        });

        if (result.status === "success") {
            complaintForm.reset();

            formMessage.style.color = "#08776b";
            formMessage.textContent =
                "Complaint submitted successfully! ID: " +
                result.complaintId;

            await loadComplaints();
        } else {
            formMessage.style.color = "#b42318";
            formMessage.textContent =
                result.message || "Complaint submission failed.";
        }
    } catch (error) {
        console.error("Submission error:", error);

        formMessage.style.color = "#b42318";
        formMessage.textContent =
            "Unable to submit complaint. Please try again.";
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

// Display complaints
function displayComplaints() {
    complaintTable.innerHTML = "";

    if (complaints.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = "No complaints submitted yet.";

        row.appendChild(cell);
        complaintTable.appendChild(row);

        return;
    }

    complaints.forEach(function(complaint) {
        const row = document.createElement("tr");

        const titleCell = document.createElement("td");
        titleCell.textContent = complaint.title;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = complaint.category;

        const locationCell = document.createElement("td");
        locationCell.textContent = complaint.location;

        const statusCell = document.createElement("td");

        const statusLabel = document.createElement("span");
        statusLabel.className = "status";
        statusLabel.textContent = complaint.status;

        statusCell.appendChild(statusLabel);

        row.appendChild(titleCell);
        row.appendChild(categoryCell);
        row.appendChild(locationCell);
        row.appendChild(statusCell);

        complaintTable.appendChild(row);
    });
}

// Update statistics
function updateStatistics() {
    const total = complaints.length;

    const pending = complaints.filter(function(item) {
        return item.status === "Submitted";
    }).length;

    const working = complaints.filter(function(item) {
        return item.status === "Working on Problem";
    }).length;

    const resolved = complaints.filter(function(item) {
        return item.status === "Resolved";
    }).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("workingCount").textContent = working;
    document.getElementById("resolvedCount").textContent = resolved;
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", function() {
    sessionStorage.clear();
    window.location.href = "../../index.html";
});

// Load data when dashboard opens
loadComplaints();
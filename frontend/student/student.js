
const API_URL = "https://script.google.com/macros/s/AKfycbxuq9hwwRKJxmXjq-Bcex9PfhX_6cqg4BI2vP0WOTpSo9UQpvBEOwu5VWmqbT7e8PdV4A/exec";

const userEmail = sessionStorage.getItem("userEmail");
const userPasscode = sessionStorage.getItem("userPasscode");
const userRole = sessionStorage.getItem("userRole");

const complaintForm = document.getElementById("complaintForm");
const complaintTable = document.getElementById("complaintTable");
const formMessage = document.getElementById("formMessage");

let complaints = [];

if (!userEmail || !userPasscode || userRole !== "student") {
    window.location.href = "../../index.html";
}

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

async function loadComplaints() {
    try {
        formMessage.textContent = "Loading complaints...";

        const url = API_URL +
            "?action=getComplaints" +
            "&email=" + encodeURIComponent(userEmail) +
            "&passcode=" + encodeURIComponent(userPasscode);

        const response = await fetch(url);
        const result = await response.json();

        if (result.success === true || result.status === "success") {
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

function getField(complaint, lowerName, upperName) {
    return complaint[lowerName] ?? complaint[upperName] ?? "";
}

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

        if (result.success === true || result.status === "success") {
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
        formMessage.textContent = "Unable to submit complaint. Please try again.";
    } finally {
        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});

// Read admin feedback
function getFeedback(value) {
    if (!value) {
        return { comment: "", photoUrl: "" };
    }

    if (typeof value === "object") {
        return {
            comment: value.comment || "",
            photoUrl: value.photoUrl || ""
        };
    }

    try {
        const feedback = JSON.parse(value);

        return {
            comment: feedback.comment || "",
            photoUrl: feedback.photoUrl || ""
        };
    } catch (error) {
        return {
            comment: String(value),
            photoUrl: ""
        };
    }
}

// Display complaints and feedback
function displayComplaints() {
    complaintTable.innerHTML = "";

    if (complaints.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No complaints submitted yet.";

        row.appendChild(cell);
        complaintTable.appendChild(row);

        return;
    }

    complaints.forEach(function(complaint) {
        const row = document.createElement("tr");

        const title = getField(complaint, "title", "Title");
        const category = getField(complaint, "category", "Category");
        const location = getField(complaint, "location", "Location");
        const status = getField(complaint, "status", "Status");
        const feedbackValue = getField(complaint, "feedback", "Feedback");

        const titleCell = document.createElement("td");
        titleCell.textContent = title;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = category;

        const locationCell = document.createElement("td");
        locationCell.textContent = location;

        const statusCell = document.createElement("td");
        const statusLabel = document.createElement("span");

        statusLabel.className = "status";
        statusLabel.textContent = status;

        statusCell.appendChild(statusLabel);

        const feedbackCell = document.createElement("td");
        const feedback = getFeedback(feedbackValue);

        if (feedback.comment) {
            const comment = document.createElement("p");
            comment.textContent = feedback.comment;
            feedbackCell.appendChild(comment);
        }

        if (feedback.photoUrl) {
            const photoLink = document.createElement("a");
            photoLink.href = feedback.photoUrl;
            photoLink.target = "_blank";
            photoLink.rel = "noopener noreferrer";
            photoLink.textContent = "View Feedback Photo";
            feedbackCell.appendChild(photoLink);
        }

        if (!feedback.comment && !feedback.photoUrl) {
            feedbackCell.textContent = "No feedback yet";
        }

        row.appendChild(titleCell);
        row.appendChild(categoryCell);
        row.appendChild(locationCell);
        row.appendChild(statusCell);
        row.appendChild(feedbackCell);

        complaintTable.appendChild(row);
    });
}

// Update statistics
function updateStatistics() {
    const total = complaints.length;

    const pending = complaints.filter(function(item) {
        return getField(item, "status", "Status") === "Submitted";
    }).length;

    const working = complaints.filter(function(item) {
        return getField(item, "status", "Status") === "Working on Problem";
    }).length;

    const resolved = complaints.filter(function(item) {
        return getField(item, "status", "Status") === "Resolved";
    }).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("workingCount").textContent = working;
    document.getElementById("resolvedCount").textContent = resolved;
}

document.getElementById("logoutBtn").addEventListener("click", function() {
    sessionStorage.clear();
    window.location.href = "../../index.html";
});

loadComplaints();

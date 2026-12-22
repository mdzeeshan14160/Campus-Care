
// ==========================================
// CAMPUS CARE - STUDENT DASHBOARD
// ==========================================

const API_URL = "https://script.google.com/macros/s/AKfycbzIZbVNfA9cz9qNjTEp7yKkqkCFzJ3DdNwa0NRkqvH3KxESABR4gUcC-zfNmP_cqmgAUw/exec";

const userEmail = sessionStorage.getItem("userEmail");
const userPasscode = sessionStorage.getItem("userPasscode");
const userRole = sessionStorage.getItem("userRole");

const complaintForm = document.getElementById("complaintForm");
const complaintTable = document.getElementById("complaintTable");
const formMessage = document.getElementById("formMessage");

let complaints = [];


// ==========================================
// LOGIN CHECK
// ==========================================

if (!userEmail || !userPasscode || userRole !== "student") {
    window.location.href = "../../index.html";
}


// ==========================================
// API REQUEST
// ==========================================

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


// ==========================================
// LOAD STUDENT COMPLAINTS
// ==========================================

async function loadComplaints() {
    try {
        formMessage.textContent = "Loading complaints...";

        const url = API_URL +
            "?action=getComplaints" +
            "&email=" + encodeURIComponent(userEmail) +
            "&passcode=" + encodeURIComponent(userPasscode);

        const response = await fetch(url);
        const result = await response.json();

        if (result.success === true) {
            complaints = (result.complaints || []).map(function(item) {
                return {
                    title: item.Title || "",
                    category: item.Category || "",
                    location: item.Location || "",
                    status: item.Status || "Submitted",
                    feedback: item.Feedback || ""
                };
            });

            displayComplaints();
            updateStatistics();

            formMessage.textContent = "";

        } else {
            formMessage.style.color = "#b42318";
            formMessage.textContent =
                result.message || "Unable to load complaints.";
        }

    } catch (error) {
        console.error("Loading error:", error);

        formMessage.style.color = "#b42318";
        formMessage.textContent = "Unable to load complaints.";
    }
}


// ==========================================
// PARSE ADMIN FEEDBACK
// ==========================================

function parseFeedback(value) {
    if (!value) {
        return {
            comment: "",
            photoUrl: ""
        };
    }

    try {
        const feedback = JSON.parse(value);

        if (feedback && typeof feedback === "object") {
            return {
                comment: feedback.comment || "",
                photoUrl: feedback.photoUrl || ""
            };
        }

    } catch (error) {
        // Supports older plain-text feedback.
    }

    return {
        comment: String(value),
        photoUrl: ""
    };
}


// ==========================================
// CREATE TABLE CELL
// ==========================================

function createCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text || "";
    return cell;
}


// ==========================================
// DISPLAY COMPLAINTS AND FEEDBACK
// ==========================================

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

        // Complaint title
        row.appendChild(createCell(complaint.title));

        // Category
        row.appendChild(createCell(complaint.category));

        // Location
        row.appendChild(createCell(complaint.location));

        // Status
        const statusCell = document.createElement("td");

        const statusLabel = document.createElement("span");
        statusLabel.className = "status";
        statusLabel.textContent = complaint.status;

        statusCell.appendChild(statusLabel);
        row.appendChild(statusCell);

        // Admin feedback
        const feedbackCell = document.createElement("td");

        const feedback = parseFeedback(complaint.feedback);

        if (feedback.comment) {
            const comment = document.createElement("p");
            comment.textContent = feedback.comment;
            feedbackCell.appendChild(comment);
        }

        if (feedback.photoUrl) {
            const photoLink = document.createElement("a");

            photoLink.href = feedback.photoUrl;
            photoLink.textContent = "View Feedback Photo";
            photoLink.target = "_blank";
            photoLink.rel = "noopener noreferrer";

            photoLink.style.display = "inline-block";
            photoLink.style.marginTop = "8px";

            feedbackCell.appendChild(photoLink);
        }

        if (!feedback.comment && !feedback.photoUrl) {
            feedbackCell.textContent = "No feedback yet";
        }

        row.appendChild(feedbackCell);

        complaintTable.appendChild(row);
    });
}


// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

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


// ==========================================
// CONVERT PHOTO TO BASE64
// ==========================================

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


// ==========================================
// SUBMIT COMPLAINT
// ==========================================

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

    submitButton.disabled = true;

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

        if (result.success === true) {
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
        submitButton.disabled = false;
    }
});


// ==========================================
// LOGOUT
// ==========================================

document.getElementById("logoutBtn").addEventListener("click", function() {
    sessionStorage.clear();
    window.location.href = "../../index.html";
});


// ==========================================
// INITIAL LOAD
// ==========================================

loadComplaints();

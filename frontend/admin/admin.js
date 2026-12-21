
// CAMPUS CARE - ADMIN DASHBOARD
const API_URL = "https://script.google.com/macros/s/AKfycbzIZbVNfA9cz9qNjTEp7yKkqkCFzJ3DdNwa0NRkqvH3KxESABR4gUcC-zfNmP_cqmgAUw/exec";

const adminEmail = sessionStorage.getItem("userEmail");
const adminPasscode = sessionStorage.getItem("userPasscode");
const adminRole = sessionStorage.getItem("userRole");

let complaints = [];

const table = document.getElementById("complaintTable");
const message = document.getElementById("message");

// LOGIN CHECK
if (!adminEmail || !adminPasscode || adminRole !== "admin") {
    alert("Please login using an admin account.");
    window.location.href = "../../index.html";
} else {
    document.getElementById("adminEmail").textContent = adminEmail;
}

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", function() {
    sessionStorage.removeItem("userEmail");
    sessionStorage.removeItem("userPasscode");
    sessionStorage.removeItem("userRole");
    window.location.href = "../../index.html";
});

// SAFE TEXT DISPLAY
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };
        return entities[character];
    });
}

// CONVERT SHEET DATA
function normalizeComplaint(c) {
    return {
        complaintId: c.Complaint_ID,
        email: c.User_Email,
        role: c.User_Role,
        isAnonymous: c.Is_Anonymous,
        title: c.Title,
        category: c.Category,
        location: c.Location,
        description: c.Description,
        photoUrl: c.Photo_URL,
        status: c.Status,
        createdAt: c.Created_At
    };
}

// LOAD COMPLAINTS
async function loadComplaints() {
    message.textContent = "Loading complaints...";

    try {
        const params = new URLSearchParams({
            action: "getComplaints",
            email: adminEmail,
            passcode: adminPasscode
        });

        const response = await fetch(
            API_URL + "?" + params.toString()
        );

        if (!response.ok) {
            throw new Error("Server response error: " + response.status);
        }

        const result = await response.json();

        // Check the server response
        if (result.success !== true) {
            throw new Error(
                result.message || "Unable to load complaints."
            );
        }

        complaints = (result.complaints || []).map(normalizeComplaint);

        displayStatistics();
        displayComplaints();

        message.textContent = "";
    } catch (error) {
        console.error("Load complaints error:", error);

        message.textContent =
            "Unable to load complaints: " + error.message;

        table.innerHTML = `
            <tr>
                <td colspan="10">Unable to load complaints.</td>
            </tr>
        `;
    }
}

// DASHBOARD STATISTICS
function displayStatistics() {
    const total = complaints.length;

    const submitted = complaints.filter(
        c => c.status === "Submitted"
    ).length;

    const working = complaints.filter(
        c => c.status === "Working on Problem"
    ).length;

    const resolved = complaints.filter(
        c => c.status === "Resolved"
    ).length;

    document.getElementById("totalComplaints").textContent = total;
    document.getElementById("submittedComplaints").textContent = submitted;
    document.getElementById("workingComplaints").textContent = working;
    document.getElementById("resolvedComplaints").textContent = resolved;
}

// DISPLAY COMPLAINTS
function displayComplaints() {
    const searchValue = document.getElementById("searchInput")
        .value.toLowerCase();

    const statusValue = document.getElementById("statusFilter").value;

    const filtered = complaints.filter(c => {
        const searchText = [
            c.complaintId,
            c.title,
            c.category,
            c.location,
            c.description,
            c.email
        ].join(" ").toLowerCase();

        const matchesSearch = searchText.includes(searchValue);

        const matchesStatus =
            statusValue === "all" || c.status === statusValue;

        return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="10">No complaints found.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = filtered.map(c => {
        const photo = c.photoUrl
            ? `<a class="photo-link"
                href="${escapeHTML(c.photoUrl)}"
                target="_blank"
                rel="noopener noreferrer">View Photo</a>`
            : "No Photo";

        const submittedBy =
            String(c.isAnonymous).toLowerCase() === "true"
                ? "Anonymous"
                : escapeHTML(c.email);

        const date = c.createdAt
            ? escapeHTML(new Date(c.createdAt).toLocaleDateString())
            : "N/A";

        return `
            <tr>
                <td>${escapeHTML(c.complaintId)}</td>
                <td>${escapeHTML(c.title)}</td>
                <td>${escapeHTML(c.category)}</td>
                <td>${escapeHTML(c.location)}</td>
                <td>${escapeHTML(c.description)}</td>
                <td>${submittedBy}</td>
                <td>${photo}</td>
                <td>${escapeHTML(c.status)}</td>
                <td>
                    <select
                        class="status-select"
                        id="status-${escapeHTML(c.complaintId)}">
                        <option value="Submitted"
                            ${c.status === "Submitted" ? "selected" : ""}>
                            Submitted
                        </option>
                        <option value="Working on Problem"
                            ${c.status === "Working on Problem" ? "selected" : ""}>
                            Working on Problem
                        </option>
                        <option value="Resolved"
                            ${c.status === "Resolved" ? "selected" : ""}>
                            Resolved
                        </option>
                    </select>
                    <button
                        class="update-btn"
                        data-id="${escapeHTML(c.complaintId)}">
                        Update
                    </button>
                </td>
                <td>${date}</td>
            </tr>
        `;
    }).join("");

    // STATUS UPDATE EVENTS
    document.querySelectorAll(".update-btn").forEach(button => {
        button.addEventListener("click", function() {
            updateComplaintStatus(this.dataset.id);
        });
    });
}

// UPDATE COMPLAINT STATUS
async function updateComplaintStatus(complaintId) {
    const select = document.getElementById("status-" + complaintId);
    const newStatus = select.value;

    if (!confirm("Update complaint status to " + newStatus + "?")) {
        return;
    }

    message.textContent = "Updating status...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                action: "updateStatus",
                email: adminEmail,
                passcode: adminPasscode,
                complaintId: complaintId,
                status: newStatus
            })
        });

        const result = await response.json();

        // Check the server response
        if (result.success !== true) {
            throw new Error(
                result.message || "Status update failed."
            );
        }

        message.textContent = "Status updated successfully!";
        await loadComplaints();
    } catch (error) {
        console.error("Status update error:", error);

        message.textContent =
            "Status update failed: " + error.message;
    }
}

// SEARCH
document.getElementById("searchInput").addEventListener(
    "input",
    displayComplaints
);

// STATUS FILTER
document.getElementById("statusFilter").addEventListener(
    "change",
    displayComplaints
);

// REFRESH
document.getElementById("refreshBtn").addEventListener(
    "click",
    loadComplaints
);

// INITIAL LOAD
if (adminEmail && adminPasscode && adminRole === "admin") {
    loadComplaints();
}

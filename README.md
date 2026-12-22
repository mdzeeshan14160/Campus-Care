# Campus Care – Campus Grievance & Feedback Management Platform

Campus Care is a web-based platform designed to make reporting and managing campus problems easier. Students and faculty can submit complaints, track their status, and receive feedback from the administration.

## Problem Statement

In many colleges, students report problems through verbal communication, phone calls, or messages. These complaints can be difficult to track, manage, and follow up on.

Campus Care provides a centralized platform where campus complaints can be submitted and managed easily.

## Features

- **Student Dashboard:** Students can register, log in, submit complaints, and track their complaints.
- **Faculty Dashboard:** Faculty members can submit and track campus complaints.
- **Admin Dashboard:** Admin can view complaints, search and filter records, and manage complaint status.
- **Anonymous Complaints:** Users can hide their email address from the admin's complaint view.
- **Photo Upload:** Users can attach images to complaints.
- **Complaint Tracking:** Users can check whether a complaint is submitted, being worked on, or resolved.
- **Admin Feedback:** Admin can provide feedback through comments and photos.
- **Dashboard Statistics:** Displays complaint counts and status summaries.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Website structure |
| CSS | Website design |
| JavaScript | Frontend functionality |
| Google Apps Script | Backend and API |
| Google Sheets | Database |
| Google Drive | Complaint and feedback photo storage |
| Firebase Hosting | Website hosting |

## How It Works

1. Students or faculty register and log in.
2. They submit a complaint with its title, category, location, and description.
3. They can optionally attach a photo or select anonymous submission.
4. Complaint details are stored in Google Sheets.
5. Uploaded photos are stored in Google Drive.
6. Admin logs in and views submitted complaints.
7. Admin updates the complaint status.
8. Admin can provide feedback through comments or photos.
9. Users can view their complaint progress and feedback.

## Project Structure

```text
Campus-Grievance-Platform/
│
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
├── firebase.json
├── .firebaserc
├── 404.html
│
├── frontend/
│   ├── student/
│   │   ├── student.html
│   │   ├── student.css
│   │   └── student.js
│   │
│   ├── faculty/
│   │   ├── faculty.html
│   │   ├── faculty.css
│   │   └── faculty.js
│   │
│   └── admin/
│       ├── admin.html
│       ├── admin.css
│       └── admin.js
│
└── assests/
    └── images/
        └── campus.jpg
```

## Live Website

**Website:** https://campus-care-e8ce9.web.app

**GitHub Repository:** https://github.com/mdzeeshan14160/Campus-Care

## Setup Instructions

To run the frontend locally:

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Configure the Google Apps Script API URL in the frontend JavaScript files.
4. Set up a Google Spreadsheet with the required `Users` and `Complaints` sheets.
5. Configure Google Apps Script to connect to the spreadsheet and Google Drive photo folder.
6. Deploy the Apps Script as a web app and configure its URL in the frontend.
7. Open `index.html` using Live Server.

To deploy using Firebase Hosting:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting

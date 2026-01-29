# 🚀 Full-Stack Bulk Email Sender

A powerful, full-stack web application designed to send personalized bulk emails using Excel uploads. Built with a modern architecture separating the Svelte frontend from the Hono/Node.js backend, featuring real-time reporting and SQLite database logging.


![Dashboard Screenshot](screenshots/dashboard-demo.png)
![Report Page ScreenShot](screenshots/reports.png)

## ✨ Key Features

* **Modern Architecture:** Decoupled Frontend (Svelte) and Backend (Hono).
* **Excel Integration:** Upload `.xlsx` files to parse contacts automatically.
* **Smart Personalization:** Use placeholders like `{{Name}}` or `{{Company}}` in your emails.
* **SMTP Configuration:** Support for Gmail (via App Password), Outlook, and custom SMTP servers.
* **Real-time Logging:** Tracks every email sent and saves status (Sent/Failed) in a local SQLite database.
* **Reporting Dashboard:** Visual interface to view email history and error logs.

---

## 🛠️ Tech Stack

### **Frontend**
* **Framework:** Svelte (Vite)
* **Styling:** Tailwind CSS
* **HTTP Client:** Fetch API wrapper
* **Routing:** Svelte-routing (File-based)

### **Backend**
* **Runtime:** Node.js
* **Framework:** Hono (Lightweight & Fast)
* **Database:** Better-SQLite3 (Serverless, local DB)
* **Email Engine:** Nodemailer
* **File Parsing:** SheetJS (XLSX)

---

## 📂 Project Structure

```bash
root/
├── src/                  # Backend Source Code
│   ├── routes/           # API Routes (auth, send, report, config)
│   ├── services/         # Business Logic (Email, File, Database)
│   └── app.ts            # Entry Point
├── frontend/             # Frontend Source Code
│   ├── src/routes/       # Svelte Pages
│   └── src/lib/          # Components & Utilities
├── data/                 # SQLite Database Storage
└── package.json          # Root Dependencies


Setup & Installation
Follow these steps to run the project locally.

Prerequisites
Node.js (v18 or higher)

Git

1. Clone the Repository

git clone <your-repo-url>
cd <project-folder-name>

2. Backend Setup
The backend runs on port 3000.

# Install Backend Dependencies
npm install

# Start the Backend Server
npm run dev

You should see: 🚀 Server starting on http://localhost:3000

3. Frontend Setup
Open a new terminal (keep the backend running) and navigate to the frontend folder.

cd frontend

# Install Frontend Dependencies
npm install

# Start the Frontend
npm run dev
The frontend runs on http://localhost:5173

Usage Guide
Step 1: Account Setup
Open http://localhost:5173.

Click Signup to create a local account.



Step 2: Configure SMTP
Navigate to SMTP Config.

Enter details for your provider (e.g., Gmail):

Host: smtp.gmail.com

Port: 587

User: Your Gmail address.

Password: IMPORTANT: Use a Google App Password, NOT your login password.

Step 3: Prepare Excel File
Create an Excel file (.xlsx) with a header row. "Email" is mandatory and Case Sensitive

Name,Email,Company
Ayush,ayush@test.com,TechCorp
User2,user2@test.com,DemoInc

Step 4: Send Campaign
Go to Send Email.

Upload your Excel file.

Draft your email using placeholders:

"Hi {{Name}}, welcome to {{Company}}!"

Click Send.

Step 5: View Reports
Go to the Reports page to see the status of sent emails.


API Documentation
The backend exposes the following RESTful endpoints:

Auth
POST /auth/signup - Register a new user.

POST /auth/login - Authenticate user & receive session cookie.

Configuration
GET /config/smtp - specific SMTP settings.

POST /config/smtp - Save/Update SMTP settings.

Email Operations
POST /send - Upload Excel & trigger bulk emails.

Body: multipart/form-data (file, subject, content, configId).

GET /reports - Fetch email logs for the logged-in user.

⚠️ Troubleshooting
1. "Invalid Login: 535-5.7.8 Username and Password not accepted"

Cause: You are using your main Google password.

Fix: Generate an App Password from Google Security Settings.

2. "Reports page is empty after sending"

Cause: Database session mismatch or clean logic not triggered.

Fix: Logout and Login again to refresh the session ID.

3. "Failed to send to undefined"

Cause: Excel header is incorrect.

Fix: Ensure the email column is named Email (Capital 'E').
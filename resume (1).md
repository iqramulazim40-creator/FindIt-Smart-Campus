# FindIt — Smart Campus Lost & Found System

**Course:** Web Technology (IT-603)  
**Program & Semester:** BS Information Technology (BSIT), 5th Semester  
**Submitted by:** Iqra Bibi  
**Roll No.:** BS-IT-36-M-B  
**Submitted to:** Mam Nabiha Komal  
**Institution:** University of Layyah  
**Date of Submission:** December 2026

---

## Declaration

I declare that this project report titled **“FindIt — Smart Campus Lost & Found System”** is my own work. It has been developed individually as part of the Web Technology (IT-603) course requirements at the University of Layyah.

This project has not been submitted anywhere else for any other course or degree. All sources of information, text, images, and code used from other work have been properly cited and acknowledged.

**Student Name:** Iqra Bibi  
**Roll No.:** BS-IT-36-M-B  
**Signature:** ____________________  
**Date:** December 2026

---

## Abstract

Lost and found management in educational institutions can be difficult when information about misplaced belongings is shared informally or maintained through separate records. Students may not know where to report an item, how to check whether it has been found, or how to contact the responsible person.

**FindIt — Smart Campus Lost & Found System** is a web-based application designed to organize the reporting and management of lost and found items within a campus. The system provides student functions for account registration, login, submitting lost or found reports, browsing available reports, viewing item details, and receiving notifications.

An administrator manages submitted reports, reviews and approves them, checks possible lost-and-found matches through an admin-only Smart Matches section, confirms verified matches, and updates handover and recovery statuses.

The application uses HTML, Tailwind CSS, and JavaScript for frontend development, Node.js and Express.js for backend processing, MongoDB Atlas for database storage, and Mongoose for database interaction. JWT-based authentication and role-based access help separate student and administrator functions.

The project provides a centralized platform for managing campus lost and found reports and improving communication between students and administrators. The frontend is published on Netlify, while the backend API is hosted on Railway and uses MongoDB Atlas.

**Keywords:** Lost and Found, Campus Management, Web Application, HTML, Tailwind CSS, JavaScript, Node.js, Express.js, MongoDB.

---

## Table of Contents

- [Chapter 1: Introduction](#chapter-1-introduction)
  - [1.1 Background](#11-background)
  - [1.2 Problem Statement](#12-problem-statement)
  - [1.3 Objectives](#13-objectives)
  - [1.4 Scope](#14-scope)
  - [1.5 Significance of the Project](#15-significance-of-the-project)
- [Chapter 2: Review of Existing Systems](#chapter-2-review-of-existing-systems)
  - [2.1 Similar Systems](#21-similar-systems)
  - [2.2 Comparison](#22-comparison)
  - [2.3 Gap Identified](#23-gap-identified)
- [Chapter 3: Requirements Analysis](#chapter-3-requirements-analysis)
  - [3.1 Users and Stakeholders](#31-users-and-stakeholders)
  - [3.2 Functional Requirements](#32-functional-requirements)
  - [3.3 Non-Functional Requirements](#33-non-functional-requirements)
  - [3.4 Use Case Overview](#34-use-case-overview)
  - [3.5 Assumptions and Constraints](#35-assumptions-and-constraints)
  - [3.6 Software and Hardware Requirements](#36-software-and-hardware-requirements)
- [Chapter 4: System Design](#chapter-4-system-design)
  - [4.1 System Architecture](#41-system-architecture)
  - [4.2 Technology Stack](#42-technology-stack)
  - [4.3 Flowchart / Data Flow](#43-flowchart--data-flow)
  - [4.4 Interface Design](#44-interface-design)
- [Chapter 5: Implementation](#chapter-5-implementation)
  - [5.1 Development Environment](#51-development-environment)
  - [5.2 Project Folder Structure](#52-project-folder-structure)
  - [5.3 Frontend](#53-frontend)
  - [5.4 Backend](#54-backend)
  - [5.5 Database Connection and Models](#55-database-connection-and-models)
  - [5.6 Main Features](#56-main-features)
  - [5.7 Security Measures](#57-security-measures)
  - [5.8 Challenges Faced and Solutions](#58-challenges-faced-and-solutions)
- [Chapter 6: Deployment](#chapter-6-deployment)
  - [6.1 Hosting Platform and Live Links](#61-hosting-platform-and-live-links)
  - [6.2 Deployment Overview](#62-deployment-overview)
- [Chapter 7: Conclusion and Future Work](#chapter-7-conclusion-and-future-work)
  - [7.1 Conclusion](#71-conclusion)
  - [7.2 Limitations](#72-limitations)
  - [7.3 Future Enhancements](#73-future-enhancements)
- [References](#references)
- [Appendix A: User Manual](#appendix-a-user-manual)
- [Appendix B: Individual Contribution](#appendix-b-individual-contribution)

---

# Chapter 1: Introduction

## 1.1 Background

Educational institutions are places where students carry personal belongings such as books, wallets, mobile phones, identity cards, keys, bags, and other important items. Sometimes students forget or lose these belongings in classrooms, laboratories, libraries, cafeterias, and other campus areas.

Traditional lost and found methods often depend on verbal communication, notice boards, or social media groups. These methods can make it difficult to manage reports and track the status of lost items.

FindIt is developed to provide a centralized web-based platform where students can report lost and found items and administrators can manage these reports efficiently.

## 1.2 Problem Statement

In many educational institutions, there is no centralized digital system for managing lost and found belongings. Students may face difficulties when trying to locate missing items or inform others about items they have found.

Manual reporting methods can result in delayed communication, missing information, duplicate reports, and difficulty tracking the recovery process.

FindIt addresses these problems by providing an organized online reporting system with administrator approval, possible-match suggestions, and notifications.

## 1.3 Objectives

The main objectives of the project are:

1. To develop a web-based Lost and Found Management System for campus students.
2. To provide students with the ability to submit Lost and Found reports.
3. To allow students to browse reports and view item details.
4. To provide an administrator dashboard for managing and approving reports.
5. To implement a Smart Matches feature for identifying possible matching reports.
6. To provide notifications for report status, match confirmation, and item recovery.

## 1.4 Scope

The scope of FindIt includes:

- Student registration and login.
- Lost and Found item reporting.
- Browsing available reports.
- Viewing individual item details.
- Student dashboard and My Reports.
- User profile management.
- In-app notifications.
- Administrator dashboard.
- Report approval and rejection.
- Admin-only Smart Matches.
- Match confirmation and recovery management.

The current project does not provide automatic physical item identification, GPS tracking, or email/SMS notifications. In-app notifications are used for system updates.

## 1.5 Significance of the Project

FindIt is useful for students and administrators because it provides a centralized platform for managing lost and found items.

Students can submit reports and check updates. Administrators can review reports, identify possible matches, and manage the recovery process. The system reduces dependence on informal communication and improves organization.

---

# Chapter 2: Review of Existing Systems

## 2.1 Similar Systems

Several methods are commonly used to manage lost and found items.

### 1. Manual Lost and Found System

In this method, students report missing items to the administration office. Records may be maintained in registers or on notice boards. This method requires manual effort and makes searching difficult.

### 2. Social Media Groups

Students share information about lost and found belongings through social media groups. Although communication is easy, old posts can become difficult to find, and report tracking is limited.

### 3. Online Lost and Found Platforms

Some online platforms allow users to post lost and found item details. However, general platforms may not provide the specific administrator-controlled approval and recovery workflow required by a campus.

## 2.2 Comparison

| Feature | Manual System | Social Media | FindIt |
|---|---|---|---|
| Item Reporting | Manual | Posts | Online Form |
| Search | Difficult | Limited | Browse and Search |
| User Dashboard | No | No | Yes |
| Admin Approval | Manual | Limited | Yes |
| Smart Matches | No | No | Yes |
| Notifications | Manual | Replies | In-app |
| Recovery Tracking | Manual | Limited | Yes |

## 2.3 Gap Identified

Existing methods do not always provide a centralized platform for structured reporting, administrator approval, possible-match review, and recovery tracking.

FindIt fills this gap by combining these features into one campus-focused web application. It also provides an administrator-only Smart Matches section where possible matches can be reviewed and confirmed.

---

# Chapter 3: Requirements Analysis

## 3.1 Users and Stakeholders

| User Type | Description |
|---|---|
| Visitor | Can access public-facing pages and account entry points. |
| Registered Student | Can submit reports, browse items, manage personal reports, and receive notifications. |
| Administrator | Can manage reports, approve or reject reports, review Smart Matches, and manage recovery. |

## 3.2 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | The system shall allow students to register and log in. | High |
| FR-2 | The system shall allow students to submit Lost and Found reports. | High |
| FR-3 | The system shall allow users to browse available reports. | High |
| FR-4 | The system shall allow administrators to approve or reject reports. | High |
| FR-5 | The system shall provide Smart Matches for administrator review. | High |
| FR-6 | The system shall provide notifications about report and recovery updates. | High |

## 3.3 Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Security | Protected functions require authentication and correct authorization. |
| NFR-2 | Performance | Pages and operations should respond within a reasonable time. |
| NFR-3 | Usability | The interface should be easy to understand and use. |
| NFR-4 | Responsiveness | The interface should support desktop and mobile screens. |
| NFR-5 | Browser Compatibility | The application should work in modern web browsers. |

## 3.4 Use Case Overview

The system has two main user roles:

- **Student:** registers or logs in, submits Lost or Found reports, browses available items, views item details, manages personal reports and profile information, and receives notifications.
- **Administrator:** logs in using an authorized account, reviews and approves or rejects reports, reviews possible matches, confirms verified matches, manages handover, and marks items as recovered.

Administrative actions are restricted to authorized administrators.

## 3.5 Assumptions and Constraints

- Users need an internet connection to access the hosted application and database-connected features.
- Students must register or log in to use protected functions.
- Only authorized administrators can access administrative functions.
- Smart Matches are suggestions and require administrator verification.
- The system depends on MongoDB Atlas availability.
- Hosting services may have usage limits and deployment availability restrictions.

## 3.6 Software and Hardware Requirements

| Item | Specification |
|---|---|
| Operating System | Windows |
| Processor | Dual Core or higher recommended |
| RAM | 4 GB minimum recommended |
| Web Browser | Google Chrome or another modern browser |
| Runtime | Node.js |
| Database | MongoDB Atlas |
| Code Editor | Visual Studio Code |
| Frontend | HTML, Tailwind CSS, JavaScript |
| Backend | Node.js and Express.js |

---

# Chapter 4: System Design

## 4.1 System Architecture

FindIt follows a client-server architecture. The frontend runs in the user's browser and communicates with the backend through API routes. The backend uses Mongoose to interact with MongoDB Atlas.

```text
Student / Administrator
          |
          v
   Web Browser
 HTML + Tailwind CSS
     + JavaScript
          |
       HTTPS
          |
          v
   Backend API (Railway)
     Node.js + Express
          |
       Mongoose
          |
          v
     MongoDB Atlas
       FindIt DB
```

The frontend website is published on Netlify. The backend API is hosted separately on Railway, and application data is stored in MongoDB Atlas.

## 4.2 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | HTML | Page structure |
| Styling | Tailwind CSS | Responsive design |
| Frontend Logic | JavaScript | User interactions |
| Backend Runtime | Node.js | Server-side environment |
| Framework | Express.js | API development |
| Database | MongoDB Atlas | Data storage |
| ODM | Mongoose | Database models and operations |
| Authentication | JSON Web Token (JWT) | Authenticated access |
| Frontend Hosting | Netlify | Publishing the website |
| Backend Hosting | Railway | Hosting the backend API |

## 4.3 Flowchart / Data Flow

The main system workflow is:

1. Student opens FindIt.
2. Student registers or logs in.
3. Student submits a Lost or Found report.
4. Backend validates and processes the report.
5. The report is stored in the database with its initial status.
6. Administrator reviews the report.
7. Administrator approves or rejects it.
8. Approved reports can be considered for possible matches.
9. Administrator reviews Smart Matches.
10. Administrator confirms a verified match.
11. Relevant students receive in-app notifications.
12. Administrator updates handover and recovery status.
13. Students receive notifications about the recovery process.

## 4.4 Interface Design

The interface uses a dark navy theme with yellow highlights. It provides simple navigation and separate pages for different functions.

Main pages include:

- Home Page
- Browse Page
- Report Page
- Item Details Page
- Login / Sign Up Page
- Student Dashboard
- My Reports
- Notifications
- Profile
- Admin Dashboard
- Smart Matches

---

# Chapter 5: Implementation

## 5.1 Development Environment

The project was developed using Visual Studio Code on Windows.

The technologies used include:

- HTML for page structure.
- Tailwind CSS for styling.
- JavaScript for frontend functionality.
- Node.js for backend runtime.
- Express.js for API routes.
- MongoDB Atlas for database storage.
- Mongoose for database operations.
- JWT for authentication.

For local development, the backend can be started using:

```bash
npm install
npm start
```

The `npm start` command runs the configured Node.js server (`node server.js`). The local backend server uses port `5000`.

## 5.2 Project Folder Structure

The GitHub repository contains the frontend and backend in the same main project folder. The frontend folder is named `Frontened` in the current repository.

```text
FindIt-Smart-Campus/
|
|-- Frontened/
|   |-- HTML pages
|   |-- JavaScript files
|   |-- frontend assets
|
|-- routes/
|   |-- authRoutes.js
|   |-- reportRoutes.js
|   |-- notificationRoutes.js
|   |-- profileRoutes.js
|
|-- models/
|   |-- User.js
|   |-- Report.js
|   |-- Notification.js
|
|-- middleware/
|   |-- authMiddleware.js
|
|-- server.js
|-- createAdmin.js
|-- package.json
|-- package-lock.json
|-- input.css
|-- output.css
|-- style.css
|-- Logo.jpg
|-- College.jpg
|-- .gitignore
|-- .env (local environment file; not committed)
```

The `Frontened` folder contains the website pages, their JavaScript functionality, and frontend assets. The `routes` folder contains backend API routes. The `models` folder defines database models, while `middleware` contains authentication and authorization middleware.

The `.env` file stores private configuration values and must not be uploaded to a public repository.

## 5.3 Frontend

The frontend is developed using HTML, Tailwind CSS, and JavaScript. It provides separate interfaces for students and administrators.

Main frontend pages include:

| Page | Purpose |
|---|---|
| `index.html` | Home Page |
| `Login.html` | Login and Sign Up |
| `Browse.html` | Browse Items |
| `Report.html` | Submit Lost or Found Report |
| `Smart Matches.html` | Administrator match review |
| `Dashboard.html` | Student Dashboard |
| `My Reports.html` | View personal reports |
| `Item Details.html` | View item information |
| `Notifications.html` | View system notifications |
| `Profile.html` | Manage user profile |
| `Admin-Dashboard.html` | Administrator Dashboard |

The interface is designed with a responsive layout to support desktop and mobile screens.

## 5.4 Backend

The backend is developed using Node.js and Express.js. It processes frontend requests, applies authentication and authorization checks, and communicates with MongoDB Atlas through Mongoose.

Main backend files and folders include:

| File / Folder | Purpose |
|---|---|
| `server.js` | Main backend server |
| `createAdmin.js` | Creates the administrator account |
| `routes/` | Contains API route files |
| `authRoutes.js` | Login and registration APIs |
| `reportRoutes.js` | Lost and Found report APIs |
| `notificationRoutes.js` | Notification APIs |
| `profileRoutes.js` | User profile APIs |
| `models/` | MongoDB data models |
| `middleware/` | Authentication and authorization checks |

The backend provides separate access permissions for students and administrators.

## 5.5 Database Connection and Models

FindIt uses MongoDB Atlas as its database and Mongoose for database operations.

**Database name:** `findit`

The project includes records for users, reports, and notifications.

### User Model

User information includes account and profile details required by the application, along with the user's role for separating student and administrator permissions.

### Report Model

Report information includes:

- User ID
- Report Type (Lost / Found)
- Item Name
- Category
- Date
- Location
- Description
- Student Name and contact information
- Image information
- Report Status
- Matched Report ID, where applicable

### Notification Model

Notification information includes:

- Notification Type
- Related Report IDs
- Match Percentage, where applicable
- Action Required
- Read Status

Database credentials and JWT secrets are stored in environment variables and must not be included in screenshots or public source-code sharing.

## 5.6 Main Features

### 1. User Registration and Login

Students can create accounts and log in to access their personal features.

### 2. Lost and Found Reporting

Students can submit reports containing item information, including item name, category, date, location, description, and image where provided.

### 3. Browse Items

Users can browse available reports and view item information.

### 4. Student Dashboard

Students can review their reports and account activity.

### 5. Admin Dashboard

Administrators can view and manage submitted reports, including report approval and rejection.

### 6. Smart Matches

The system provides possible matching Lost and Found reports for administrator review. The administrator verifies the information and confirms a match.

### 7. Notifications

The system provides in-app notifications related to report status, possible matches, confirmed matches, handover, and recovery.

### 8. Item Handover and Recovery

The administrator manages the handover process and updates the recovery status. Relevant students receive notifications about the process.

## 5.7 Security Measures

The project includes the following security-related mechanisms:

- JWT-based authentication.
- Role-based access control.
- Separate student and administrator permissions.
- Protected administrative pages and operations.
- Environment variables for sensitive configuration.
- Backend authorization checks for protected operations.

## 5.8 Challenges Faced and Solutions

| Challenge | How it was solved |
|---|---|
| Backend setup | Configured the Node.js and Express.js server. |
| MongoDB connection | Configured database network access and connection settings. |
| Frontend and backend integration | Connected frontend functionality with backend API routes. |
| Admin access control | Implemented role-based access checks. |
| Smart Matches workflow | Separated possible-match suggestions from administrator confirmation. |
| Notification management | Connected notification functionality with the backend workflow. |
| Deployment configuration | Configured separate frontend and backend hosting services and production API settings. |

---

# Chapter 6: Deployment

## 6.1 Hosting Platform and Live Links

The FindIt application is deployed using separate hosting services for the frontend and backend.

**Frontend Hosting Platform:** Netlify  
**Frontend Website URL:** [https://findit-smart-campus.netlify.app/](https://findit-smart-campus.netlify.app/)

**Backend Hosting Platform:** Railway  
**Backend API Base URL:** [https://findit-smart-campus-production-8e2cb518.up.railway.app](https://findit-smart-campus-production-8e2cb518.up.railway.app)

**Database:** MongoDB Atlas  
**Database Name:** `findit`

The frontend website communicates with the backend API hosted on Railway. MongoDB Atlas stores the application data. Private database credentials and authentication secrets are configured through environment variables and are not included in this report.

## 6.2 Deployment Overview

The deployment process involved the following steps:

1. Prepared the frontend and backend project files.
2. Stored the project source code in the GitHub repository.
3. Configured the frontend hosting service on Netlify.
4. Published the frontend website and verified the public website URL.
5. Configured the backend service on Railway.
6. Added the required production environment variables to the backend hosting service.
7. Connected the backend to MongoDB Atlas.
8. Configured the frontend to use the deployed Railway API URL.
9. Tested the website and its main student and administrator workflows.

For local development, the backend can also be run from the project folder using `npm install` followed by `npm start`.

---

# Chapter 7: Conclusion and Future Work

## 7.1 Conclusion

FindIt — Smart Campus Lost & Found System is a web-based application developed to improve the management of lost and found items in an educational institution.

The project provides students with registration, login, report submission, browsing, personal dashboards, and notifications. It also provides administrators with report management, approval, Smart Matches review, match confirmation, and recovery management.

The project uses HTML, Tailwind CSS, JavaScript, Node.js, Express.js, MongoDB Atlas, and Mongoose. The frontend is hosted on Netlify, and the backend API is hosted on Railway.

The main objective of developing an organized campus lost and found platform has been achieved through the implementation of student and administrator workflows.

## 7.2 Limitations

The current system has some limitations:

1. Smart Matches suggestions require administrator verification before a match is confirmed.
2. The system depends on internet access and database connectivity for its hosted features.
3. Email and SMS notifications are not included; the system uses in-app notifications.
4. The system does not provide physical GPS tracking of belongings.
5. The current implementation is designed for a campus-focused workflow.

## 7.3 Future Enhancements

The following features can be considered for future versions:

1. Email verification for user accounts.
2. Email notifications for important report updates.
3. More advanced searching and filtering.
4. Improved accessibility.
5. More detailed administrator analytics.
6. Audit logs for administrative activities.
7. Institution-approved identity verification.
8. Further improvements to the mobile user experience.

---

# References

The following online resources were consulted during the design and development of the FindIt — Smart Campus Lost & Found System.

1. OpenJS Foundation, “Node.js Documentation.” Available: [https://nodejs.org/docs](https://nodejs.org/docs)
2. OpenJS Foundation, “Express.js Documentation.” Available: [https://expressjs.com/](https://expressjs.com/)
3. MongoDB, “MongoDB Manual.” Available: [https://www.mongodb.com/docs/manual/](https://www.mongodb.com/docs/manual/)
4. Mongoose, “Mongoose Documentation.” Available: [https://mongoosejs.com/docs/](https://mongoosejs.com/docs/)
5. Tailwind Labs, “Tailwind CSS Documentation.” Available: [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
6. IETF, “JSON Web Token (JWT), RFC 7519,” May 2015. Available: [https://www.rfc-editor.org/rfc/rfc7519](https://www.rfc-editor.org/rfc/rfc7519)
7. WHATWG, “HTML Living Standard.” Available: [https://html.spec.whatwg.org/](https://html.spec.whatwg.org/)
8. MDN Web Docs, “JavaScript Guide.” Available: [https://developer.mozilla.org/docs/Web/JavaScript/Guide](https://developer.mozilla.org/docs/Web/JavaScript/Guide)

---

# Appendix A: User Manual

## A. Student User Guide

### Step 1: Open the Website

Open the FindIt application in a web browser using the public website link.

### Step 2: Create an Account

Open the Sign Up page and enter the required information.

### Step 3: Login

Enter your registered email and password.

### Step 4: Submit a Report

Open the Report page and select Lost or Found. Enter item details such as name, category, date, location, and description.

### Step 5: Browse Items

Open the Browse page to view available reports.

### Step 6: View Item Details

Select an item to view its complete information.

### Step 7: Check My Reports

Open My Reports to review your submitted reports.

### Step 8: View Notifications

Open Notifications to check updates about reports and recovery.

### Step 9: Manage Profile

Open Profile to review or update your account information.

## B. Administrator User Guide

1. Log in using an authorized administrator account.
2. Open the Admin Dashboard.
3. Review submitted Lost and Found reports.
4. Approve or reject submitted reports.
5. Open Smart Matches to view possible matches.
6. Review item information and confirm a verified match.
7. Manage the item handover process.
8. Mark the item as recovered when the recovery process is complete.
9. Check notifications for workflow updates.

---

# Appendix B: Individual Contribution

This is an individual project. All project activities were completed by the student.

**Student Name:** Iqra Bibi  
**Program:** BS Information Technology  
**Semester:** 5th Semester  
**Course:** Web Technology (IT-603)  
**Instructor:** Mam Nabiha Komal

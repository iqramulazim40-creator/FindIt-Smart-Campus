Course: Web Technology (IT-603) 
Program & Semester: BS Information Technology (BSIT), 
5th Semester 
Submitted by: Iqra Bibi                                             
Roll No: BS-IT-36-M-B 
Submitted to: Mam Nabiha Komal 
Date of submission: December 2026 
Declaration 
I declare that this project report titled "FindIt — Smart Campus Lost & Found System" is my 
own work. It has been developed individually as part of the Web Technology (IT-603) course 
requirements at the University of Layyah. 
This project has not been submitted anywhere else for any other course or degree. All sources 
of information, text, images, and code used from other work have been properly cited and 
acknowledged. 
Student Name: Iqra Bibi         Roll No.: BS-IT-36-M-B         Signature: ________ 
Date: December 2026 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
ABSTRACTI 
Lost and found management in educational institutions can be difficult when information 
about misplaced belongings is shared informally or maintained through separate records. 
Students may not know where to report an item, how to check whether it has been found, or 
how to contact the responsible person. 
FindIt — Smart Campus Lost & Found System is a web-based application designed to organize 
the reporting and management of lost and found items within a campus. The system provides 
student functions for account registration, login, submitting lost or found reports, browsing 
available reports, viewing item details, and receiving notifications. 
An administrator manages submitted reports, reviews and approves them, checks possible 
lost-and-found matches through an admin-only Smart Matches section, confirms verified 
matches, and updates handover and recovery statuses. 
The application uses HTML, Tailwind CSS, and JavaScript for frontend development, Node.js 
and Express.js for backend processing, MongoDB Atlas for database storage, and Mongoose 
for database interaction. JWT-based authentication and role-based access help separate 
student and administrator functions. 
The project provides a centralized platform for managing campus lost and found reports and 
improving communication between students and administrators. 
 
Keywords: Lost and Found, Campus Management, Web Application, HTML, Tailwind CSS, 
Node.js, MongoDB. 
 
 
 
 
 
 
 
 
 
 
 
Table of Contents: 
Chapter 1: Introduction……………………………………………………………………………………………………1 
  1.1 Background…………………………………………………………………………………………………………………….  
  1.2 Problem Statement………………………………………………………………………………………………………… 
  1.3 Objectives………………………………………………………………………………………………………………………. 
  1.4 Scope……………………………………………………………………………………………………………………………… 
  1.5 Significance of the Project………………………………………………………………………………………………. 
Chapter 2: Review of Existing Systems………………………………………………………………………………2 
  2.1 Similar Systems………………………………………………………………………………………………………………. 
  2.2 Comparison……………………………………………………………………………………………………………………. 
  2.3 Gap Identified………………………………………………………………………………………………………………… 
Chapter 3: Requirements Analysis……………………………………………………………………………………….3 
  3.1 Users and Stakeholders………………………………………………………………………………………………….. 
  3.2 Functional Requirements……………………………………………………………………………………………….. 
  3.3 Non-Functional Requirements……………………………………………………………………………………….. 
  3.4 Use Case Diagram…………………………………………………………………………………………………………… 
  3.5 Assumptions and Constraints…………………………………………………………………………………………. 
  3.6 Software and Hardware Requirements…………………………………………………………………………… 
Chapter 4: System Design…………………………………………………………………………………………………….4 
  4.1 System Architecture……………………………………………………………………………………………………….. 
  4.2 Technology Stack……………………………………………………………………………………………………………. 
  4.3 Flowchart / Data Flow……………………………………………………………………………………………………. 
  4.4 Interface Design……………………………………………………………………………………………………………… 
Chapter 5: Implementation………………………………………………………………………………………………….5 
  5.1 Development Environment…………………………………………………………………………………………….. 
  5.2 Project Folder Structure…………………………………………………………………………………………………. 
  5.3 Frontend………………………………………………………………………………………………………………………… 
  5.4 Backend…………………………………………………………………………………………………………………………. 
  5.5 Database Connection and Models………………………………………………………………………………….. 
  5.6 Main Features………………………………………………………………………………………………………………… 
  5.7 Security Measures………………………………………………………………………………………………………….. 
  5.8 Challenges Faced and Solutions……………………………………………………………………………………… 
Chapter 6: Deployment………………………………………………………………………………………………………..6 
  6.1 Hosting Platform and Live Link……………………………………………………………………………………….. 
  6.2 Deployment Steps………………………………………………………………………………………………………….. 
Chapter 7: Conclusion and Future Work………………………………………………………………………………7 
  7.1 Conclusion……………………………………………………………………………………………………………………… 
  7.2 Limitations……………………………………………………………………………………………………………………… 
  7.3 Future Enhancements……………………………………………………………………………………………………. 
References…………………………………………………………………………………………………………………………….. 
Appendix A: User Manual……………………………………………………………………………………………………… 
Appendix B: Individual Contribution…………………………………………………………………………………….. 
 
 
Chapter 1: Introduction 
 
1.1 Background 
 
Educational institutions are places where students carry personal belongings such as books, 
wallets, mobile phones, identity cards, keys, bags, and other important items. Sometimes 
students forget or lose these belongings in classrooms, laboratories, libraries, cafeterias, and 
other campus areas. 
Traditional lost and found methods often depend on verbal communication, notice boards, 
or social media groups. These methods can make it difficult to manage reports and track the 
status of lost items. 
FindIt is developed to provide a centralized web-based platform where students can report 
lost and found items and administrators can manage these reports efficiently. 
 
1.2 Problem Statement 
 
In many educational institutions, there is no centralized digital system for managing lost and 
found belongings. Students may face difficulties when trying to locate missing items or inform 
others about items they have found. 
Manual reporting methods can result in delayed communication, missing information, 
duplicate reports, and difficulty tracking the recovery process. 
FindIt addresses these problems by providing an organized online reporting system with 
administrator approval, possible-match suggestions, and notifications. 
 
1.3 Objectives 
 
The main objectives of the project are: 
 
1. To develop a web-based Lost and Found Management System for campus students. 
2. To provide students with the ability to submit Lost and Found reports. 
3. To allow students to browse reports and view item details. 
4. To provide an administrator dashboard for managing and approving reports. 
5. To implement a Smart Matches feature for identifying possible matching reports. 
6. To provide notifications for report status, match confirmation, and item recovery. 
 
1.4 Scope 
 
The scope of FindIt includes: 
 
 Student registration and login. 
 Lost and Found item reporting. 
 Browsing available reports. 
 Viewing individual item details. 
 Student dashboard and My Reports. 
 User profile management. 
 Notifications. 
 Administrator dashboard. 
 Report approval and rejection. 
 Admin-only Smart Matches. 
 Match confirmation and recovery management. 
 
The current project does not claim public deployment, automatic physical item identification, 
GPS tracking, or email/SMS integration. 
 
1.5 Significance of the Project 
 
FindIt is useful for students and administrators because it provides a centralized platform for 
managing lost and found items. 
Students can easily submit reports and check updates. Administrators can review reports, 
identify possible matches, and manage the recovery process. The system reduces 
dependence on informal communication and improves organization. 
 
 
Chapter 2: Review Of Existing Systems 
 
2.1 Similar Systems 
 
Several methods are commonly used to manage lost and found items. 
 
1. Manual Lost and Found System 
In this method, students report missing items to the administration office. Records may be 
maintained in registers or on notice boards. This method requires manual effort and makes 
searching difficult. 
 
2. Social Media Groups 
Students share information about lost and found belongings through social media groups. 
Although communication is easy, old posts can become difficult to find, and report tracking is 
limited. 
 
3. Online Lost and Found Platforms 
 
Some online platforms allow users to post lost and found item details. However, general 
platforms may not provide the specific administrator-controlled approval and recovery 
workflow required by a campus. 
 
2.2 Comparison 
 
Feature                            Manual System                         Social Media                       FindIt       
Item Reporting               Manual                                        Posts                                    Online Form  
Search                              Difficult                                        Limited                                Browse    
User Dashboard             No                                                 No                                         Yes         
Admin Approval             Manual                                        Limited                                 Yes        
Smart Matches               No                                                No                                          Yes          
Notifications                   Manual                                        Replies                                  In-app       
Recovery Tracking         Manual                                        Limited                                  Yes 
 
2.3 Gap Identified 
 
Existing methods do not always provide a centralized platform for structured reporting, 
administrator approval, possible-match review, and recovery tracking. 
 
FindIt fills this gap by combining these features into one campus-focused web application. It 
also provides an administrator-only Smart Matches section where possible matches can be 
reviewed and confirmed. 
 
Chapter 3: Requirements Analysis 
 
3.1 Users and Stakeholders 
 
User Type Description 
Visitor Can access public-facing pages and account entry points.   
Registered Student Can submit reports, browse items, manage personal 
reports, and receive notifications 
Admin Can manage reports, approve or reject reports, review 
Smart Matches, and manage recovery. 
 
3.2 Functional Requirements 
 
The system shall provide the following functions: 
ID Requirement Priority 
FR-1 The system shall allow students to register and login High 
FR-2 The system shall allow students to submit Lost and Found 
reports. 
High 
FR-3 The system shall allow users to browse available reports. High 
FR-4 The system shall allow administrators to approve or reject 
reports. 
High 
FR-5 The system shall provide Smart Matches for administrator 
review. 
High 
FR-6 The system shall send notifications about report and 
recovery updates. 
High 
Table 3.2: Functional requirements 
. 
3.3 Non-Functional Requirements 
 
ID Category Requirement 
NFR-1 Security Protected functions should require authentication 
and correct authorization. 
NFR-2 Performance Pages and operations should respond within a 
reasonable time. 
NFR-3 Usability The interface should be easy to understand and use. 
NFR-4 Responsiveness The interface should support desktop and mobile 
screens.                     | 
NFR-5 Browser compatibility The application should work in modern web 
browsers. 
Table 3.3: Non-functional requirements 
 
 
3.4 Use Case Diagram 
 
A use case diagram represents the interaction between different users and the system. 
                            
 
3.5 Assumptions and Constraints 
 
 Users must have an internet connection to access the database-connected application. 
 Students must register or log in to use protected functions. 
 Only authorized administrators can access administrative functions. 
 Smart Matches are suggestions and require administrator verification. 
 The system depends on MongoDB Atlas availability. 
 Public hosting has not been confirmed. 
 
3.6 Software and Hardware Requirements 
 
Item Specification 
Operating system Windows    
Processor Dual Core or higher recommended 
RAM 4 GB minimum recommended 
Web browser Google Chrome   
Node.js version v24.21.0 
Database MongoDB Atlas     
Code editor Visual Studio Code 
Frontend HTML, Tailwind CSS, JavaScript 
Table 3.4: Software and hardware requirements 
 
Chapter 4: System Design 
 
4.1 System Architecture 
 
Architecture: 
User Browser 
HTML · Tailwind CSS · JavaScript 
 
Backend Server 
Node.js · Express.js · API Routes 
 
Mongoose 
 
MongoDB Atlas 
FindIt Database 
 
 
 
 
 
 
 
4.2 Technology Stack 
 
Layer Technology Purpose 
Frontend HTML Page structure 
Styling Tailwind CSS Responsive design 
Layer Technology Purpose 
Frontend Logic JavaScript User interactions 
Backend Node.js Server-side environment 
Framework Express.js API development 
Database MongoDB Atlas Data storage 
ODM Mongoose Database models 
Authentication JWT Authenticated access 
Table 4.1: Technology stack 
 
 
4.3 Flowchart / Data Flow 
 
The main system workflow is: 
 
1. Student opens FindIt. 
2. Student registers or logs in. 
3. Student submits a Lost or Found report. 
4. Backend processes and stores the report. 
5. Report enters pending status. 
6. Administrator reviews the report. 
7. Administrator approves or rejects it. 
8. Approved reports can be considered for possible matches. 
9. Administrator reviews Smart Matches. 
10. Administrator confirms a verified match. 
11. Relevant students receive notifications. 
12. Administrator updates handover and recovery status. 
13. Students receive recovery notifications. 
 
 
4.4 Interface Design 
 
The interface uses a dark navy theme with yellow highlights. It provides simple navigation 
and separate pages for different functions. 
 
Main pages include: 
 Home Page 
 Browse Page 
 Report Page 
 Item Details Page 
 Login Page 
 Sign Up Page 
 Student Dashboard 
 My Reports 
 Notifications 
 Profile 
 Admin Dashboard 
 Smart Matches 
 
 
 
Figure 4.3: Sitemap / Interface Design 
 
Chapter 5: Implementation 
 
5.1 Development Environment 
 
The project was developed using Visual Studio Code on Windows. 
The technologies used include: 
 HTML for page structure. 
 Tailwind CSS for styling. 
 JavaScript for frontend functionality. 
 Node.js for backend runtime. 
 Express.js for API routes. 
 MongoDB Atlas for database storage. 
 Mongoose for database operations. 
 JWT for authentication. 
 
The backend is started using: 
 
 
 
 
The command runs: 
 
The local backend server uses port 5000. 
 
5.2 Project Folder Structure 
npm start 
npm.cmd start 
node server.js 
 
The project Folder Structure 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
Frontend 
 
 
 
 
 
 
FindIt-Project 
Frontend 
index.html 
Login.html 
Browse.html 
Report.html 
Smart Matches.html 
Dashboard.html 
My Reports.html 
Item Details.html 
Notifications.html 
Profile.html 
Admin-Dashboard.html 
And its JavaScript Files 
Images 
Backend 
server.js 
createAdmin.js 
package.json 
package-lock.json 
.env 
routes 
authRoutes.js 
reportRoutes.js 
notificationRoutes.js 
profileRoutes.js 
models 
User.js 
Report.js 
Notification.js 
middleware 
authMiddleware.js 
Existing file name                                                                      Type             
index.html                                                                                   Home Page        
Login.html                                                                                   Login / Signup   
Browse.html                                                                               Browse Items     
Report.html                                                                                Report Item      
Smart Matches.html                                                                 Smart Matches    
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
Dashboard.html                                                                        User Dashboard   
My Reports.html                                                                       My Reports       
Item Details.html                                                                      Item Details     
Notifications.html                                                                    Notifications    
Profile.html                                                                               User Profile     
Admin-Dashboard.html                                                          Admin Dashboard 
 
 
Backend 
 
 
 
 
 
 
 
 
Backend Sub Folder 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
5.5 Database Connection and Models 
Existing file name                                                                 Purpose                      
server.js                                                                                  Main backend server          
createAdmin.js                                                                      Create admin account         
.env                                                                                         Environment configuration    
package.json                                                                          Node.js dependencies         
package-lock.json                                                                  Dependency versions 
routes                                                                                   API routes 
authRoutes.js                                                                      Login / Signup APIs          
reportRoutes.js                                                                   Lost / Found report APIs     
notificationRoutes.js                                                          Notification APIs            
profileRoutes.js                                                                   Profile APIs models 
 
models                                                                                 MongoDB models 
User.js                                                                                  User database model          
Report.js                                                                              Report database model        
Notification.js                                                                      Notification database model 
 
middleware                                                                         Authentication middleware 
authMiddleware.js                                                             Authentication middleware 
 
FindIt uses MongoDB Atlas as its database and Mongoose for database operations. 
 
The database name is: 
 
findit 
 
The project includes records for users, reports, and notifications. 
 
Report Model: 
Report information includes: 
 User ID 
 Report Type (Lost / Found) 
 Item Name 
 Category 
 Date 
 Location 
 Description 
 Student Name 
 Email 
 Phone 
 Image information 
 Report Status 
 Matched Report ID 
  
Notification Model: 
Notification information includes: 
 Notification Type 
 Related Report IDs 
 Match Percentage (where applicable) 
 Action Required 
 Read Status 
 
Database credentials and JWT secrets are stored in environment variables and should not be 
included in screenshots or source-code sharing. 
 
5.6 Main Features 
 
1. User Registration and Login 
Students can create accounts and log in to access their personal features 
 
2. Lost and Found Reporting 
Students can submit reports containing item information. 
 
3. Browse Items 
Users can browse available reports. 
 
4. Student Dashboard 
Students can review their reports and account activity. 
 
5. Admin Dashboard 
Administrators can view and manage submitted reports. 
 
6. Smart Matches 
The system provides possible matching Lost and Found reports for administrator review. 
The administrator confirms a match after verification. 
 
7. Notifications 
The system provides notifications related to report status, possible matches, confirmed 
matches, and recovery. 
 
8. Item Recovery 
The administrator manages the handover and recovery process and updates relevant users. 
 
5.7 Security Measures 
 
The project includes the following security-related mechanisms: 
 
 JWT-based authentication. 
 Role-based access control. 
 Separate student and administrator permissions. 
 Protected administrative pages and operations. 
 Environment variables for sensitive configuration. 
 Backend authorization checks for protected operations. 
 
5.8 Challenges Faced and Solutions 
 
Challenge How it was solved 
Backend setup   Configured Node.js and Express.js server. 
MongoDB connection Corrected database network access configuration.                       
Frontend and backend integration Connected frontend functionality with backend API 
routes.              
 
 
 
Challenge How it was solved 
Admin access control   Implemented role-based access checks. 
Smart Matches workflow Separated possible-match suggestions from 
administrator confirmation..                       
Notification management Connected notification functionality with the 
backend. 
 
 
Chapter 6: Deployment 
 
6.1 Hosting Platform and Live Link 
 
The FindIt project has been developed and tested in a local development environment. 
The backend runs locally on port 5000 and connects to MongoDB Atlas. 
 
Hosting Platform:Netlify 
 
Live URL: https://findit-smart-campus.netlify.app/ 
 
GitHub: https://github.com/iqramulazim40-creator/FindIt-Smart-Campus.git 
 
Public deployment has not been confirmed at the time of report preparation. 
 
6.2 Deployment Steps 
 
The following steps describe the local development setup: 
 
1. Open the Find It Project folder in Visual Studio Code. 
2. Install the required dependencies using: 
 
 
 
 
3. Configure the .env file with the required database and authentication settings. 
4. Ensure MongoDB Atlas connection settings are correct. 
5. Compile the Tailwind CSS file using the project's configured command. 
6. Start the backend server: 
 
 
 
 
npm install 
npm start 
 
 
7. Confirm that the server is running on port 5000. 
8. Open the frontend pages in the browser. 
9. Test student and administrator functionality. 
 
Public deployment can be completed in future by selecting suitable hosting services and 
configuring production environment variables. 
 
Chapter 7: Conclusion And Future Work 
 
7.1 Conclusion 
 
FindIt — Smart Campus Lost & Found System is a web-based application developed to 
improve the management of lost and found items in an educational institution. 
 
The project provides students with registration, login, report submission, browsing, personal 
dashboards, and notifications. It also provides administrators with report management, 
approval, Smart Matches review, match confirmation, and recovery management. 
 
The project uses HTML, Tailwind CSS, JavaScript, Node.js, Express.js, MongoDB Atlas, and 
Mongoose. 
 
The main objective of developing an organized campus lost and found platform has been 
achieved through the implementation of student and administrator workflows. 
 
7.2 Limitations 
 
The current system has some limitations: 
1. Public deployment has not been confirmed. 
2. Smart Matches suggestions require administrator verification. 
3. The system requires database connectivity. 
4. Email and SMS notifications are not confirmed as implemented. 
5. The system does not provide physical GPS tracking of belongings. 
6. The current implementation is designed for a campus-focused workflow. 
 
7.3 Future Enhancements 
 
The following features can be added in future versions: 
 
1. Public deployment and hosting. 
2. Email verification. 
3. Email notifications. 
4. Advanced searching and filtering. 
5. Improved accessibility. 
6. More detailed administrator analytics. 
7. Audit logs for administrative activities. 
8. Institution-approved identity verification. 
9. Improved mobile experience. 
 
References 
The following online resources were consulted during the design and development of the 
FindIt – Smart Campus Lost & Found System. 
[1] OpenJS Foundation, “Node.js Documentation.” Available: https://nodejs.org/docs 
[2] OpenJS Foundation, “Express.js Documentation.” Available: https://expressjs.com/ 
[3] MongoDB, “MongoDB Manual.” Available: https://www.mongodb.com/docs/manual/ 
[4] Mongoose, “Mongoose Documentation.” Available: https://mongoosejs.com/docs/ 
[5] Tailwind Labs, “Tailwind CSS Documentation.” Available: https://tailwindcss.com/docs 
[6] IETF, “JSON Web Token (JWT), RFC 7519,” May 2015. Available: https://www.rfc
editor.org/rfc/rfc7519 
[7] WHATWG, “HTML Living Standard.” Available: https://html.spec.whatwg.org/ 
[8] MDN Web Docs, “JavaScript Guide.” Available: 
https://developer.mozilla.org/docs/Web/JavaScript/Guide 
 
Appendix A: User Manual 
 
Appendix A: User Manual 
 
A. Student User Guide 
 
Step 1: Open the Website 
Open the FindIt application in a web browser. 
Step 2: Create an Account 
Open the Sign Up page and enter the required information. 
Step 3: Login 
Enter your registered email and password. 
 
Step 4: Submit a Report 
Open the Report page and select Lost or Found. Enter item details such as name, category, 
date, location, and description. 
Step 5: Browse Items 
Open the Browse page to view available reports. 
Step 6: View Item Details 
Select an item to view its complete information. 
Step 7: Check My Reports 
Open My Reports to review your submitted reports. 
Step 8: View Notifications 
Open Notifications to check updates about reports and recovery. 
Step 9: Manage Profile 
Open Profile to review or update your account information. 
 
B. Administrator User Guide 
 
Step 1: Login using an authorized administrator account. 
Step 2: Open Admin Dashboard. 
Step 3: Review submitted Lost and Found reports. 
Step 4: Approve or reject submitted reports. 
Step 5: Open Smart Matches to view possible matches. 
Step 6: Review item information and confirm a verified match. 
Step 7: Manage the item handover process. 
Step 8: Mark the item as recovered when the recovery process is complete. 
Step 9: Check notifications for workflow updates. 
 
Appendix B: Individual Contribution 
 
Appendix C: Individual Contribution 
 
This is an individual project. All project activities were completed by the student. 
 
Student Name: Iqra Bibi 
 
Program: BS Information Technology 
 
Semester: 5th Semester 
 
Course: Web Technology (IT-603) 
 
Instructor: Mam Nabiha Komal 
 
 
 
 

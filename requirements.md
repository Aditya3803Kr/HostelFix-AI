HostelFix AI: Requirements Document
1. Project Title

HostelFix AI: A Web-Based Hostel Complaint Management System

2. Project Overview

HostelFix AI is a web application where students living in a hostel can report problems, such as a broken fan, a leaking tap, or a faulty light. Wardens and maintenance staff can then handle those problems in an organized and visible way.

The system has three types of users: students, wardens/administrators, and maintenance staff. Every complaint is recorded, assigned to a person, tracked through clear stages, and kept with a history of what happened. This makes it easy to see who is responsible for what.

The system also includes a small AI assistant (powered by the Claude API). It reads a complaint’s description and suggests a category (for example, “Plumbing”) and a priority (for example, “High”). These are only suggestions. A human can always review and change them.

Note on technology: The technologies listed in the Assumptions section (React, FastAPI, Supabase, and so on) are planned choices. Nothing has been built yet. This document describes what the system must do, not how it will be built.

3. Problem Statement

In many hostels, maintenance complaints are handled informally through verbal requests, paper registers, or messaging groups. This causes several problems:

Unresolved complaints: Complaints get forgotten or lost, so problems stay unfixed.
Lack of accountability: It is unclear who received a complaint and who was supposed to fix it.
Difficulty tracking status: Students cannot easily find out whether their complaint has been seen, assigned, or fixed.
Poor communication: Students, wardens, and maintenance staff do not share one reliable place to exchange updates.
Hidden patterns: Repeated problems (for example, the same water pipe failing again and again) are hard to notice without organized records.

HostelFix AI aims to solve these problems with a single shared system that keeps a clear, trackable record of every complaint.

4. Project Objectives
Give students a simple way to submit hostel complaints and track them.
Give wardens a clear view of complaints so they can review, assign, and monitor them.
Give maintenance staff a focused list of the work assigned to them.
Create accountability by recording who did what, and when, for every complaint.
Use AI to assist (not replace) human decision-making by suggesting categories and priorities.
Help wardens notice recurring problems through basic statistics.
Deliver a working, deployed first version that is realistic for a beginner to build step by step.
5. Intended Users
Role	Who they are	What they mainly need
Student	A hostel resident	Report problems, see progress, confirm whether a problem is really fixed
Warden / Administrator	A person responsible for managing hostel operations	See all complaints in their scope, decide priorities, assign work, monitor progress
Maintenance Staff	A person who physically repairs problems	See assigned jobs, update progress, record what work was done
6. Detailed Functional Requirements (by User Role)

Each requirement has an ID (like FR-S1) so it can be referred to later. “The system must” means the requirement is mandatory for the first version.

6.1 General Requirements (All Users)
FR-G1: The system must allow a new user to register an account.
FR-G2: The system must allow a registered user to log in and log out.
FR-G3: Each user account must have exactly one role: Student, Warden/Administrator, or Maintenance Staff.
FR-G4: After login, each user must be shown the dashboard that matches their role.
FR-G5: The system must only show users the pages, data, and actions allowed for their role (this is called role-based permissions).
FR-G6: The system must show clear, friendly messages when something goes wrong (for example, invalid input or a failed action).
FR-G7: Every complaint must have a status that is one of a fixed set of stages. Suggested stages for the first version: Submitted, Under Review, Assigned, In Progress, Resolved, Reopened.
FR-G8: Every complaint must have a timeline: a time-ordered list of events (submission, status changes, assignment, notes, reopening) showing who did each action and when.
6.2 Student Requirements
FR-S1: A student must be able to submit a new complaint that includes, at minimum, a short title, a description of the problem, and the location of the problem within the hostel (for example, block and room).
FR-S2: The system must check that required complaint fields are filled in before accepting a complaint, and must explain clearly what is missing.
FR-S3: A student must be able to view a list of only their own complaints.
FR-S4: A student must be able to open a complaint and see its details, current status, assigned category and priority, and full timeline.
FR-S5: A student must be able to add a relevant update or comment to their own complaint when permitted. For example, adding extra information while the complaint is open. This is not allowed once a complaint is closed, unless it is reopened.
FR-S6: A student must be able to reopen their own complaint if it was marked Resolved but the problem still exists. The student must provide a short reason when reopening.
FR-S7: A student must see a student dashboard summarizing their complaints (for example, how many are open, in progress, or resolved).
FR-S8: A student must not be able to see other students’ complaints.
6.3 Warden / Administrator Requirements
FR-W1: A warden must be able to view a list of complaints within their authorized scope. (The scope, such as a particular hostel or block, will be decided as part of the project setup. See Assumptions.)
FR-W2: A warden must be able to filter or search the complaint list by basic properties such as status, category, and priority.
FR-W3: A warden must be able to open a complaint and review its full details and timeline.
FR-W4: A warden must be able to see the AI-suggested category and priority for a complaint, and accept or change them. The final category and priority are the ones confirmed by a human.
FR-W5: A warden must be able to assign a complaint to a maintenance staff member.
FR-W6: A warden must be able to update the status of a complaint.
FR-W7: A warden must be able to reassign a complaint to a different maintenance staff member if needed, and the change must be recorded in the timeline.
FR-W8: A warden must see a warden dashboard showing complaint statistics, such as the number of complaints by status, by category, and by priority.
FR-W9: A warden must be able to see which kinds of problems or locations appear repeatedly, so that recurring maintenance issues can be identified. (In the first version, this can be as simple as counts grouped by category and location.)
FR-W10: A warden must be able to request an AI-generated summary of complaint records they are authorized to view (see Section 7).
6.4 Maintenance Staff Requirements
FR-M1: A maintenance staff member must be able to view a list of complaints assigned to them.
FR-M2: A maintenance staff member must be able to open an assigned complaint and see the details needed to do the work (description, location, category, priority, and relevant timeline entries).
FR-M3: A maintenance staff member must be able to update the work status of an assigned complaint (for example, from Assigned to In Progress).
FR-M4: A maintenance staff member must be able to add maintenance notes describing what was inspected or done.
FR-M5: A maintenance staff member must be able to mark work as completed. This moves the complaint to a Resolved status and records the action in the timeline.
FR-M6: A maintenance staff member must see a maintenance dashboard summarizing their assigned work.
FR-M7: A maintenance staff member must not be able to see complaints that are not assigned to them, or personal information that is not needed for the work.
7. AI-Related Requirements

The AI feature uses a pre-existing AI service (the Claude API). This project does not involve training or building any machine learning model.

AI-1: When a complaint is submitted, the system should ask the AI to suggest a category based on the complaint description.
AI-2: The system should ask the AI to suggest a priority level (for example, Low, Medium, High) for human review.
AI-3: AI suggestions must be clearly labeled as suggestions wherever they are shown, so users do not mistake them for confirmed decisions.
AI-4: A warden must be able to review, accept, or correct the AI-suggested category and priority. The system must keep a record of whether the final value was AI-suggested or human-changed.
AI-5: The system should be able to generate a summary of complaint records, but only for records the requesting user is authorized to see.
AI-6: The AI must not be treated as perfectly accurate. The interface and documentation should make it clear that AI output can be wrong.
AI-7: The AI must not automatically make consequential decisions without human oversight. Examples of consequential decisions: assigning staff, closing a complaint, or rejecting a complaint.
AI-8: If the AI service fails, is slow, or is unavailable, the complaint must still be saved. The complaint should simply be recorded without AI suggestions, and a warden can set the category and priority manually.
AI-9: Only the information needed for the AI task (such as the complaint text) should be sent to the AI service. Unnecessary personal details should not be shared with it.
AI-10 (Future, optional): Suggesting similar complaints may be added in a later version. It is not part of the first version.
8. Security and Privacy Requirements
SEC-1: Users must log in with their own account before accessing any complaint data.
SEC-2: Passwords must never be stored or displayed as plain readable text. (A trusted authentication service is planned for this.)
SEC-3: The system must enforce role-based permissions on the server side, not only by hiding buttons on the screen. A user must not be able to access forbidden data by guessing a web address or tampering with a request.
SEC-4: A student must only be able to view and change their own complaints.
SEC-5: A maintenance staff member must only be able to view and change complaints assigned to them.
SEC-6: A warden must only be able to view and manage complaints within their authorized scope.
SEC-7: Users must not be able to give themselves a more powerful role (for example, a student making themselves a warden). The process for creating warden and maintenance accounts must be controlled.
SEC-8: Secret values, such as API keys and passwords for services, must not be exposed to users or stored in public places such as public GitHub repositories.
SEC-9: All user input must be checked and handled safely to reduce the risk of malicious input.
SEC-10: The system should collect and store only the personal information it actually needs.
SEC-11: The application must be accessed over a secure connection (HTTPS) when deployed.
SEC-12: Complaint content sent to the AI service must be limited to what is necessary (see AI-9).
9. Reliability and Error-Handling Requirements
REL-1: A submitted complaint must be saved permanently and must not be lost because of a page refresh, logout, or temporary error.
REL-2: If saving a complaint fails, the user must be told clearly, and must be able to try again without retyping everything where practical.
REL-3: If the AI service fails, the complaint must still be recorded (see AI-8).
REL-4: If a required service (such as the database) is temporarily unavailable, the user must see a clear, non-technical error message rather than a blank or broken page.
REL-5: Invalid input (empty fields, text that is too long, invalid choices) must be rejected with a helpful explanation.
REL-6: Status changes must follow sensible rules. For example, a complaint cannot be marked Resolved before it has been assigned, and a student cannot reopen a complaint that is not Resolved.
REL-7: Important actions (submission, assignment, status change, reopening, completion) must be recorded in the complaint timeline so that history is not lost.
REL-8: Error messages shown to users must not reveal sensitive technical details, such as secret keys or internal system information.
10. Non-Functional Requirements

Non-functional requirements describe how well the system should work, not what it does.

Usability
NFR-U1: The interface must be simple enough for a first-time user to submit a complaint without training.
NFR-U2: Each role must have a clear, uncluttered dashboard showing the most important information first.
NFR-U3: Status, category, and priority must be displayed in an easy-to-understand way (for example, with clear text labels, not color alone).
Responsiveness
NFR-R1: The web application must work well on both desktop computers and mobile phones, since many students will use phones.
NFR-R2: Pages should load and respond within a reasonable time under normal use. Users should see a loading indicator when an action takes a moment (such as AI processing).
Maintainability
NFR-M1: The project should be organized clearly enough that a beginner can understand, change, and extend it step by step.
NFR-M2: The project should use version control (Git and GitHub) so that changes are tracked and can be undone.
NFR-M3: Important decisions and setup notes should be documented in simple language.
Compatibility
NFR-C1: The application should work in the current versions of common web browsers.
Scalability (modest)
NFR-S1: The first version only needs to handle a small to medium hostel community. Very large-scale performance is not a goal.
11. Features Included in the First Version
User registration and login.
Role-based permissions for Students, Wardens/Administrators, and Maintenance Staff.
Student dashboard.
Complaint submission with validation.
Complaint listing and tracking (for each role’s own scope).
Complaint details with a status and a timeline.
Student ability to add updates (when permitted) and reopen resolved complaints.
Warden dashboard with basic statistics and recurring-problem identification.
Maintenance staff dashboard.
Complaint assignment to maintenance staff.
Complaint status updates by wardens and maintenance staff.
Maintenance notes and marking work as completed.
Saving all data permanently (database persistence).
Basic AI-assisted classification (suggested category and priority) with human review.
AI-generated summaries of authorized complaint records.
Appropriate validation and error handling.
A deployed, working web application.
12. Features Explicitly Excluded from the First Version

These are not part of the first version. They may be considered later:

Image attachments to complaints.
In-application notifications.
Email notifications.
Advanced complaint history and analytics improvements.
Similar complaint detection.
Exportable administrative reports.
Training or building any custom machine learning model.
Any integration or feature not listed in Section 11 (for example, payments, chat, or mobile apps).
13. Assumptions and Limitations
Assumptions
Planned technology stack (planned choices, not yet implemented):
Frontend: React and JavaScript, built with Vite.
Backend: Python and FastAPI.
Database: PostgreSQL through Supabase.
Authentication: Supabase Auth.
AI: Claude API.
File storage: Supabase Storage, only if needed later.
Version control: Git and GitHub.
Deployment: Vercel (frontend) and Render (backend).
The project is built by one beginner developer, step by step.
Users have internet access and a modern web browser.
Wardens and maintenance staff accounts will be created in a controlled way (for example, by the project owner) rather than through open self-registration. The exact method will be decided later.
A warden’s “authorized scope” (for example, one hostel or one block) will be defined during later planning.
The complaint categories and priority levels will be a small, fixed list defined before development.
The number of users will be small to moderate.
Limitations
AI suggestions may be incorrect, incomplete, or inconsistent, and always need human review.
AI features depend on an external service, so they may be slow or unavailable at times.
Free tiers of hosting and database services may have usage limits and may be slower to respond.
The first version does not send notifications, so users must log in to see updates.
The first version does not support image uploads, so users must describe problems in text.
Recurring-problem identification in the first version is basic (counts and groupings), not advanced analytics.
14. Acceptance Criteria

The first version is considered complete only when all of the following are true.

Accounts and Permissions
 A new user can register, log in, and log out.
 Each user sees the dashboard for their role.
 A student cannot see another student’s complaints.
 A maintenance staff member cannot see complaints not assigned to them.
 A warden cannot see complaints outside their authorized scope.
 A user cannot give themselves a higher role.
Student Features
 A student can submit a complaint with all required information.
 Submitting a complaint with missing required information shows a clear error and does not save it.
 A student can see their own complaints, their statuses, and their timelines.
 A student can add an update when permitted.
 A student can reopen a Resolved complaint with a reason, and the reopening appears in the timeline.
Warden Features
 A warden can view, filter, and open complaints within their scope.
 A warden can see AI-suggested category and priority, and can accept or change them.
 A warden can assign and reassign complaints to maintenance staff.
 A warden can update complaint status.
 The warden dashboard shows complaint counts by status, category, and priority.
 A warden can see which categories or locations have recurring complaints.
Maintenance Staff Features
 A maintenance staff member can see only their assigned complaints.
 A maintenance staff member can update work status and add notes.
 A maintenance staff member can mark work as completed, and it appears in the timeline.
AI Behavior
 A newly submitted complaint receives a suggested category and priority, clearly labeled as AI suggestions.
 The AI never assigns, closes, or rejects a complaint on its own.
 If the AI service is unavailable, a complaint is still saved successfully and can be classified manually.
 AI summaries only include records the requesting user is allowed to see.
Reliability and Quality
 Complaints and their histories remain available after refreshing the page or logging out and back in.
 Invalid actions (such as reopening a complaint that is not Resolved) are rejected with a clear message.
 Error messages are understandable and do not reveal secrets or technical internals.
 No secret keys or passwords are visible in the public project files or in the browser.
 The application is usable on both a desktop computer and a mobile phone.
Delivery
 The project is stored in version control on GitHub.
 The web application is deployed and accessible online, and the main flows (submit → assign → update → resolve → reopen) work in the deployed version.
15. Glossary
Term	Simple Explanation
Requirements document	A written list of what a system must do and how well it must do it, before building it.
Functional requirement	Something the system must do (for example, “a student can submit a complaint”).
Non-functional requirement	How well the system should work (for example, fast, easy to use, secure).
User role	A type of user with specific permissions, such as Student, Warden, or Maintenance Staff.
Role-based permissions	Rules that decide what each type of user is allowed to see and do.
Authentication	Proving who you are, usually by logging in with an email and password.
Authorization	Deciding what a logged-in person is allowed to do.
Dashboard	A main page that shows a quick summary of the most important information.
Complaint status	The current stage of a complaint (for example, Submitted, Assigned, or Resolved).
Timeline	A list, in time order, of everything that happened to a complaint.
Validation	Checking that information entered by a user is complete and sensible before accepting it.
Database	A system that stores information permanently so it is not lost when you close the page.
Persistence	Data staying saved over time instead of disappearing.
AI (Artificial Intelligence)	Computer software that can perform tasks like understanding and writing text.
Claude API	A service that lets our application use the Claude AI over the internet.
AI suggestion	An AI-generated recommendation that a human should check, not a final decision.
Human oversight	A person reviewing and approving important decisions instead of letting the AI decide alone.
Machine learning model	An AI system that is trained on lots of data. This project uses an existing AI and does not train one.
Frontend	The part of the app people see and click on in their browser.
Backend	The behind-the-scenes part that handles rules, data, and communication with other services.
Deployment	Putting the application online so real people can use it.
Version control (Git/GitHub)	A way to save the history of your project’s files and go back to earlier versions.
API key / secret	A private password-like value that lets the app use a service. It must be kept private.
HTTPS	A secure way for a browser and a website to exchange information so others cannot easily spy on it.
Responsive design	A design that adjusts nicely to different screen sizes, from phones to desktops.
Acceptance criteria	Clear conditions that must be true before the work is considered finished.
Scope	The boundaries of what is included, for example, which hostel or block a warden manages.
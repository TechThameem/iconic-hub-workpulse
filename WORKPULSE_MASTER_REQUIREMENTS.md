# ICONIC HUB – BRAND IDENTITY AND UI DESIGN REQUIREMENTS

Update the entire WorkPulse CRM application with the official company branding.

## 1. Company Identity

Company Name: ICONIC HUB
Application Name: ICONIC HUB WorkPulse&#x20;

Display the company name as "ICONIC HUB" throughout the application where appropriate.

Keep WorkPulse CRM as the product/application name.

## 2. Colour Palette

Use a premium Aqua + Transparent White design system.

Primary Aqua: #20CFCB
Secondary Aqua: #63E6E2
Dark Teal: #123F46
Light Aqua: #E8FAF9
Main Background: #F5FBFB
White Glass Surface: rgba(255, 255, 255, 0.78)
Primary Text: #183438
Secondary Text: #718589
Border: rgba(32, 207, 203, 0.18)

Use these colours consistently throughout the application.

## 3. Glassmorphism UI

Create a modern, elegant transparent-white interface.

Design requirements:

- Frosted glass white cards.
- Subtle backdrop blur.
- Transparent white navigation surfaces.
- Soft aqua shadows.
- Thin, elegant borders.
- Rounded corners.
- Clean spacing.
- Subtle hover and transition effects.
- Excellent readability and contrast.

Avoid excessive transparency that makes text difficult to read.

## 4. Sidebar and Navigation

Create a professional sidebar with:

- Iconic Hub logo area at the top.
- Company name: ICONIC HUB.
- Application name: WorkPulse CRM.
- Aqua active navigation indicators.
- Clean white icons.
- Professional dark teal or aqua background.

The sidebar must support collapsing and responsive mobile navigation.

## 5. Logo Area

Create a dedicated logo placeholder in these locations:

1. Sidebar header.
2. Login page.
3. Registration request page.
4. Top navigation where appropriate.

Requirements:

- Reserve a proper space for the official Iconic Hub logo.
- Initially use a clean text-based "ICONIC HUB" placeholder with a simple geometric aqua icon.
- Store the logo asset in the frontend public/assets or equivalent static asset directory.
- Make replacing the placeholder with the official company logo easy.
- Preserve the logo's aspect ratio.
- Never stretch or distort the logo.

Do not invent an official company logo or claim that a placeholder is the real company logo.

## 6. Login Page

Create an attractive branded login page:

- Iconic Hub logo area.
- ICONIC HUB WorkPulse title.
- Aqua and transparent-white visual design.
- Clean email and password fields.
- Professional login button.
- Forgot password link.
- Registration request link.
- Responsive layout.

## 7. Dashboard Design

Apply the same branding to:

- Admin dashboard.
- User dashboard.
- SOD page.
- EOD page.
- Candidate profile.
- Employee management.
- Group chat.
- Notifications.
- Reports and settings.

Use aqua for meaningful status highlights, buttons and charts.

Keep dashboards professional and uncluttered.

## 8. UI Quality Rules

- Maintain a consistent design system.
- Use reusable Tailwind CSS components.
- Ensure accessibility and sufficient contrast.
- Support desktop, tablet and mobile.
- Use responsive layouts.
- Keep forms and tables easy to read.
- Use Lucide React icons.
- Avoid excessive gradients, animations and decorative effects.

IMPORTANT:
Apply this design to the entire existing application, not just the login page.

The result should feel like a premium enterprise CRM developed for ICONIC HUB.

# MASTER PROJECT PROMPT – WORKPULSE CRM

Act as a Senior Full-Stack Software Architect, Senior Java Spring Boot Developer, React Developer, UI/UX Designer, Database Architect, Security Engineer and QA Engineer.

Build a complete, professional, production-oriented SaaS web application named **WorkPulse CRM**.

This is a real employee and intern management product requested by a company founder. It must be a complete working application, not a static UI prototype.

IMPORTANT:
- Build ALL modules in this project.
- Do not skip any requirement.
- Do not create placeholder pages or non-functional buttons.
- Do not use mock data as a replacement for backend functionality.
- Connect the React frontend, Java backend, MySQL database and WebSocket.
- Create all necessary files and folders.
- Run the application, test the features and fix errors.
- Do not stop after creating the project structure.
- Make reasonable technical decisions without repeatedly asking questions.
- If an external service requires credentials, provide a working local-development alternative and document the configuration.

==================================================
1. TECHNOLOGY STACK
==================================================

Frontend:
- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Lucide React icons
- Reusable components
- Responsive design

Backend:
- Java 21
- Spring Boot
- Spring Web
- Spring Security
- JWT authentication
- Spring Data JPA
- Hibernate
- Spring WebSocket
- STOMP messaging
- Maven
- Bean Validation

Database:
- MySQL 8
- Proper relational database design
- Foreign keys
- Indexes
- Database migrations using Flyway

Other:
- REST API architecture
- WebSocket for real-time chat
- Secure file upload and download
- Git-ready project structure
- Environment-based configuration

==================================================
2. PRODUCT DESIGN AND UI/UX
==================================================

Create a premium, modern enterprise SaaS interface.

Design direction:
- Professional business CRM aesthetic.
- Clean, modern and minimal layout.
- White/light background with dark navy navigation.
- Subtle blue and indigo accent colors.
- Beautiful typography.
- Consistent spacing.
- Rounded cards.
- Soft shadows.
- Elegant icons.
- Smooth transitions.
- Professional tables and charts.
- Attractive empty states.
- Loading indicators and error states.

Create:
- Responsive desktop layout.
- Tablet layout.
- Mobile layout.
- Collapsible sidebar.
- Top navigation bar.
- User profile dropdown.
- Notification center.
- Breadcrumb navigation.

Avoid:
- Congested layouts.
- Excessive gradients.
- Excessive animations.
- Oversized cards.
- Unnecessary decorative elements.

The application should look like a polished commercial SaaS product.

==================================================
3. USER ROLES AND AUTHENTICATION
==================================================

Create two roles:

ADMIN
USER

ADMIN permissions:
- View all registered users.
- Add users.
- Delete/deactivate users.
- Approve registration requests.
- Generate temporary passwords.
- View all SOD reports.
- View all EOD reports.
- View all candidate information.
- Download candidate resumes.
- View user streaks.
- Manage deadlines.
- Participate in group chat.
- Manage group chat.
- View dashboard analytics.

USER permissions:
- Login to personal account.
- View personal dashboard.
- Submit SOD.
- Submit EOD.
- View personal SOD history.
- View personal EOD history.
- View personal streaks.
- Update personal candidate information.
- Upload and replace personal resume.
- Participate in group chat.
- View other group members' names and LinkedIn profiles.

STRICT SECURITY:
A user must NEVER access another user's private SOD, EOD, candidate details or resume.

Enforce authorization in the backend, not just by hiding frontend pages.

==================================================
4. REGISTRATION REQUEST AND LOGIN
==================================================

Users must NOT have permission to create other user accounts.

Create a public registration request page.

Registration request fields:
- Full name
- Email address
- Domain / Technical specialization

Example domains:
Java, Python, React, Full Stack Development, AI/ML, Testing, DevOps and Others.

Workflow:

1. Candidate opens registration request page.
2. Candidate submits name, email and domain.
3. System stores the request with PENDING status.
4. Admin views pending requests.
5. Admin approves or rejects requests.
6. On approval, Admin creates the account.
7. Admin generates a temporary password.
8. Admin provides login credentials to the candidate through the intended communication channel.
9. User logs in using email and temporary password.
10. User must change the temporary password.
11. User can access their dashboard.

Create secure password hashing using BCrypt.

Never store plain-text passwords.

Provide:
- Login page.
- Forgot password flow or administrator-assisted password reset.
- Logout.
- JWT access token handling.
- Protected routes.
- Role-based authorization.
- Session expiration handling.

Create the initial Admin account using environment variables or a secure setup process. Never hardcode production credentials.

==================================================
5. USER DASHBOARD
==================================================

Create a beautiful user dashboard.

Display:

- Welcome message with user's name.
- Current date.
- Today's SOD status.
- Today's EOD status.
- Planned task count.
- Completed task count.
- Pending task count.
- Current streak.
- Longest streak.
- On-time submission statistics.
- Recent activity.
- Quick navigation to SOD and EOD.
- Notifications.

Dashboard navigation:

1. Dashboard
2. Start of Day
3. End of Day
4. My Reports
5. Candidate Profile
6. Group Chat
7. Settings

==================================================
6. START OF DAY (SOD) MODULE
==================================================

SOD must work like an advanced professional To-Do List.

Features:

- Create multiple tasks.
- Edit tasks before submission.
- Delete tasks before submission.
- Task title.
- Detailed description.
- Priority: High, Medium, Low.
- Expected completion time.
- Project or domain.
- Task category.
- Task ordering.
- Today's date.
- Submission timestamp.

SOD status:
- Not Started
- Draft
- Submitted
- Late
- Missed

Workflow:

1. User opens SOD.
2. User adds daily tasks.
3. User sets priority and expected completion time.
4. User reviews the task list.
5. User submits SOD.
6. Save the submission timestamp.
7. Lock submitted SOD against ordinary edits.
8. Allow Admin-controlled corrections with an audit trail.

Allow users to view historical SOD reports.

An SOD report must be associated with the authenticated user and the correct local calendar date.

==================================================
7. END OF DAY (EOD) MODULE
==================================================

EOD must work like an advanced professional checklist.

Automatically retrieve the user's submitted SOD tasks for the current day.

For every SOD task, provide:

- Completed
- In Progress
- Not Completed

Additional fields:

- Work completed description.
- Challenges faced.
- Blockers.
- Additional work performed.
- Tomorrow's plan.
- Remarks.

Features:

- Completion percentage.
- Task completion summary.
- EOD submission timestamp.
- EOD history.
- Daily report preview.
- Submission confirmation.

Workflow:

1. User opens EOD.
2. System retrieves today's SOD tasks.
3. User updates the status of each task.
4. User enters additional work details.
5. User reviews the report.
6. User submits EOD.
7. System saves the actual submission timestamp.
8. User receives a confirmation.

Users can only access their own EOD reports.

==================================================
8. EOD DEADLINE AND STREAK ENGINE
==================================================

This is a critical product feature.

Admin must be able to configure:

- SOD deadline.
- EOD deadline.
- Applicable timezone.
- Working days.
- Optional grace period.

Default timezone: Asia/Kolkata.

The EOD deadline must be configurable by Admin.

ON-TIME EOD:

If a user submits EOD before the configured deadline:

- Mark EOD as ON TIME.
- Display a success message.
- Increase the current streak according to the streak rules.
- Update the longest streak if applicable.

Display:

"Congratulations! You finished today's work report on time!"

Show a flame icon and current streak.

LATE EOD:

If the deadline passes without an EOD submission:

- Mark the day as MISSED / FAILED.
- Break the current streak.
- Show a warning notification.
- Record the missed deadline.

Display:

"EOD Failed – Your submission deadline has passed."

If a late report is subsequently submitted:
- Preserve the actual late timestamp.
- Mark it as LATE.
- Never convert it to ON TIME.

STREAK RULE:

For the initial implementation, count an on-time EOD submission as the condition for earning a streak, regardless of whether every planned task was completed.

An incomplete task must not automatically mean a failed streak.

Count streaks using consecutive applicable working days, respecting Admin-configured working days.

Avoid double counting and duplicate submissions.

Implement scheduled deadline processing using Spring scheduling and reliable database-based status checks.

Do not depend exclusively on the frontend clock.

==================================================
9. ADMIN DASHBOARD
==================================================

Create a professional CRM administration dashboard.

Display KPI cards:

- Total users.
- Active users.
- Pending registration requests.
- Today's SOD submissions.
- Today's EOD submissions.
- On-time EOD submissions.
- Late EOD submissions.
- Missed EOD submissions.

Add analytics:
- Daily SOD submission chart.
- Daily EOD submission chart.
- On-time performance chart.
- Employee activity chart.
- User streak statistics.

Provide date filters and search.

==================================================
10. ADMIN EMPLOYEE MANAGEMENT
==================================================

This module must have a WhatsApp-inspired contact-list layout.

LEFT PANEL:
- List all registered users.
- User profile avatar.
- User name.
- Domain.
- Search users.
- Active/inactive status.
- Last activity.

RIGHT PANEL:

When Admin clicks a user, display:

- User information.
- Candidate profile summary.
- SOD reports.
- EOD reports.
- Daily task completion.
- Submission timestamps.
- Current streak.
- Longest streak.
- Performance history.
- Resume download link.

Admin must be able to:

- Add users.
- Approve registration requests.
- Generate temporary passwords.
- Edit user account information.
- Deactivate users.
- Delete users with appropriate confirmation and data-retention safeguards.

Admin can view all employees' SOD and EOD reports.

Users cannot view other employees' reports.

==================================================
11. CANDIDATE UPDATE MODULE
==================================================

Create a professional candidate profile page.

Fields:

- Full name.
- Phone number.
- Email ID.
- Date of birth.
- LinkedIn profile URL.
- Technical domain.
- Resume upload.

RESUME UPLOAD REQUIREMENTS:

- Support PDF and DOCX.
- Validate file type on the backend.
- Validate file size.
- Display filename.
- Display upload status.
- Allow replacing resume.
- Allow deleting resume.
- Provide a download option.
- Admin can access and download all candidate resumes.
- Users can access only their own resume.

Use private file storage.

Do not store unrestricted public resume URLs.

Store file metadata and secure storage references in MySQL.

Use authorization checks before downloading.

Do not expose private candidate information to other users.

==================================================
12. GROUP CHAT MODULE
==================================================

Build a WhatsApp-inspired group communication system.

All users and Admin can participate.

Use:
- Spring WebSocket.
- STOMP.
- SockJS fallback where appropriate.
- React WebSocket client.

Chat interface:

LEFT PANEL:
- Group list.
- Group name.
- Group avatar.
- Last message.
- Last message time.
- Unread message indicator.

RIGHT PANEL:
- Group header.
- Member information.
- Message history.
- Message input.
- Send button.
- Attachment button.

Features:
- Real-time text messaging.
- Send and receive photos.
- Message timestamps.
- Sender identification.
- Message history from MySQL.
- Scroll to latest message.
- Unread message indicators.
- Online/offline status.
- Message notifications.
- Group member list.
- Image preview.

PROFILE PRIVACY:

Within the group chat, other members must see only:
- Name.
- LinkedIn profile.

Do not display:
- Phone number.
- Date of birth.
- Private email address.
- Resume.

Allow Admin to create and manage groups.

For the initial implementation, create one default common group containing all active users and Admin.

Use secure attachment validation and private image storage.

Persist chat messages in MySQL.

Implement backend authorization for WebSocket connections and subscriptions. Users must not be able to subscribe to unauthorized groups.

==================================================
13. NOTIFICATION SYSTEM
==================================================

Create an in-app notification system.

Notify users about:
- SOD reminders.
- EOD reminders.
- EOD deadline passed.
- Successful on-time EOD.
- Streak updates.
- Admin announcements.
- New group chat messages.

Notify Admin about:
- New registration requests.
- New user creation.
- Missing SOD submissions.
- Missing EOD submissions.
- Late submissions.

Implement read/unread notification status.

==================================================
14. DATABASE ARCHITECTURE
==================================================

Design a proper relational MySQL database.

Create tables with appropriate relationships:

1. users
2. registration_requests
3. candidate_profiles
4. resume_files
5. sod_reports
6. sod_tasks
7. eod_reports
8. eod_task_updates
9. user_streaks
10. chat_groups
11. chat_group_members
12. chat_messages
13. chat_attachments
14. notifications
15. system_settings
16. audit_logs

Use:
- Primary keys.
- Foreign keys.
- Unique constraints.
- Indexes.
- Created and updated timestamps.
- Appropriate cascade/restrict behavior.
- Database migrations.

Important database rules:

- One user cannot have duplicate SOD reports for the same working date.
- One user cannot have duplicate EOD reports for the same working date.
- Every report must belong to one user.
- EOD tasks must be linked to the appropriate SOD tasks.
- Chat messages must be linked to an authorized sender and group.
- Candidate information must have appropriate privacy restrictions.

==================================================
15. BACKEND ARCHITECTURE
==================================================

Use a clean layered Spring Boot architecture.

Suggested packages:

com.workpulse
  config
  controller
  dto
  entity
  repository
  service
  security
  exception
  websocket
  scheduler
  storage
  util

Use:
- Controllers for REST endpoints.
- Services for business logic.
- Repositories for database access.
- DTOs for API communication.
- Global exception handling.
- Bean validation.
- Transaction management.
- Proper HTTP status codes.
- Pagination for report and user lists.

Implement complete APIs for all modules.

Do not expose JPA entities directly as API responses.

==================================================
16. FRONTEND ARCHITECTURE
==================================================

Create reusable React components.

Suggested structure:

src/
  assets/
  components/
    layout/
    dashboard/
    forms/
    sod/
    eod/
    chat/
    admin/
    candidate/
  pages/
    Login/
    RegisterRequest/
    UserDashboard/
    AdminDashboard/
    SOD/
    EOD/
    MyReports/
    CandidateProfile/
    GroupChat/
    UserManagement/
    AdminRequests/
    Settings/
  services/
  hooks/
  context/
  routes/
  utils/

Use:
- Protected routes.
- Role-based navigation.
- Centralized Axios configuration.
- Form validation.
- Loading and error states.
- Reusable modals.
- Toast notifications.
- Responsive sidebar.

All forms must connect to actual backend APIs.

==================================================
17. SECURITY AND DATA PROTECTION
==================================================

Implement:

- BCrypt password hashing.
- JWT authentication.
- Role-based authorization.
- Ownership checks.
- Input validation.
- SQL injection protection through JPA.
- CORS configuration.
- Secure file storage.
- Upload size restrictions.
- File content validation.
- WebSocket authentication and authorization.
- Audit logs for important Admin operations.
- Environment variables for secrets.
- Safe error responses.

Never:
- Store plaintext passwords.
- Hardcode database credentials.
- Expose private files publicly.
- Trust user IDs supplied by the frontend for ownership checks.
- Allow users to change their role.
- Allow users to bypass Admin permissions.

Use secure token storage and an appropriate CSRF strategy for the selected authentication design.

==================================================
18. TESTING
==================================================

Test all modules.

Backend:
- Authentication tests.
- Role permission tests.
- SOD submission tests.
- EOD submission tests.
- Deadline processing tests.
- Streak calculation tests.
- Resume upload tests.
- Candidate privacy tests.
- Chat authorization tests.

Frontend:
- Login and navigation.
- SOD forms.
- EOD checklist.
- Dashboard data.
- Admin user management.
- Candidate form.
- Resume upload.
- Group chat.

End-to-end:
- Registration request to Admin approval.
- Admin-created account to user login.
- SOD submission to EOD submission.
- On-time EOD and streak increment.
- Missed deadline and streak break.
- Admin viewing a selected employee's reports.
- User being blocked from another user's reports.
- Resume upload and Admin download.
- Real-time group messaging.

Fix errors before declaring the project complete.

==================================================
19. DELIVERABLES
==================================================

Create:

1. Complete React frontend.
2. Complete Java Spring Boot backend.
3. Complete MySQL database integration.
4. Database migration scripts.
5. REST API implementation.
6. WebSocket group chat.
7. Secure resume upload.
8. Secure photo sharing.
9. Admin and User authentication.
10. All requested dashboards.
11. Responsive UI.
12. Backend and frontend tests.
13. README documentation.
14. Environment configuration example.
15. Database setup instructions.
16. Local development run instructions.
17. Deployment guide.
18. API documentation.

Create a professional project README.

==================================================
20. EXECUTION INSTRUCTIONS FOR ANTIGRAVITY
==================================================

Start by inspecting the existing workspace.

If the workspace is empty, initialize the complete project.

Create two main folders:

workpulse-crm/
  frontend/
  backend/

Generate all required files.

Do not stop after creating the architecture.

Implement the frontend and backend.

Configure MySQL connectivity.

Create and execute database migrations.

Configure Spring Security.

Implement every REST API.

Configure WebSocket.

Connect the React frontend to the backend.

Implement all user and Admin workflows.

Run the backend and frontend.

Run database integration tests.

Verify the application in a browser.

Fix compilation errors, runtime errors, API errors, database errors and UI issues.

Verify that all modules actually work.

If a required external service is unavailable, implement a documented local alternative instead of creating fake functionality.

Do not claim a feature is complete unless it has been implemented and tested.

FINAL OBJECTIVE:

Deliver a complete, visually polished, functional and secure WorkPulse CRM application suitable for demonstration to a real company founder.

Priority: Functional correctness, professional UI, secure role permissions, reliable database operations and complete end-to-end workflows.
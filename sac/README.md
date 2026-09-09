# SAC - Smart Academic Companion

A centralized AI-powered academic portal for students and faculty that helps in academic planning, personalized learning, progress tracking, and internal event coordination.

## Demo Credentials

| Role    | Username  | Password     |
|---------|-----------|--------------|
| Student | `student` | `student123` |
| Faculty | `faculty` | `faculty123` |

## Tech Stack

- **React 18** — UI library
- **Material UI (MUI) v5** — Component library & design system
- **React Router v6** — Client-side routing
- **Recharts** — Charts and data visualization
- **Vite** — Build tool and dev server
- **date-fns** — Date utilities

> No TypeScript — entire project is in plain JavaScript (`.js` / `.jsx`).

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will be available at `http://localhost:5173`.

---

## Features & Screens

### Authentication (3 screens)

- **Login Page** — Role-based tabs (Student / Faculty) with hardcoded credential validation. Shows demo credentials for quick access.
- **Register Page** — Separate registration forms for students (roll no, semester, section) and faculty (employee ID, designation). Static demo form.
- **Forgot Password** — Email-based password reset form (static demo).

### Student Portal (6 screens)

- **Student Dashboard** — Overview with today's class schedule, pending assignments count, average attendance percentage, at-risk subjects alert, upcoming events, and attendance progress bars per subject.
- **Timetable** — Full weekly timetable (Mon-Fri) displayed in a table format with time slots, subject names, room numbers, and faculty names. Highlights the current day.
- **Notes & Assignments** — Filterable list (All / Assignments / Notes / Quizzes) showing all academic material. Each card shows title, description, subject, faculty, due date, status (pending/submitted/graded), and action buttons (view, download, submit).
- **Academic Progress** — Bar chart comparing Internal Test 1, 2, 3 marks across all subjects. Pie chart for attendance distribution. Detailed marks table with averages. AI-powered risk prediction panel showing per-subject risk level (Low / Medium / High) with actionable suggestions.
- **My Doubts** — Post new doubts by selecting a subject and typing a question. View all posted doubts with status (pending/answered). Faculty replies appear in a threaded format below each question.
- **Upload Documents** — Upload certificates, course completions, and extra-curricular documents. Table view of all uploaded documents showing name, type, upload date, file size, and verification status.

### Faculty Portal (7 screens)

- **Faculty Dashboard** — Overview with total students count, subjects taught, average class attendance, at-risk students list with CGPA and attendance details. Quick action buttons for common tasks. My Subjects list and upcoming events.
- **Manage Timetable** — View faculty's teaching schedule in table format. "Add Period" dialog to create new schedule entries with day, time, subject, section, and room selection.
- **Upload Notes** — Form to upload lecture notes, assignments, or quizzes. Select subject, add title and description, set due date (for assignments), choose target section, and upload files (PDF, DOC, PPT).
- **Attendance** — Mark attendance for a selected subject and date. Checkbox-based per-student attendance marking. Shows overall attendance percentage per student. Displays present/absent count summary.
- **Marks Entry** — Enter or edit marks for any subject and internal test. Dropdown selectors for subject (OS, CN, DBMS) and test (Internal 1/2/3). Inline number input per student with max 50 marks validation.
- **Student Overview** — Analytics dashboard with bar chart comparing CGPA and attendance across all students. CGPA distribution breakdown. Searchable student table with roll number, name, section, CGPA, attendance, and risk status.
- **Doubt Resolution** — View all student doubts with tabs (All / Pending / Answered). Each doubt shows student name, roll number, subject, question, and date. Reply inline to pending doubts with a text field.

### AI Academic Assistant (1 screen)

- **AI Chatbot** — Chat interface with pre-programmed responses to 15+ query types. Supports questions about:
  - Next class / today's schedule
  - Attendance summary with warnings
  - Internal test marks and trends
  - Pending assignments with due dates
  - Revision and study suggestions based on weak subjects
  - Risk assessment for failing subjects
  - Upcoming events
  - CGPA and grade information
  - Faculty contact details
  - Library and book recommendations
  - Placement updates
- Quick suggestion chips for common queries. Chat-style UI with user/bot message bubbles and auto-scroll.

### Event Management (2 screens)

- **Event Calendar** — Grid view of all department events (hackathons, guest lectures, workshops, cultural fests, placement prep). Filterable by event type tabs. Each event card shows type badge, title, date, time, venue, description, registration progress bar, and register button. Registration status tracking.
- **Event Details** — Full event page with complete description, date/time/venue/organizer details. Registration panel with participant count, deadline, and register/certificate download buttons.

### Common Screens (3 screens)

- **Profile** — View and edit personal information. Left panel shows avatar, name, role, email, phone, department, and ID. Right panel has editable form fields for name, email, phone with non-editable institutional fields.
- **Notifications** — List of notifications categorized by type (assignment, warning, event, success) with icons. Unread notifications highlighted in blue. Mark all as read and delete individual notifications.
- **Settings** — Toggle switches for notification preferences (email, push, assignment reminders, attendance alerts, event updates). Change password form. Dark mode toggle (coming soon).

---

## Mock Data

The app comes pre-loaded with realistic mock data:

- **10 students** with names, roll numbers, marks, and attendance
- **5 subjects** — Operating Systems, DBMS, Computer Networks, Software Engineering, Mathematics III
- **Full weekly timetable** for both student and faculty views
- **10 assignments/notes** with various statuses (pending, submitted, graded)
- **6 department events** — hackathon, guest lecture, workshop, cultural fest, placement prep, research workshop
- **3 internal test scores** per subject with attendance percentages
- **AI risk predictions** per subject (low/medium/high)
- **15+ chatbot Q&A pairs** covering academics, events, and campus life

## Project Structure

```
src/
├── App.jsx                          # Routes & theme setup
├── theme.js                         # MUI theme customization
├── context/
│   └── AuthContext.jsx              # Authentication state management
├── data/
│   ├── users.js                     # Hardcoded user credentials
│   ├── timetable.js                 # Class schedules
│   ├── assignments.js               # Assignments & notes
│   ├── marks.js                     # Marks, attendance & risk data
│   ├── events.js                    # Department events
│   └── chatResponses.js             # AI bot canned responses
├── components/
│   ├── layout/
│   │   ├── Layout.jsx               # Main layout wrapper
│   │   ├── Sidebar.jsx              # Navigation sidebar
│   │   └── TopBar.jsx               # App bar with notifications
│   ├── common/
│   │   ├── ProtectedRoute.jsx       # Route guard
│   │   └── StatCard.jsx             # Reusable stat card
│   └── charts/
│       ├── ProgressChart.jsx        # Marks bar chart
│       └── AttendanceChart.jsx      # Attendance pie chart
├── pages/
│   ├── auth/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── ForgotPassword.jsx
│   ├── student/
│   │   ├── StudentDashboard.jsx
│   │   ├── Timetable.jsx
│   │   ├── NotesAssignments.jsx
│   │   ├── AcademicProgress.jsx
│   │   ├── Doubts.jsx
│   │   └── UploadDocuments.jsx
│   ├── faculty/
│   │   ├── FacultyDashboard.jsx
│   │   ├── ManageTimetable.jsx
│   │   ├── UploadNotes.jsx
│   │   ├── Attendance.jsx
│   │   ├── MarksEntry.jsx
│   │   ├── StudentOverview.jsx
│   │   └── DoubtResolution.jsx
│   ├── ai/
│   │   └── AiAssistant.jsx
│   ├── events/
│   │   ├── EventCalendar.jsx
│   │   └── EventDetails.jsx
│   └── common/
│       ├── Profile.jsx
│       ├── Notifications.jsx
│       └── Settings.jsx
```

## Total: 22 Screens | ~45 UI Components

## License

This project is for educational purposes.

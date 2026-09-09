import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import theme from "./theme";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import Timetable from "./pages/student/Timetable";
import NotesAssignments from "./pages/student/NotesAssignments";
import AcademicProgress from "./pages/student/AcademicProgress";
import Doubts from "./pages/student/Doubts";
import UploadDocuments from "./pages/student/UploadDocuments";

// Faculty Pages
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import AccessRequests from "./pages/faculty/AccessRequests";
import SubmissionsGrade from "./pages/faculty/SubmissionsGrade";
import ManageTimetable from "./pages/faculty/ManageTimetable";
import UploadNotes from "./pages/faculty/UploadNotes";
import Attendance from "./pages/faculty/Attendance";
import MarksEntry from "./pages/faculty/MarksEntry";
import StudentOverview from "./pages/faculty/StudentOverview";
import FacultyCertificates from "./pages/faculty/FacultyCertificates";
import DoubtResolution from "./pages/faculty/DoubtResolution";
import CreateEvent from "./pages/faculty/CreateEvent";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import FacultyApprovals from "./pages/admin/FacultyApprovals";
import StudentManagement from "./pages/admin/StudentManagement";
import CurriculumManagement from "./pages/admin/CurriculumManagement";
import MasterTimetable from "./pages/admin/MasterTimetable";

// Common Pages
import AiAssistant from "./pages/ai/AiAssistant";
import EventCalendar from "./pages/events/EventCalendar";
import EventDetails from "./pages/events/EventDetails";
import Profile from "./pages/common/Profile";
import Notifications from "./pages/common/Notifications";
import Settings from "./pages/common/Settings";

function RootRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "faculty") return <Navigate to="/faculty" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<RootRedirect />} />

              {/* Department Admin Routes */}
              <Route
                path="admin"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/approvals"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <FacultyApprovals />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/students"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <StudentManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/curriculum"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <CurriculumManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/timetable"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <MasterTimetable />
                  </ProtectedRoute>
                }
              />

              {/* Faculty Routes */}
              <Route
                path="faculty"
                element={
                  <ProtectedRoute allowedRoles={["faculty"]}>
                    <FacultyDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/access"
                element={
                  <ProtectedRoute allowedRoles={["faculty"]}>
                    <AccessRequests />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/attendance"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <Attendance />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/marks"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <MarksEntry />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/upload"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <UploadNotes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/submissions"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <SubmissionsGrade />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/students"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <StudentOverview />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/certificates"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <FacultyCertificates />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/doubts"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <DoubtResolution />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/timetable"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <ManageTimetable />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty/events"
                element={
                  <ProtectedRoute allowedRoles={["faculty", "admin"]}>
                    <CreateEvent />
                  </ProtectedRoute>
                }
              />

              {/* Student Routes */}
              <Route
                path="student"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="student/timetable"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <Timetable />
                  </ProtectedRoute>
                }
              />
              <Route
                path="student/notes"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <NotesAssignments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="student/progress"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <AcademicProgress />
                  </ProtectedRoute>
                }
              />
              <Route
                path="student/doubts"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <Doubts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="student/documents"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <UploadDocuments />
                  </ProtectedRoute>
                }
              />

              {/* Common Routes */}
              <Route path="ai-assistant" element={<AiAssistant />} />
              <Route path="events" element={<EventCalendar />} />
              <Route path="events/:id" element={<EventDetails />} />
              <Route path="profile" element={<Profile />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

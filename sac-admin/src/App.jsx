import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import getAdminTheme from './theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

import AdminLogin from './pages/auth/AdminLogin';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import FacultyApprovals from './pages/approvals/FacultyApprovals';
import StudentManagement from './pages/students/StudentManagement';
import CurriculumManagement from './pages/curriculum/CurriculumManagement';
import MasterTimetable from './pages/timetable/MasterTimetable';
import DepartmentCertificates from './pages/certificates/DepartmentCertificates';
import AdminEvents from './pages/events/AdminEvents';
import AdminAnalytics from './pages/analytics/AdminAnalytics';
import AdminProfile from './pages/profile/AdminProfile';
import AdminSettings from './pages/settings/AdminSettings';

function ThemedApp() {
  const { themeMode } = useAuth();
  const theme = getAdminTheme(themeMode);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AdminLogin />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="approvals" element={<FacultyApprovals />} />
            <Route path="students" element={<StudentManagement />} />
            <Route path="curriculum" element={<CurriculumManagement />} />
            <Route path="timetable" element={<MasterTimetable />} />
            <Route path="certificates" element={<DepartmentCertificates />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemedApp />
    </AuthProvider>
  );
}

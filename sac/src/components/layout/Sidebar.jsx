import { useLocation, useNavigate } from "react-router-dom";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
  Divider,
  Chip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Dashboard,
  CalendarMonth,
  MenuBook,
  TrendingUp,
  QuestionAnswer,
  CloudUpload,
  People,
  Edit,
  CheckCircle,
  BarChart,
  SmartToy,
  Event,
  Person,
  Notifications,
  Settings,
  Schedule,
  VpnKey,
  VerifiedUser,
  School,
  Class,
  Grade,
  AssignmentTurnedIn,
  AdminPanelSettings,
  AccountTree,
  WorkspacePremium,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";

const DRAWER_WIDTH = 260;

// Admin Menu
const adminMenuItems = [
  { text: "Dashboard", icon: <Dashboard />, path: "/admin" },
  { text: "Faculty Approvals", icon: <VerifiedUser />, path: "/admin/approvals" },
  { text: "Student Directory", icon: <People />, path: "/admin/students" },
  { text: "Curriculum & Sections", icon: <AccountTree />, path: "/admin/curriculum" },
  { text: "Master Timetable", icon: <CalendarMonth />, path: "/admin/timetable" },
  { text: "Certificate Audits", icon: <WorkspacePremium />, path: "/admin/certificates" },
  { text: "Events & Notices", icon: <Event />, path: "/events" },
];

// Faculty Menu
const facultyMenuItems = [
  { text: "Dashboard", icon: <Dashboard />, path: "/faculty" },
  { text: "Access Requests", icon: <VpnKey />, path: "/faculty/access" },
  { text: "Mark Attendance", icon: <CheckCircle />, path: "/faculty/attendance" },
  { text: "Marks Entry", icon: <Edit />, path: "/faculty/marks" },
  { text: "Upload Notes", icon: <CloudUpload />, path: "/faculty/upload" },
  { text: "Grade Submissions", icon: <Grade />, path: "/faculty/submissions" },
  { text: "Student Overview", icon: <People />, path: "/faculty/students" },
  { text: "Certificate Audits", icon: <WorkspacePremium />, path: "/faculty/certificates" },
  { text: "Doubt Resolution", icon: <QuestionAnswer />, path: "/faculty/doubts" },
  { text: "My Timetable", icon: <Schedule />, path: "/faculty/timetable" },
  { text: "Publish Event", icon: <Event />, path: "/faculty/events" },
];

// Student Menu
const studentMenuItems = [
  { text: "Dashboard", icon: <Dashboard />, path: "/student" },
  { text: "My Timetable", icon: <CalendarMonth />, path: "/student/timetable" },
  { text: "Notes & Assignments", icon: <MenuBook />, path: "/student/notes" },
  { text: "Academic Progress", icon: <TrendingUp />, path: "/student/progress" },
  { text: "My Doubts", icon: <QuestionAnswer />, path: "/student/doubts" },
  { text: "Upload Certificates", icon: <CloudUpload />, path: "/student/documents" },
];

// Common Menu for all roles
const commonMenuItems = [
  { text: "AI Academic Assistant", icon: <SmartToy />, path: "/ai-assistant" },
  { text: "Campus Events", icon: <Event />, path: "/events" },
  { text: "Profile", icon: <Person />, path: "/profile" },
  { text: "Notifications", icon: <Notifications />, path: "/notifications" },
  { text: "Settings", icon: <Settings />, path: "/settings" },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const role = user?.role || "student";
  const menuItems =
    role === "admin"
      ? adminMenuItems
      : role === "faculty"
      ? facultyMenuItems
      : studentMenuItems;

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "#0f172a", color: "#f8fafc" }}>
      <Toolbar sx={{ px: 2.5, display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2,
            bgcolor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(99, 102, 241, 0.4)",
          }}
        >
          <SmartToy sx={{ color: "white", fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h6" sx={{ color: "white", fontWeight: 800, letterSpacing: "-0.5px", lineHeight: 1.1 }}>
            SAC
          </Typography>
          <Typography variant="caption" sx={{ color: "#94a3b8", fontSize: "10px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px" }}>
            Academic Companion
          </Typography>
        </Box>
      </Toolbar>

      <Box sx={{ px: 2, py: 1 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", textTransform: "uppercase", fontSize: "10px", fontWeight: 700 }}>
            {user?.role === "admin" ? "Department Admin" : user?.role === "faculty" ? "Faculty Member" : "Enrolled Student"}
          </Typography>
          <Typography variant="body2" sx={{ color: "white", fontWeight: 600, textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
            {user?.department || "University"}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.08)", my: 0.5 }} />

      <List sx={{ flex: 1, px: 1.5, overflowY: "auto" }}>
        <Typography variant="caption" sx={{ px: 1.5, py: 0.5, color: "#64748b", fontWeight: 700, textTransform: "uppercase", fontSize: "10px", display: "block" }}>
          Main Navigation
        </Typography>

        {menuItems.map((item) => {
          const isSelected = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={isSelected}
                onClick={() => {
                  navigate(item.path);
                  if (isMobile) onClose();
                }}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  px: 1.5,
                  color: isSelected ? "white" : "#94a3b8",
                  bgcolor: isSelected ? "primary.main !important" : "transparent",
                  boxShadow: isSelected ? "0 4px 12px rgba(99, 102, 241, 0.35)" : "none",
                  "&:hover": {
                    bgcolor: isSelected ? "primary.main" : "rgba(255, 255, 255, 0.06)",
                    color: "white",
                    "& .MuiListItemIcon-root": { color: "white" },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isSelected ? "white" : "#94a3b8" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontSize: 13.5, fontWeight: isSelected ? 600 : 500 }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}

        <Typography variant="caption" sx={{ px: 1.5, pt: 2, pb: 0.5, color: "#64748b", fontWeight: 700, textTransform: "uppercase", fontSize: "10px", display: "block" }}>
          General & AI
        </Typography>

        {commonMenuItems.map((item) => {
          const isSelected = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={isSelected}
                onClick={() => {
                  navigate(item.path);
                  if (isMobile) onClose();
                }}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  px: 1.5,
                  color: isSelected ? "white" : "#94a3b8",
                  bgcolor: isSelected ? "primary.main !important" : "transparent",
                  "&:hover": {
                    bgcolor: isSelected ? "primary.main" : "rgba(255, 255, 255, 0.06)",
                    color: "white",
                    "& .MuiListItemIcon-root": { color: "white" },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isSelected ? "white" : "#94a3b8" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontSize: 13.5, fontWeight: isSelected ? 600 : 500 }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, bgcolor: "#0f172a", borderRight: "none" },
        }}
      >
        {drawerContent}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, bgcolor: "#0f172a", borderRight: "none" },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  LinearProgress,
  Button,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  CalendarMonth,
  Assignment,
  TrendingUp,
  Warning,
  Event,
  MenuBook,
  SmartToy,
  CheckCircle,
  Schedule,
  ArrowForward,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [ttRes, assignRes, attRes, marksRes, eventRes] = await Promise.all([
          api.get("/timetable/student"),
          api.get("/assignments"),
          api.get("/attendance/summary"),
          api.get("/marks/my-marks"),
          api.get("/events"),
        ]);

        setData({
          timetable: ttRes.data?.data || [],
          assignments: assignRes.data?.data || [],
          attendance: attRes.data?.data || {},
          marks: marksRes.data?.data || {},
          events: eventRes.data?.data || [],
        });
      } catch (err) {
        console.error("Failed to fetch student dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user]);

  if (loading || !data) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  const todayIndex = new Date().getDay();
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = todayIndex === 0 ? "Monday" : dayNames[todayIndex]; // fallback to Monday on Sunday
  const todaySchedule = data.timetable.find((d) => d.day === currentDayName) || data.timetable[0];

  const pendingAssignments = data.assignments.filter(
    (a) =>
      a.type === "assignment" &&
      !a.submissions?.some((s) => s.student === user?._id || s.student?._id === user?._id)
  );

  const attRecords = data.attendance?.records || [];
  const overallAtt = data.attendance?.overallPercentage || 0;
  const isAtRisk = data.attendance?.isAtRisk;
  const neededClasses = data.attendance?.classesNeededFor75 || 0;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: "-0.5px" }}>
          Welcome back, {user?.name?.split(" ")[0]}! 👋
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {user?.department} • Semester {user?.semester || 5} (Section {user?.section || 'A'}) • Roll No: {user?.rollNo}
        </Typography>
      </Box>

      {/* Attendance Risk Warning Alert */}
      {isAtRisk && (
        <Alert
          severity="warning"
          icon={<Warning sx={{ fontSize: 24 }} />}
          sx={{ mb: 3, borderRadius: 2.5, border: "1px solid #fcd34d" }}
        >
          <strong>Attendance Shortage Alert:</strong> Your current overall attendance is{" "}
          <strong>{overallAtt}%</strong>, which is below the mandatory 75% threshold. You need to attend the next{" "}
          <strong>{neededClasses} consecutive classes</strong> to bring your standing to safe levels.
        </Alert>
      )}

      {/* Metric Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0", p: 2.5 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, textTransform: "uppercase" }}>
                  Today's Lectures
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                  {todaySchedule?.periods?.length || 0}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: "#eff6ff", color: "#3b82f6" }}>
                <CalendarMonth sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0", p: 2.5 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, textTransform: "uppercase" }}>
                  Pending Tasks
                </Typography>
                <Typography variant="h4" fontWeight={800} color={pendingAssignments.length > 0 ? "#b45309" : "inherit"} sx={{ mt: 0.5 }}>
                  {pendingAssignments.length}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: "#fffbeb", color: "#f59e0b" }}>
                <Assignment sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0", p: 2.5 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, textTransform: "uppercase" }}>
                  Overall Attendance
                </Typography>
                <Typography variant="h4" fontWeight={800} color={overallAtt >= 75 ? "#047857" : "#b91c1c"} sx={{ mt: 0.5 }}>
                  {overallAtt}%
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: overallAtt >= 75 ? "#ecfdf5" : "#fef2f2", color: overallAtt >= 75 ? "#10b981" : "#ef4444" }}>
                <TrendingUp sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0", p: 2.5 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, textTransform: "uppercase" }}>
                  Estimated CGPA
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#7c3aed" sx={{ mt: 0.5 }}>
                  {data.marks?.estimatedCgpa || "8.5"}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: "#f5f3ff", color: "#8b5cf6" }}>
                <CheckCircle sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Main Grid Content */}
      <Grid container spacing={3}>
        {/* Schedule */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0", height: "100%" }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>Today's Schedule ({todaySchedule?.day || currentDayName})</Typography>
                  <Typography variant="caption" color="text.secondary">Section {user?.section || 'A'}</Typography>
                </Box>
                <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate("/student/timetable")}>
                  Full Week
                </Button>
              </Box>

              {todaySchedule?.periods?.length ? (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  {todaySchedule.periods.map((p, i) => (
                    <Box
                      key={i}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#f8fafc",
                        borderLeft: "4px solid #6366f1",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" fontWeight={700}>{p.subject}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          Faculty: {p.facultyName || "Faculty In-Charge"} • {p.room || "Room 301"}
                        </Typography>
                      </Box>
                      <Chip label={p.time} size="small" sx={{ fontWeight: 600, bgcolor: "#e0e7ff", color: "#4338ca" }} />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography color="text.secondary" sx={{ py: 3, textAlign: "center" }}>
                  No lecture periods scheduled for today!
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Assignments */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0", height: "100%" }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Pending Assignments</Typography>
                <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate("/student/notes")}>
                  View All
                </Button>
              </Box>

              {pendingAssignments.length === 0 ? (
                <Box sx={{ py: 4, textAlign: "center" }}>
                  <CheckCircle sx={{ fontSize: 36, color: "#10b981", mb: 1 }} />
                  <Typography variant="body2" fontWeight={600} color="#047857">
                    All caught up! No pending assignments.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  {pendingAssignments.slice(0, 3).map((a) => (
                    <Box
                      key={a._id}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#fffbeb",
                        border: "1px solid #fef3c7",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" fontWeight={700}>{a.title}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {a.subject} • Due: {a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "Upcoming"}
                        </Typography>
                      </Box>
                      <Button
                        size="small"
                        variant="contained"
                        color="warning"
                        onClick={() => navigate("/student/notes")}
                        sx={{ borderRadius: 1.5, fontWeight: 700 }}
                      >
                        Submit
                      </Button>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Subject-Wise Attendance Breakdown */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0" }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Subject Attendance Tracking</Typography>
                <Button size="small" onClick={() => navigate("/student/progress")}>
                  Details
                </Button>
              </Box>

              {attRecords.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  Attendance data will appear here once lecture entries are marked.
                </Typography>
              ) : (
                attRecords.map((a) => (
                  <Box key={a.subject} sx={{ mb: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      <Typography variant="body2" fontWeight={600}>{a.subject}</Typography>
                      <Chip
                        label={`${a.percentage}% (${a.attended}/${a.total})`}
                        size="small"
                        color={a.percentage >= 75 ? "success" : "error"}
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={a.percentage}
                      color={a.percentage >= 75 ? "success" : "error"}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* AI Assistant Quick Prompt Box */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: 3,
              background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
              color: "white",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                <SmartToy sx={{ fontSize: 32, color: "#818cf8" }} />
                <Box>
                  <Typography variant="h6" fontWeight={800}>SAC AI Academic Assistant</Typography>
                  <Typography variant="caption" sx={{ color: "#cbd5e1" }}>Ask anything about your schedule, marks, or study advice</Typography>
                </Box>
              </Box>
              <Typography variant="body2" sx={{ color: "#e2e8f0", mb: 2.5 }}>
                "Check my attendance risk", "What is my next class?", "Give me a study plan for exams".
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate("/ai-assistant")}
                sx={{
                  bgcolor: "#6366f1",
                  color: "white",
                  borderRadius: 2,
                  fontWeight: 700,
                  "&:hover": { bgcolor: "#4f46e5" },
                }}
              >
                Open AI Assistant &rarr;
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

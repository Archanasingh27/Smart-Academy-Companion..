import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Chip,
  Alert,
  Grid,
  CircularProgress,
  Stack,
} from "@mui/material";
import { Save, CheckCircle, Cancel, Refresh, VpnKey } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function Attendance() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [approvedScopes, setApprovedScopes] = useState([]);
  const [selectedScopeIndex, setSelectedScopeIndex] = useState(0);
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceData, setAttendanceData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const fetchScopesAndStudents = async () => {
    setLoading(true);
    setError("");
    try {
      let scopes = [];
      if (user?.role === "admin") {
        // Admin has access to all department subjects
        const deptRes = await api.get("/departments");
        const myDept = deptRes.data?.data?.departments?.find(
          (d) => d.name.toLowerCase() === (user?.department || "").toLowerCase()
        );
        if (myDept) {
          myDept.subjects.forEach((sub) => {
            (myDept.sections || ["A", "B"]).forEach((sec) => {
              scopes.push({
                department: myDept.name,
                semester: sub.semester,
                section: sec,
                subject: sub.name,
              });
            });
          });
        }
      } else {
        const accRes = await api.get("/faculty-access/my-access");
        scopes = accRes.data?.data?.approvedScopes || [];
      }

      setApprovedScopes(scopes);

      if (scopes.length > 0) {
        const currentScope = scopes[selectedScopeIndex] || scopes[0];
        const stuRes = await api.get(
          `/users/students?department=${encodeURIComponent(currentScope.department)}&semester=${currentScope.semester}&section=${currentScope.section}`
        );
        const stuList = stuRes.data?.data || [];
        setStudents(stuList);

        // Fetch existing attendance for this subject/date if already marked
        const attRes = await api.get(
          `/attendance/subject/${encodeURIComponent(currentScope.subject)}?date=${date}&section=${currentScope.section}&department=${encodeURIComponent(currentScope.department)}`
        );
        const existingRecords = attRes.data?.data || [];

        const initialMap = {};
        stuList.forEach((s) => {
          const rec = existingRecords.find((r) => r.rollNo === s.rollNo || (r.student === s._id || r.student?._id === s._id));
          initialMap[s.rollNo] = rec ? rec.status === "present" : true; // default present
        });
        setAttendanceData(initialMap);
      }
    } catch (err) {
      console.error("Error loading attendance data:", err);
      setError("Failed to load approved scopes and student roster.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScopesAndStudents();
  }, [user, selectedScopeIndex, date]);

  const toggleAttendance = (rollNo) => {
    setAttendanceData((prev) => ({ ...prev, [rollNo]: !prev[rollNo] }));
  };

  const markAll = (status) => {
    const updated = {};
    students.forEach((s) => {
      updated[s.rollNo] = status;
    });
    setAttendanceData(updated);
  };

  const currentScope = approvedScopes[selectedScopeIndex];
  const presentCount = Object.values(attendanceData).filter(Boolean).length;
  const totalCount = students.length;

  const handleSave = async () => {
    if (!currentScope) return;
    setSaving(true);
    setSaved(false);
    setError("");

    const entries = students.map((s) => ({
      studentId: s._id,
      rollNo: s.rollNo,
      studentName: s.name,
      status: attendanceData[s.rollNo] ? "present" : "absent",
    }));

    try {
      await api.post("/attendance/mark", {
        department: currentScope.department,
        semester: currentScope.semester,
        section: currentScope.section,
        subject: currentScope.subject,
        date,
        entries,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save attendance. Please verify permissions."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Mark Class Attendance
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Log lecture attendance for your approved sections and subjects.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchScopesAndStudents} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {saved && (
        <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
          Attendance saved and synchronized successfully!
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {approvedScopes.length === 0 && !loading ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            No Approved Teaching Scopes Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Faculty members can only mark attendance for sections and subjects approved by the Department Admin.
          </Typography>
          <Button
            variant="contained"
            startIcon={<VpnKey />}
            onClick={() => navigate('/faculty/access')}
            sx={{ borderRadius: 2 }}
          >
            Request Access from Admin
          </Button>
        </Card>
      ) : (
        <>
          <Card sx={{ mb: 3, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Grid container spacing={2.5} alignItems="center">
                <Grid item xs={12} md={5}>
                  <TextField
                    select
                    fullWidth
                    label="Approved Teaching Scope"
                    value={selectedScopeIndex}
                    onChange={(e) => setSelectedScopeIndex(Number(e.target.value))}
                  >
                    {approvedScopes.map((scope, idx) => (
                      <MenuItem key={idx} value={idx}>
                        {scope.subject} • Sem {scope.semester} (Sec {scope.section})
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Attendance Date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Chip
                      label={`Present: ${presentCount}/${totalCount}`}
                      color="success"
                      sx={{ fontWeight: 700 }}
                    />
                    <Chip
                      label={`Absent: ${totalCount - presentCount}`}
                      color="error"
                      sx={{ fontWeight: 700 }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Box sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {currentScope?.subject} — Section {currentScope?.section} (Semester {currentScope?.semester})
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined" color="success" onClick={() => markAll(true)} sx={{ borderRadius: 1.5 }}>
                  Mark All Present
                </Button>
                <Button size="small" variant="outlined" color="error" onClick={() => markAll(false)} sx={{ borderRadius: 1.5 }}>
                  Mark All Absent
                </Button>
              </Stack>
            </Box>

            <CardContent sx={{ p: 0 }}>
              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Roll Number</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Student Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Section</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        Attendance Status
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                          <CircularProgress size={28} />
                        </TableCell>
                      </TableRow>
                    ) : students.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                          <Typography variant="body2" color="text.secondary">
                            No students registered in this section.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      students.map((s) => {
                        const isPresent = !!attendanceData[s.rollNo];
                        return (
                          <TableRow key={s._id || s.rollNo} hover>
                            <TableCell>
                              <Chip label={s.rollNo} size="small" sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }} />
                            </TableCell>
                            <TableCell>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {s.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {s.email}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">Section {s.section}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                <Checkbox
                                  checked={isPresent}
                                  onChange={() => toggleAttendance(s.rollNo)}
                                  color="success"
                                />
                                <Chip
                                  label={isPresent ? "Present" : "Absent"}
                                  size="small"
                                  color={isPresent ? "success" : "error"}
                                  sx={{ fontWeight: 700, minWidth: 70 }}
                                />
                              </Box>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0' }}>
                <Button
                  variant="contained"
                  startIcon={<Save />}
                  size="large"
                  onClick={handleSave}
                  disabled={saving || students.length === 0}
                  sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}
                >
                  {saving ? "Saving Attendance..." : "Save Attendance"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}

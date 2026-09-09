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
  Alert,
  Grid,
  Chip,
  CircularProgress,
} from "@mui/material";
import { Save, Refresh, VpnKey, TrendingUp } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const TEST_TYPES = [
  { label: "Internal Test 1 (Max: 50)", field: "internal1", max: 50 },
  { label: "Internal Test 2 (Max: 50)", field: "internal2", max: 50 },
  { label: "Internal Test 3 (Max: 50)", field: "internal3", max: 50 },
  { label: "Assignment Marks (Max: 20)", field: "assignmentMarks", max: 20 },
  { label: "Laboratory Assessment (Max: 30)", field: "labMarks", max: 30 },
];

export default function MarksEntry() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [approvedScopes, setApprovedScopes] = useState([]);
  const [selectedScopeIndex, setSelectedScopeIndex] = useState(0);
  const [testTypeIndex, setTestTypeIndex] = useState(0);
  const [students, setStudents] = useState([]);
  const [marksData, setMarksData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const currentTest = TEST_TYPES[testTypeIndex];

  const fetchScopesAndMarks = async () => {
    setLoading(true);
    setError("");
    try {
      let scopes = [];
      if (user?.role === "admin") {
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
        const [stuRes, marksRes] = await Promise.all([
          api.get(
            `/users/students?department=${encodeURIComponent(currentScope.department)}&semester=${currentScope.semester}&section=${currentScope.section}`
          ),
          api.get(
            `/marks/subject/${encodeURIComponent(currentScope.subject)}?section=${currentScope.section}&department=${encodeURIComponent(currentScope.department)}`
          ),
        ]);

        const stuList = stuRes.data?.data || [];
        const existingMarks = marksRes.data?.data || [];
        setStudents(stuList);

        const initialMap = {};
        stuList.forEach((s) => {
          const rec = existingMarks.find(
            (m) => m.rollNo === s.rollNo || (m.student === s._id || m.student?._id === s._id)
          );
          initialMap[s.rollNo] = rec ? rec[currentTest.field] || 0 : 0;
        });
        setMarksData(initialMap);
      }
    } catch (err) {
      console.error("Error fetching marks roster:", err);
      setError("Failed to load approved scopes and student marks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScopesAndMarks();
  }, [user, selectedScopeIndex, testTypeIndex]);

  const currentScope = approvedScopes[selectedScopeIndex];

  const handleScoreChange = (rollNo, val) => {
    const num = Math.min(currentTest.max, Math.max(0, Number(val) || 0));
    setMarksData((prev) => ({ ...prev, [rollNo]: num }));
  };

  const handleSaveMarks = async () => {
    if (!currentScope) return;
    setSaving(true);
    setSaved(false);
    setError("");

    const entries = students.map((s) => ({
      studentId: s._id,
      rollNo: s.rollNo,
      marks: marksData[s.rollNo] || 0,
    }));

    try {
      await api.post("/marks/upsert", {
        department: currentScope.department,
        semester: currentScope.semester,
        section: currentScope.section,
        subject: currentScope.subject,
        testField: currentTest.field,
        entries,
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save marks. Please check your permissions."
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
            Academic Marks & Assessment Entry
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Enter internal test results, lab assessments, and assignments for your approved sections.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchScopesAndMarks} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {saved && (
        <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
          Marks saved and updated successfully! Notifications dispatched to students.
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
            Faculty members can only enter marks for sections and subjects approved by the Department Admin.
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
                <Grid item xs={12} md={6}>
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

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    fullWidth
                    label="Assessment Component"
                    value={testTypeIndex}
                    onChange={(e) => setTestTypeIndex(Number(e.target.value))}
                  >
                    {TEST_TYPES.map((t, idx) => (
                      <MenuItem key={idx} value={idx}>
                        {t.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Box sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {currentScope?.subject} — Section {currentScope?.section} | {currentTest.label}
              </Typography>
              <Chip label={`Max Score: ${currentTest.max}`} color="primary" sx={{ fontWeight: 700 }} />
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
                        Score (0 - {currentTest.max})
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
                      students.map((s) => (
                        <TableRow key={s._id || s.rollNo} hover>
                          <TableCell>
                            <Chip label={s.rollNo} size="small" sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }} />
                          </TableCell>
                          <TableCell>
                            <Typography variant="subtitle2" fontWeight={700}>{s.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{s.email}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">Section {s.section}</Typography>
                          </TableCell>
                          <TableCell align="center">
                            <TextField
                              type="number"
                              size="small"
                              value={marksData[s.rollNo] !== undefined ? marksData[s.rollNo] : 0}
                              onChange={(e) => handleScoreChange(s.rollNo, e.target.value)}
                              inputProps={{ min: 0, max: currentTest.max }}
                              sx={{ width: 110 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0' }}>
                <Button
                  variant="contained"
                  startIcon={<Save />}
                  size="large"
                  onClick={handleSaveMarks}
                  disabled={saving || students.length === 0}
                  sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}
                >
                  {saving ? "Saving Marks..." : "Save Marks"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
}

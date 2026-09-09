import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  MenuItem,
  Grid,
  Alert,
  LinearProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import { CloudUpload, Delete, Refresh, VpnKey, MenuBook, Assignment as AssignmentIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function UploadNotes() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [approvedScopes, setApprovedScopes] = useState([]);
  const [selectedScopeIndex, setSelectedScopeIndex] = useState(0);
  const [myUploads, setMyUploads] = useState([]);

  const [formData, setFormData] = useState({
    type: "notes",
    title: "",
    description: "",
    dueDate: "",
    file: null,
  });

  const [status, setStatus] = useState({
    success: "",
    error: "",
    loading: false,
  });

  const fetchScopesAndMaterials = async () => {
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

      const assignRes = await api.get("/assignments");
      setMyUploads(assignRes.data?.data || []);
    } catch (err) {
      console.error("Error loading upload data:", err);
    }
  };

  useEffect(() => {
    fetchScopesAndMaterials();
  }, [user]);

  const handleChange = (field) => (event) => {
    const value =
      field === "file" ? (event.target.files?.[0] ?? null) : event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ success: "", error: "", loading: true });

    const currentScope = approvedScopes[selectedScopeIndex];
    if (!currentScope) {
      setStatus({ success: "", error: "Please select an approved teaching scope.", loading: false });
      return;
    }

    if (!formData.title) {
      setStatus({ success: "", error: "Please provide a title.", loading: false });
      return;
    }

    if (formData.type !== "notes" && !formData.dueDate) {
      setStatus({ success: "", error: "Please select a due date for assignments.", loading: false });
      return;
    }

    try {
      const payload = new FormData();
      payload.append("type", formData.type);
      payload.append("department", currentScope.department);
      payload.append("semester", currentScope.semester);
      payload.append("section", currentScope.section);
      payload.append("subject", currentScope.subject);
      payload.append("title", formData.title);
      payload.append("description", formData.description);
      if (formData.dueDate) payload.append("dueDate", formData.dueDate);
      if (formData.file) payload.append("file", formData.file);

      await api.post("/assignments", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setStatus({
        success: `${formData.type === 'notes' ? 'Notes' : 'Assignment'} published successfully! Students in Section ${currentScope.section} notified.`,
        error: "",
        loading: false,
      });

      setFormData({
        type: "notes",
        title: "",
        description: "",
        dueDate: "",
        file: null,
      });

      fetchScopesAndMaterials();
    } catch (error) {
      setStatus({
        success: "",
        error: error.response?.data?.message || "Publishing failed. Please verify permissions.",
        loading: false,
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/assignments/${id}`);
      fetchScopesAndMaterials();
    } catch (err) {
      // silent
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: "-0.5px" }}>
            Publish Notes & Assignments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload course materials, slide decks, and assignments for your approved sections.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchScopesAndMaterials} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {status.loading && <LinearProgress sx={{ mb: 2.5, borderRadius: 1 }} />}
      {status.success && <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>{status.success}</Alert>}
      {status.error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{status.error}</Alert>}

      {approvedScopes.length === 0 ? (
        <Card sx={{ p: 4, textAlign: "center", borderRadius: 3, border: "1px solid #e2e8f0", mb: 4 }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            No Approved Teaching Scopes Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            You must have approved access from the Department Admin to upload notes or create assignments.
          </Typography>
          <Button variant="contained" startIcon={<VpnKey />} onClick={() => navigate("/faculty/access")} sx={{ borderRadius: 2 }}>
            Request Access from Admin
          </Button>
        </Card>
      ) : (
        <Card sx={{ mb: 4, borderRadius: 3, border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <CardContent sx={{ p: 3 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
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

                <Grid item xs={12} sm={6}>
                  <TextField
                    select
                    fullWidth
                    label="Material Type"
                    value={formData.type}
                    onChange={handleChange("type")}
                  >
                    <MenuItem value="notes">Lecture Study Notes</MenuItem>
                    <MenuItem value="assignment">Assignment / Coursework</MenuItem>
                    <MenuItem value="quiz">Quiz / Practice Problem Set</MenuItem>
                  </TextField>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Title / Topic Name"
                    required
                    value={formData.title}
                    onChange={handleChange("title")}
                    placeholder="e.g. Unit 3: Virtual Memory & Page Replacement"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Description & Instructions"
                    value={formData.description}
                    onChange={handleChange("description")}
                    placeholder="Provide overview, reading references, or submission instructions..."
                  />
                </Grid>

                {formData.type !== "notes" && (
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Due Date"
                      required
                      InputLabelProps={{ shrink: true }}
                      value={formData.dueDate}
                      onChange={handleChange("dueDate")}
                    />
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUpload />}
                    fullWidth
                    sx={{
                      py: 2.5,
                      border: "2px dashed #cbd5e1",
                      borderRadius: 2.5,
                      textTransform: "none",
                      color: "text.primary",
                      bgcolor: "#f8fafc",
                    }}
                  >
                    {formData.file ? `Selected File: ${formData.file.name}` : "Click to select file attachment (PDF, DOCX, PPT, ZIP)"}
                    <input type="file" hidden onChange={handleChange("file")} />
                  </Button>
                </Grid>

                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={status.loading}
                    sx={{ py: 1.5, px: 4, borderRadius: 2.5, fontWeight: 700 }}
                  >
                    {status.loading ? "Publishing..." : "Publish & Notify Section Students"}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Published Materials List */}
      <Card sx={{ borderRadius: 3, border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
        <Box sx={{ p: 2.5, borderBottom: "1px solid #f1f5f9" }}>
          <Typography variant="h6" fontWeight={700}>
            Published Materials & Assignments ({myUploads.length})
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: "#f8fafc" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Title & Subject</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Section</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Submissions</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Posted Date</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {myUploads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">No materials uploaded yet.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                myUploads.map((item) => (
                  <TableRow key={item._id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700}>{item.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{item.subject} • {item.department}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={`Sec ${item.section || 'A'} (Sem ${item.semester || 5})`} size="small" sx={{ fontWeight: 600 }} />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={item.type.toUpperCase()}
                        size="small"
                        color={item.type === 'notes' ? 'primary' : 'secondary'}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      {item.type !== 'notes' ? (
                        <Chip
                          label={`${item.submissions?.length || 0} Submitted`}
                          size="small"
                          color={item.submissions?.length > 0 ? "success" : "default"}
                          sx={{ fontWeight: 600 }}
                        />
                      ) : (
                        <Typography variant="caption" color="text.secondary">Resource Material</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.postedDate || item.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton size="small" color="error" onClick={() => handleDelete(item._id)}>
                        <Delete sx={{ fontSize: 18 }} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

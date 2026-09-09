import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Button, MenuItem, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, CircularProgress, Grid,
} from '@mui/material';
import { Grade, Refresh, CheckCircle, AssignmentTurnedIn, Launch } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function SubmissionsGrade() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [loading, setLoading] = useState(true);

  const [gradeDialog, setGradeDialog] = useState({
    open: false,
    studentId: null,
    studentName: '',
    grade: 'A+ (48/50)',
    feedback: 'Well organized and documented solution.',
  });

  const [alert, setAlert] = useState(null);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assignments?type=assignment');
      const list = res.data?.data || [];
      setAssignments(list);

      if (list.length > 0) {
        const targetId = selectedAssignmentId || list[0]._id;
        setSelectedAssignmentId(targetId);
        const detailRes = await api.get(`/assignments/${targetId}`);
        setSelectedAssignment(detailRes.data?.data || null);
      }
    } catch (err) {
      console.error('Error fetching assignments for grading:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [user]);

  const handleAssignmentChange = async (id) => {
    setSelectedAssignmentId(id);
    setLoading(true);
    try {
      const detailRes = await api.get(`/assignments/${id}`);
      setSelectedAssignment(detailRes.data?.data || null);
    } catch (err) {
      console.error('Error loading assignment detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeSubmit = async () => {
    try {
      await api.put(`/assignments/${selectedAssignmentId}/grade/${gradeDialog.studentId}`, {
        grade: gradeDialog.grade,
        feedback: gradeDialog.feedback,
      });

      setAlert({ type: 'success', message: `Grade saved for ${gradeDialog.studentName}!` });
      setGradeDialog({ open: false, studentId: null, studentName: '', grade: '', feedback: '' });

      // Refresh current assignment
      handleAssignmentChange(selectedAssignmentId);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to submit grade' });
    }
  };

  const submissions = selectedAssignment?.submissions || [];

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Assignment Submissions & Grading
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Review student code, submitted reports, and issue grades with feedback.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchAssignments} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      {assignments.length === 0 && !loading ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="h6" fontWeight={700}>
            No Assignments Found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create assignments in the 'Upload Notes' tab to receive student submissions.
          </Typography>
        </Card>
      ) : (
        <>
          <Card sx={{ mb: 3, borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Select Course Assignment"
                  value={selectedAssignmentId}
                  onChange={(e) => handleAssignmentChange(e.target.value)}
                >
                  {assignments.map((a) => (
                    <MenuItem key={a._id} value={a._id}>
                      {a.title} ({a.subject} • Sec {a.section})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                  <Chip
                    label={`Due: ${selectedAssignment?.dueDate ? new Date(selectedAssignment.dueDate).toLocaleDateString() : 'N/A'}`}
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip
                    label={`${submissions.length} Submissions`}
                    color="primary"
                    sx={{ fontWeight: 700 }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Card>

          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <Box sx={{ p: 2.5, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {selectedAssignment?.title} — Student Submissions
              </Typography>
            </Box>

            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Roll Number</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Submission Details</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Submitted Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Grade Status</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                        <CircularProgress size={28} />
                      </TableCell>
                    </TableRow>
                  ) : submissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          No students have submitted work for this assignment yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    submissions.map((sub) => (
                      <TableRow key={sub._id || sub.student?._id || sub.student} hover>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {sub.studentName || sub.student?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {sub.student?.email}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={sub.rollNo || sub.student?.rollNo} size="small" sx={{ fontWeight: 700 }} />
                        </TableCell>
                        <TableCell sx={{ maxWidth: 300 }}>
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                            {sub.textSubmission || (sub.fileUrl ? 'File attachment submitted' : 'Submitted')}
                          </Typography>
                          {sub.feedback && (
                            <Typography variant="caption" color="primary.main" sx={{ display: 'block', mt: 0.5, fontWeight: 600 }}>
                              Feedback: {sub.feedback}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(sub.submittedAt).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {sub.status === 'graded' ? (
                            <Chip label={sub.grade} size="small" color="success" sx={{ fontWeight: 700 }} />
                          ) : (
                            <Chip label="Ungraded" size="small" color="warning" sx={{ fontWeight: 700 }} />
                          )}
                        </TableCell>
                        <TableCell align="center">
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<Grade />}
                            onClick={() =>
                              setGradeDialog({
                                open: true,
                                studentId: sub.student?._id || sub.student,
                                studentName: sub.studentName || sub.student?.name,
                                grade: sub.grade || 'A+ (48/50)',
                                feedback: sub.feedback || 'Good work.',
                              })
                            }
                            sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                          >
                            {sub.status === 'graded' ? 'Update Grade' : 'Grade'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </>
      )}

      {/* Grade Dialog */}
      <Dialog open={gradeDialog.open} onClose={() => setGradeDialog((p) => ({ ...p, open: false }))} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Grade Submission - {gradeDialog.studentName}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              label="Grade / Marks Awarded"
              required
              value={gradeDialog.grade}
              onChange={(e) => setGradeDialog((p) => ({ ...p, grade: e.target.value }))}
              placeholder="e.g. A+ (48/50) or 45"
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Feedback & Comments"
              value={gradeDialog.feedback}
              onChange={(e) => setGradeDialog((p) => ({ ...p, feedback: e.target.value }))}
              placeholder="Provide constructive feedback..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setGradeDialog((p) => ({ ...p, open: false }))}>Cancel</Button>
          <Button variant="contained" onClick={handleGradeSubmit} sx={{ borderRadius: 2 }}>
            Save Grade
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

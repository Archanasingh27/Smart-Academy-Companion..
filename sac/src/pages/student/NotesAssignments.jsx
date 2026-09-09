import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Tabs, Tab, Chip, Grid, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert,
  CircularProgress, Stack,
} from '@mui/material';
import { Assignment, MenuBook, Quiz, CloudUpload, CheckCircle, Refresh } from '@mui/icons-material';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function NotesAssignments() {
  const [tab, setTab] = useState(0);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const [submitDialog, setSubmitDialog] = useState({
    open: false,
    assignmentId: null,
    assignmentTitle: '',
    textSubmission: '',
    file: null,
  });

  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assignments');
      setAssignments(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch assignments', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [user]);

  const handleSubmitSolution = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = new FormData();
      if (submitDialog.textSubmission) payload.append('textSubmission', submitDialog.textSubmission);
      if (submitDialog.file) payload.append('file', submitDialog.file);

      await api.post(`/assignments/${submitDialog.assignmentId}/submit`, payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setAlert({ type: 'success', message: 'Assignment submitted successfully!' });
      setSubmitDialog({ open: false, assignmentId: null, assignmentTitle: '', textSubmission: '', file: null });
      fetchAssignments();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Submission failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const types = ['all', 'assignment', 'notes', 'quiz'];
  const filtered = tab === 0 ? assignments : assignments.filter((a) => a.type === types[tab]);

  const getIcon = (type) => {
    if (type === 'notes') return <MenuBook sx={{ color: '#0284c7', fontSize: 28 }} />;
    if (type === 'quiz') return <Quiz sx={{ color: '#7c3aed', fontSize: 28 }} />;
    return <Assignment sx={{ color: '#f59e0b', fontSize: 28 }} />;
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Notes & Assignments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Study resources and active assignment submissions for {user?.department} (Section {user?.section || 'A'}).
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

      <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ borderBottom: '1px solid #e2e8f0', px: 2, '& .MuiTab-root': { fontWeight: 700, textTransform: 'none' } }}
        >
          <Tab label={`All Materials (${assignments.length})`} />
          <Tab label={`Assignments (${assignments.filter((a) => a.type === 'assignment').length})`} />
          <Tab label={`Lecture Notes (${assignments.filter((a) => a.type === 'notes').length})`} />
          <Tab label={`Quizzes & Practice (${assignments.filter((a) => a.type === 'quiz').length})`} />
        </Tabs>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : filtered.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="body2" color="text.secondary">No materials found in this category.</Typography>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {filtered.map((item) => {
            const submission = item.submissions?.find((s) => s.student === user?._id || s.student?._id === user?._id);
            const isSubmitted = !!submission;
            const isGraded = submission?.status === 'graded';

            return (
              <Grid item xs={12} md={6} key={item._id}>
                <Card
                  sx={{
                    borderRadius: 3,
                    border: '1px solid #e2e8f0',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#f8fafc' }}>
                        {getIcon(item.type)}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography variant="subtitle1" fontWeight={700}>
                            {item.title}
                          </Typography>
                          <Chip label={item.type.toUpperCase()} size="small" sx={{ fontWeight: 700, fontSize: '10px' }} />
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                          {item.description || 'No description provided.'}
                        </Typography>

                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                          {item.subject} • Faculty: {item.facultyName || 'Department Faculty'} • Posted: {new Date(item.postedDate || item.createdAt).toLocaleDateString()}
                        </Typography>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, pt: 1, borderTop: '1px solid #f1f5f9' }}>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            {item.type !== 'notes' && (
                              <Chip
                                label={isGraded ? `Graded: ${submission.grade}` : isSubmitted ? 'Submitted' : 'Pending'}
                                size="small"
                                color={isGraded ? 'success' : isSubmitted ? 'info' : 'warning'}
                                sx={{ fontWeight: 700 }}
                              />
                            )}
                            {item.dueDate && (
                              <Typography variant="caption" color="text.secondary">
                                Due: {new Date(item.dueDate).toLocaleDateString()}
                              </Typography>
                            )}
                            {item.fileSize && (
                              <Typography variant="caption" color="text.secondary">
                                ({item.fileSize})
                              </Typography>
                            )}
                          </Box>

                          {item.type !== 'notes' && (
                            <Button
                              size="small"
                              variant={isSubmitted ? "outlined" : "contained"}
                              color={isSubmitted ? "primary" : "warning"}
                              onClick={() =>
                                setSubmitDialog({
                                  open: true,
                                  assignmentId: item._id,
                                  assignmentTitle: item.title,
                                  textSubmission: submission?.textSubmission || '',
                                  file: null,
                                })
                              }
                              sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 700 }}
                            >
                              {isSubmitted ? 'Update Submission' : 'Submit Solution'}
                            </Button>
                          )}
                        </Box>

                        {submission?.feedback && (
                          <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: '#ecfdf5', borderLeft: '3px solid #10b981' }}>
                            <Typography variant="caption" fontWeight={700} color="#047857" sx={{ display: 'block' }}>
                              Faculty Feedback:
                            </Typography>
                            <Typography variant="body2" color="#064e3b">{submission.feedback}</Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Submission Dialog */}
      <Dialog open={submitDialog.open} onClose={() => setSubmitDialog((p) => ({ ...p, open: false }))} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          Submit Assignment: {submitDialog.assignmentTitle}
        </DialogTitle>
        <form onSubmit={handleSubmitSolution}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Solution / Submission Text / Github Link"
                value={submitDialog.textSubmission}
                onChange={(e) => setSubmitDialog((p) => ({ ...p, textSubmission: e.target.value }))}
                placeholder="Paste your code explanation, links, or written answers here..."
              />
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudUpload />}
                fullWidth
                sx={{ py: 2, border: '2px dashed #cbd5e1', borderRadius: 2, textTransform: 'none' }}
              >
                {submitDialog.file ? `Selected File: ${submitDialog.file.name}` : "Attach Solution File (PDF, DOCX, ZIP, PY, CPP)"}
                <input
                  type="file"
                  hidden
                  onChange={(e) => setSubmitDialog((p) => ({ ...p, file: e.target.files?.[0] || null }))}
                />
              </Button>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setSubmitDialog((p) => ({ ...p, open: false }))}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitting} sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}>
              {submitting ? 'Uploading...' : 'Submit Solution'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

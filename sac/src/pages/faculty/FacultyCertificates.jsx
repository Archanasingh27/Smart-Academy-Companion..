import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert,
  CircularProgress, Stack,
} from '@mui/material';
import {
  CheckCircle, Cancel, Refresh, Visibility, WorkspacePremium, School,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function FacultyCertificates() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [verifyDialog, setVerifyDialog] = useState({ open: false, docId: null, status: 'verified', feedback: '' });
  const [previewDoc, setPreviewDoc] = useState(null);
  const [alert, setAlert] = useState(null);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/documents');
      setDocuments(res.data?.data || []);
    } catch (err) {
      console.error('Error fetching certificates for faculty:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [user]);

  const handleVerify = async () => {
    try {
      await api.patch(`/documents/${verifyDialog.docId}/verify`, {
        status: verifyDialog.status,
        feedback: verifyDialog.feedback,
      });
      setAlert({ type: 'success', message: `Certificate successfully marked as ${verifyDialog.status}!` });
      setVerifyDialog({ open: false, docId: null, status: 'verified', feedback: '' });
      fetchDocuments();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Verification failed' });
    }
  };

  const filteredDocs = documents.filter((d) => statusFilter === 'all' || d.status === statusFilter);

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Student Certificate Verification & Audit
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Review, verify, and validate credentials, course certifications, and hackathon awards submitted to you by students.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchDocuments} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Card sx={{ borderRadius: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
        <Box sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: 1 }}>
          {['all', 'pending', 'verified', 'rejected'].map((st) => (
            <Chip
              key={st}
              label={st.toUpperCase()}
              clickable
              color={statusFilter === st ? 'primary' : 'default'}
              variant={statusFilter === st ? 'filled' : 'outlined'}
              onClick={() => setStatusFilter(st)}
              sx={{ fontWeight: 600 }}
            />
          ))}
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Certificate Title</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Submitted Date</TableCell>
                <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={28} /></TableCell>
                </TableRow>
              ) : filteredDocs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">No certificates submitted for verification yet.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredDocs.map((doc) => (
                  <TableRow key={doc._id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700}>{doc.studentName || doc.student?.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{doc.rollNo || doc.student?.rollNo} • Sem {doc.semester || doc.student?.semester} (Sec {doc.section || doc.student?.section || 'A'})</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{doc.name}</Typography>
                      <Typography variant="caption" color="text.secondary">{doc.size || '1.0 MB'}</Typography>
                    </TableCell>
                    <TableCell><Chip label={doc.type} size="small" sx={{ fontWeight: 600 }} /></TableCell>
                    <TableCell>
                      <Chip
                        label={doc.status.toUpperCase()}
                        size="small"
                        color={doc.status === 'verified' ? 'success' : doc.status === 'rejected' ? 'error' : 'warning'}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(doc.uploadDate || doc.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Visibility />}
                          onClick={() => setPreviewDoc(doc)}
                          sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                        >
                          Inspect
                        </Button>
                        {doc.status === 'pending' && (
                          <>
                            <Button
                              variant="contained"
                              color="success"
                              size="small"
                              startIcon={<CheckCircle />}
                              onClick={() => setVerifyDialog({ open: true, docId: doc._id, status: 'verified', feedback: 'Verified by Course Faculty' })}
                              sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                            >
                              Verify
                            </Button>
                            <Button
                              variant="outlined"
                              color="error"
                              size="small"
                              startIcon={<Cancel />}
                              onClick={() => setVerifyDialog({ open: true, docId: doc._id, status: 'rejected', feedback: '' })}
                              sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Certificate Inspection Modal */}
      <Dialog open={!!previewDoc} onClose={() => setPreviewDoc(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <WorkspacePremium sx={{ color: '#6366f1' }} />
          Certificate Inspection Preview
        </DialogTitle>
        <DialogContent dividers>
          {previewDoc && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  textAlign: 'center',
                }}
              >
                <WorkspacePremium sx={{ fontSize: 52, color: '#6366f1', mb: 1 }} />
                <Typography variant="h6" fontWeight={800} color="primary.main">
                  {previewDoc.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {previewDoc.type} • {previewDoc.department || user?.department}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 1.5 }}>
                  <Chip
                    label={`Status: ${previewDoc.status.toUpperCase()}`}
                    color={previewDoc.status === 'verified' ? 'success' : previewDoc.status === 'rejected' ? 'error' : 'warning'}
                    sx={{ fontWeight: 800 }}
                  />
                  <Chip label={previewDoc.size || '1.0 MB'} size="small" sx={{ fontWeight: 600 }} />
                </Box>
              </Box>

              <Box sx={{ px: 1 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Student Information:
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Student Name:</strong> {previewDoc.studentName || previewDoc.student?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Roll Number:</strong> {previewDoc.rollNo || previewDoc.student?.rollNo}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Department:</strong> {previewDoc.department || user?.department} (Section {previewDoc.section || previewDoc.student?.section || 'A'})
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Submitted Date:</strong> {new Date(previewDoc.uploadDate || previewDoc.createdAt).toLocaleString()}
                </Typography>

                {previewDoc.feedback && (
                  <Box sx={{ mt: 2, p: 1.5, borderRadius: 2, bgcolor: '#f1f5f9', borderLeft: '4px solid #0284c7' }}>
                    <Typography variant="caption" fontWeight={700} color="primary.main" sx={{ display: 'block' }}>
                      Faculty Remarks:
                    </Typography>
                    <Typography variant="body2">{previewDoc.feedback}</Typography>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2, display: 'flex', justifyContent: 'space-between' }}>
          <Button onClick={() => setPreviewDoc(null)}>Close</Button>
          {previewDoc?.status === 'pending' && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                color="error"
                onClick={() => {
                  const id = previewDoc._id;
                  setPreviewDoc(null);
                  setVerifyDialog({ open: true, docId: id, status: 'rejected', feedback: '' });
                }}
                sx={{ borderRadius: 2 }}
              >
                Reject
              </Button>
              <Button
                variant="contained"
                color="success"
                onClick={() => {
                  const id = previewDoc._id;
                  setPreviewDoc(null);
                  setVerifyDialog({ open: true, docId: id, status: 'verified', feedback: 'Verified by Course Faculty' });
                }}
                sx={{ borderRadius: 2 }}
              >
                Verify & Approve
              </Button>
            </Box>
          )}
        </DialogActions>
      </Dialog>

      {/* Verify Dialog */}
      <Dialog open={verifyDialog.open} onClose={() => setVerifyDialog((p) => ({ ...p, open: false }))} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {verifyDialog.status === 'verified' ? 'Approve Student Certificate' : 'Reject Certificate'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Faculty Verification Notes / Feedback"
            multiline
            rows={2}
            value={verifyDialog.feedback}
            onChange={(e) => setVerifyDialog((p) => ({ ...p, feedback: e.target.value }))}
            sx={{ mt: 1 }}
            placeholder="e.g. Verified valid certificate of completion."
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setVerifyDialog((p) => ({ ...p, open: false }))}>Cancel</Button>
          <Button
            variant="contained"
            color={verifyDialog.status === 'verified' ? 'success' : 'error'}
            onClick={handleVerify}
            sx={{ borderRadius: 2 }}
          >
            Confirm {verifyDialog.status}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

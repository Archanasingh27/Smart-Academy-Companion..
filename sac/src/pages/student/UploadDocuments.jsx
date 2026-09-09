import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Button, Grid, Chip, IconButton, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TextField,
  MenuItem, Alert, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
  Stack, Divider,
} from '@mui/material';
import {
  CloudUpload, Delete, Description, Refresh, CheckCircle, Visibility,
  WorkspacePremium, School,
} from '@mui/icons-material';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function UploadDocuments() {
  const [documents, setDocuments] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [docType, setDocType] = useState('Course Certificate');
  const [docName, setDocName] = useState('');
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [file, setFile] = useState(null);

  const [alert, setAlert] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const { user } = useAuth();

  const fetchDocumentsAndFaculty = async () => {
    setLoading(true);
    try {
      const [docRes, facRes] = await Promise.all([
        api.get('/documents'),
        api.get(`/users/faculty?department=${encodeURIComponent(user?.department || '')}`),
      ]);
      setDocuments(docRes.data?.data || []);
      const facs = facRes.data?.data || [];
      setFacultyList(facs);
      if (facs.length > 0 && !selectedFacultyId) {
        setSelectedFacultyId(facs[0]._id);
      }
    } catch (err) {
      console.error('Failed to fetch documents and faculty', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocumentsAndFaculty();
  }, [user]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!docName.trim()) {
      setAlert({ type: 'error', message: 'Please enter a certificate or document title' });
      return;
    }

    setUploading(true);
    try {
      const payload = new FormData();
      payload.append('name', docName.trim());
      payload.append('type', docType);
      if (selectedFacultyId) payload.append('facultyId', selectedFacultyId);
      if (file) payload.append('file', file);

      await api.post('/documents/upload', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setAlert({ type: 'success', message: 'Certificate submitted to selected faculty for verification!' });
      setDocName('');
      setFile(null);
      fetchDocumentsAndFaculty();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/documents/${id}`);
      setAlert({ type: 'success', message: 'Document removed from portfolio.' });
      fetchDocumentsAndFaculty();
    } catch (err) {
      // silent
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            My Certifications & Portfolio
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload co-curricular, NPTEL, internship, and hackathon certificates and submit them directly to your faculty.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchDocumentsAndFaculty} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* Upload Form */}
      <Card sx={{ mb: 3.5, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Upload New Certificate & Submit to Faculty
          </Typography>
          <form onSubmit={handleUpload}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  label="Certificate Title"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="e.g. AWS Certified Cloud Practitioner"
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Category"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                >
                  <MenuItem value="Course Certificate">Course Certificate (NPTEL / Coursera)</MenuItem>
                  <MenuItem value="Certificate">Certificate of Merit / Workshop</MenuItem>
                  <MenuItem value="Extra-curricular">Hackathon / Technical Competition</MenuItem>
                  <MenuItem value="Internship">Internship Completion Letter</MenuItem>
                  <MenuItem value="Project Report">Capstone Project Report</MenuItem>
                  <MenuItem value="Other">Other Document</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  select
                  fullWidth
                  label="Submit to Faculty / Mentor"
                  required
                  value={selectedFacultyId}
                  onChange={(e) => setSelectedFacultyId(e.target.value)}
                >
                  {facultyList.map((f) => (
                    <MenuItem key={f._id} value={f._id}>
                      {f.name} ({f.designation || 'Faculty'})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<CloudUpload />}
                  fullWidth
                  sx={{ py: 1.8, border: '2px dashed #cbd5e1', borderRadius: 2, textTransform: 'none' }}
                >
                  {file ? file.name : "Attach File (PDF / Image)"}
                  <input type="file" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </Button>
              </Grid>

              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={uploading}
                  sx={{ py: 1.2, px: 3, borderRadius: 2, fontWeight: 700 }}
                >
                  {uploading ? "Uploading..." : "Upload & Submit to Faculty for Verification"}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9' }}>
          <Typography variant="h6" fontWeight={700}>
            Uploaded Credentials ({documents.length})
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Document Title</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Submitted To</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Audit Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Faculty Remarks</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={28} /></TableCell>
                </TableRow>
              ) : documents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">No certificates uploaded yet. Use the form above to submit your credentials.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                documents.map((doc) => (
                  <TableRow key={doc._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <WorkspacePremium sx={{ color: '#6366f1', fontSize: 24 }} />
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700}>{doc.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{doc.size || '1.0 MB'}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell><Chip label={doc.type} size="small" sx={{ fontWeight: 600 }} /></TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} color="primary.main">
                        {doc.facultyName || 'Department Faculty'}
                      </Typography>
                    </TableCell>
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
                        {doc.feedback || (doc.status === 'verified' ? `Verified by ${doc.verifiedByName || doc.facultyName || 'Faculty'}` : doc.status === 'rejected' ? 'Rejected' : 'Awaiting faculty audit')}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Visibility />}
                          onClick={() => setPreviewDoc(doc)}
                          sx={{ borderRadius: 1.5, textTransform: 'none', fontWeight: 600 }}
                        >
                          View
                        </Button>
                        <IconButton size="small" color="error" onClick={() => handleDelete(doc._id)}>
                          <Delete sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Certificate Preview Modal */}
      <Dialog open={!!previewDoc} onClose={() => setPreviewDoc(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <WorkspacePremium sx={{ color: '#6366f1' }} />
          Certificate Details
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
                <WorkspacePremium sx={{ fontSize: 48, color: '#6366f1', mb: 1 }} />
                <Typography variant="h6" fontWeight={800} color="primary.main">
                  {previewDoc.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {previewDoc.type} • Submitted to: <strong>{previewDoc.facultyName || 'Faculty Mentor'}</strong>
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
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>
                  Audit Details:
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Assigned Faculty:</strong> {previewDoc.facultyName || 'Department Faculty'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Uploaded On:</strong> {new Date(previewDoc.uploadDate || previewDoc.createdAt).toLocaleString()}
                </Typography>
                {previewDoc.verifiedByName && (
                  <Typography variant="body2" color="text.secondary">
                    <strong>Audited By:</strong> {previewDoc.verifiedByName}
                  </Typography>
                )}
                {previewDoc.feedback && (
                  <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: '#ecfdf5', borderLeft: '4px solid #10b981' }}>
                    <Typography variant="caption" fontWeight={700} color="#047857" sx={{ display: 'block' }}>
                      Faculty Remarks:
                    </Typography>
                    <Typography variant="body2" color="#064e3b">{previewDoc.feedback}</Typography>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPreviewDoc(null)} variant="contained" sx={{ borderRadius: 2 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

import { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Button, TextField, MenuItem,
  Grid, Chip, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Dialog, DialogTitle, DialogContent, DialogActions,
  Alert, CircularProgress, Stack,
} from '@mui/material';
import {
  VpnKey, Add, CheckCircle, HourglassEmpty, Cancel, Refresh, School,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function AccessRequests() {
  const { user } = useAuth();
  const [accessList, setAccessList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [requestDialog, setRequestDialog] = useState({
    open: false,
    department: '',
    semester: 5,
    section: 'A',
    subject: '',
  });

  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [alert, setAlert] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [accRes, deptRes] = await Promise.all([
        api.get('/faculty-access/my-access'),
        api.get('/departments'),
      ]);
      setAccessList(accRes.data?.data?.accessList || []);
      const depts = deptRes.data?.data?.departments || [];
      setDepartments(depts);

      if (depts.length > 0 && !requestDialog.department) {
        const defaultDept = depts[0];
        setRequestDialog((prev) => ({
          ...prev,
          department: defaultDept.name,
          subject: defaultDept.subjects?.[0]?.name || '',
        }));
        setAvailableSubjects(defaultDept.subjects || []);
      }
    } catch (err) {
      console.error('Error loading faculty access:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleDepartmentChange = (deptName) => {
    const found = departments.find((d) => d.name === deptName);
    setRequestDialog((prev) => ({
      ...prev,
      department: deptName,
      subject: found?.subjects?.[0]?.name || '',
    }));
    setAvailableSubjects(found?.subjects || []);
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/faculty-access/request', {
        department: requestDialog.department,
        semester: Number(requestDialog.semester),
        section: requestDialog.section,
        subject: requestDialog.subject,
      });

      setAlert({ type: 'success', message: 'Access request submitted! Awaiting Department Admin approval.' });
      setRequestDialog((prev) => ({ ...prev, open: false }));
      fetchData();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to submit request' });
    }
  };

  const approvedList = accessList.filter((a) => a.status === 'approved');
  const pendingList = accessList.filter((a) => a.status === 'pending');
  const rejectedList = accessList.filter((a) => a.status === 'rejected');

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Faculty Access & Teaching Scopes
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Request permissions to teach subjects and manage attendance/marks across departments and sections.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Refresh />} onClick={fetchData} sx={{ borderRadius: 2 }}>
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setRequestDialog((p) => ({ ...p, open: true }))}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            Request New Scope
          </Button>
        </Box>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* KPI Overview */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#ecfdf5', color: '#10b981' }}>
                <CheckCircle sx={{ fontSize: 30 }} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  Approved Teaching Scopes
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#047857">
                  {approvedList.length}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#fffbeb', color: '#f59e0b' }}>
                <HourglassEmpty sx={{ fontSize: 30 }} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  Pending Admin Approvals
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#b45309">
                  {pendingList.length}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#fef2f2', color: '#ef4444' }}>
                <Cancel sx={{ fontSize: 30 }} />
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  Rejected / Inactive
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#b91c1c">
                  {rejectedList.length}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Access Requests Table */}
      <Card sx={{ borderRadius: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
        <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9' }}>
          <Typography variant="h6" fontWeight={700}>
            My Teaching Access & Permission History
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Semester & Section</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Requested Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Admin Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}><CircularProgress size={28} /></TableCell>
                </TableRow>
              ) : accessList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">You haven't requested any teaching scopes yet. Click 'Request New Scope' to begin.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                accessList.map((item) => (
                  <TableRow key={item._id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700}>{item.department}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={`Sem ${item.semester} • Section ${item.section}`} size="small" sx={{ fontWeight: 600, bgcolor: '#f1f5f9' }} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} color="primary.main">{item.subject}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={item.status.toUpperCase()}
                        size="small"
                        color={item.status === 'approved' ? 'success' : item.status === 'rejected' ? 'error' : 'warning'}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.requestedAt || item.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {item.remarks || (item.status === 'approved' ? 'Access Active' : item.status === 'pending' ? 'Pending Admin Review' : 'Rejected')}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Request Access Dialog */}
      <Dialog open={requestDialog.open} onClose={() => setRequestDialog((p) => ({ ...p, open: false }))} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Request Teaching Access</DialogTitle>
        <form onSubmit={handleRequestSubmit}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                select
                label="Target Department"
                required
                value={requestDialog.department}
                onChange={(e) => handleDepartmentChange(e.target.value)}
              >
                {departments.map((d) => (
                  <MenuItem key={d._id || d.name} value={d.name}>
                    {d.name} ({d.code})
                  </MenuItem>
                ))}
              </TextField>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  select
                  label="Semester"
                  required
                  value={requestDialog.semester}
                  onChange={(e) => setRequestDialog((p) => ({ ...p, semester: Number(e.target.value) }))}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <MenuItem key={s} value={s}>
                      Semester {s}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  fullWidth
                  select
                  label="Section"
                  required
                  value={requestDialog.section}
                  onChange={(e) => setRequestDialog((p) => ({ ...p, section: e.target.value }))}
                >
                  {['A', 'B', 'C', 'D'].map((sec) => (
                    <MenuItem key={sec} value={sec}>
                      Section {sec}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>

              <TextField
                fullWidth
                label="Subject"
                required
                value={requestDialog.subject}
                onChange={(e) => setRequestDialog((p) => ({ ...p, subject: e.target.value }))}
                placeholder="e.g. Operating Systems"
                helperText="Enter subject name or select from department catalog"
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setRequestDialog((p) => ({ ...p, open: false }))}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2 }}>Submit Request</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

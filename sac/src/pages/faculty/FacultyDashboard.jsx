import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid, Card, CardContent, Typography, Box, List, ListItem,
  ListItemText, ListItemIcon, Chip, Button, Avatar, CircularProgress,
} from '@mui/material';
import {
  People, Assignment, CheckCircle, Event, TrendingUp, VpnKey,
  CloudUpload, Grade, QuestionAnswer, Schedule, Refresh, ArrowForward,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [approvedScopes, setApprovedScopes] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [accRes, stuRes, assignRes, evRes] = await Promise.all([
        api.get('/faculty-access/my-access'),
        api.get('/users/students'),
        api.get('/assignments'),
        api.get('/events'),
      ]);

      const access = accRes.data?.data?.accessList || [];
      const approved = access.filter((a) => a.status === 'approved');
      const pending = access.filter((a) => a.status === 'pending');

      setApprovedScopes(approved);
      setPendingCount(pending.length);
      setStudents(stuRes.data?.data || []);
      setAssignments(assignRes.data?.data || []);
      setEventsList(evRes.data?.data || []);
    } catch (err) {
      console.error('Error fetching faculty dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Welcome, {user?.name}!
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.designation || 'Faculty Member'} • {user?.department}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Refresh />} onClick={fetchDashboardData} sx={{ borderRadius: 2 }}>
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<VpnKey />}
            onClick={() => navigate('/faculty/access')}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            Request Access {pendingCount > 0 && `(${pendingCount} Pending)`}
          </Button>
        </Box>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  Approved Teaching Scopes
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                  {approvedScopes.length}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#eff6ff', color: '#3b82f6' }}>
                <Assignment sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  Students in Scopes
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                  {students.length}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#ecfdf5', color: '#10b981' }}>
                <People sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  Active Course Works
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                  {assignments.length}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#f5f3ff', color: '#8b5cf6' }}>
                <Grade sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  Pending Requests
                </Typography>
                <Typography variant="h4" fontWeight={800} color={pendingCount > 0 ? '#b45309' : 'inherit'} sx={{ mt: 0.5 }}>
                  {pendingCount}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#fffbeb', color: '#f59e0b' }}>
                <VpnKey sx={{ fontSize: 28 }} />
              </Box>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Approved Teaching Scopes Banner */}
      <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 4 }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9' }}>
          <Typography variant="h6" fontWeight={700}>
            My Approved Teaching Scopes & Assigned Sections
          </Typography>
          <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate('/faculty/access')}>
            Manage Requests
          </Button>
        </Box>
        <CardContent sx={{ p: 2.5 }}>
          {approvedScopes.length === 0 ? (
            <Box sx={{ py: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                You do not have any approved teaching scopes yet.
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<VpnKey />}
                onClick={() => navigate('/faculty/access')}
                sx={{ mt: 1.5, borderRadius: 2 }}
              >
                Submit Access Request to Admin
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {approvedScopes.map((scope) => (
                <Grid item xs={12} sm={6} md={4} key={scope._id}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2.5,
                      bgcolor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderLeft: '4px solid #0284c7',
                    }}
                  >
                    <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                      {scope.subject}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {scope.department}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                      <Chip label={`Semester ${scope.semester}`} size="small" sx={{ fontWeight: 600 }} />
                      <Chip label={`Section ${scope.section}`} size="small" color="primary" sx={{ fontWeight: 700 }} />
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Quick Action Navigation Grid */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Academic Management Actions
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {[
          { label: 'Mark Attendance', icon: <CheckCircle sx={{ color: '#10b981' }} />, path: '/faculty/attendance', desc: 'Log daily student presence' },
          { label: 'Marks & Internal Entry', icon: <TrendingUp sx={{ color: '#7c3aed' }} />, path: '/faculty/marks', desc: 'Enter test & assignment marks' },
          { label: 'Upload Notes & Materials', icon: <CloudUpload sx={{ color: '#0284c7' }} />, path: '/faculty/upload', desc: 'Publish PDFs & lecture slides' },
          { label: 'Grade Submissions', icon: <Grade sx={{ color: '#f59e0b' }} />, path: '/faculty/submissions', desc: 'Review & grade student work' },
          { label: 'Student Roster', icon: <People sx={{ color: '#ec4899' }} />, path: '/faculty/students', desc: 'Inspect student analytics' },
          { label: 'Doubt Resolution', icon: <QuestionAnswer sx={{ color: '#14b8a6' }} />, path: '/faculty/doubts', desc: 'Answer student questions' },
          { label: 'Teaching Schedule', icon: <Schedule sx={{ color: '#6366f1' }} />, path: '/faculty/timetable', desc: 'View weekly period slots' },
          { label: 'Publish Announcement', icon: <Event sx={{ color: '#f97316' }} />, path: '/faculty/events', desc: 'Post notices & events' },
        ].map((item) => (
          <Grid item xs={12} sm={6} md={3} key={item.label}>
            <Card
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': { bgcolor: '#f8fafc', transform: 'translateY(-2px)' },
              }}
              onClick={() => navigate(item.path)}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {item.icon}
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    {item.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.desc}
                  </Typography>
                </Box>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

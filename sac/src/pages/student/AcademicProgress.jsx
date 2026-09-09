import { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Alert, CircularProgress, Button,
} from '@mui/material';
import { Warning, CheckCircle, TrendingUp, Refresh, Grade } from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AcademicProgress() {
  const { user } = useAuth();
  const [marksData, setMarksData] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchProgress = async () => {
    setLoading(true);
    try {
      const [marksRes, attRes] = await Promise.all([
        api.get('/marks/my-marks'),
        api.get('/attendance/summary'),
      ]);

      setMarksData(marksRes.data?.data?.marks || []);
      setAnalytics({
        overallPercentage: marksRes.data?.data?.overallPercentage || 0,
        estimatedCgpa: marksRes.data?.data?.estimatedCgpa || 0,
        standing: marksRes.data?.data?.academicStanding || 'Good',
      });
      setAttendance(attRes.data?.data || {});
    } catch (err) {
      console.error('Failed to load academic progress:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, [user]);

  const attRecords = attendance.records || [];
  const chartData = marksData.map((m) => ({
    subject: m.subject.length > 12 ? m.subject.substring(0, 10) + '..' : m.subject,
    Internal1: m.internal1 || 0,
    Internal2: m.internal2 || 0,
    Internal3: m.internal3 || 0,
  }));

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Academic Progress & Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Continuous internal assessment scores, grade estimates, and attendance risk telemetry.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchProgress} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {attendance.isAtRisk && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2.5 }}>
          <strong>Attendance Risk Alert:</strong> You are currently below 75% attendance. Attend the next{' '}
          <strong>{attendance.classesNeededFor75} classes</strong> to attain safe eligibility for semester examinations.
        </Alert>
      )}

      {/* KPI Overview */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
              Estimated CGPA Forecast
            </Typography>
            <Typography variant="h4" fontWeight={800} color="#7c3aed" sx={{ mt: 0.5 }}>
              {analytics.estimatedCgpa} / 10.0
            </Typography>
            <Typography variant="caption" color="text.secondary">Based on continuous internal marks</Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
              Internal Assessment Score
            </Typography>
            <Typography variant="h4" fontWeight={800} color="#047857" sx={{ mt: 0.5 }}>
              {analytics.overallPercentage}%
            </Typography>
            <Typography variant="caption" color="text.secondary">Standing: {analytics.standing}</Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
              Overall Attendance Standing
            </Typography>
            <Typography variant="h4" fontWeight={800} color={attendance.overallPercentage >= 75 ? "#047857" : "#b91c1c"} sx={{ mt: 0.5 }}>
              {attendance.overallPercentage || 0}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {attendance.isAtRisk ? '⚠️ At Risk (< 75%)' : '✅ Safe Standing (> 75%)'}
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Internal Test Comparison Chart */}
      <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 3.5 }}>
        <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9' }}>
          <Typography variant="h6" fontWeight={700}>
            Subject-Wise Internal Test Performance (Out of 50)
          </Typography>
        </Box>
        <CardContent sx={{ p: 2.5 }}>
          {chartData.length === 0 ? (
            <Box sx={{ py: 4, textAlign: 'center' }}><Typography variant="body2" color="text.secondary">No marks recorded yet.</Typography></Box>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="subject" fontSize={12} />
                <YAxis domain={[0, 50]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Internal1" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Internal2" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Internal3" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Detailed Marks Table */}
      <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}>
        <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9' }}>
          <Typography variant="h6" fontWeight={700}>
            Detailed Subject Marks & Grades
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Internal 1 (50)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Internal 2 (50)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Internal 3 (50)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Total / 150</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>Grade</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {marksData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" color="text.secondary">No marks records available yet.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                marksData.map((m) => (
                  <TableRow key={m.subject} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{m.subject}</TableCell>
                    <TableCell align="center">{m.internal1 || 0}</TableCell>
                    <TableCell align="center">{m.internal2 || 0}</TableCell>
                    <TableCell align="center">{m.internal3 || 0}</TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" fontWeight={700}>{m.total || 0}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={m.grade || 'A'} size="small" color="primary" sx={{ fontWeight: 700 }} />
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

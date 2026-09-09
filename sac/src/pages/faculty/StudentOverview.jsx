import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, TextField, InputAdornment, Grid, LinearProgress,
  CircularProgress, Avatar, Button, MenuItem, Stack, Alert,
} from '@mui/material';
import {
  Search, Refresh, School, TrendingUp, Warning, CheckCircle, EmojiEvents,
  Assignment, VpnKey,
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function StudentOverview() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [approvedScopes, setApprovedScopes] = useState([]);
  const [selectedScopeIndex, setSelectedScopeIndex] = useState(0);

  const [students, setStudents] = useState([]);
  const [marksList, setMarksList] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, risk, top

  const fetchScopesAndData = async () => {
    setLoading(true);
    try {
      let scopes = [];
      if (user?.role === 'admin') {
        const deptRes = await api.get('/departments');
        const myDept = deptRes.data?.data?.departments?.find(
          (d) => d.name.toLowerCase() === (user?.department || '').toLowerCase()
        );
        if (myDept) {
          myDept.subjects.forEach((sub) => {
            (myDept.sections || ['A', 'B']).forEach((sec) => {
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
        const accRes = await api.get('/faculty-access/my-access');
        scopes = accRes.data?.data?.approvedScopes || [];
      }

      setApprovedScopes(scopes);

      if (scopes.length > 0) {
        const currentScope = scopes[selectedScopeIndex] || scopes[0];
        const [stuRes, marksRes, attRes] = await Promise.all([
          api.get(
            `/users/students?department=${encodeURIComponent(currentScope.department)}&semester=${currentScope.semester}&section=${currentScope.section}`
          ),
          api.get(
            `/marks/subject/${encodeURIComponent(currentScope.subject)}?section=${currentScope.section}&department=${encodeURIComponent(currentScope.department)}`
          ),
          api.get(
            `/attendance/subject/${encodeURIComponent(currentScope.subject)}?section=${currentScope.section}&department=${encodeURIComponent(currentScope.department)}`
          ),
        ]);

        setStudents(stuRes.data?.data || []);
        setMarksList(marksRes.data?.data || []);
        setAttendanceSummary(attRes.data?.data || []);
      }
    } catch (err) {
      console.error('Error loading student overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScopesAndData();
  }, [user, selectedScopeIndex]);

  const currentScope = approvedScopes[selectedScopeIndex];

  // Merge students with their subject marks and attendance
  const studentPerformances = students.map((s) => {
    const markRec = marksList.find(
      (m) => m.rollNo === s.rollNo || (m.student === s._id || m.student?._id === s._id)
    );
    const attRec = attendanceSummary.find(
      (a) => a.rollNo === s.rollNo || (a.studentId === s._id || a.studentId?._id === s._id)
    );

    const it1 = markRec?.internal1 || 0;
    const it2 = markRec?.internal2 || 0;
    const it3 = markRec?.internal3 || 0;
    const totalScore = it1 + it2 + it3;
    const percentage = Number(((totalScore / 150) * 100).toFixed(1));

    let grade = 'RA';
    if (percentage >= 85) grade = 'O';
    else if (percentage >= 75) grade = 'A+';
    else if (percentage >= 65) grade = 'A';
    else if (percentage >= 55) grade = 'B+';
    else if (percentage >= 45) grade = 'B';

    const attPercentage = attRec ? attRec.percentage : 85; // default benchmark if not marked yet
    const attTotal = attRec ? attRec.total : 0;
    const attAttended = attRec ? attRec.attended : 0;

    const isMarksRisk = totalScore < 60; // < 40% in internal tests
    const isAttRisk = attPercentage < 75;
    const isHighRisk = isMarksRisk || isAttRisk;

    return {
      id: s._id,
      name: s.name,
      rollNo: s.rollNo,
      email: s.email,
      section: s.section,
      internal1: it1,
      internal2: it2,
      internal3: it3,
      totalScore,
      percentage,
      grade,
      attPercentage,
      attTotal,
      attAttended,
      isHighRisk,
      isMarksRisk,
      isAttRisk,
    };
  });

  // Calculate Section Aggregate Stats
  const totalCount = studentPerformances.length;
  const avgClassScore =
    totalCount > 0
      ? Number(
          (
            studentPerformances.reduce((acc, p) => acc + p.totalScore, 0) /
            totalCount
          ).toFixed(1)
        )
      : 0;

  const topStudent = studentPerformances.reduce(
    (max, p) => (p.totalScore > (max?.totalScore || 0) ? p : max),
    null
  );

  const atRiskStudents = studentPerformances.filter((p) => p.isHighRisk);

  // Filtered List
  const filtered = studentPerformances.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.rollNo.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filterType === 'risk') return p.isHighRisk;
    if (filterType === 'top') return p.percentage >= 75;
    return true;
  });

  // Chart data for students in this subject
  const chartData = studentPerformances.slice(0, 8).map((p) => ({
    name: p.name.split(' ')[0],
    IT1: p.internal1,
    IT2: p.internal2,
    IT3: p.internal3,
    Attendance: p.attPercentage,
  }));

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Subject Student Performance & Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            In-depth academic standing, test marks, and attendance telemetry for students in your teaching scopes.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchScopesAndData} sx={{ borderRadius: 2 }}>
          Refresh Data
        </Button>
      </Box>

      {approvedScopes.length === 0 && !loading ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="h6" fontWeight={700}>
            No Approved Teaching Scopes Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Submit an access request to view student performance in your subjects.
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
          {/* Scope Selector Bar */}
          <Card sx={{ mb: 3, borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="Select Teaching Scope / Subject"
                  value={selectedScopeIndex}
                  onChange={(e) => setSelectedScopeIndex(Number(e.target.value))}
                >
                  {approvedScopes.map((scope, idx) => (
                    <MenuItem key={idx} value={idx}>
                      {scope.subject} • Sem {scope.semester} (Section {scope.section}) — {scope.department}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip
                    label={`Section ${currentScope?.section || 'A'} (${totalCount} Students)`}
                    color="primary"
                    sx={{ fontWeight: 700 }}
                  />
                  <Chip
                    label={`Semester ${currentScope?.semester || 5}`}
                    sx={{ fontWeight: 600, bgcolor: '#f1f5f9' }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Card>

          {/* KPI Analytics Cards for Selected Subject */}
          <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                      Enrolled Students
                    </Typography>
                    <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                      {totalCount}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#eff6ff', color: '#3b82f6' }}>
                    <School sx={{ fontSize: 28 }} />
                  </Box>
                </Box>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                      Class Average Score
                    </Typography>
                    <Typography variant="h4" fontWeight={800} color="#7c3aed" sx={{ mt: 0.5 }}>
                      {avgClassScore} <Typography component="span" variant="body2" color="text.secondary">/ 150</Typography>
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#f5f3ff', color: '#8b5cf6' }}>
                    <TrendingUp sx={{ fontSize: 28 }} />
                  </Box>
                </Box>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                      Top Scorer
                    </Typography>
                    <Typography variant="h6" fontWeight={800} color="#047857" sx={{ mt: 0.5, noWrap: true }}>
                      {topStudent ? topStudent.name.split(' ')[0] : 'N/A'} ({topStudent?.totalScore || 0})
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: '#ecfdf5', color: '#10b981' }}>
                    <EmojiEvents sx={{ fontSize: 28 }} />
                  </Box>
                </Box>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                      At-Risk in Subject
                    </Typography>
                    <Typography variant="h4" fontWeight={800} color={atRiskStudents.length > 0 ? '#b91c1c' : '#047857'} sx={{ mt: 0.5 }}>
                      {atRiskStudents.length}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: atRiskStudents.length > 0 ? '#fef2f2' : '#ecfdf5', color: atRiskStudents.length > 0 ? '#ef4444' : '#10b981' }}>
                    <Warning sx={{ fontSize: 28 }} />
                  </Box>
                </Box>
              </Card>
            </Grid>
          </Grid>

          {/* Visual Performance Chart */}
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', mb: 3.5, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight={700}>
                {currentScope?.subject} — Internal Test Scores & Attendance Benchmark
              </Typography>
              <Chip label={`Section ${currentScope?.section || 'A'}`} color="primary" size="small" sx={{ fontWeight: 700 }} />
            </Box>
            <CardContent sx={{ p: 2.5 }}>
              {chartData.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">No test scores recorded yet.</Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis yAxisId="left" domain={[0, 50]} label={{ value: 'Marks (50)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 100]} label={{ value: 'Att %', angle: 90, position: 'insideRight', fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="IT1" name="Internal 1 (50)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="left" dataKey="IT2" name="Internal 2 (50)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="left" dataKey="IT3" name="Internal 3 (50)" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="Attendance" name="Attendance %" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Performance Roster Table */}
          <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip
                  label={`All Students (${totalCount})`}
                  clickable
                  color={filterType === 'all' ? 'primary' : 'default'}
                  variant={filterType === 'all' ? 'filled' : 'outlined'}
                  onClick={() => setFilterType('all')}
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  label={`At-Risk (${atRiskStudents.length})`}
                  clickable
                  color={filterType === 'risk' ? 'error' : 'default'}
                  variant={filterType === 'risk' ? 'filled' : 'outlined'}
                  onClick={() => setFilterType('risk')}
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  label={`Top Performers (Grade A+/O)`}
                  clickable
                  color={filterType === 'top' ? 'success' : 'default'}
                  variant={filterType === 'top' ? 'filled' : 'outlined'}
                  onClick={() => setFilterType('top')}
                  sx={{ fontWeight: 700 }}
                />
              </Box>

              <TextField
                size="small"
                placeholder="Search by student name or roll number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 20, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 280 }}
              />
            </Box>

            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Roll Number</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>IT-1 (50)</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>IT-2 (50)</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>IT-3 (50)</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Total (150)</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Grade</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Subject Attendance</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Risk Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                        <CircularProgress size={28} />
                      </TableCell>
                    </TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          No students found matching current filter.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((s) => (
                      <TableRow key={s.id || s.rollNo} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 34, height: 34, bgcolor: '#0284c7', fontSize: 13, fontWeight: 700 }}>
                              {s.name[0]}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={700}>{s.name}</Typography>
                              <Typography variant="caption" color="text.secondary">{s.email}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={s.rollNo} size="small" sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }} />
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" fontWeight={600}>{s.internal1}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" fontWeight={600}>{s.internal2}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2" fontWeight={600}>{s.internal3}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                            {s.totalScore}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">({s.percentage}%)</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={s.grade}
                            size="small"
                            color={s.grade === 'O' || s.grade === 'A+' ? 'success' : s.grade === 'A' || s.grade === 'B+' ? 'primary' : 'error'}
                            sx={{ fontWeight: 800 }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={`${s.attPercentage}%`}
                            size="small"
                            color={s.attPercentage >= 75 ? 'success' : 'error'}
                            sx={{ fontWeight: 700 }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          {s.isHighRisk ? (
                            <Chip
                              label={s.isAttRisk && s.isMarksRisk ? 'Critical Risk' : s.isAttRisk ? 'Low Attendance' : 'Low Marks'}
                              size="small"
                              color="error"
                              sx={{ fontWeight: 700 }}
                            />
                          ) : (
                            <Chip
                              label="On Track"
                              size="small"
                              color="success"
                              sx={{ fontWeight: 700 }}
                            />
                          )}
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
    </Box>
  );
}

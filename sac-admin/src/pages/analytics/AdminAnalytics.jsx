import {
  Box, Grid, Card, Typography, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, LinearProgress,
} from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import TrendingUp from '@mui/icons-material/TrendingUp';
import WarningAmber from '@mui/icons-material/WarningAmber';
import { useAuth } from '../../context/AuthContext';
import { mockStudentsList } from '../../data/mockData';

const performanceData = [
  { subject: 'Operating Systems', avgInternal1: 38, avgInternal2: 41, avgInternal3: 44, passingRate: 92 },
  { subject: 'DBMS', avgInternal1: 40, avgInternal2: 43, avgInternal3: 46, passingRate: 96 },
  { subject: 'Computer Networks', avgInternal1: 34, avgInternal2: 37, avgInternal3: 39, passingRate: 84 },
  { subject: 'Theory of Comp', avgInternal1: 30, avgInternal2: 33, avgInternal3: 36, passingRate: 78 },
  { subject: 'Software Eng', avgInternal1: 42, avgInternal2: 45, avgInternal3: 47, passingRate: 98 },
];

const riskDistribution = [
  { name: 'Low Risk (CGPA > 8.0, Att > 85%)', value: 68, color: '#10b981' },
  { name: 'Moderate Risk (CGPA 7.0-8.0, Att 75-85%)', value: 24, color: '#f59e0b' },
  { name: 'High Risk (CGPA < 7.0, Att < 75%)', value: 8, color: '#ef4444' },
];

export default function AdminAnalytics() {
  const { user } = useAuth();

  return (
    <Box>
      <Box sx={{ mb: 3.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <TrendingUp sx={{ color: 'primary.main', fontSize: 32 }} />
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Academic Performance & Risk Analytics
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Real-time AI risk assessment, subject score progressions, and student retention diagnostics for {user?.department || 'Department'}.
        </Typography>
      </Box>

      {/* Chart Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={7}>
          <Card sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
              Subject Score Progression (Internals 1, 2 & 3)
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: 'block' }}>
              Average marks out of 50 across key department subjects
            </Typography>
            <Box sx={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#94a3b8' }} interval={0} angle={-15} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[0, 50]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc' }}
                  />
                  <Bar dataKey="avgInternal1" name="Internal 1" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avgInternal2" name="Internal 2" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avgInternal3" name="Internal 3" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
              Department AI Risk Assessment
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: 'block' }}>
              Distribution of student cohorts categorized by retention risk
            </Typography>
            <Box sx={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, color: '#f8fafc' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Box sx={{ mt: 2 }}>
              {riskDistribution.map((r) => (
                <Box key={r.name} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: r.color }} />
                    <Typography variant="caption" color="text.secondary">{r.name}</Typography>
                  </Box>
                  <Typography variant="caption" fontWeight={700}>{r.value}%</Typography>
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Flagged Students At-Risk */}
      <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ p: 2.5, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningAmber sx={{ color: '#ef4444' }} />
          <Typography variant="h6" fontWeight={700}>
            Students Requiring Academic Attention
          </Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Roll Number</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>CGPA</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Attendance</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Risk Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Recommended Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockStudentsList.map((stu) => (
                <TableRow key={stu._id} hover>
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>{stu.name}</Typography>
                    <Typography variant="caption" color="text.secondary">Sem {stu.semester} - Sec {stu.section}</Typography>
                  </TableCell>
                  <TableCell><Chip label={stu.rollNo} size="small" sx={{ fontWeight: 700 }} /></TableCell>
                  <TableCell><Typography variant="body2" fontWeight={700}>{stu.cgpa}</Typography></TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={stu.attendance}
                        color={stu.attendance < 75 ? 'error' : 'success'}
                        sx={{ width: 60, height: 6, borderRadius: 3 }}
                      />
                      <Typography variant="caption" fontWeight={700}>{stu.attendance}%</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={stu.risk || 'Low'}
                      size="small"
                      color={stu.risk === 'High' ? 'error' : stu.risk === 'Medium' ? 'warning' : 'success'}
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {stu.risk === 'High' ? '⚠️ Schedule Faculty Mentorship' : stu.risk === 'Medium' ? '💬 Attendance Warning' : '✅ On Track'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

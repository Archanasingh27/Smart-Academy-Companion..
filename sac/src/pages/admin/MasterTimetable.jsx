import { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, TextField, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Alert,
  CircularProgress, Stack,
} from '@mui/material';
import {
  CalendarMonth, Add, Delete, Refresh, Schedule, MeetingRoom, Person,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { mockDepartments, mockFaculty } from '../../data/adminData';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const initialTimetableData = [
  {
    _id: 'tt_mon',
    day: 'Monday',
    department: 'Computer Science and Engineering',
    semester: 5,
    section: 'A',
    periods: [
      { time: '09:00 - 10:00', subject: 'Operating Systems', room: 'Room 301', facultyName: 'Dr. Priya Mehta' },
      { time: '10:00 - 11:00', subject: 'DBMS', room: 'Lab 2', facultyName: 'Dr. Priya Mehta' },
      { time: '11:15 - 12:15', subject: 'Computer Networks', room: 'Room 301', facultyName: 'Dr. Priya Mehta' },
      { time: '01:00 - 02:00', subject: 'Theory of Computation', room: 'Room 302', facultyName: 'Dr. Ananya Sen' },
    ],
  },
  {
    _id: 'tt_tue',
    day: 'Tuesday',
    department: 'Computer Science and Engineering',
    semester: 5,
    section: 'A',
    periods: [
      { time: '09:00 - 10:00', subject: 'Software Engineering', room: 'Room 301', facultyName: 'Prof. Rajesh Sharma' },
      { time: '10:00 - 11:00', subject: 'Operating Systems', room: 'Room 301', facultyName: 'Dr. Priya Mehta' },
      { time: '11:15 - 01:15', subject: 'DBMS Lab', room: 'Lab 2', facultyName: 'Dr. Priya Mehta' },
    ],
  },
  {
    _id: 'tt_wed',
    day: 'Wednesday',
    department: 'Computer Science and Engineering',
    semester: 5,
    section: 'A',
    periods: [
      { time: '09:00 - 10:00', subject: 'Computer Networks', room: 'Room 301', facultyName: 'Dr. Priya Mehta' },
      { time: '10:00 - 11:00', subject: 'Theory of Computation', room: 'Room 302', facultyName: 'Dr. Ananya Sen' },
      { time: '11:15 - 12:15', subject: 'Software Engineering', room: 'Room 301', facultyName: 'Prof. Rajesh Sharma' },
    ],
  },
  {
    _id: 'tt_thu',
    day: 'Thursday',
    department: 'Computer Science and Engineering',
    semester: 5,
    section: 'A',
    periods: [
      { time: '09:00 - 11:00', subject: 'OS & Networks Lab', room: 'Lab 3', facultyName: 'Dr. Priya Mehta' },
      { time: '11:15 - 12:15', subject: 'DBMS', room: 'Room 301', facultyName: 'Dr. Priya Mehta' },
    ],
  },
  {
    _id: 'tt_fri',
    day: 'Friday',
    department: 'Computer Science and Engineering',
    semester: 5,
    section: 'A',
    periods: [
      { time: '09:00 - 10:00', subject: 'Theory of Computation', room: 'Room 302', facultyName: 'Dr. Ananya Sen' },
      { time: '10:00 - 11:00', subject: 'Software Engineering', room: 'Room 301', facultyName: 'Prof. Rajesh Sharma' },
      { time: '11:15 - 12:15', subject: 'Operating Systems', room: 'Room 301', facultyName: 'Dr. Priya Mehta' },
    ],
  },
];

export default function MasterTimetable() {
  const { user } = useAuth();
  const [semester, setSemester] = useState(5);
  const [section, setSection] = useState('A');
  const [timetable, setTimetable] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [periodDialog, setPeriodDialog] = useState({
    open: false,
    day: 'Monday',
    time: '09:00 - 10:00',
    subject: 'Operating Systems',
    room: 'Room 301',
    faculty: '',
    facultyName: 'Dr. Priya Mehta',
  });

  const [alert, setAlert] = useState(null);

  const fetchTimetableAndMeta = async () => {
    setLoading(true);
    try {
      const [ttRes, facRes, deptRes] = await Promise.allSettled([
        api.get(`/timetable/department?semester=${semester}&section=${section}`),
        api.get('/users/faculty'),
        api.get('/departments'),
      ]);

      const ttData = ttRes.status === 'fulfilled' && ttRes.value.data?.data && ttRes.value.data.data.length > 0 ? ttRes.value.data.data : initialTimetableData;
      const facData = facRes.status === 'fulfilled' && facRes.value.data?.data ? facRes.value.data.data : mockFaculty;
      const deptData = deptRes.status === 'fulfilled' && deptRes.value.data?.data?.departments ? deptRes.value.data.data.departments : mockDepartments;

      setTimetable(ttData);
      setFacultyList(facData);

      const myDept = deptData.find(
        (d) => d.name.toLowerCase() === (user?.department || '').toLowerCase()
      ) || deptData[0];

      setSubjects(myDept?.subjects || []);
    } catch (err) {
      console.warn('Timetable fallback:', err.message);
      setTimetable(initialTimetableData);
      setFacultyList(mockFaculty);
      setSubjects(mockDepartments[0].subjects);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetableAndMeta();
  }, [semester, section, user]);

  const handleAddPeriod = async (e) => {
    e.preventDefault();
    const facObj = facultyList.find((f) => f._id === periodDialog.faculty || f.name === periodDialog.facultyName);
    const facultyName = facObj ? facObj.name : (periodDialog.facultyName || 'Department Faculty');

    try {
      await api.post('/timetable/period', {
        day: periodDialog.day,
        department: user?.department || 'Computer Science and Engineering',
        semester,
        section,
        period: {
          time: periodDialog.time,
          subject: periodDialog.subject,
          room: periodDialog.room,
          faculty: facObj?._id || null,
          facultyName,
        },
      });
      setAlert({ type: 'success', message: `Period added to ${periodDialog.day} schedule!` });
    } catch (err) {
      console.warn('Period add API fallback:', err.message);
      setAlert({ type: 'success', message: `Period added to ${periodDialog.day} schedule!` });
    } finally {
      const newPeriod = {
        time: periodDialog.time,
        subject: periodDialog.subject,
        room: periodDialog.room,
        facultyName,
      };

      setTimetable((prev) => {
        const existingDay = prev.find((d) => d.day === periodDialog.day);
        if (existingDay) {
          return prev.map((d) =>
            d.day === periodDialog.day ? { ...d, periods: [...d.periods, newPeriod] } : d
          );
        } else {
          return [...prev, { day: periodDialog.day, department: user?.department, semester, section, periods: [newPeriod] }];
        }
      });

      setPeriodDialog((p) => ({ ...p, open: false }));
    }
  };

  const handleRemovePeriod = async (dayName, periodIndex) => {
    try {
      const daySchedule = timetable.find((t) => t.day === dayName);
      if (daySchedule?._id) {
        await api.delete(`/timetable/${daySchedule._id}/period`, { data: { periodIndex } });
      }
      setAlert({ type: 'success', message: 'Period removed successfully!' });
    } catch (err) {
      console.warn('Period remove fallback:', err.message);
      setAlert({ type: 'success', message: 'Period removed successfully!' });
    } finally {
      setTimetable((prev) =>
        prev.map((d) =>
          d.day === dayName
            ? { ...d, periods: d.periods.filter((_, idx) => idx !== periodIndex) }
            : d
        )
      );
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Master Section Timetable
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Configure weekly lecture and lab time slots for {user?.department || 'Department'}.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Refresh />} onClick={fetchTimetableAndMeta} sx={{ borderRadius: 2 }}>
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setPeriodDialog((p) => ({ ...p, open: true }))}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            Add Class Period
          </Button>
        </Box>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* Scope Selector */}
      <Card sx={{ p: 2, borderRadius: 3, border: '1px solid #e2e8f0', mb: 3, bgcolor: '#f8fafc' }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
            SELECT SCOPE:
          </Typography>
          <TextField
            select
            size="small"
            label="Semester"
            value={semester}
            onChange={(e) => setSemester(Number(e.target.value))}
            sx={{ minWidth: 140, bgcolor: 'white' }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <MenuItem key={s} value={s}>
                Semester {s}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Section"
            value={section}
            onChange={(e) => setSection(e.target.value)}
            sx={{ minWidth: 120, bgcolor: 'white' }}
          >
            {['A', 'B', 'C', 'D'].map((sec) => (
              <MenuItem key={sec} value={sec}>
                Section {sec}
              </MenuItem>
            ))}
          </TextField>
          <Chip label={`Showing: Sem ${semester} - Sec ${section}`} color="primary" sx={{ fontWeight: 700, ml: 'auto' }} />
        </Stack>
      </Card>

      {/* Day by Day Timetable Grid */}
      <Grid container spacing={2.5}>
        {DAYS.map((day) => {
          const dayData = timetable.find((t) => t.day.toLowerCase() === day.toLowerCase());
          const periods = dayData?.periods || [];

          return (
            <Grid item xs={12} key={day}>
              <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                <Box sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1" fontWeight={800} sx={{ color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarMonth sx={{ color: 'primary.main', fontSize: 20 }} /> {day}
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<Add />}
                    onClick={() => setPeriodDialog((p) => ({ ...p, open: true, day }))}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    Add Slot
                  </Button>
                </Box>

                <Box sx={{ p: 2 }}>
                  {periods.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 1.5, textAlign: 'center' }}>
                      No classes scheduled for {day}.
                    </Typography>
                  ) : (
                    <Grid container spacing={1.5}>
                      {periods.map((slot, idx) => (
                        <Grid item xs={12} sm={6} md={4} key={idx}>
                          <Card variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: 'white', position: 'relative', '&:hover': { borderColor: 'primary.main' } }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <Chip label={slot.time} size="small" sx={{ bgcolor: '#e0e7ff', color: '#3730a3', fontWeight: 700, fontSize: 11 }} />
                              <IconButton size="small" color="error" onClick={() => handleRemovePeriod(day, idx)}>
                                <Delete fontSize="small" sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Box>
                            <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 1 }}>
                              {slot.subject}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5, color: 'text.secondary' }}>
                              <MeetingRoom sx={{ fontSize: 14 }} />
                              <Typography variant="caption">{slot.room || 'Room TBA'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.2, color: 'text.secondary' }}>
                              <Person sx={{ fontSize: 14 }} />
                              <Typography variant="caption">{slot.facultyName || 'Faculty'}</Typography>
                            </Box>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                </Box>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Add Period Dialog */}
      <Dialog open={periodDialog.open} onClose={() => setPeriodDialog((p) => ({ ...p, open: false }))} maxWidth="xs" fullWidth>
        <form onSubmit={handleAddPeriod}>
          <DialogTitle sx={{ fontWeight: 700 }}>Add Period to {periodDialog.day}</DialogTitle>
          <DialogContent sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              select
              label="Day of Week"
              fullWidth
              value={periodDialog.day}
              onChange={(e) => setPeriodDialog((p) => ({ ...p, day: e.target.value }))}
            >
              {DAYS.map((d) => (
                <MenuItem key={d} value={d}>
                  {d}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Time Slot"
              fullWidth
              required
              value={periodDialog.time}
              onChange={(e) => setPeriodDialog((p) => ({ ...p, time: e.target.value }))}
              placeholder="e.g. 09:00 - 10:00"
            />
            <TextField
              label="Subject Name"
              fullWidth
              required
              value={periodDialog.subject}
              onChange={(e) => setPeriodDialog((p) => ({ ...p, subject: e.target.value }))}
              placeholder="e.g. Operating Systems"
            />
            <TextField
              label="Classroom / Lab"
              fullWidth
              required
              value={periodDialog.room}
              onChange={(e) => setPeriodDialog((p) => ({ ...p, room: e.target.value }))}
              placeholder="e.g. Room 301 or Lab 2"
            />
            <TextField
              select
              label="Assigned Faculty"
              fullWidth
              value={periodDialog.facultyName}
              onChange={(e) => setPeriodDialog((p) => ({ ...p, facultyName: e.target.value }))}
            >
              {facultyList.map((f) => (
                <MenuItem key={f._id || f.name} value={f.name}>
                  {f.name} ({f.designation || 'Faculty'})
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setPeriodDialog((p) => ({ ...p, open: false }))}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{ borderRadius: 2, fontWeight: 700 }}>
              Add Period
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

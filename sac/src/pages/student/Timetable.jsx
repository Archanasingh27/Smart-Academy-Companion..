import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, CircularProgress, Card, CardContent, Grid, Button,
} from '@mui/material';
import { Refresh, CalendarMonth } from '@mui/icons-material';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Timetable() {
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await api.get('/timetable/student');
      setTimetable(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch timetable', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, [user]);

  const todayIndex = new Date().getDay();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDay = dayNames[todayIndex];

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Class Schedule & Timetable
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.department} • Semester {user?.semester || 5} (Section {user?.section || 'A'})
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchTimetable} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : !timetable || timetable.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="body2" color="text.secondary">No timetable published for your section yet.</Typography>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {DAYS.map((day) => {
            const dayEntry = timetable.find((t) => t.day === day);
            const periods = dayEntry?.periods || [];
            const isToday = day === todayDay;

            if (periods.length === 0) return null;

            return (
              <Grid item xs={12} md={6} key={day}>
                <Card
                  sx={{
                    borderRadius: 3,
                    border: isToday ? '2px solid #6366f1' : '1px solid #e2e8f0',
                    boxShadow: isToday ? '0 8px 24px rgba(99, 102, 241, 0.15)' : '0 2px 8px rgba(0,0,0,0.04)',
                    height: '100%',
                  }}
                >
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: isToday ? '#e0e7ff' : '#f8fafc',
                      borderBottom: '1px solid #e2e8f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" fontWeight={800} color={isToday ? '#3730a3' : 'primary.main'}>
                        {day}
                      </Typography>
                      {isToday && (
                        <Chip label="TODAY" size="small" color="primary" sx={{ fontWeight: 800, fontSize: '10px' }} />
                      )}
                    </Box>
                    <Chip label={`${periods.length} Periods`} size="small" sx={{ fontWeight: 600 }} />
                  </Box>

                  <CardContent sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {periods.map((p, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: '#f8fafc',
                            borderLeft: '4px solid #6366f1',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {p.subject}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Faculty: {p.facultyName || 'Department Faculty'} • {p.room || 'Room 301'}
                            </Typography>
                          </Box>
                          <Chip label={p.time} size="small" sx={{ fontWeight: 600, bgcolor: '#e0e7ff', color: '#4338ca' }} />
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
}

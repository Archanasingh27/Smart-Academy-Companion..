import { useState, useEffect } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, Chip, CircularProgress, Card, CardContent, Grid,
} from '@mui/material';
import { Schedule, Refresh, School } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ManageTimetable() {
  const { user } = useAuth();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const res = await api.get('/timetable/faculty');
      setSchedule(res.data?.data || []);
    } catch (err) {
      console.error('Error fetching faculty timetable:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, [user]);

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            Faculty Teaching Schedule
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Weekly lecture commitments assigned to you across approved sections.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Refresh />} onClick={fetchSchedule} sx={{ borderRadius: 2 }}>
          Refresh
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      ) : schedule.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3, border: '1px solid #e2e8f0' }}>
          <Typography variant="h6" fontWeight={700}>
            No Classes Scheduled
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your department admin has not yet assigned any period slots to your profile.
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {DAYS.map((day) => {
            const dayEntry = schedule.find((s) => s.day === day);
            const periods = dayEntry?.periods || [];

            if (periods.length === 0) return null;

            return (
              <Grid item xs={12} md={6} key={day}>
                <Card sx={{ borderRadius: 3, border: '1px solid #e2e8f0', height: '100%' }}>
                  <Box sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1" fontWeight={800} color="primary.main">
                      {day}
                    </Typography>
                    <Chip label={`${periods.length} Classes`} size="small" color="primary" sx={{ fontWeight: 700 }} />
                  </Box>
                  <CardContent sx={{ p: 2 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {periods.map((p, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: '#f1f5f9',
                            borderLeft: '4px solid #0284c7',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <Box>
                            <Typography variant="caption" fontWeight={700} color="#0284c7">
                              {p.time}
                            </Typography>
                            <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
                              {p.subject}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Section {p.section || 'A'} • {p.room || 'Room 301'}
                            </Typography>
                          </Box>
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

import { useState } from 'react';
import {
  Box, Card, Typography, Switch, FormControlLabel, Button, Alert,
  Divider, Stack,
} from '@mui/material';
import Settings from '@mui/icons-material/Settings';
import Brightness4 from '@mui/icons-material/Brightness4';
import Brightness7 from '@mui/icons-material/Brightness7';
import NotificationsActive from '@mui/icons-material/NotificationsActive';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettings() {
  const { themeMode, toggleTheme } = useAuth();
  const [notifyAccessRequests, setNotifyAccessRequests] = useState(true);
  const [notifyLowAttendance, setNotifyLowAttendance] = useState(true);
  const [notifyCertificates, setNotifyCertificates] = useState(true);
  const [alert, setAlert] = useState(null);

  const handleSavePreferences = () => {
    setAlert({ type: 'success', message: 'System preferences saved successfully!' });
  };

  return (
    <Box>
      <Box sx={{ mb: 3.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Settings sx={{ color: 'primary.main', fontSize: 32 }} />
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
            System Preferences & Configuration
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Configure portal aesthetics, administrative notification channels, and automated audit rules.
        </Typography>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Stack spacing={3}>
        {/* Appearance Settings */}
        <Card sx={{ p: 3.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            Theme & Appearance
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Switch between high-contrast dark console mode and sleek daylight mode.
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, bgcolor: 'action.hover', borderRadius: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {themeMode === 'dark' ? <Brightness4 sx={{ color: 'primary.main' }} /> : <Brightness7 sx={{ color: '#f59e0b' }} />}
              <Box>
                <Typography variant="subtitle2" fontWeight={700}>
                  Active Theme: {themeMode === 'dark' ? 'Dark Console Mode' : 'Light Clean Mode'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  High-fidelity responsive UI with glassmorphism effects
                </Typography>
              </Box>
            </Box>
            <Button variant="outlined" onClick={toggleTheme} sx={{ fontWeight: 700 }}>
              Toggle Theme Mode
            </Button>
          </Box>
        </Card>

        {/* Notifications & Audits */}
        <Card sx={{ p: 3.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
            Administrative Notification Triggers
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Customize alerts for incoming faculty access petitions and high-risk student warnings.
          </Typography>

          <Stack spacing={2}>
            <FormControlLabel
              control={
                <Switch
                  checked={notifyAccessRequests}
                  onChange={(e) => setNotifyAccessRequests(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>Faculty Section Access Requests</Typography>
                  <Typography variant="caption" color="text.secondary">Notify instantly when a professor requests permission for a new subject</Typography>
                </Box>
              }
            />
            <Divider />
            <FormControlLabel
              control={
                <Switch
                  checked={notifyCertificates}
                  onChange={(e) => setNotifyCertificates(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>Student Certificate Uploads</Typography>
                  <Typography variant="caption" color="text.secondary">Alert whenever a student submits a hackathon or MOOC certificate for audit</Typography>
                </Box>
              }
            />
            <Divider />
            <FormControlLabel
              control={
                <Switch
                  checked={notifyLowAttendance}
                  onChange={(e) => setNotifyLowAttendance(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>Attendance & Failure Risk Alerts</Typography>
                  <Typography variant="caption" color="text.secondary">Flag students falling below 75% attendance or failing 2+ internal tests</Typography>
                </Box>
              }
            />
          </Stack>

          <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            <Button variant="contained" onClick={handleSavePreferences}>
              Save Preferences
            </Button>
          </Box>
        </Card>
      </Stack>
    </Box>
  );
}

import { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, TextField, Button, Switch, FormControlLabel,
  Divider, Alert,
} from '@mui/material';

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    emailNotif: true,
    pushNotif: true,
    assignmentReminder: true,
    attendanceAlert: true,
    eventUpdates: true,
    darkMode: false,
  });

  const toggleSetting = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>Settings</Typography>

      {saved && <Alert severity="success" sx={{ mb: 2 }}>Settings saved successfully!</Alert>}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Notifications</Typography>
              {[
                { key: 'emailNotif', label: 'Email Notifications', desc: 'Receive notifications via email' },
                { key: 'pushNotif', label: 'Push Notifications', desc: 'Browser push notifications' },
                { key: 'assignmentReminder', label: 'Assignment Reminders', desc: 'Get reminded before due dates' },
                { key: 'attendanceAlert', label: 'Attendance Alerts', desc: 'Alert when attendance drops below 75%' },
                { key: 'eventUpdates', label: 'Event Updates', desc: 'New events and registration reminders' },
              ].map((item, i) => (
                <Box key={item.key}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                    <Box>
                      <Typography variant="body1">{item.label}</Typography>
                      <Typography variant="body2" color="text.secondary">{item.desc}</Typography>
                    </Box>
                    <Switch checked={settings[item.key]} onChange={() => toggleSetting(item.key)} />
                  </Box>
                  {i < 4 && <Divider />}
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Change Password</Typography>
              <TextField fullWidth label="Current Password" type="password" sx={{ mb: 2 }} />
              <TextField fullWidth label="New Password" type="password" sx={{ mb: 2 }} />
              <TextField fullWidth label="Confirm New Password" type="password" sx={{ mb: 2 }} />
              <Button variant="contained">Update Password</Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Preferences</Typography>
              <FormControlLabel
                control={<Switch checked={settings.darkMode} onChange={() => toggleSetting('darkMode')} />}
                label="Dark Mode (Coming Soon)"
                disabled
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" size="large" onClick={handleSave}>Save All Settings</Button>
      </Box>
    </Box>
  );
}

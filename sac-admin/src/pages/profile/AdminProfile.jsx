import { useState } from 'react';
import {
  Box, Card, Typography, TextField, Button, Grid, Avatar,
  Alert, Divider, Chip,
} from '@mui/material';
import Person from '@mui/icons-material/Person';
import Security from '@mui/icons-material/Security';
import Save from '@mui/icons-material/Save';
import Key from '@mui/icons-material/Key';
import { useAuth } from '../../context/AuthContext';

export default function AdminProfile() {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || 'Prof. Ramesh Kulkarni',
    email: user?.email || 'admin.cs@university.edu',
    phone: user?.phone || '9876543200',
    designation: user?.designation || 'Head of Department & Administrator',
    department: user?.department || 'Computer Science and Engineering',
  });
  const [passwordData, setPasswordData] = useState({ current: '', next: '', confirm: '' });
  const [alert, setAlert] = useState(null);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    updateUser(formData);
    setAlert({ type: 'success', message: 'Profile details saved successfully!' });
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passwordData.next !== passwordData.confirm) {
      setAlert({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    setAlert({ type: 'success', message: 'Password updated successfully!' });
    setPasswordData({ current: '', next: '', confirm: '' });
  };

  return (
    <Box>
      <Box sx={{ mb: 3.5 }}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.5px' }}>
          Administrator Profile
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
          Manage your executive administrative credentials, department jurisdiction, and security settings.
        </Typography>
      </Box>

      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 90,
                height: 90,
                bgcolor: 'primary.main',
                fontSize: 36,
                fontWeight: 800,
                mx: 'auto',
                mb: 2,
                boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)',
              }}
            >
              {formData.name[0]}
            </Avatar>
            <Typography variant="h6" fontWeight={800}>
              {formData.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {formData.designation}
            </Typography>
            <Chip label={formData.department} color="primary" sx={{ fontWeight: 700, mb: 3 }} />

            <Divider sx={{ my: 2 }} />

            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
                System Clearance
              </Typography>
              <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
                Level 3 (Department Executive)
              </Typography>
            </Box>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2.5 }}>
              Personal & Institutional Details
            </Typography>
            <form onSubmit={handleUpdateProfile}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Full Name"
                    fullWidth
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email Address"
                    fullWidth
                    disabled
                    value={formData.email}
                    helperText="Official university address"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Contact Phone"
                    fullWidth
                    value={formData.phone}
                    onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Department"
                    fullWidth
                    disabled
                    value={formData.department}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="contained" startIcon={<Save />}>
                    Save Changes
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Card>

          <Card sx={{ p: 3.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2.5 }}>
              Security & Password
            </Typography>
            <form onSubmit={handleChangePassword}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Current Password"
                    type="password"
                    fullWidth
                    required
                    value={passwordData.current}
                    onChange={(e) => setPasswordData((p) => ({ ...p, current: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="New Password"
                    type="password"
                    fullWidth
                    required
                    value={passwordData.next}
                    onChange={(e) => setPasswordData((p) => ({ ...p, next: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    label="Confirm New Password"
                    type="password"
                    fullWidth
                    required
                    value={passwordData.confirm}
                    onChange={(e) => setPasswordData((p) => ({ ...p, confirm: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="outlined" startIcon={<Key />}>
                    Update Password
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

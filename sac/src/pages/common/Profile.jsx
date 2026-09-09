import {
  Box, Typography, Card, CardContent, Grid, Avatar, TextField, Button, Divider, Chip,
} from '@mui/material';
import { Edit, Email, Phone, School, Badge } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 3 }}>My Profile</Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Avatar sx={{ width: 100, height: 100, mx: 'auto', mb: 2, bgcolor: 'primary.main', fontSize: 36 }}>
                {user?.name?.split(' ').map((n) => n[0]).join('')}
              </Avatar>
              <Typography variant="h6" fontWeight={600}>{user?.name}</Typography>
              <Chip label={user?.role === 'faculty' ? 'Faculty' : 'Student'} color="primary" sx={{ mt: 1 }} />
              <Divider sx={{ my: 2 }} />
              <Box sx={{ textAlign: 'left' }}>
                {[
                  { icon: <Email fontSize="small" />, label: user?.email },
                  { icon: <Phone fontSize="small" />, label: user?.phone },
                  { icon: <School fontSize="small" />, label: user?.department },
                  { icon: <Badge fontSize="small" />, label: user?.role === 'faculty' ? user?.empId : user?.rollNo },
                ].map((item, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    {item.icon}
                    <Typography variant="body2">{item.label}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">Personal Information</Typography>
                <Button startIcon={<Edit />} variant="outlined" size="small">Edit</Button>
              </Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Full Name" defaultValue={user?.name} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Email" defaultValue={user?.email} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Phone" defaultValue={user?.phone} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Department" defaultValue={user?.department} disabled />
                </Grid>
                {user?.role === 'student' ? (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Roll Number" defaultValue={user?.rollNo} disabled />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Semester" defaultValue={user?.semester} disabled />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Section" defaultValue={user?.section} disabled />
                    </Grid>
                  </>
                ) : (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Employee ID" defaultValue={user?.empId} disabled />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Designation" defaultValue={user?.designation} disabled />
                    </Grid>
                  </>
                )}
              </Grid>
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained">Save Changes</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

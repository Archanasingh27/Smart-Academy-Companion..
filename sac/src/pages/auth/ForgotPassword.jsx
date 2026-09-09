import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Card, CardContent, TextField, Button, Typography, Alert } from '@mui/material';
import { SmartToy } from '@mui/icons-material';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1565c0 0%, #7c4dff 100%)',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 440 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <SmartToy sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h5" fontWeight={700}>Reset Password</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Enter your email to receive a reset link
            </Typography>
          </Box>

          {sent && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Password reset link sent! (Demo only — use hardcoded credentials)
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{ mb: 3 }}
            />
            <Button type="submit" variant="contained" fullWidth size="large" sx={{ mb: 2, py: 1.5 }}>
              Send Reset Link
            </Button>
          </form>

          <Typography variant="body2" textAlign="center">
            <Typography component={Link} to="/login" variant="body2" sx={{ color: 'primary.main', textDecoration: 'none' }}>
              Back to Sign In
            </Typography>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
